/* The release smoke: runs a layer of the repo's checks against HEAD and records it.
   `node scripts/qa/smoke.mjs <L1|L2> [--force]` (skill: verify-leanwise-design).

   L1  no browser: `npm run check`, then `check:pack` (install the tarball as a consumer does).
   L2  L1 + the rendered checks, over a running headful browser. Needs LW_CDP (its CDP url) and
       LW_BROWSER_GATE (a command that exits 0 when this machine may do browser work; it runs
       before each browser check).

   Writes .verify/<sha>.json and prints `Verified: <layer> <pass|fail> @<sha>`. */
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const [layer, flag] = process.argv.slice(2);
const die = (msg) => { console.error(msg); process.exit(2); };
if (!["L1", "L2"].includes(layer) || (flag && flag !== "--force")) die("usage: node scripts/qa/smoke.mjs <L1|L2> [--force]");

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
if (git("status", "--porcelain")) die("uncommitted changes: commit first, the record is keyed on HEAD");
const sha = git("rev-parse", "HEAD");
const short = sha.slice(0, 12);
const OUT = path.join(ROOT, ".verify");
const LOGS = path.join(OUT, "logs", short);

/* A passing record of `rev` at layer `min` or a higher one, else null. */
const passing = (rev, min) => {
  try {
    const r = JSON.parse(fs.readFileSync(path.join(OUT, `${rev}.json`), "utf8"));
    return r.ok === true && r.layer >= min ? r : null;
  } catch { return null; }
};
const known = flag ? null : passing(sha, layer);
if (known) {
  console.log(`reused the ${known.layer} record from ${known.started}\nVerified: ${known.layer} pass @${short}`);
  process.exit(0);
}
if (layer === "L2" && !(process.env.LW_CDP && process.env.LW_BROWSER_GATE)) die("L2 needs LW_CDP and LW_BROWSER_GATE (see the skill)");

fs.mkdirSync(LOGS, { recursive: true });
const started = new Date().toISOString();
const checks = [];
const notTested = [];
const since = (t) => Math.round((Date.now() - t) / 100) / 10;

/* Runs a shell command in its own process group, so a timeout or a signal ends the whole tree. */
let group = null, server = null;
const killGroup = () => { try { if (group) process.kill(-group, "SIGKILL"); } catch { /* already gone */ } };
for (const [sig, code] of [["SIGINT", 130], ["SIGTERM", 143], ["SIGHUP", 129]])
  process.on(sig, () => {
    killGroup();
    server?.kill();
    console.error(`${sig}: stopped, nothing recorded`);
    process.exit(code);
  });
const sh = (cmd, fd, env = {}) => new Promise((done) => {
  const child = spawn(cmd, { cwd: ROOT, shell: true, detached: true, stdio: ["ignore", fd, fd], env: { ...process.env, ...env } });
  group = child.pid;
  const timer = setTimeout(killGroup, 600_000);
  child.on("close", (code) => { clearTimeout(timer); group = null; done(code); });
});
const run = async (name, cmd, env) => {
  const t = Date.now();
  const log = path.join(LOGS, `${name}.log`);
  const fd = fs.openSync(log, "w");
  const code = await sh(cmd, fd, env), pass = code === 0;
  fs.closeSync(fd);
  /* 75: the check did not start (scripts/heat.mjs). Neither a pass nor a fail. */
  if (code === 75) {
    server?.kill();
    console.error(`${fs.readFileSync(log, "utf8").trim().split("\n").at(-1)}\n${name}: not run, nothing recorded`);
    process.exit(75);
  }
  checks.push({ name, pass, seconds: since(t), log: path.relative(ROOT, log) });
  console.log(`  ${pass ? "PASS" : "FAIL"} ${name.padEnd(14)} ${since(t)}s  ${path.relative(ROOT, log)}`);
};
const skip = (name, reason) => {
  notTested.push({ name, reason });
  console.log(`  SKIP ${name.padEnd(14)} ${reason}`);
};

