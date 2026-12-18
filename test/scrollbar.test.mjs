import test from "node:test";
import assert from "node:assert/strict";
import { ROOT } from "./_root.mjs";
import { compile } from "../scripts/lib/tw.mjs";
import { decls } from "./_css.mjs";

/* `scrollbar-subtle` as Tailwind emits it (nested, as it ships): Firefox keeps the thin,
   coloured bar; where ::-webkit-scrollbar exists the standard properties reset to auto
   (Chromium ignores the pseudo-elements otherwise) and the bar is a 6px rounded thumb with
   no arrow buttons, on a fine pointer only (a phone keeps its 0px overlay). */
const out = await compile(ROOT, ["scrollbar-subtle"]);
const start = out.indexOf(".scrollbar-subtle {");
const util = out.slice(start);
const at = util.indexOf("@supports selector(::-webkit-scrollbar) {\n      @media (pointer: fine) {");
/** Declarations of the nested rule `sel {` found after `from` in the utility. */
const body = (sel, from = 0) => {
  const i = util.indexOf(sel + " {", from);
  assert.ok(i >= 0, `${sel} is missing from the compiled utility`);
  const open = util.indexOf("{", i) + 1;
  return decls(util.slice(open, util.slice(open).search(/[{}]/) + open));
};

test("scrollbar-subtle: Firefox path is thin with the subtle thumb", () => {
  assert.ok(start >= 0, "the utility compiles");
  const base = body(".scrollbar-subtle");
  assert.equal(base["scrollbar-width"], "thin");
  assert.equal(base["scrollbar-color"], "var(--scrollbar-subtle) transparent");
  assert.equal(body("&:hover, &:focus-within")["scrollbar-color"], "var(--scrollbar) transparent");
});

test("scrollbar-subtle: the webkit path resets to auto and draws a 6px rounded thumb, no buttons", () => {
  assert.ok(at > 0, "an @supports selector(::-webkit-scrollbar) block with @media (pointer: fine) inside the utility: a touch device keeps its native overlay");
  const reset = body("&, &:hover, &:focus-within", at);
  assert.deepEqual([reset["scrollbar-width"], reset["scrollbar-color"]], ["auto", "auto"]);
  const bar = body("&::-webkit-scrollbar", at);
  assert.deepEqual([bar.width, bar.height], ["6px", "6px"]);
  assert.equal(body("&::-webkit-scrollbar-button", at).display, "none");
  const thumb = body("&::-webkit-scrollbar-thumb", at);
  assert.equal(thumb.background, "var(--scrollbar-subtle)");
  assert.equal(thumb["border-radius"], "9999px");
  assert.equal(body("&:is(:hover, :focus-within)::-webkit-scrollbar-thumb", at).background, "var(--scrollbar)");
});
