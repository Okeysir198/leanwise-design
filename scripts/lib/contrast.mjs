/* The palette's contract, asserted from src/palette.mjs and the generated theme.css.
   Returns { problems, checked } — each assertion made counts toward `checked`. */
import { cr } from "./oklch.mjs";
import { toRgb, toOk, toHex, obj } from "./parse.mjs";
import { deltaE76, deltaE76Cvd } from "./color.mjs";
import { HOVER_FILL, PANEL_HOVER, SECONDARY_FILL, SOFT_HOVER, TABLE_BAND } from "./theme.mjs";

const SURFACES = ["background", "card", "popover", "muted", "secondary", "sidebar"];
/* Non-text UI (WCAG 1.4.11): control boundaries and the focus ring. */
const NON_TEXT = ["input", "ring", "sidebar-ring", "primary"];
const STATUS = /^(cta|warning|success|info|destructive|diff|review|panel-alert)(-|$)/
const CHART = /^chart-[1-5]$/;
const FILM = /^film-accent-\d+$/;
const FILM_SET = /^film-accent-\d+(-soft|-border)?$/;
/* Series 6..12 and the code colours: outside the brand hue band by design. */
const CHART_EXT = /^chart-(?:[6-9]|1[0-2])$/;
const SYNTAX = /^syntax-/;
/* Surfaces and states that must read as different from what they sit on or next to:
   [a, b, floor, onlyTheme?]. A card on the page, a selected row against hover, a scroll
   thumb on a card. Below these the two look the same and the state is invisible. */
export const SEPARATIONS = [
  ["border", "background", 1.25, "light"], ["card", "background", 1.12, "dark"],
  ["muted", "card", 1.08], ["muted", "background", 1.06],
  ["secondary", "card", 1.15],
  ["selected", "card", 1.25], ["selected", "row-hover", 1.1], ["selected", "muted", 1.12], ["row-hover", "card", 1.05],
  ["sidebar-accent", "sidebar", 1.2],
  ["scrollbar", "card", 1.9], ["scrollbar", "background", 1.9],
  ["scrollbar-subtle", "card", 1.25], ["scrollbar-subtle", "background", 1.25], ["scrollbar", "scrollbar-subtle", 1.2],
  ["border", "card", 1.25],
  ["destructive-bright", "card", 3], ["panel", "background", 1.5], ["panel-tile", "panel", 3], ["panel-alert", "panel", 1.5], ["cta", "panel", 3], ["cta-foreground", "panel-alert", 3],
  ["switch-track", "card", 2.5], ["switch-track", "primary", 1.3],
  ["primary-border", "background", 1.4], ["primary-border", "accent", 1.25], ["accent-border", "accent", 1.2],
];
export const FLOORS = { text: 4.5, nonText: 3, chartNormal: 19, chartCvd: 15, syntaxNormal: 16, syntaxCvd: 12, spiritHue: [190, 260], spiritChroma: 0.02 };

