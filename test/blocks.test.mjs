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

/* The text buttons of a source without an icon: their labels. */
function plainButtons(src) {
  const out = [];
  for (const m of src.matchAll(/<(Button|AlertDialogAction)\b/g)) {
    let i = m.index + m[0].length, depth = 0, quote = null;
    for (; i < src.length; i++) {
      const c = src[i];
      if (quote) { if (c === quote) quote = null; }
      else if (c === '"') quote = c;
      else if (c === "{") depth++;
      else if (c === "}") depth--;
      else if (c === ">" && !depth) break;
    }
    if (src[i - 1] === "/" || /size="icon/.test(src.slice(m.index, i))) continue;
    const body = src.slice(i + 1, src.indexOf(`</${m[1]}>`, i));
    if (!/data-icon="inline|<(?:Google|Microsoft) \/>|<\w*Icon\b|<img\b|<Spinner\b|\{icon\}|submitIcon|<Icon\b/.test(body)) out.push(body.replace(/<\/?a\b[^>]*>/g, "").replace(/^\{t\("([^"]*)".*\)\}$/s, "$1").trim());
  }
  return out;
}
/* No icon by the README, Brand (cancel, back, the sign-in form's one button), the theme switch of a template, or a specimen of the button itself. `label`: the checklist's, with the app's icon in it. */
const PLAIN = new Set(["Cancel", "Use another way", "Use another address", "{submit}", "{{ themeLabel }}", "{t.cancel}", "Skip", "Read more", "Sign in", "VI", "{v}", "Small", "Default", "Large", "Disabled", "Outline", "Focused button", "Hover target", "Show a toast", "Lan Nguyen"]);

test("every action button carries its icon, in the blocks and on what apps copy from", () => {
  assert.deepEqual(plainButtons('<Button onClick={() => go("x")}>Send</Button><Button><SendIcon />Send</Button><Button asChild><a href="#x">Open</a></Button>'), ["Send", "Open"]);
  const files = [["registry/blocks", ".tsx"], ["preview/cards", ".card.jsx"], ["preview/artifact", ".jsx"], ["mockups/app-frame/src", ".jsx"]].flatMap(([dir, ext]) => read(dir, ext));
  assert.ok(files.length > 60);
  const bare = files.flatMap(({ f, src }) => plainButtons(src).filter((l) => !PLAIN.has(l) && !(f === "setup-checklist.tsx" && /label/.test(l))).map((l) => `${f}: ${l}`));
  assert.deepEqual(bare, []);
  /* The templates name their parts in x-import tags. */
  const pages = fs.readdirSync(path.join(ROOT, "templates")).flatMap((dir) => fs.readdirSync(path.join(ROOT, "templates", dir)).filter((f) => f.endsWith(".dc.html")).map((f) => `templates/${dir}/${f}`));
  const button = /_f2d907\.(?:Button|AlertDialogTrigger|AlertDialogAction)"[^>]*>([^<]*)(<\/?x-import)/g;
  const found = pages.flatMap((f) => [...fs.readFileSync(path.join(ROOT, f), "utf8").matchAll(button)].map(([, label, next]) => ({ f, label: label.trim(), bare: next === "</x-import" })));
  assert.ok(found.length > 15, "the pattern still finds the buttons");
  const labels = found.filter(({ label, bare }) => bare && !PLAIN.has(label)).map(({ f, label }) => `${f}: ${label}`);
  assert.deepEqual(labels, []);
});

test("a status fill is never the colour of text in a block: a line or a dot takes it as fill or stroke", () => {
  const FILL_AS_INK = /\btext-(?:success|warning|info|review|cta|destructive-bright)(?![-\w])/g;
  assert.deepEqual("text-success text-cta/80 text-success-soft-foreground text-cta-foreground".match(FILL_AS_INK), ["text-success", "text-cta"]);
  const blocks = read("registry/blocks", ".tsx");
  assert.ok(blocks.length > 20);
  assert.deepEqual(blocks.flatMap(({ f, src }) => (src.match(FILL_AS_INK) ?? []).map((hit) => `${f}: ${hit}`)), []);
});

test("no layout effect runs on a server: React 18 warns there, so a block and a hook name the effect for the place", () => {
  const SAFE = { tsx: 'const useLayoutEffect = typeof document === "undefined" ? React.useEffect : React.useLayoutEffect\n', js: "const useLayoutEffect = canDOM() ? layoutEffect : useEffect;\n" };
  const files = [...read("registry/blocks", ".tsx"), { f: "hooks.js", src: fs.readFileSync(path.join(ROOT, "hooks.js"), "utf8") }];
  const used = files.filter(({ src }) => /useLayoutEffect\(/.test(src));
  assert.ok(used.length >= 4, "nothing was read");
  assert.deepEqual(used.filter(({ f, src }) => !src.includes(SAFE[f.split(".").pop()]) || /React\.useLayoutEffect\(/.test(src)).map(({ f }) => f), []);
});
