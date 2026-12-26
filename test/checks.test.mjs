/* Sabotage proofs: each check goes red on the fault it exists to catch. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as palette from "../src/palette.mjs";
import { checkContrast } from "../scripts/lib/contrast.mjs";
import { HOVER_FILL } from "../scripts/lib/theme.mjs";
import { ctaConfig, ctaLines, lint } from "../scripts/lib/lint.mjs";
import { runWordLint, textsIn, wordLint } from "../scripts/lib/word-lint.mjs";
import { buildTokensJson } from "../scripts/lib/tokens-json.mjs";
import { read } from "./_root.mjs";

const themeCss = read("theme.css");
const clone = () => structuredClone({ ANCHORS: palette.ANCHORS, ramp: palette.ramp, themes: palette.themes });
const run = (p, css = themeCss) => checkContrast({ ...p, themeCss: css });
const fails = (p, re, css) => {
  const { problems } = run(p, css);
  assert.ok(problems.some((m) => re.test(m)), `expected ${re} in:\n${problems.join("\n")}`);
};

test("contrast: the shipped palette is clean and non-vacuous", () => {
  const { problems, checked } = run(clone());
  assert.deepEqual(problems, []);
  assert.ok(checked >= 300);
});

test("contrast: sabotage goes red", () => {
  let p = clone(); p.themes.light["muted-foreground"] = "oklch(0.75 0.03 235)";
  fails(p, /light: --muted-foreground on --background/);
  p = clone(); p.themes.dark.input = "oklch(0.3 0.05 220)";
  fails(p, /dark: --input on --background .* \(< 3\)/);
  p = clone(); p.themes.dark["chart-2"] = p.themes.dark["chart-1"];
  fails(p, /chart-1\/chart-2 dE/);
  p = clone(); p.themes.light.accent = "oklch(0.95 0.05 140)";
  fails(p, /--accent .* off-brand/);
  p = clone(); p.themes.light.primary = "#0C727C";
  fails(p, /anchor cyan/);
  fails(clone(), /anchor amber .* theme\.css/, themeCss.replaceAll("#FCB603", "#FCB604"));
  p = clone(); p.themes.light["chart-3-foreground"] = p.themes.light["chart-3"];
  fails(p, /light: --chart-3-foreground on --background/);
  p = clone(); p.themes.dark["accent-border"] = p.themes.dark.accent;
  fails(p, /dark: --accent-border vs --accent/);
  p = clone(); p.themes.dark["selected-muted-foreground"] = "oklch(0.75 0.03 211)";
  fails(p, /dark: --selected-muted-foreground on --selected is 3\./);
  fails(p, /dark: --selected-muted-foreground on --input\/30@card is 3\./);
  for (const t of ["light", "dark"]) {
    p = clone(); p.themes[t]["selected-link"] = t === "light" ? "oklch(0.55 0.08 205)" : "oklch(0.7 0.09 205)";
    fails(p, new RegExp(`${t}: --selected-link on --selected `));
  }
  p = clone(); p.themes.light.panel = "oklch(0.62 0.1 205)";
  fails(p, /light: --panel-foreground on --panel /);
  fails(p, /light: --panel on --panel-foreground\/90@panel/);
  p = clone(); p.themes.dark["panel-tile"] = p.themes.dark.panel;
  fails(p, /dark: --panel-tile vs --panel/);
  p = clone(); delete p.themes.dark.info;
  fails(p, /dark: role --info is missing/);
});

/* Stock's own hover fills must stay red, or the override that replaces them proves nothing. */
test("contrast: the label of a hovered button is measured on its hover fill", () => {
  for (const [k, stock, re] of [
    ["destructive", 20, /light: --destructive on --destructive\/20@card/],
  ]) {
    const shipped = HOVER_FILL[k];
    try { HOVER_FILL[k] = stock; fails(clone(), re); } finally { HOVER_FILL[k] = shipped; }
  }
});