export function pairsFor(t) {
  const pairs = [];
  for (const role of Object.keys(t)) {
    const fg = `${role}-foreground`;
    if (t[fg] && !CHART.test(role)) pairs.push([fg, role, FLOORS.text]);
  }
  for (const s of SURFACES) {
    if (!t[s]) continue;
    for (const ink of ["foreground", "muted-foreground"]) pairs.push([ink, s, FLOORS.text]);
    for (const n of NON_TEXT) if (t[n]) pairs.push([n, s, FLOORS.nonText]);
  }
  /* Chart ink is text/icons in the series hue on a surface, not ink on the chart fill. */
  for (const c of Object.keys(t).filter((k) => CHART.test(k)))
    for (const s of [...SURFACES, "accent"]) if (t[s]) pairs.push([`${c}-foreground`, s, FLOORS.text]);
  /* In dark every further series colour stands off a card, as a bar, a line or the edge of a badge. */
  for (const c of Object.keys(t).filter((k) => CHART_EXT.test(k))) pairs.push([c, "card", FLOORS.nonText, 1, "dark"]);
  /* Code colours are text on the code surface (muted), its lowest-contrast ground. */
  for (const c of Object.keys(t).filter((k) => SYNTAX.test(k))) pairs.push([c, "muted", FLOORS.text]);
  /* Film accents are ink on the ONE fixed dark ground every film renders on — the dark
     theme's background and card — and on their own soft tile fill; the border is non-text
     UI on that ground. The values are identical in both themes, so the ground pairs run
     in the dark theme only. */
  for (const f of Object.keys(t).filter((k) => FILM.test(k))) {
    for (const s of ["background", "card"]) {
      pairs.push([f, s, FLOORS.text, 1, "dark"]);
      pairs.push([`${f}-border`, s, FLOORS.nonText, 1, "dark"]);
    }
    pairs.push([f, `${f}-soft`, FLOORS.text]);
    pairs.push([`${f}-border`, `${f}-soft`, FLOORS.nonText]);
  }
  /* The inks the row grounds bring along (ROW_INKS); a selected row may be hovered too. */
  for (const ink of ["selected-muted-foreground", "selected-link"])
    for (const s of ["selected", "row-hover"]) pairs.push([ink, s, FLOORS.text]);
  /* The ink of a status word in a selected row. */
  for (const c of ["success", "warning", "info", "destructive"]) pairs.push([`${c}-soft-foreground`, "selected", FLOORS.text]);
  for (const link of ["primary", "destructive"]) pairs.push([link, "background", FLOORS.text]);
  /* A table's headings on their band in light (in dark secondary, covered above), and a hovered ghost sort button that must show on it. */
  pairs.push(["secondary-foreground", `secondary/${TABLE_BAND}@card`, FLOORS.text, 1, "light"], ["muted", `secondary/${TABLE_BAND}@card`, 1.05, 1, "light"]);
  /* Heatmap / diff cells carry body text (text-foreground) on their ground. */
  for (const d of ["diff-add", "diff-del", "diff-mod"]) if (t[d]) pairs.push(["foreground", d, FLOORS.text]);
  /* Alpha inks stock components paint, composited over what they sit on: the destructive
     Alert title is text-destructive on card or the soft tint. (The description's stock
     text-destructive/90 is overridden to the same full --destructive — see STOCK_OVERRIDES.) */
  for (const s of ["card", "destructive-soft"]) pairs.push(["destructive", s, FLOORS.text]);
  /* An invalid field in dark: Field's data-invalid makes the stock Input/Textarea text destructive,
     on its bg-input/30 fill over a card. */
  pairs.push(["destructive", "input/30@card", FLOORS.text, 1, "dark"]);
  /* The label of a hovered primary or destructive Button, on the fill HOVER_UTILITIES gives it.
     Stock card and dialog footers, where a Delete button sits, are muted/50 over their surface. */
  pairs.push(["primary-foreground", `primary/${HOVER_FILL.primary}@foreground`, FLOORS.text], ["cta-foreground", `black/${HOVER_FILL.ctaBlack}@cta`, FLOORS.text]);
  for (const s of ["background", "card", "popover", "muted/50@card", "muted/50@popover"]) {
    pairs.push(["destructive", `destructive/${HOVER_FILL.destructive}@${s}`, FLOORS.text, 1, "light"]);
  }
  /* What bg-panel re-points: the quiet ink, and in light the brand label on a white button, hovered too. */
  pairs.push(["panel-muted-foreground", "panel", FLOORS.text], ["panel", "panel-foreground", FLOORS.text, 1, "light"], ["panel", `panel-foreground/${HOVER_FILL.panelLabel}@panel`, FLOORS.text, 1, "light"]);
  /* Letters or a number in a done hexagon on the panel. */
  pairs.push(["cta-foreground", "panel-tile", FLOORS.text]);
  /* A hovered destructive button, whose label is white there, and what stands on the muted fill. */
  pairs.push(["panel-foreground", `panel-foreground/${HOVER_FILL.destructive}@panel`, FLOORS.text]);
  for (const ink of ["panel-foreground", "panel-muted-foreground"]) pairs.push([ink, `black/${PANEL_HOVER}@panel`, FLOORS.text]);
  /* The placeholder of a field in dark. */
  for (const s of ["background", "card", "popover"]) pairs.push(["selected-muted-foreground", `input/30@${s}`, FLOORS.text, 1, "dark"]);
  /* A hovered outline Button, Select or NativeSelect in dark. */
  for (const s of ["background", "card", "popover"]) pairs.push(["foreground", `input/${HOVER_FILL.inputDark}@${s}`, FLOORS.text, 1, "dark"]);
  pairs.push(["panel-foreground", `input/${HOVER_FILL.inputDark}@panel`, FLOORS.text, 1, "dark"]);
  pairs.push(["primary-foreground", "primary", FLOORS.text], ["primary-foreground", `primary/${HOVER_FILL.primary}@panel-foreground`, FLOORS.text, 1, "dark"]);
  /* The destructive Button or Badge in dark, at rest and hovered; its label is white on the panel. */
  for (const ink of ["destructive", "panel-foreground"]) pairs.push([ink, "destructive-soft", FLOORS.text, 1, "dark"], [ink, `black/${SOFT_HOVER}@destructive-soft`, FLOORS.text, 1, "dark"]);
  /* The secondary button, at rest and hovered, and the label of an outline one on the panel and hovered. */
  pairs.push(["secondary-foreground", `panel-tile/${SECONDARY_FILL.rest}@card`, FLOORS.text, 1, "light"], ["secondary-foreground", `primary/${SECONDARY_FILL.hoverPrimary}@panel-tile`, FLOORS.text, 1, "light"]);
  pairs.push(["secondary-foreground", `foreground/5@primary/${SECONDARY_FILL.dark}@accent`, FLOORS.text, 1, "dark"], ["accent-foreground", "accent", FLOORS.text]);
  return pairs;
}

