/* Sabotage proofs: each check goes red on the fault it exists to catch. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as palette from "../src/palette.mjs";
import { checkContrast } from "../scripts/lib/contrast.mjs";
import { HOVER_FILL } from "../scripts/lib/theme.mjs";
import { ctaConfig, ctaLines, lint, statusButtons } from "../scripts/lib/lint.mjs";
import { actionsIn, actionLint, runActionLint } from "../scripts/lib/action-lint.mjs";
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

test("lint: a button that looks like a badge", () => {
  for (const [src, want] of [
    ['<Button variant="outline" className="bg-warning-soft text-warning-soft-foreground" />', [[1, "bg-warning-soft"]]],
    ['<Button\n  onClick={() => go()}\n  className={cn("h-10", ok && "bg-warning")}\n/>', [[3, "bg-warning"]]],
    ['<Button title="a > b" className="bg-success-soft" />', [[1, "bg-success-soft"]]],
    ['<Button className="hover:bg-warning/20 bg-cta" />', []],
    ['<Button className="bg-warning-border" />', []],
    ['<Button className="bg-success text-success-foreground" />', []],
    ['<Button>Send<Badge className="bg-warning-soft" /></Button>', []],
    ['<Button icon={<i className="bg-warning" />} />', []],
    ['<Button icon={<CheckIcon />} className="bg-warning-soft" />', [[1, "bg-warning-soft"]]],
    ['<Button onClick={() => set(new Set<string>())} disabled={i <n} className={"bg-warning"}>', [[1, "bg-warning"]]],
    ['<Button onClick={() => { /* don\'t */ go() }}>Go</Button>\nconst tone = cond ? "bg-warning" : ""', []],
    ['<Button // it\'s late\n  className="bg-info-soft">', [[2, "bg-info-soft"]]],
    ['<ButtonGroup className="bg-warning-soft" />', []],
  ]) assert.deepEqual(statusButtons(src), want, src);
  const dir = mkdtempSync(join(tmpdir(), "lw-status-"));
  try {
    writeFileSync(join(dir, "a.tsx"), '<Button className="bg-warning-soft" />\n');
    assert.match(lint([dir], dir).problems.join(), /a\.tsx:1 {2}\[status-button\]/);
  } finally { rmSync(dir, { recursive: true }); }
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

