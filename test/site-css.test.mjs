import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./_root.mjs";
import { splitRules, stripComments } from "../scripts/lib/css.mjs";
import { buildSiteCss } from "../scripts/lib/site-css.mjs";

const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const norm = (r) => `${r.atRule}|${r.selector}|${r.body}`.replace(/\s+/g, " ");
const rules = (css) => splitRules(stripComments(css)).filter((r) => !r.selector.startsWith("@"));
const OWN = /\.lw-(site-|chip|container|section|display|eyebrow|lead|prose|footer|cookie|announce|table-scroll)/;

test("site.css holds every rule marketing.css has for the header, the brand, the chip and the layout", () => {
  const all = rules(read("marketing.css")).filter((r) => OWN.test(r.selector) && !r.selector.includes(".lw-hero"));
  const site = new Set(rules(read("site.css")).map(norm));
  assert.ok(all.length > 80, `only ${all.length} rules found`);
  assert.deepEqual(all.filter((r) => !site.has(norm(r))).map((r) => `${r.atRule} ${r.selector}`), []);
});

test("site.css styles every class of the blocks an app builds its frame and sign-in with", () => {
  const blocks = ["site-header", "app-header", "app-shell", "login-card", "sign-in-form", "company-label", "user-menu"];
  const written = new Set(blocks.flatMap((b) => read(`registry/blocks/${b}.tsx`).match(/\blw-[a-z-]+[a-z]/g) ?? []));
  assert.ok(written.size > 15);
  const css = stripComments(read("site.css")), whole = stripComments(read("marketing.css"));
  const has = (sheet, c) => new RegExp(`\\.${c}(?![\\w-])`).test(sheet);
  assert.deepEqual([...written].filter((c) => has(whole, c) && !has(css, c)), []);
});

test("site.css: what it animates is in it, and it stays under a third of the whole", () => {
  const css = stripComments(read("site.css"));
  const moves = [...css.matchAll(/animation(?:-name)?:\s*(lw[\w-]+)/g)].map((m) => m[1]);
  assert.ok(moves.length >= 2);
  for (const name of moves) assert.ok(css.includes(`@keyframes ${name}`), name);
  assert.ok(read("site.css").length * 3 < read("marketing.css").length);
});

test("site.css: a section that is renamed or missing stops the build", () => {
  assert.throws(() => buildSiteCss("/* x */\n/* ---- Layout + type ---- */\n"), /0 sections named "Site chrome"/);
});
