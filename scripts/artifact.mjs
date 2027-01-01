#!/usr/bin/env node
/* Builds the Design System artifact of a release into .artifact/project/ (git-ignored).
     node scripts/artifact.mjs                          the tag of package.json's version
     node scripts/artifact.mjs --ref v7.28.0            another release
     node scripts/artifact.mjs --live F --index G       and lists what differs from the artifact:
                    F  the answer of list_files (or the session transcript that holds it)
                    G  the artifact's own project/design-system.json
   It sends nothing: a session signed in to the artifact's account does (CLAUDE.md, "Claude Design sync"). */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { buildArtifact, changes, INDEX, liveFiles, mergeIndex } from "./lib/artifact.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(ROOT, ".artifact");
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const { values: opt } = parseArgs({ options: { ref: { type: "string", default: `v${pkg.version}` }, live: { type: "string" }, index: { type: "string" } } });
if (!opt.live !== !opt.index) throw new Error("--live and --index go together");
const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8" }).trim();

const sha = git("rev-parse", "--short=7", `${opt.ref}^{commit}`);
const release = {
  tag: opt.ref, sha, older: opt.ref !== `v${pkg.version}`,
  repo: pkg.repository.url.match(/github\.com\/(.+?)\.git$/)[1],
  at: new Date(git("log", "-1", "--format=%cI", sha)).toISOString().replace(/\.\d+Z$/, "Z"),
};
/* The release's own files, not the checkout's. */
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lw-artifact-"));
let files;
try {
  execFileSync("tar", ["-x", "-C", dir], { input: execFileSync("git", ["archive", sha], { cwd: ROOT, maxBuffer: 1 << 28 }) });
  files = buildArtifact(dir, release);
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
/* Read before .artifact/ is emptied: the file may lie in it. */
const live = opt.live && liveFiles(fs.readFileSync(opt.live, "utf8"));
if (opt.index) files[INDEX] = mergeIndex(JSON.parse(fs.readFileSync(opt.index, "utf8")), JSON.parse(files[INDEX]));

fs.rmSync(OUT, { recursive: true, force: true });
for (const [p, content] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(path.join(OUT, p)), { recursive: true });
  fs.writeFileSync(path.join(OUT, p), content);
}
console.log(`${opt.ref}@${sha}: ${Object.keys(files).length} files in .artifact/project/`);
if (live) {
  const { send, remove } = changes(files, live.files);
  console.log(`compared with ${live.slug}, version ${live.version}: ${Object.keys(live.files).length} files`);
  if (!send.length) console.log("the artifact already holds exactly this");
  for (const p of send) console.log(`send     ${p}`);
  for (const p of remove) console.log(`remove?  ${p}  (not from this build: from an older one, or added by a person)`);
}