const over = (top, a, ground) => top.map((c, i) => a * c + (1 - a) * ground[i]);

export function checkContrast({ ANCHORS, ramp, themes, themeCss }) {
  const problems = [];
  let checked = 0;
  const need = (ok, msg) => { checked++; if (!ok) problems.push(msg); };

  for (const [name, t] of Object.entries(themes)) {
    /* Parity: a role in one theme and not the other silently inherits. */
    for (const other of Object.keys(themes)) for (const k of Object.keys(themes[other]))
      need(k in t, `${name}: role --${k} is missing (present in ${other})`);

    /* `tint/pct@ground`, nested to any depth: a fill at that alpha over the ground. */
    const paint = (spec) => {
      const [, tint, pct, base] = spec.match(/^([a-z-]+)\/(\d+)@(.+)$/) ?? [];
      if (!tint) return spec === "black" ? [0, 0, 0] : spec in t ? toRgb(t[spec]) : null;
      const ground = paint(base), top = paint(tint);
      return ground && top && over(top, pct / 100, ground);
    };
    for (const [fg, bg, floor, alpha = 1, only] of pairsFor(t)) {
      if (!(fg in t) || (only && only !== name)) continue;
      const b = paint(bg);
      if (!b) continue;
      const f = over(toRgb(t[fg]), alpha, b);
      const r = cr(f, b);
      need(r >= floor, `${name}: --${fg}${alpha < 1 ? `/${alpha * 100}` : ""} on --${bg} is ${r.toFixed(2)}:1 (< ${floor})`);
    }

    for (const [a, b, floor, only] of SEPARATIONS) {
      if (only && only !== name) continue;
      need(a in t && b in t, `${name}: separation --${a}/--${b} names a missing role`);
      if (!(a in t && b in t)) continue;
      const r = cr(toRgb(t[a]), toRgb(t[b]));
      need(r >= floor, `${name}: --${a} vs --${b} is ${r.toFixed(2)}:1 (< ${floor}); the two read as the same surface`);
    }

    const charts = Object.keys(t).filter((k) => CHART.test(k)).sort();
    need(charts.length === 5, `${name}: expected chart-1..5, found ${charts.length}`);
    for (let i = 0; i < charts.length; i++) for (let j = i + 1; j < charts.length; j++) {
      const a = obj(toRgb(t[charts[i]])), b = obj(toRgb(t[charts[j]]));
      const n = deltaE76(a, b), c = deltaE76Cvd(a, b);
      need(n >= FLOORS.chartNormal, `${name}: ${charts[i]}/${charts[j]} dE ${n.toFixed(1)} (< ${FLOORS.chartNormal}, normal vision)`);
      need(c.d >= FLOORS.chartCvd, `${name}: ${charts[i]}/${charts[j]} dE ${c.d.toFixed(1)} under ${c.kind} (< ${FLOORS.chartCvd})`);
    }

    const ext = Object.keys(t).filter((k) => CHART_EXT.test(k));
    need(ext.length === 7, `${name}: expected chart-6..12, found ${ext.length}`);
    need(Object.keys(t).filter((k) => SYNTAX.test(k)).length === 6, `${name}: expected syntax-* roles keyword, string, function, number, variable, builtin`);
    const film = Object.keys(t).filter((k) => FILM_SET.test(k));
    need(film.length === 12, `${name}: expected film-accent-1..4 each with -soft and -border, found ${film.length}`);

    /* Code colours must tell apart, in colour and for colour-blind readers (a role may repeat another's value, e.g. builtin and function). */
    const syn = Object.keys(t).filter((k) => SYNTAX.test(k)).sort();
    for (let i = 0; i < syn.length; i++) for (let j = i + 1; j < syn.length; j++) {
      if (t[syn[i]] === t[syn[j]]) continue;
      const a = obj(toRgb(t[syn[i]])), b = obj(toRgb(t[syn[j]]));
      const n = deltaE76(a, b), c = deltaE76Cvd(a, b);
      need(n >= FLOORS.syntaxNormal, `${name}: ${syn[i]}/${syn[j]} dE ${n.toFixed(1)} (< ${FLOORS.syntaxNormal}, normal vision)`);
      need(c.d >= FLOORS.syntaxCvd, `${name}: ${syn[i]}/${syn[j]} dE ${c.d.toFixed(1)} under ${c.kind} (< ${FLOORS.syntaxCvd})`);
    }

    /* Brand spirit: everything that is not status or chart stays in the cyan-navy
       hue band, or is a near-neutral. */
    for (const [k, v] of Object.entries(t)) {
      if (STATUS.test(k) || SYNTAX.test(k) || CHART_EXT.test(k) || CHART.test(k.replace(/-foreground$/, ""))) continue;
      const [, C, H] = toOk(v);
      const [lo, hi] = FLOORS.spiritHue;
      need(C < FLOORS.spiritChroma || (H >= lo && H <= hi),
        `${name}: --${k} ${v} is off-brand (OKLCH hue ${H.toFixed(0)}, chroma ${C.toFixed(3)}; want hue ${lo}..${hi} or chroma < ${FLOORS.spiritChroma})`);
    }
  }

  /* The three anchors are exact, in the palette and in the shipped CSS. */
  const where = { cyan: [["light", "primary"], ["ramp", "600"]], navy: [["light", "navy"], ["ramp", "900"]], amber: [["light", "cta"], ["dark", "cta"]] };
  for (const [name, hex] of Object.entries(ANCHORS)) {
    for (const [scope, key] of where[name]) {
      const v = scope === "ramp" ? ramp[key] : themes[scope][key];
      need(v && toHex(v) === hex.toUpperCase(), `anchor ${name} ${hex}: ${scope}.${key} is ${v}`);
    }
    need(new RegExp(`:\\s*${hex}\\s*;`, "i").test(themeCss), `anchor ${name} ${hex} does not appear as a value in theme.css`);
  }
  return { problems, checked };
}
