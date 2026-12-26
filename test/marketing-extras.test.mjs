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
  assert.match(rule(".lw-card-lit:hover .lw-lit-icon", "no-preference")["transform"], /scale/, "the icon grows under reduced motion");
  assert.equal(rule(".lw-card-lit.is-static::after")["content"], "none", "a static lit card still shows the spotlight");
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
  assert.equal(rule(".lw-form-calm")["--calm-field"], "var(--card)");
  assert.equal(rule(".dark .lw-form-calm")["--calm-field"], "var(--background)");
  const css = read("marketing.css");
  const calm = css.split("\n").filter((l) => l.includes(".lw-form-calm") && /\{[^}]*(background-color|border-color|height)/.test(l));
  assert.ok(calm.length >= 3, "the calm field rules are missing");
  for (const line of calm) assert.match(line, /^:where\(/, `a calm rule has specificity and would beat the theme's error override: ${line}`);
  for (const line of calm.filter((l) => /border-color: var\(--border\)/.test(l))) {
    assert.match(line, /:not\((:has\()?\[aria-invalid="true"\], :focus-visible, :disabled\)/, `the calm border reaches an invalid, focused or disabled field: ${line}`);
  }
  for (const line of calm.filter((l) => /background-color: var\(--calm-field\)/.test(l))) assert.match(line, /:not\((:has\()?:disabled\)/, `the calm fill hides the disabled state: ${line}`);
});

test("a stock input group inside a calm form is one calm field", () => {
  const css = read("marketing.css");
  const line = (needle) => css.split("\n").find((l) => l.startsWith(":where(") && l.includes(needle)) ?? "";
  const group = '.lw-form-calm [data-slot="input-group"]';
  assert.match(line(group + ':not(:has(> [data-align^="block-"]'), /height: 2\.75rem/, "the group keeps h-8 while its input is 44px");
  assert.match(line(group + ":not(:has(:disabled))"), /background-color: var\(--calm-field\)/, "the addon area shows another fill than the input");
  assert.match(line(".dark " + group), /border-color: var\(--border\)/, "the group keeps border-input in dark");
  const control = line('.lw-form-calm [data-slot="input-group-control"]');
  for (const decl of ["height: auto", "background-color: transparent", "border-color: transparent"]) assert.ok(control.includes(decl), `the group's control lacks ${decl}`);
  assert.ok(css.indexOf(control) > css.indexOf(".lw-form-calm :is(input"), "the control rule comes before the calm input rules, which then win at equal specificity");
});

test("the settle is scale only, never a fade", () => {
  assert.equal(rule(".lw-settle", "prefers-reduced-motion: no-preference")["animation-timeline"], "view()");
  const at = read("marketing.css").indexOf("@keyframes lwSettle");
  const kf = read("marketing.css").slice(at, read("marketing.css").indexOf("\n", at));
  assert.match(kf, /scale\(0\.95\)/);
  assert.ok(!/opacity/.test(kf), "the settle fades: a figure at the fold would fail contrast");
});

test("an interactive logo rail lights a mark under a mouse; it grows only without reduced motion", () => {
  assert.equal(rule(".lw-logo-rail.is-interactive .lw-logo-item:hover", "pointer: fine")["opacity"], "1");
  assert.match(rule(".lw-logo-rail.is-interactive .lw-logo-item", "no-preference")["transition"], /transform/, "the logo transition runs under reduced motion");
  assert.match(rule(".lw-logo-rail.is-interactive .lw-logo-item:hover", "no-preference")["transform"], /scale/);
});

test("the brand name: logo colours, hidden below 360px, one mark per theme", () => {
  assert.equal(rule(".lw-site-brand-name")["display"], undefined, "a screen reader finds the name at every width");
  assert.equal(rule(".lw-site-brand-name", "max-width: 359.98px")["clip-path"], "inset(50%)");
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
  assert.match(js, /closest\?\.\("\.lw-card-lit:not\(\.is-static\)"\)/);
  assert.match(js, /el\.dataset\.n = `\$\{COUNT_FORMAT\.format/, "the count renders through React each frame");
  assert.ok(!/useState\(value\)/.test(js), "the count holds its value in React state");
  assert.match(js, /prefers-reduced-motion: reduce/, "the count runs under reduced motion");
});
