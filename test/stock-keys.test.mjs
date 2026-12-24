import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./_root.mjs";
import { compile, selectorOf } from "../scripts/lib/tw.mjs";
import { HOVER_FILL, STOCK_OVERRIDES } from "../scripts/lib/theme.mjs";

/* An override keyed on a stock class matches NOTHING once shadcn renames that class, and
   nothing else notices: the page just drifts back to the stock look. */
test("every STOCK_OVERRIDES key still exists in the stock component source", () => {
  const missing = [];
  for (const r of STOCK_OVERRIDES)
    for (const [file, cls] of r.keys) {
      const src = fs.readFileSync(path.join(ROOT, "preview/src/ui", `${file}.tsx`), "utf8");
      if (!src.includes(cls)) missing.push(`${file}.tsx lacks ${cls} (for ${r.sel[0]})`);
    }
  assert.deepEqual(missing, []);
});

/* The coarse-pointer target floor is the one rule a desk check cannot see: it applies only
   under `(pointer: coarse)`. Pin that theme.css carries it for the controls a thumb hits. */
test("theme.css gives every stock control a 44px target on a coarse pointer", () => {
  const css = fs.readFileSync(path.join(ROOT, "theme.css"), "utf8");
  const blocks = [...css.matchAll(/@media \(pointer: coarse\) \{([\s\S]*?)\n\}/g)].map((m) => m[1]);
  const floor = blocks.find((b) => b.includes("min-height: 2.75rem"));
  assert.ok(floor, "no coarse-pointer min-height block in theme.css");
  for (const slot of ["button", "input", "select-trigger", "tabs-trigger", "dropdown-menu-item", "item"])
    assert.ok(floor.includes(`[data-slot="${slot}"]`), `the coarse floor misses ${slot}`);
  // A Button inside a menu trigger loses `data-slot="button"` to the trigger's own slot.
  assert.ok(floor.includes('button[data-slot$="-trigger"][data-size]'), "a Button used as a trigger misses the floor");
  // Width too, on every Button: a size="sm" one whose label is sr-only on phones is 36px wide.
  const width = blocks.find((b) => b.includes("min-width: 2.75rem"));
  assert.ok(width, "no coarse-pointer min-width block in theme.css");
  const widthSel = width.split("{")[0].split(",").map((x) => x.trim());
  for (const sel of ['[data-slot="button"]', 'button[data-slot$="-trigger"][data-size]'])
    assert.ok(widthSel.includes(sel), `${sel} is not 44px wide on touch`);
  assert.ok(blocks.some((b) => b.includes('[data-slot="checkbox"]::after') && b.includes("inset: -0.875rem")), "checkbox hit area is not 44px on touch");
});

/* Tailwind must sort the hover fill after the stock one and before every call-site variant. */
test("a hovered button's fill beats the stock one and loses to a call-site background", async () => {
  const src = ["button", "badge"].map((f) => fs.readFileSync(path.join(ROOT, "preview/src/ui", `${f}.tsx`), "utf8")).join("\n");
  const own = ["md:hover:bg-navy", "focus:bg-navy", "active:bg-navy", "aria-pressed:bg-navy", "data-open:bg-navy", "data-[state=open]:bg-navy", "dark:bg-navy", "dark:hover:bg-navy", "dark:active:bg-navy"];
  const fills = [["hover:bg-primary/80", HOVER_FILL.primary], ["hover:bg-destructive/20", HOVER_FILL.destructive], ["dark:hover:bg-destructive/30", HOVER_FILL.destructiveDark]];
  const css = await compile(ROOT, [...fills.map(([stock]) => stock), ...own]);
  for (const [stock, pct] of fills) {
    assert.ok(src.includes(stock), `the stock source lacks ${stock}`);
    const role = /bg-(\w+)/.exec(stock)[1];
    const fill = (n) => css.indexOf(`color-mix(in oklab, var(--${role}) ${n}%`, css.indexOf("@layer utilities"));
    const [was, now] = [fill(stock.split("/")[1]), fill(pct)];
    assert.ok(was > 0 && now > was, `${stock}: the ${pct}% fill does not follow the stock one`);
    /* Against the dark fill only dark:active competes: tailwind-merge drops it for a call-site dark:hover. */
    for (const c of stock.startsWith("dark:") ? ["dark:active:bg-navy"] : own)
      assert.ok(css.indexOf(selectorOf(c)) > now, `${c} is missing, or sorts before the ${stock} fill and loses to it`);
  }
});

/* The fill lives in the bare utility, so its guard is what keeps a static or pressed use of it stock. */
test("the hover fill is limited to an element with the stock hover class", async () => {
  const css = await compile(ROOT, ["bg-primary/80", "active:bg-primary/80", "group-hover:bg-primary/80"]);
  const rules = [...css.matchAll(/^.*bg-primary\\\/80.*:where\(:hover\).*$/gm)].map((m) => m[0]);
  assert.equal(rules.length, 3);
  for (const r of rules)
    assert.ok(r.includes(':where([class^="hover:bg-primary/80"], [class*=" hover:bg-primary/80"], [class*=":hover:bg-primary/80"])'), r);
});

test("a rule on a button or a state holds for the Base UI variant of the stock files too", () => {
  /* base-nova has no data-variant on a button, and says data-active / data-unchecked where Radix says data-state. */
  const sels = STOCK_OVERRIDES.flatMap((o) => o.sel);
  assert.ok(sels.length > 20);
  for (const s of sels) {
    if (s.includes('[data-slot="button"]')) assert.doesNotMatch(s, /data-variant/, s);
    if (/data-slot="(switch|tabs-trigger)"/.test(s) && s.includes("data-state=")) assert.match(s, /\[data-(unchecked|active)\]/, s);
  }
});