test("contrast: a hovered primary, amber, secondary and panel button is measured", () => {
  let p = clone(); p.themes.light.foreground = "oklch(1 0 0)";
  fails(p, /light: --primary-foreground on --primary\/84@foreground/);
  p = clone(); p.themes.light["cta-foreground"] = "#0C727B";
  fails(p, /light: --cta-foreground on --black\/6@cta/);
  p = clone(); p.themes.light["panel-tile"] = "oklch(0.7 0.09 198)";
  fails(p, /light: --secondary-foreground on --primary\/8@panel-tile/);
  p = clone(); p.themes.dark["destructive-soft"] = "oklch(0.6 0.12 25)";
  fails(p, /dark: --destructive on --destructive-soft /);
  p = clone(); p.themes.dark.accent = "oklch(0.6 0.066 225)";
  fails(p, /dark: --secondary-foreground on --foreground\/5@primary\/18@accent/);
});

test("contrast: the extended chart ramp and the syntax roles are required", () => {
  let p = clone(); delete p.themes.light["chart-9"];
  fails(p, /light: role --chart-9 is missing/);
  p = clone(); for (const t of Object.values(p.themes)) delete t["chart-12"];
  fails(p, /expected chart-6\.\.12/);
  p = clone(); for (const t of Object.values(p.themes)) delete t["syntax-string"];
  fails(p, /expected syntax-\* roles/);
  p = clone(); p.themes.dark["syntax-keyword"] = "oklch(0.45 0.1 11)";
  fails(p, /dark: --syntax-keyword on --muted .* \(< 4\.5\)/);
  p = clone(); p.themes.light["syntax-string"] = "oklch(0.52 0.13 78)";
  fails(p, /light: syntax-keyword\/syntax-string dE/);
  p = clone(); p.themes.light["syntax-number"] = "oklch(0.9 0.05 25)";
  fails(p, /light: --syntax-number on --muted .* \(< 4\.5\)/);
});

test("contrast: the film accents hold their floors on the fixed dark ground", () => {
  let p = clone(); p.themes.dark["film-accent-2"] = "oklch(0.6 0.11 216)";
  fails(p, /dark: --film-accent-2 on --card .* \(< 4\.5\)/);
  p = clone(); p.themes.dark["film-accent-1-soft"] = "oklch(0.6 0.06 194)";
  fails(p, /dark: --film-accent-1 on --film-accent-1-soft .* \(< 4\.5\)/);
  p = clone(); p.themes.dark["film-accent-3-border"] = p.themes.dark.card;
  fails(p, /dark: --film-accent-3-border on --card .* \(< 3\)/);
  p = clone(); p.themes.light["film-accent-1-border"] = p.themes.light["film-accent-1-soft"];
  fails(p, /light: --film-accent-1-border on --film-accent-1-soft .* \(< 3\)/);
  p = clone(); for (const t of Object.values(p.themes)) for (const s of ["-soft", "-border"]) for (const n of [1, 2, 3, 4]) delete t[`film-accent-${n}${s}`];
  fails(p, /expected film-accent-1\.\.4 each with -soft and -border/);
});

