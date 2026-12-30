/* A signal to the release smoke must end the check it is running: each check has its own process
   group, so the terminal's Ctrl-C reaches only the smoke. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { ROOT } from "./_root.mjs";

const until = async (what, ok) => {
  for (let i = 0; i < 100; i++) {
    if (ok()) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.fail(`timed out: ${what}`);
};
const alive = (pid) => {
  try { process.kill(pid, 0); } catch { return false; }
  try { return !/^State:\s+Z/m.test(fs.readFileSync(`/proc/${pid}/status`, "utf8")); } catch { return true; }
};

for (const [sig, code] of [["SIGINT", 130], ["SIGTERM", 143]])
  test(`smoke: ${sig} ends the running check and records nothing`, async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lw-smoke-"));
    let pid, smoke;
    try {
      const pidFile = path.join(dir, "pid");
      fs.mkdirSync(path.join(dir, "scripts/qa"), { recursive: true });
      fs.copyFileSync(path.join(ROOT, "scripts/qa/smoke.mjs"), path.join(dir, "scripts/qa/smoke.mjs"));
      fs.writeFileSync(path.join(dir, ".gitignore"), ".verify\npid\n");
      fs.writeFileSync(path.join(dir, "slow.mjs"), 'import fs from "node:fs"; fs.writeFileSync("pid", String(process.pid)); setTimeout(() => {}, 30000);\n');
      fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ scripts: { check: "node slow.mjs" } }));
      const git = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "core.hooksPath=/dev/null", ...a], { cwd: dir });
      git("init", "-q"); git("add", "."); git("commit", "-qm", "t");
      smoke = spawn(process.execPath, ["scripts/qa/smoke.mjs", "L1"], { cwd: dir, stdio: "ignore" });
      const exit = new Promise((r) => smoke.on("exit", r));
      await until("the check started", () => fs.existsSync(pidFile) && (pid = Number(fs.readFileSync(pidFile, "utf8"))));
      assert.ok(alive(pid));
      smoke.kill(sig);
      assert.equal(await exit, code);
      await until("the check ended", () => !alive(pid));
      assert.deepEqual(fs.readdirSync(path.join(dir, ".verify")).filter((f) => f.endsWith(".json")), []);
    } finally {
      smoke?.kill("SIGKILL");
      if (pid && alive(pid)) process.kill(pid, "SIGKILL");
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

test("smoke: a check that did not start (exit 75) is neither a pass nor a fail", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lw-smoke-"));
  try {
    fs.mkdirSync(path.join(dir, "scripts/qa"), { recursive: true });
    fs.copyFileSync(path.join(ROOT, "scripts/qa/smoke.mjs"), path.join(dir, "scripts/qa/smoke.mjs"));
    fs.writeFileSync(path.join(dir, ".gitignore"), ".verify\npacked\n");
    fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ scripts: { check: "exit 75", "check:pack": "node -e \"require('fs').writeFileSync('packed', '')\"" } }));
    const git = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "core.hooksPath=/dev/null", ...a], { cwd: dir });
    git("init", "-q"); git("add", "."); git("commit", "-qm", "t");
    const r = spawnSync(process.execPath, ["scripts/qa/smoke.mjs", "L1"], { cwd: dir, encoding: "utf8" });
    assert.equal(r.status, 75);
    assert.match(r.stderr, /nothing recorded/);
    assert.ok(!fs.existsSync(path.join(dir, "packed")), "the next check started");
    assert.deepEqual(fs.readdirSync(path.join(dir, ".verify")).filter((f) => f.endsWith(".json")), []);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
