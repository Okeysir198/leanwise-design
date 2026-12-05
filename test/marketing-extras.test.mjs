import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./_root.mjs";
import { rule, exactRule } from "./_css.mjs";

test("a lit card: static edge and glow, the spotlight only under a fine pointer", () => {
  assert.match(rule(".lw-card-lit")["background-image"], /radial-gradient/);
  assert.equal(rule(".lw-card-lit")["isolation"], "isolate", "the spotlight would paint over the card's text");
  assert.equal(exactRule(".lw-card-lit::after")["z-index"], "-1");
  assert.equal(exactRule(".lw-card-lit::after")["opacity"], "0", "the spotlight shows without a pointer");
  assert.match(exactRule(".lw-card-lit::after")["background"], /var\(--mx, 50%\) var\(--my, 0%\)/);
  assert.equal(rule(".lw-card-lit:hover::after", "pointer: fine")["opacity"], "1");
  assert.match(rule(".lw-card-lit:hover .lw-lit-icon", "pointer: fine")["transform"], /scale/);
});

test("the mist ground: a brand-50 mist in light, a quieter glow and lattice in dark", () => {
  assert.match(rule('.lw-page-ground[data-ground="mist"]')["background"], /var\(--brand-50\)/);
  assert.equal(rule(':is(.dark .lw-page-ground, .lw-page-ground.dark)[data-ground="mist"]::before')["opacity"], "0.5");
  assert.equal(rule(':is(.dark .lw-page-ground, .lw-page-ground.dark)[data-ground="mist"]')["--lattice-alpha"], "0.1");
});

test("a centred stat row: 2×2 on a phone, four with hairlines from 64rem", () => {
  assert.match(rule(".lw-stat-row.is-centered")["grid-template-columns"], /repeat\(2,/);
  assert.match(rule(".lw-stat-row.is-centered", "min-width: 64rem")["grid-template-columns"], /repeat\(4,/);
  assert.match(rule(".lw-stat-row.is-centered > * + *", "min-width: 64rem")["border-inline-start"], /var\(--border\)/);
});

test("calm form fields: card in light, page navy in dark, 44px controls", () => {
  const sel = '.lw-form-calm :is(input, textarea, select):not([type="checkbox"], [type="radio"])';
  assert.equal(rule(sel)["background-color"], "var(--card)");
  assert.equal(rule(`.dark ${sel}`)["background-color"], "var(--background)");
  assert.equal(rule('.lw-form-calm :is(input:not([type="checkbox"], [type="radio"]), select, button[type="submit"])')["height"], "2.75rem");
});

test("the settle is scale only, never a fade", () => {
  assert.equal(rule(".lw-settle", "prefers-reduced-motion: no-preference")["animation-timeline"], "view()");
  const kf = /@keyframes lwSettle\s*{([^}]*}[^}]*})/.exec(read("marketing.css"))?.[1] ?? "";
  assert.match(kf, /scale\(0\.95\)/);
  assert.ok(!/opacity/.test(kf), "the settle fades: a figure at the fold would fail contrast");
});

test("an interactive logo rail lights a mark under a mouse; it grows only without reduced motion", () => {
  assert.equal(rule(".lw-logo-rail.is-interactive .lw-logo-item:hover", "pointer: fine")["opacity"], "1");
  assert.match(rule(".lw-logo-rail.is-interactive .lw-logo-item:hover", "no-preference")["transform"], /scale/);
});

test("the brand name: logo colours, hidden below 360px, one mark per theme", () => {
  assert.equal(rule(".lw-site-brand-name")["display"], "none");
  assert.equal(rule(".lw-site-brand-name", "min-width: 360px")["display"], "inline");
  assert.match(rule(".lw-site-brand-name")["background"], /var\(--navy\), var\(--brand-500\)/);
  assert.equal(rule(".dark .lw-site-brand-name")["color"], "var(--primary)");
  assert.equal(rule(".dark .lw-site-brand img.is-ink")["display"], "none");
  assert.equal(rule(".dark .lw-site-brand img.is-ondark")["display"], "block");
});

test("the on-dark mark is generated and keeps its accessible name", () => {
  const svg = read("assets/logo-mark-ondark.svg");
  assert.match(svg, /role="img" aria-label="LeanWise AI"/);
  assert.match(svg, /#4FA8D8/);
  assert.ok(!svg.includes("#024576"), "the ink navy is left in the on-dark mark");
});

test("the hooks export the spotlight and the count", () => {
  const js = read("hooks.js");
  for (const name of ["useSpotlight", "useCountUp"]) {
    assert.match(js, new RegExp(`export function ${name}\\(`));
    assert.match(read("hooks.d.ts"), new RegExp(`export function ${name}`));
  }
  assert.match(js, /closest\?\.\("\.lw-card-lit"\)/);
  assert.match(js, /prefers-reduced-motion: reduce/, "the count runs under reduced motion");
});