test("lint: catches each rule, passes clean source, refuses nothing", () => {
  const dir = mkdtempSync(join(tmpdir(), "lw-lint-"));
  try {
    writeFileSync(join(dir, "ok.tsx"), 'export const A = () => <Button className="bg-primary text-primary-foreground w-[var(--sidebar-width)] h-[var(--radix-select-trigger-height)]" variant="cta" />;\n');
    assert.deepEqual(lint([dir]).problems, []);
    writeFileSync(join(dir, "bad.tsx"), [
      'const a = "#0c727b";',
      '<div className="bg-blue-500 text-emerald-600" />',
      '<div className="bg-[var(--primary)]" />',
      '<Button variant="cta" /><Button variant="cta" />',
    ].join("\n"));
    const ids = lint([dir]).problems.map((m) => m.match(/\[([\w-]+)\]/)[1]);
    for (const id of ["raw-hex", "palette-class", "arbitrary-var", "multiple-cta"]) assert.ok(ids.includes(id), id);
    assert.equal(lint([dir]).files, 2);
    rmSync(join(dir, "bad.tsx"));
    // Stock shadcn under components/ui/: the colour rules skip it, the stray "cn" import does not.
    const ui = join(dir, "components", "ui");
    mkdirSync(ui, { recursive: true });
    writeFileSync(join(ui, "button.tsx"), 'import { cn } from "@/lib/utils"\nconst s = "hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]"\n');
    assert.deepEqual(lint([dir], dir).problems, [], "stock components/ui is judged by the colour rules");
    writeFileSync(join(ui, "button.tsx"), 'import { cn } from "cn"\n');
    writeFileSync(join(dir, "app.tsx"), 'import { cn } from "cn"\nconst s = "bg-[var(--secondary)]"\n');
    const got = lint([dir], dir).problems.map((m) => m.replace(/\\/g, "/").match(/^(\S+?):\d+\s+\[([\w-]+)\]/).slice(1).join(" ")).sort();
    assert.deepEqual(got, ["app.tsx arbitrary-var", "app.tsx cn-import", "components/ui/button.tsx cn-import"], "stock or app file misjudged");
    const cnHits = (text) => {
      mkdirSync(join(dir, "node_modules", "cn"), { recursive: true });
      writeFileSync(join(dir, "node_modules", "cn", "package.json"), text);
      return lint([dir], dir).problems.filter((p) => p.includes("[cn-import]")).length;
    };
    const own = JSON.stringify({ name: "cn", repository: "shadcn-ui/cn" });
    assert.equal(cnHits(own), 2, "a cn hoisted for shadcn passes undeclared");
    writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies: { cn: "^0.4.0" } }));
    for (const own of [{ type: "git", url: "git+https://github.com/shadcn-ui/cn.git", directory: "packages/cn" }, "github:shadcn-ui/cn", "shadcn-ui/cn"])
      assert.equal(cnHits(JSON.stringify({ name: "cn", repository: own })), 0, `shadcn's own cn is reported: ${JSON.stringify(own)}`);
    for (const other of [{ url: "git://github.com/rumpl/cn.git" }, { url: "https://github.com/evil/shadcn-ui/cn" }, { url: "https://github.com/shadcn-ui/cn-x" }, undefined])
      assert.equal(cnHits(JSON.stringify({ name: "cn", repository: other })), 2, `an unrelated cn passes: ${JSON.stringify(other)}`);
    assert.equal(cnHits("{"), 2, "an unreadable cn passes");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("tokens.json is DTCG, resolved to hex, anchors exact", () => {
  const t = JSON.parse(buildTokensJson());
  assert.equal(t.anchor.cyan.$value, "#0C727B");
  assert.equal(t.light.cta.$value, "#FCB603");
  for (const g of ["light", "dark"]) for (const v of Object.values(t[g])) assert.match(v.$value, /^#[0-9A-F]{6}$/);
});

test("every check subcommand is wired into an npm script", () => {
  const pkg = JSON.parse(read("package.json"));
  const all = Object.values(pkg.scripts).join(" ");
  for (const c of ["lint", "contrast", "presence", "a11y", "rendered", "visual", "pack"]) assert.match(all, new RegExp(`check\\.mjs ${c}\\b`), c);
});

test("lint: every way of writing the amber CTA counts", () => {
  assert.deepEqual(ctaLines('<Button variant="cta" />'), [1]);
  assert.deepEqual(ctaLines("<Button variant={'cta'} />"), [1]);
  assert.deepEqual(ctaLines("<Button\n  variant={demo ? 'cta' : `brand`}\n/>"), [2]);
  assert.deepEqual(ctaLines("<B variant={x ? (y ? 'cta' : 'brand') : \"cta\"} />"), [1], "one attribute is one CTA");
  assert.deepEqual(ctaLines('<B variant={l === "}" ? "cta" : "outline"} />'), [1], "a brace in a string ended the scan");
  assert.deepEqual(ctaLines('type P = { variant: "cta" | "outline" }'), [], "a type is not a CTA");
  assert.deepEqual(ctaLines('<Button variant="brand" className="cta" />\nconst cta = "cta";'), [], "a cta outside a variant counts");
});

test("lint: ctaFiles lists the only files that may use the amber CTA", () => {
  const dir = mkdtempSync(join(tmpdir(), "lw-cta-"));
  try {
    mkdirSync(join(dir, "src"));
    writeFileSync(join(dir, "src", "demo.tsx"), '<Button variant="cta" />\n<Button variant={a ? "cta" : "brand"} />\n');
    writeFileSync(join(dir, "src", "page.tsx"), '<Button variant={a ? "cta" : "brand"} />\n');
    const ids = (o) => lint([join(dir, "src")], dir, o).problems.map((m) => m.replace(/\\/g, "/").match(/^(\S+?)(?::\d+)?\s+\[([\w-]+)\]/).slice(1).join(" "));
    assert.deepEqual(ids(), ["src/demo.tsx multiple-cta"], "the default is not one per file");
    assert.deepEqual(ids({ ctaFiles: ["src/demo.tsx"] }), ["src/page.tsx cta-outside"]);
    assert.deepEqual(ids({ ctaFiles: ["./src/demo.tsx", "src/page.tsx"] }), []);
    assert.deepEqual(ids({ ctaFiles: ["src/demo.tsx", "src/page.tsx", "src/gone.tsx"] }), ["src/gone.tsx cta-files"], "a stale entry passes");
    assert.deepEqual(ids({ ctaFiles: [join(dir, "src/demo.tsx"), "src"] }), ["src cta-files", "src/page.tsx cta-outside"], "a folder entry or an absolute path misjudged");
    writeFileSync(join(dir, "package.json"), JSON.stringify({ "lw-token-lint": { ctaFiles: ["src/demo.tsx"] } }));
    assert.deepEqual(ctaConfig(dir), ["src/demo.tsx"]);
    writeFileSync(join(dir, "package.json"), JSON.stringify({ "lw-token-lint": { ctaFiles: [] } }));
    assert.throws(() => ctaConfig(dir), /non-empty list/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("variants: current matches every aria-current token but false", () => {
  for (const file of ["theme.css", "theme-strict.css"]) {
    const css = read(file);
    assert.match(css, /@custom-variant current \(&\[aria-current\]:not\(\[aria-current="false"\]\)\);/, file);
  }
});

test("word lint: finds the texts a screen should not hold, and only those", () => {
  const dir = mkdtempSync(join(tmpdir(), "lw-words-"));
  const N = (n, first = "Bạn") => [first, ...Array(n - 1).fill("nhập")].join(" ") + ".";
  const said = (src) => textsIn(src).map((t) => t.text);
  try {
    writeFileSync(join(dir, "vi.ts"), [
      `export const vi = { ok: "${N(12)}", long: "${N(13)}", count: "{count} ${N(11)}",`,
      `  // "${N(20)}"`,
      "  /* lw-words: ok, the law asks for it */",
      `  legal: '${N(30)}',`,
      `  far: \`${N(15)}\` }`,
    ].join("\n"));
    writeFileSync(join(dir, "page.tsx"), `throw new Error("${N(20)}")\nexport const P = () => <p className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted dark:bg-card md:px-6 lg:px-8">\n  ${N(14)}\n</p>;\n`);
    writeFileSync(join(dir, "page.test.tsx"), `const t = "${N(40)}";`);
    const { long, texts } = wordLint([dir], { cwd: dir });
    assert.deepEqual(long.map((l) => `${l.file}:${l.line} ${l.n}`), ["vi.ts:5 15", "page.tsx:3 14", "vi.ts:1 13"]);
    assert.ok(texts >= 5);
    assert.deepEqual(said('const a = "https://example.com/a", b = "Open it."; // "No one reads this."'), ["Open it."]);
    assert.deepEqual(said('<path d="M10 20 L30 40 C1 2 3 4 5 6 7 8 9 10 11 12 13 14 Z" />; const f = (a) => a > 1 && b < 2'), []);
    /* One long text each, however it is written. */
    const rest = Array(13).fill("nhập").join(" ");
    for (const src of [
      `<p>Chào {name}, ${rest}.</p>`, `<p>Bạn ${rest} {user.name} nhé.</p>`, `<p>Don&apos;t ${rest}.</p>`, `<p>Press "Save" ${rest}.</p>`, `<p>Bạn ${rest}; hết.</p>`,
      `<p>\n  Bạn ${rest}{" "}\n  <a href="#x">Mở</a></p>`, `<p>Don't ${rest} the user's own.</p>`, `setError("Bạn ${rest}.")`,
      `s.replace(/'/g, x); const a = 'Bạn ${rest}.'`, "const r = /[`]/;\n" + `const a = \`Bạn ${rest}.\`, b = \`x\``, `<p>{ok ? "Bạn ${rest}." : null}</p>`,
      `<p><Icon size={4} /> Bạn ${rest}.</p>`, `<p>{a} / {b} Bạn ${rest}.</p>`, `<Icon\n  name={x}\n/> Bạn ${rest}.</p>`,
    ]) assert.equal(textsIn(src).filter((t) => t.text.split(" ").length > 12).length, 1, src);
    assert.equal(textsIn(`const m = new Map<string, number>()\nconst a = "Bạn ${rest}."\nconst b = x < 3`).find((t) => t.text.length > 40).text, `Bạn ${rest}.`);
    for (const src of [
      `throw new TypeError("Bạn ${rest}.")`, `console.warn("Bạn ${rest}.")`, 'const d = `M${ax} ${my}A${rx} ${ry} 0 0 1 ${bx} ${by} L${cx} ${cy} A${rx} ${ry} 0 0 1 ${dx} ${dy} Z`', `db.run("SELECT id, name, a, b, c, d, e, f, g FROM people WHERE id = ? ORDER BY name, id, a, b")`,
    ]) assert.deepEqual(textsIn(src).filter((t) => t.text.split(" ").length > 12), [], src);
    /* A big file of messages, and a word that is one long run of dots, take no time. */
    const at = performance.now();
    assert.equal(textsIn(JSON.stringify(Object.fromEntries(Array.from({ length: 20000 }, (_, i) => [`k${i}`, `Bạn nhập ${i}.`])), null, 1), false).length, 20000);
    textsIn(`const a = "${".".repeat(20000)}a-b", b = \`${"\\\\\`".repeat(50000)}\``);
    assert.ok(performance.now() - at < 2000, `${Math.round(performance.now() - at)}ms`);
    writeFileSync(join(dir, "law.jsx"), `<div>\n  {/* lw-words: ok */}\n  <p>\n    ${N(30)}\n  </p>\n</div>`);
    symlinkSync(join(dir, "gone"), join(dir, "broken.ts"));
    assert.equal(wordLint([dir], { cwd: dir }).long.length, 3, "an allowed text and a broken link change nothing");
    const log = console.log, error = console.error;
    const run = (...argv) => { console.log = console.error = () => {}; try { return runWordLint(argv); } finally { console.log = log; console.error = error; } };
    assert.equal(run(dir), 1);
    assert.equal(run(dir, "--allow", "2"), 1);
    assert.equal(run(dir, "--allow", "3"), 0);
    assert.equal(run(dir, "--max", "15"), 0);
    assert.equal(run(dir, "--alow", "3"), 2);
    assert.equal(run(join(dir, "none")), 2);
    mkdirSync(join(dir, "empty"));
    assert.equal(run(join(dir, "empty")), 1, "a wrong folder cannot pass");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
