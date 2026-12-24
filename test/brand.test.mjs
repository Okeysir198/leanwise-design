import { test } from "node:test";
import assert from "node:assert/strict";
import { brandRamp, brandVars, clampedHex, isInBand, parseHex, contrast, rgbToOklch, oklchToRgb, toHex } from "../brand.js";
import { themes } from "../src/palette.mjs";
import { HOVER_FILL } from "../scripts/lib/theme.mjs";
import { toRgb } from "../scripts/lib/parse.mjs";

test("no usable colour returns {} so the theme applies unchanged", () => {
  assert.deepEqual(brandVars(null), {});
  assert.deepEqual(brandVars("nope"), {});
  assert.deepEqual(brandVars("#888888"), {}, "achromatic");
  assert.equal(brandRamp("#888888"), null);
});

test("oklch round-trips a hex", () => {
  for (const h of ["#0C727B", "#024576", "#FCB603"]) assert.equal(toHex(oklchToRgb(rgbToOklch(parseHex(h)))), h);
});

test("the LeanWise cyan is in band and paints itself", () => {
  assert.ok(isInBand("#0C727B"));
  assert.equal(clampedHex("#0C727B"), "#0C727B");
  const v = brandVars("#0C727B");
  assert.equal(v["--primary"], "#0C727B");
  assert.equal(v["--primary-foreground"], "#FFFFFF");
  assert.equal(v["--ring"], v["--primary"]);
  assert.equal(v["--brand-600"], "#0C727B");
});

test("lightness is clamped so primary ink clears AA in both schemes", () => {
  assert.ok(!isInBand("#CCF2FF"));
  for (const h of ["#CCF2FF", "#00FF00", "#FCB603", "#8A2BE2"]) {
    for (const s of ["light", "dark"]) {
      const v = brandVars(h, s);
      assert.ok(contrast(v["--primary"], v["--primary-foreground"]) >= 4.5, `${h} ${s}`);
    }
  }
});

test("the ramp has ten tiers, light to dark", () => {
  const r = brandRamp("#8A2BE2");
  const keys = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
  assert.deepEqual(Object.keys(r).map(Number), keys);
  const L = keys.map((k) => rgbToOklch(parseHex(r[k]))[0]);
  for (let i = 1; i < L.length; i++) assert.ok(L[i] < L[i - 1], `tier ${keys[i]}`);
});

test("a tenant never owns --accent, and emits only known vars", () => {
  const v = brandVars("#8A2BE2", "dark");
  for (const k of Object.keys(v)) {
    assert.match(k, /^--(brand-\d+|primary|primary-foreground|ring|sidebar-primary|sidebar-primary-foreground|sidebar-ring|chart-1|chart-1-foreground|primary-border|panel|panel-muted-foreground|panel-tile|selected-link)$/);
  }
});

test("a tenant's chart-1 ink stays readable on the page (>= 4.5:1)", () => {
  for (const hex of ["#8A2BE2", "#E4572E", "#2E8B57", "#1E90FF", "#FFD700"]) {
    const ink = brandVars(hex, "light")["--chart-1-foreground"];
    assert.ok(contrast(ink, "#FFFFFF") >= 4.5, `${hex}: ${ink} ${contrast(ink, "#FFFFFF").toFixed(2)}`);
  }
});

test("a tenant's solid surface carries its text, its hovered buttons and its hexagons, in every hue", () => {
  const mix = (a, pct, b) => a.map((c, i) => (pct / 100) * c + (1 - pct / 100) * b[i]);
  for (const scheme of ["light", "dark"]) for (const l of [0.4, 0.5, 0.6, 0.7]) for (const c of [0.03, 0.1, 0.18]) for (let h = 0; h < 360; h += 15) {
    const v = brandVars(toHex(oklchToRgb([l, c, h])), scheme), t = themes[scheme], at = `${scheme} ${l} ${c} ${h}`;
    const ink = toRgb(t["panel-foreground"]), panel = parseHex(v["--panel"]);
    if (scheme === "light") assert.ok(contrast(ink, mix(ink, HOVER_FILL.destructive, panel)) >= 4.5, `hovered button, ${at}`);
    assert.ok(contrast(v["--panel-muted-foreground"], panel) >= 4.5, `quiet ink, ${at}`);
    for (const [fill, floor] of [[v["--panel-tile"], 3], [toRgb(t.cta), 3], [toRgb(t["panel-alert"]), 1.5]]) assert.ok(contrast(fill, panel) >= floor, `a hexagon, ${at}`);
  }
});

test("a tenant's link and chart ink stay readable on every dark ground (>= 4.5:1)", () => {
  for (const hex of ["#8A2BE2", "#E4572E", "#2E8B57", "#1E90FF", "#FFD700"]) {
    const v = brandVars(hex, "dark");
    for (const s of ["background", "card", "popover"]) for (const ink of ["--primary", "--chart-1-foreground"])
      assert.ok(contrast(v[ink], toRgb(themes.dark[s])) >= 4.5, `${hex} ${ink} on ${s}: ${contrast(v[ink], toRgb(themes.dark[s])).toFixed(2)}`);
  }
});

test("the label of a tenant's outline button reads on every surface, in every hue (>= 4.5:1)", () => {
  for (const scheme of ["light", "dark"]) for (const l of [0.4, 0.55, 0.7]) for (const c of [0.05, 0.12, 0.2]) for (let h = 0; h < 360; h += 10) {
    const hex = toHex(oklchToRgb([l, c, h])), ink = brandVars(hex, scheme)["--primary"];
    for (const s of ["background", "card", "popover", "muted"]) {
      const r = contrast(ink, toRgb(themes[scheme][s]));
      assert.ok(r >= 4.5, `${hex} ${scheme} on ${s}: ${r.toFixed(2)}`);
    }
  }
});

test("a tenant's link stays readable on the selected ground (>= 4.5:1)", () => {
  for (const scheme of ["light", "dark"]) {
    const ground = toRgb(themes[scheme].selected);
    for (let h = 0; h < 360; h += 15) {
      const hex = toHex(oklchToRgb([0.5, 0.09, h]));
      const ink = brandVars(hex, scheme)["--selected-link"];
      assert.ok(contrast(ink, ground) >= 4.5, `${hex} ${scheme}: ${ink} ${contrast(ink, ground).toFixed(2)}`);
    }
  }
});