/* One line of markup per case; the buttons of `left` start at the left, those of `placed` do not. */
const LEFT = {
  "a row under the fields of a form": `<form className="grid gap-4"><Field /><div className="flex gap-2"><Button variant="outline">Cancel</Button><Button>Save</Button></div></form>`,
  "the last thing in a card": `<Card><CardContent><p>Text</p><Button>Open</Button></CardContent></Card>`,
  "alone in a block after a list": `<section><ul /><div className="pt-2"><Button>Add</Button></div></section>`,
  "in a column that starts at the left": `<div className="flex flex-col items-start gap-2"><p /><Button>Retry</Button></div>`,
  "sent to the left of a column": `<div className="flex flex-col gap-2"><p /><Button className="self-start">Add</Button></div>`,
  "sent to the left of a grid": `<form className="grid gap-4"><Field /><Button className="justify-self-start">Save</Button></form>`,
  "a grid that sends all to the left": `<form className="grid justify-items-start gap-4"><Field /><Button>Save</Button></form>`,
  "full width on a phone only": `<form><Field /><Button className="w-full sm:w-auto">Save</Button></form>`,
  "set right on a computer only": `<form><Field /><div className="flex gap-2 sm:justify-end"><Button>Save</Button></div></form>`,
  "a full-width row": `<form><Field /><div className="flex w-full gap-2"><Button>Save</Button></div></form>`,
  "alone in a row that parts its ends": `<form><Field /><div className="flex justify-between"><Button>Save</Button></div></form>`,
  "the end of a reversed row": `<form><Field /><div className="flex flex-row-reverse justify-end"><Button>Save</Button></div></form>`,
  "a footer with a layout of its own": `<CardFooter className="justify-start"><Button>Save</Button></CardFooter>`,
  "a footer as a column": `<CardFooter className="flex-col items-start"><Button>Save</Button></CardFooter>`,
  "after what shows only sometimes": `<form><Field /><div className="flex gap-2">{busy && <Spinner />}{error ? <p>{error}</p> : null}<Button>Save</Button></div></form>`,
  "a size under a condition": `<form><Field /><div className="flex gap-2"><Button size={a ? "icon" : "sm"} variant={v ? "link" : "outline"}>Save</Button></div></form>`,
  "a dialog's trigger in a cell": `<TableCell><AlertDialog><AlertDialogTrigger asChild><Button>Delete</Button></AlertDialogTrigger><AlertDialogContent /></AlertDialog></TableCell>`,
  "a row that fills a cell set right": `<TableCell className="text-right"><div className="flex gap-2"><Button>Edit</Button></div></TableCell>`,
  "a tool pushed away from the others": `<DialogFooter><Button className="sm:mr-auto">Test</Button><Button>Save</Button></DialogFooter>`,
  "a row that fills a centred card": `<Card className="text-center"><CardContent><p /><div className="flex gap-2"><Button>Save</Button></div></CardContent></Card>`,
  "turned back to the left": `<div className="text-center"><div className="text-left"><p /><Button>Save</Button></div></div>`,
  "a tool pushed away in a row set right": `<div className="flex justify-end gap-2"><Button variant="outline" className="mr-auto">Test</Button><Button>Save</Button></div>`,
  "sent to the left at the end of a component": `<><p /><Button className="self-start">Add</Button></>`,
  "a wrapper in a card's footer": `<CardFooter><div className="flex gap-2"><Button>Save</Button></div></CardFooter>`,
  "a table's cell": `<TableRow><TableCell>Name</TableCell><TableCell><Button>Edit</Button></TableCell></TableRow>`,
  "a horizontal field": `<FieldGroup><Field orientation="horizontal"><Button type="submit">Save</Button></Field></FieldGroup>`,
  "a row in a grid of one column": `<div className="grid gap-4"><p /><div className="flex gap-2"><Button>Save</Button></div></div>`,
  "sent to the left in a place that is not known": `<Panel><Button className={cn("self-start", TOUCH)}>Add</Button></Panel>`,
  "a row named in the file": `<form><Field /><div className={cn(ROW, "mt-2")}><Button>Save</Button></div></form>`,
  "under a span that is a block": `<form><div><span className="block">3 selected</span><Button>Clear</Button></div></form>`,
  "after a comment": `<form><Field /><div className="flex gap-2">{/* note */}<Button>Save</Button></div></form>`,
  "after a space": `<form><Field />{" "}<Button>Save</Button></form>`,
  "a trigger, under a condition": `<form><Field />{on ? <AlertDialogTrigger asChild><Button>Delete</Button></AlertDialogTrigger> : null}</form>`,
  "classes in a call": `<form><Field /><div className={cn("flex gap-2", on && "pt-2")}><Button>Save</Button></div></form>`,
};
const PLACED = {
  "set right": `<form><Field /><div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button variant="outline">Cancel</Button><Button>Save</Button></div></form>`,
  "set right by an element further out": `<header className="x"><div className="flex items-center justify-between"><h1>T</h1><div className="flex gap-2"><Button>New</Button></div></div></header>`,
  "pushed right": `<form><Field /><div className="flex gap-2"><Input /><Button className="ml-auto">New</Button></div></form>`,
  "stock footers": `<div><p /><DialogFooter><Button>Save</Button></DialogFooter><CardFooter><Button>Save</Button></CardFooter></div>`,
  "delete at the far left": `<form><Field /><div className="flex gap-2"><Button variant="destructive" className="mr-auto">Delete</Button><Button variant="outline">Cancel</Button><Button>Save</Button></div></form>`,
  "reject at the far left": `<div className="flex justify-end gap-2"><Button variant="outline" className="mr-auto">Reject</Button><Button>Approve</Button></div>`,
  "a trigger in a footer": `<CardFooter><AlertDialog><AlertDialogTrigger asChild><Button>Delete</Button></AlertDialogTrigger><AlertDialogContent /></AlertDialog></CardFooter>`,
  "a trigger stretched by its column": `<form className="flex flex-col gap-2"><Field /><Tooltip><TooltipTrigger asChild><Button>Save</Button></TooltipTrigger></Tooltip></form>`,
  "a fragment in a column": `<form className="flex flex-col gap-2"><Field /><>{a}<Button>Save</Button></></form>`,
  "at the top of a row": `<div className="flex justify-between"><p /><Button className="self-start">Add</Button></div>`,
  "the start of a reversed row": `<form><Field /><div className="flex flex-row-reverse"><Button>Save</Button></div></form>`,
  "a column at the end of a row": `<div className="flex justify-between"><h1 /><div className="flex flex-col"><p /><div className="flex gap-2"><Button>New</Button></div></div></div>`,
  "after a translated text": `<form><Field /><p>{t("x")}{" "}<Button>Change</Button></p></form>`,
  "full width": `<form><Field /><Button className="w-full">Sign in</Button></form>`,
  "stretched by its column": `<form className="flex flex-col gap-2"><Field /><Button>Sign in</Button></form>`,
  "centred": `<div className="flex flex-col items-center"><p /><Button>Retry</Button></div>`,
  "a row in a column that ends at the right": `<div className="flex flex-col items-end"><p /><div className="flex gap-2"><Button>Save</Button></div></div>`,
  "a cell of a grid": `<div className="grid grid-cols-2"><p /><div className="flex gap-2"><Button>Save</Button></div></div>`,
  "a cell set right": `<TableRow><TableCell className="text-right"><Button>Edit</Button></TableCell></TableRow>`,
  "beside its field": `<form><Field /><div className="flex gap-2"><Input /><Button>Search</Button></div></form>`,
  "an icon, a picker, a way back, a link": `<form><Field /><Button size="icon-sm">x</Button><Button className="w-60 justify-start">Date</Button><Button variant="ghost"><ArrowLeftIcon />Back</Button><Button variant="link">More</Button></form>`,
  "choices made from data": `<section><p /><div className="flex gap-2">{all.map((a) => <Button key={a}>{a}</Button>)}</div></section>`,
  "a row named in the file, set right": `<form><Field /><div className={END}><Button>Save</Button></div></form>`,
  "centred by the text of an outer element": `<section className="text-center"><h1 /><div className="mt-6"><p /><Button>Start</Button></div></section>`,
  "in a block of a cell set right": `<TableCell className="text-right"><div><Button>Edit</Button></div></TableCell>`,
  "beside a text with a fallback": `<form><Field /><div className="flex gap-2">{name ?? "Untitled"}<Button>Edit</Button></div></form>`,
  "beside a field that may be there": `<form><Field /><div className="flex gap-2">{loading ? null : <Input />}<Button>Search</Button></div></form>`,
  "classes of a module, under a condition": `<form><Field /><div className={on ? styles.a : styles.b}><Button>Save</Button></div></form>`,
  "classes in a template": '<form><Field /><div className={`${styles.row} mt-2`}><Button>Save</Button></div></form>',
  "growing to fill its row": `<form><Field /><div className="flex gap-2"><Button className="flex-grow">Save</Button></div></form>`,
  "set right through a helper that is not known": `<form><Field /><Button className={buttonClass("ml-auto", on && "mt-2")}>Save</Button></form>`,
  "set right in the options of a helper": `<form><Field /><Button className={buttonVariants({ className: "ml-auto" })}>Save</Button></form>`,
  "centred by its content": `<form><Field /><div className="flex place-content-center"><Button>Save</Button></div></form>`,
  "one of two icon sizes": `<form><Field /><Button size={m === "x" ? "icon" : "icon-sm"}>x</Button></form>`,
  "delete in a wrapper at the far left": `<div className="flex justify-end gap-2"><div className="mr-auto"><Button variant="destructive">Delete</Button></div><Button>Save</Button></div>`,
  "pushed right by a space that stays": `<form><Field /><div className="flex justify-between">&nbsp;<Button>Save</Button></div></form>`,
  "after words in an element of their own": `<form><div><span>3 selected</span> <Button>Clear</Button></div></form>`,
  "not shown": `<form><Field /><Button className="hidden">Save</Button></form>`,
  "a row named elsewhere": `<form><Field /><div className={cn(ACTIONS, "mt-2")}><Button>Save</Button></div></form>`,
  "a row that is partly named elsewhere": `<form><Field /><div className={cn(BAR, "justify-end")}><Button>Save</Button></div></form>`,
  "a switch": `<form><Field /><div className="flex gap-1" role="group"><Button aria-pressed={on}>List</Button></div></form>`,
  "handed to a component": `<PageHeader actions={<div className="flex gap-2"><Button>New</Button></div>} />`,
  "in a component that is not known": `<section><p /><Toolbar><Button>New</Button></Toolbar></section>`,
};
test("action lint: finds the buttons that start at the left, and only those", () => {
  const sides = (markup) => actionsIn(`const ROW = "flex gap-2", END = "flex justify-end"; const A = () => (${markup});`).map((b) => b.left);
  assert.deepEqual(Object.keys(LEFT).filter((what) => !sides(LEFT[what]).some(Boolean)), [], "not found");
  assert.deepEqual(Object.keys(PLACED).filter((what) => sides(PLACED[what]).some(Boolean)), [], "found, but it is in its place");
  assert.deepEqual([...sides(LEFT["full width on a phone only"]), ...sides(LEFT["set right on a computer only"]), ...sides(LEFT["a full-width row"])], ["on a computer", "on a phone", "everywhere"]);
});

