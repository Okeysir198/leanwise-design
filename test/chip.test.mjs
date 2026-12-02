import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./_root.mjs";
import { marketingRules, decls } from "./_css.mjs";
import { splitRules, stripComments } from "../scripts/lib/css.mjs";

// A marketing status chip must wrap a long label (a translated status) instead of
// clipping it the way a stock Badge (h-5, overflow-hidden, whitespace-nowrap) does,
// while a one-line chip keeps Badge's 20px box.
const rules = marketingRules();
const rule = (sel) => {
  const r = rules.find((x) => x.selector === sel);
  assert.ok(r, `${sel} is missing from marketing.css`);
  return decls(r.directBody);
};
const px = (v) => {
  const m = /^(-?[\d.]+)(px|rem)$/.exec(v.trim());
  assert.ok(m, `${v} is not a px/rem length`);
  return m[2] === "rem" ? Number(m[1]) * 16 : Number(m[1]);
};

test(".lw-chip wraps instead of clipping", () => {
  const d = rule(".lw-chip");
  assert.equal(d["white-space"], "normal");
  assert.equal(d.overflow, "visible");
  assert.equal(d.height, "auto", "a fixed height clips the second line");
  assert.match(d["overflow-wrap"] ?? "", /anywhere|break-word/, "an unbroken word still escapes the card");
});

test("a one-line chip keeps the stock Badge's 20px box", () => {
  const d = rule(".lw-chip");
  const [padBlock] = d.padding.split(/\s+/);
  const border = px(d.border.split(/\s+/)[0]);
  const box = px(d["line-height"]) + 2 * px(padBlock) + 2 * border;
  assert.equal(box, 20, `line-height + padding + border is ${box}px`);
  assert.equal(px(d["min-height"]), 20);
});

test("the shrink cap is in :where() so any unlayered consumer rule beats it", () => {
  const d = rule(":where(.lw-chip)");
  assert.equal(d["max-inline-size"], "100%");
  assert.equal(d["min-inline-size"], "0");
  assert.equal(d["flex-shrink"], "1", "a Badge's shrink-0 would hold the chip at its one-line width");
  const plain = rule(".lw-chip");
  for (const p of ["max-inline-size", "min-inline-size", "flex-shrink"]) assert.ok(!(p in plain), `${p} is outside :where()`);
});

test("every tone is a soft status trio that theme.css defines in both themes", () => {
  const theme = splitRules(stripComments(read("theme.css")));
  const scope = (sel) => theme.filter((r) => r.selector === sel && !r.atRule).map((r) => r.directBody).join(";");
  const scopes = { light: scope(":root"), dark: scope(".dark") };
  for (const [name, body] of Object.entries(scopes)) assert.ok(body.length > 100, `no ${name} scope in theme.css`);
  for (const tone of ["success", "warning", "danger", "info", "neutral"]) {
    const d = rule(`.lw-chip[data-tone="${tone}"]`);
    for (const p of ["--chip-bg", "--chip-fg", "--chip-border"]) {
      const v = /^var\((--[\w-]+)\)$/.exec(d[p] ?? "");
      assert.ok(v, `${tone}: ${p} is not a single theme role`);
      for (const [name, body] of Object.entries(scopes)) {
        assert.match(body, new RegExp(`${v[1]}\\s*:`), `${tone}: ${v[1]} is not defined in the ${name} theme`);
      }
    }
  }
});
