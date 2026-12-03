import { test } from "node:test";
import assert from "node:assert/strict";
import { marketingRules, splitSelectorList, decls } from "./_css.mjs";

// A fit-to-line title sizes by its container (cqi), never wraps a line, and the container
// holding it is a size container: without one, cqi falls back to the viewport and the
// title overflows by the container's padding.
const rule = (sel, at) => marketingRules().find((r) => (at ? r.atRule.includes(at) : !r.atRule) && splitSelectorList(r.selector).includes(sel));

test("lw-display-fit sizes by the container from 40rem, capped, with a usable default", () => {
  const d = decls(rule(".lw-display-fit", "@container (min-width: 40rem)")?.body ?? "");
  assert.equal(d["font-size"], "min(var(--fit-max, 4.5rem), calc(100cqi / var(--fit-em, 1)))");
  assert.equal(d["white-space"], "nowrap", "a fitted line can wrap into a third");
});

test("the .lw-container holding a fit title is an inline-size container", () => {
  assert.equal(decls(rule(".lw-container:has(> .lw-display-fit)")?.body ?? "")["container-type"], "inline-size");
});

test("below 40rem a fit title is the plain display size and wraps", () => {
  assert.equal(rule(".lw-display-fit"), undefined, "an unconditional .lw-display-fit rule fits (and unwraps) phones too");
});