test("action lint: reads what TypeScript reads", () => {
  for (const code of ["class S { accessor n = 0 }", "abstract class S { abstract accessor n: number }", "@registry.scope('x').part class S { @observable accessor n = 0; constructor(@inject(A) private a: A) {} }",
    "import defer * as a from 'a';", "function f() { using a = b(); }", "enum E { A }", "const f = <T,>(x: T) => x satisfies T;", "declare module 'x' { export const a: string }", "export default @part class S {}", "import json from './a.json' with { type: 'json' };"])
    assert.equal(actionsIn(`${code}\nconst A = () => <form><Field /><Button>Save</Button></form>;`)[0]?.left, "everywhere", code);
});

test("action lint: the comment, the allowed number, stock files and an empty folder", () => {
  const dir = mkdtempSync(join(tmpdir(), "lw-actions-")), { log, error } = console;
  const row = (note = "") => `export const A = () => (\n  <form>\n    <Field />\n    ${note}\n    <Button>Add</Button>\n  </form>\n);\n`;
  try {
    console.log = console.error = () => {};
    mkdirSync(join(dir, "components/ui"), { recursive: true });
    writeFileSync(join(dir, "components/ui/stock.tsx"), row());
    assert.equal(runActionLint([dir]), 1, "a folder without buttons of its own passed");
    writeFileSync(join(dir, "ok.tsx"), row("{/* lw-actions: ok, a palette of tools */}"));
    assert.equal(runActionLint([dir]), 0);
    writeFileSync(join(dir, "a.tsx"), row());
    assert.deepEqual(actionLint([dir], { cwd: dir }), { wrong: [{ file: "a.tsx", line: 5, name: "<Button>Add</Button>", left: "everywhere" }], actions: 2, unread: [] });
    assert.deepEqual([runActionLint([dir]), runActionLint([dir, "--allow", "1"]), runActionLint([dir, "--alow", "1"]), runActionLint([])], [1, 0, 2, 2]);
    /* One file it cannot read stops no other, and is never a pass. */
    writeFileSync(join(dir, "0.jsx"), "type P = {| a: string |};\nconst A = <Button />;\n");
    const { wrong, unread } = actionLint([dir], { cwd: dir });
    assert.deepEqual([wrong.length, unread.map((u) => u.file), runActionLint([dir, "--allow", "1"])], [1, ["0.jsx"], 2]);
  } finally {
    Object.assign(console, { log, error });
    rmSync(dir, { recursive: true, force: true });
  }
});
