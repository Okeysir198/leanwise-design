import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { read, ROOT } from "./_root.mjs";

const zones = (...temps) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lw-heat-"));
  temps.forEach((t, i) => { fs.mkdirSync(path.join(dir, `thermal_zone${i}`)); fs.writeFileSync(path.join(dir, `thermal_zone${i}`, "temp"), `${t}\n`); });
  return dir;
};
const run = (dir) => {
  const r = spawnSync(process.execPath, [path.join(ROOT, "scripts/heat.mjs"), dir], { encoding: "utf8" });
  return [r.status, /Nothing ran/.test(r.stderr)];
};

test("a hot machine starts no build: the hottest zone decides, and the exit code says that nothing ran", () => {
  assert.deepEqual(run(zones(60000, 78000)), [75, true]);
  assert.deepEqual(run(zones(60000, 77900)), [0, false]);
  assert.deepEqual(run(zones()), [0, false], "no zones");
  assert.deepEqual(run("/no/such/folder"), [0, false], "not measured");
});

test("gen, check, the release smoke and the mock-up build all ask first", () => {
  const { scripts } = JSON.parse(read("package.json"));
  for (const name of ["gen", "check"]) assert.match(scripts[name], /^node scripts\/heat\.mjs && /, name);
  for (const file of ["scripts/qa/smoke.mjs", "mockups/app-frame/build.mjs"]) assert.match(read(file), /^stopWhenHot\(\);$/m, file);
});