/* What a browser can see: the stylesheets, the preview, and what draws or drives it. */
const VISIBLE = /^(theme(-strict)?\.css|marketing\.css|fonts|assets\/|preview\/|templates\/|registry\/|_ds_bundle\.js|brand\.js|hooks\.js|theme-script\.js|bin\/lw-focus-clip|scripts\/(check|forced-colors|lib\/))/;
/* The package files also pin the browser tools: only the package's own version may differ. */
const deps = (rev) => {
  const pkg = JSON.parse(git("show", `${rev}:package.json`));
  const lock = JSON.parse(git("show", `${rev}:package-lock.json`));
  delete pkg.version;
  delete lock.version;
  delete lock.packages[""].version;
  return JSON.stringify([pkg, lock]);
};
const sameToBrowser = (base) => !git("diff", "--name-only", base, sha).split("\n").some((f) => VISIBLE.test(f)) && deps(base) === deps(sha);
const BROWSER = {
  a11y: "npm run check:a11y",
  rendered: "npm run check:rendered",
  focus: "npm run check:focus",
  "forced-colors": "node scripts/forced-colors.mjs",
  visual: "npm run check:visual -- --self-test",
};

/* Serves the repo root on a free port: a new origin each run, so the browser's cache holds no stale bundle. */
const serve = async () => {
  const probe = net.createServer();
  await new Promise((ok) => probe.listen(0, "127.0.0.1", ok));
  const { port } = probe.address();
  await new Promise((ok) => probe.close(ok));
  server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1"], { cwd: ROOT, stdio: "ignore" });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i++) {
    if (await fetch(`${url}/package.json`).then((r) => r.ok, () => false)) return url;
    await new Promise((ok) => setTimeout(ok, 100));
  }
  server.kill();
  return die(`the card server did not start on ${url}`);
};

console.log(`smoke ${layer} @${short}`);
let reached = layer;
await run("check", "npm run check");
await run("pack", "npm run check:pack");
if (layer === "L1") {
  for (const name of Object.keys(BROWSER)) skip(name, "L1 opens no browser");
} else {
  const base = flag ? null : git("rev-list", "-n", "200", "HEAD").split("\n").slice(1).find((rev) => passing(rev, "L2"));
  if (base && sameToBrowser(base)) {
    for (const name of Object.keys(BROWSER)) skip(name, `nothing a browser can see changed since ${base.slice(0, 12)}`);
  } else {
    const cards = await serve();
    for (const [name, cmd] of Object.entries(BROWSER)) {
      /* A refusal is not a defect: the check is untested, and the run counts as L1. */
      if (await sh(process.env.LW_BROWSER_GATE, "ignore") === 0) await run(name, cmd, { LW_CARDS_URL: cards });
      else { skip(name, "LW_BROWSER_GATE refused browser work"); reached = "L1"; }
    }
    server.kill();
  }
}
skip("safari", "no WebKit browser in any layer");
skip("consumer-app", "a real consumer is verified in its own repo, after its pin bump");

const ok = checks.every((c) => c.pass);
const seconds = since(Date.parse(started));
const budget = { L1: 60, L2: 600 }[layer];
if (seconds > budget) {
  const slow = checks.reduce((a, b) => (b.seconds > a.seconds ? b : a));
  console.warn(`WARN: ${layer} took ${seconds}s (budget ${budget}s); slowest: ${slow.name} ${slow.seconds}s`);
}
if (git("rev-parse", "HEAD") !== sha || git("status", "--porcelain")) die("the tree changed during the run: nothing recorded");
if (ok && passing(sha, "L2") && reached === "L1") console.log("kept the passing L2 record of this commit");
else fs.writeFileSync(path.join(OUT, `${sha}.json`), JSON.stringify({ sha, layer: reached, ok, started, seconds, checks, not_tested: notTested }, null, 2) + "\n");
console.log(`record: .verify/${sha}.json (${seconds}s)\nVerified: ${reached} ${ok ? "pass" : "fail"} @${short}`);
if (reached !== layer) console.error(`${layer} was not reached: the browser gate refused`);
process.exit(ok && reached === layer ? 0 : 1);
