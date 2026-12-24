import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./_root.mjs";

const registry = JSON.parse(fs.readFileSync(path.join(ROOT, "registry.json"), "utf8"));
const blocks = registry.items.filter((i) => i.type === "registry:block").map((i) => i.name);

test("registry/blocks is the one source: the preview compiles it, no second copy", () => {
  assert.ok(blocks.length > 0);
  assert.ok(!fs.existsSync(path.join(ROOT, "preview/src/blocks")), "preview/src/blocks must not exist");
  const index = fs.readFileSync(path.join(ROOT, "preview/src/index.ts"), "utf8");
  const exported = [...index.matchAll(/"\.\.\/\.\.\/registry\/blocks\/([\w-]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(exported, [...blocks].sort());
});

test("every stock ui a block imports is a registryDependency", () => {
  for (const item of registry.items.filter((i) => i.type === "registry:block")) {
    const src = fs.readFileSync(path.join(ROOT, item.files[0].path), "utf8");
    const used = [...src.matchAll(/"@\/components\/ui\/([\w-]+)"/g)].map((m) => m[1]);
    for (const u of used) assert.ok(item.registryDependencies.includes(u), `${item.name} imports ${u}`);
  }
});

/* The components a file exports, and whether a source draws one of them. */
const exportsOf = (src) => [...src.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(",")).map((n) => n.trim()).filter((n) => /^[A-Z][a-z]\w*$/.test(n));
const draws = (src, name) => new RegExp(`<${name}\\b`).test(src);
const read = (dir, ext) => fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith(ext)).map((f) => ({ f, src: fs.readFileSync(path.join(ROOT, dir, f), "utf8") }));
const cards = read("preview/cards", ".card.jsx").map((c) => c.src).join("\n");

test("every component of an installable block is on a card, so the browser checks open it", () => {
  const missing = [];
  for (const item of registry.items.filter((i) => i.type === "registry:block")) {
    const own = item.files.map((f) => fs.readFileSync(path.join(ROOT, f.path), "utf8")).join("\n");
    const names = exportsOf(own);
    assert.ok(names.length > 0, `${item.name}: no component read from its exports`);
    /* A part the block draws itself comes with it. */
    missing.push(...names.filter((n) => !draws(cards, n) && !draws(own, n)).map((n) => `${item.name}: ${n}`));
  }
  assert.deepEqual(missing, []);
});

test("every stock component is on a card, itself or in a block or stock part that is", () => {
  const ui = read("preview/src/ui", ".tsx");
  const around = [...read("registry/blocks", ".tsx"), ...ui];
  assert.ok(ui.length > 0);
  const missing = ui.filter(({ f, src }) => !exportsOf(src).some((n) => draws(cards, n) || around.some((o) => o.f !== f && draws(o.src, n)))).map((u) => u.f);
  assert.deepEqual(missing, []);
});
