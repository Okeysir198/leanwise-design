import { test } from "node:test";
import assert from "node:assert/strict";
import { transformCss } from "@shadcn/registry/internal/updaters/update-css";
import { compile, selectorOf } from "../scripts/lib/tw.mjs";
import { splitRules, stripComments } from "../scripts/lib/css.mjs";
import { ROOT, read } from "./_root.mjs";
import { decls } from "./_css.mjs";

const INKS = { "--muted-foreground": "var(--selected-muted-foreground)", "--primary-ink": "var(--selected-link)" };
const LINK = "var(--primary-ink, var(--primary))";
const css = stripComments(await compile(ROOT, ["bg-selected", "data-[state=selected]:bg-selected", "text-primary", "bg-primary", "hover:bg-row-hover", "dark:bg-input/30", "dark:hover:bg-input/50"]));
const of = (sel) => Object.assign({}, ...splitRules(css).filter((r) => r.selector.startsWith(sel)).map((r) => decls(r.body)));

test("bg-selected brings its muted and link inks, under a variant too", () => {
  for (const cls of ["bg-selected", "data-[state=selected]:bg-selected"]) {
    const d = of(selectorOf(cls));
    assert.equal(d["background-color"], "var(--selected)", cls);
    for (const [k, v] of Object.entries(INKS)) assert.equal(d[k], v, `${cls} ${k}`);
  }
  assert.deepEqual(of(".hover\\:bg-row-hover"), { "background-color": "var(--row-hover)", "--primary-ink": INKS["--primary-ink"] }, "a hovered row brings the link ink");
});

test("a field in dark brings a stronger muted ink for its placeholder, a button there does not", () => {
  const ink = (part) => splitRules(css).filter((r) => r.selector.includes(part)).map((r) => [r.selector, decls(r.body)["--muted-foreground"]]).filter(([, v]) => v);
  const [[sel, rest], ...more] = ink(".dark\\:bg-input\\/30");
  assert.equal(rest, "var(--selected-muted-foreground)");
  assert.equal(more.length, 0);
  assert.match(sel, /:not\(\.group\\\/button\)/);
  assert.equal(ink("bg-input\\/50")[0]?.[1], "var(--foreground)");
});

test("only the text reads the link ink: a primary fill keeps --primary", () => {
  assert.equal(of(".text-primary").color, LINK);
  assert.equal(of(".bg-primary")["background-color"], "var(--primary)");
});

test("a dark panel inside a light selected row drops the light link ink", () => {
  const reset = splitRules(css).filter((r) => r.selector === ".dark" && decls(r.body)["--primary-ink"] === "initial");
  assert.equal(reset.length, 1);
  assert.match(reset[0].atRule, /@layer base/);
});

test("the registry carries the same inks as theme.css", async () => {
  const item = JSON.parse(read("r/leanwise-base.json"));
  assert.equal(item.cssVars.theme["text-color-primary"], LINK);
  assert.deepEqual(item.css["@layer base"][".dark"], { "--primary-ink": "initial" });
  const cli = splitRules(stripComments(await transformCss("", item.css)));
  const utility = (name) => decls(cli.find((r) => `${r.atRule} ${r.selector}`.includes(`@utility ${name}`))?.body ?? "");
  assert.deepEqual(utility("bg-selected"), INKS);
  assert.deepEqual(utility("bg-row-hover"), { "--primary-ink": INKS["--primary-ink"] });
});
