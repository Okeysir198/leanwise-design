import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./_root.mjs";
import { renderTree } from "./_render.mjs";
import { compile, selectorOf } from "../scripts/lib/tw.mjs";
import { themes } from "../src/palette.mjs";
import { HOVER_FILL, RADIUS_XL, STOCK_OVERRIDES } from "../scripts/lib/theme.mjs";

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
  const floor = blocks.find((b) => b.includes("min-height: 2.75rem") && b.includes('[data-slot="input"]'));
  assert.ok(floor, "no coarse-pointer min-height block in theme.css");
  for (const slot of ["button", "input", "select-trigger", "tabs-trigger", "dropdown-menu-item", "item"])
    assert.ok(floor.includes(`[data-slot="${slot}"]`), `the coarse floor misses ${slot}`);
  // A Button inside a menu trigger loses `data-slot="button"` to the trigger's own slot.
  assert.ok(floor.includes('button[data-slot$="-trigger"][data-size]'), "a Button used as a trigger misses the floor");
  assert.ok(floor.includes('button[data-slot$="-close"][data-size]'), "the X of a dialog or sheet misses the floor");
  for (const slot of ["alert-dialog-action", "alert-dialog-cancel"]) assert.ok(floor.includes(`button[data-slot="${slot}"]`), `${slot} misses the floor`);
  // Width too, on every Button: a size="sm" one whose label is sr-only on phones is 36px wide.
  const width = blocks.find((b) => b.includes("min-width: 2.75rem") && b.includes('[data-slot="button"]'));
  assert.ok(width, "no coarse-pointer min-width block in theme.css");
  const widthSel = width.split("{")[0].split(",").map((x) => x.trim());
  for (const sel of ['[data-slot="button"]', 'button[data-slot$="-trigger"][data-size]', 'button[data-slot$="-close"][data-size]'])
    assert.ok(widthSel.includes(sel), `${sel} is not 44px wide on touch`);
  assert.ok(blocks.some((b) => b.includes('[data-slot="checkbox"]::after') && b.includes("inset: -0.875rem")), "checkbox hit area is not 44px on touch");
});

/* Tailwind must sort the hover fill after the stock one and before every call-site variant. */
test("a hovered button's fill beats the stock one and loses to a call-site background", async () => {
  const src = ["button", "badge"].map((f) => fs.readFileSync(path.join(ROOT, "preview/src/ui", `${f}.tsx`), "utf8")).join("\n");
  const own = ["md:hover:bg-navy", "focus:bg-navy", "active:bg-navy", "aria-pressed:bg-navy", "data-open:bg-navy", "data-[state=open]:bg-navy", "dark:bg-navy", "dark:hover:bg-navy", "dark:active:bg-navy"];
  const fills = [["hover:bg-primary/80", HOVER_FILL.primary], ["hover:bg-destructive/20", HOVER_FILL.destructive]];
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
    if (/\[data-slot="button"\]|group\\\/button/.test(s)) assert.doesNotMatch(s, /data-variant/, s);
    if (/data-slot="(switch|tabs-trigger)"/.test(s) && s.includes("data-state=")) assert.match(s, /\[data-(unchecked|active)\]/, s);
  }
});

test("a Button keeps its look when a trigger or a close replaces its slot", async () => {
  const html = await renderTree(["button", "dropdown-menu", "dialog"].map((f) => `preview/src/ui/${f}.tsx`), (M, h) => h("div", null,
    h(M.DropdownMenu, null, h(M.DropdownMenuTrigger, { asChild: true }, h(M.Button, { variant: "outline" }, "Filter"))),
    h(M.Dialog, null, h(M.DialogClose, { asChild: true }, h(M.Button, { variant: "secondary" }, "Close")))));
  const button = (slot) => html.match(new RegExp(`<button[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? "";
  const has = (tag, ...names) => { const own = tag.match(/class="([^"]*)"/)?.[1].split(" ") ?? []; for (const n of names) assert.ok(own.includes(n), `${n} is not on ${tag}`); };
  has(button("dropdown-menu-trigger"), "group/button", "border-border", "bg-background");
  has(button("dialog-close"), "group/button", "bg-secondary");
  const sels = STOCK_OVERRIDES.flatMap((o) => o.sel).filter((s) => /\.bg-background|\.bg-secondary/.test(s) && !s.includes('"badge"'));
  assert.ok(sels.length >= 8, String(sels.length));
  for (const s of sels) assert.ok(s.startsWith(".group\\/button"), `${s} misses a Button whose slot is replaced`);
});

test("a call-site hover fill replaces the secondary button's", async () => {
  const hover = STOCK_OVERRIDES.flatMap((o) => o.sel).find((s) => s.includes(".bg-secondary") && s.endsWith(":hover"));
  const key = hover.match(/\[class\*="([^"]+)"\]/)?.[1];
  assert.ok(key, "the hover rule is not keyed on the stock hover class");
  const html = (props) => renderTree("preview/src/ui/button.tsx", (M, h) => h(M.Button, { variant: "secondary", ...props }));
  assert.ok((await html()).includes(key));
  assert.ok(!(await html({ className: "hover:bg-navy" })).includes(key));
});

test("the sidebar's current page is matched as Radix and as Base UI write it", () => {
  const sels = STOCK_OVERRIDES.flatMap((o) => o.sel).filter((s) => s.includes('"sidebar-menu-button"') && s.includes("data-active"));
  assert.ok(sels.length >= 6);
  for (const s of sels) assert.match(s, /\[data-active\]:not\(\[data-active="false"\]\)/, s);
});

test("on touch the folded rail's buttons are 44px, in the layer where important beats stock's", () => {
  const css = fs.readFileSync(path.join(ROOT, "theme.css"), "utf8");
  assert.match(css, /@layer base \{\s*@media \(pointer: coarse\) \{\s*\[data-collapsible="icon"\] \[data-sidebar="menu-button"\] \{\s*min-width: 2\.75rem;\s*min-height: 2\.75rem;\s*padding: 0\.875rem !important;/);
  assert.match(css, /:root \{\s*color-scheme: light;/, "a chosen light theme stays light on a dark device");
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, "r/leanwise-base.json"), "utf8")).css["@layer base"];
  assert.deepEqual([base[":root"]?.["color-scheme"], base[".dark"]?.["color-scheme"]], ["light", "dark"]);
});

test("forced colours win over the collapsed sidebar's square", () => {
  const forced = STOCK_OVERRIDES.find((o) => o.media?.includes("forced-colors"));
  const square = STOCK_OVERRIDES.find((o) => !o.media && o.sel[0].startsWith('[data-collapsible="icon"]'));
  for (const s of square.sel) assert.ok(forced.sel.includes(s), `${s} keeps the brand colours`);
  assert.ok(STOCK_OVERRIDES.indexOf(forced) > STOCK_OVERRIDES.indexOf(square));
});

test("what stands inside an outline or secondary Button keeps the page's own border and secondary", () => {
  const own = STOCK_OVERRIDES.filter((o) => Object.keys(o.decl).some((k) => k === "--border" || k === "--secondary"));
  const inside = own.filter((o) => o.sel.every((s) => s.endsWith("> *")));
  assert.deepEqual(inside.map((o) => o.decl), [{ "--border": themes.light.border, "--secondary": themes.light.secondary }, { "--secondary": themes.dark.secondary }]);
});

test("the dark fill at rest: soft red for destructive, open for an outline Button alone, and every state fill sorts after it", async () => {
  const states = ["dark:hover:bg-navy", "dark:active:bg-navy", "dark:data-open:bg-navy"];
  const css = await compile(ROOT, ["dark:bg-destructive/20", "dark:bg-input/30", ...states]);
  const soft = css.indexOf("background-color: var(--destructive-soft)"), open = css.indexOf("background-color: transparent", css.indexOf("dark\\:bg-input\\/30"));
  assert.ok(soft > 0 && open > 0);
  assert.match(css, /\[class\*=" dark:bg-input\/30"\]\):where\(\.group\\\/button\)/);
  for (const c of states) assert.ok(css.indexOf(selectorOf(c)) > Math.max(soft, open), `${c} sorts before the fill at rest`);
});

test("an unlayered size rule leaves an element with a size at a breakpoint alone", () => {
  const sized = STOCK_OVERRIDES.filter((o) => !o.layer && o.sel.some((x) => /\.bg-cta\.h-8|\.min-w-/.test(x)));
  assert.ok(sized.length >= 4);
  for (const s of sized.flatMap((o) => o.sel)) assert.match(s, /:not\(\[class\*=":(h|px|min-w)-"\]\)/, s);
});

test("the amber button's own padding and a menu's own width stay with the caller", async () => {
  const cls = async (file, name, props) => (await renderTree(`preview/src/ui/${file}.tsx`, (M, h) => h(M[name], props))).match(/class="([^"]*)"/)[1].split(" ");
  assert.ok((await cls("button", "Button", { className: "bg-cta" })).includes("px-2.5"));
  assert.ok(!(await cls("button", "Button", { className: "bg-cta px-6" })).includes("px-2.5"));
  const sels = STOCK_OVERRIDES.flatMap((o) => o.sel);
  const padded = STOCK_OVERRIDES.filter((o) => o.sel[0].includes(".bg-cta") && Object.keys(o.decl).some((d) => d.startsWith("padding"))).flatMap((o) => o.sel);
  assert.ok(padded.length >= 2);
  for (const s of padded) assert.match(s, /\.px-2\\\.5/);
  assert.ok(sels.some((s) => s.includes("dropdown-menu-content") && s.includes("trigger-width")));
});

test("one scale of corners: a chip is less round than a control, a control less than a card", async () => {
  const px = (v) => Number(/\* ([\d.]+)\)/.exec(v)?.[1] ?? 1);
  const badge = STOCK_OVERRIDES.find((o) => o.sel[0] === '[data-slot="badge"].rounded-4xl').decl["border-radius"];
  assert.ok(px(badge) < 1 && px(RADIUS_XL) > 1, `${badge}, ${RADIUS_XL}`);
  const chip = fs.readFileSync(path.join(ROOT, "marketing.css"), "utf8").match(/--chip-border[^;]*;\s*border-radius: ([^;]+);/)?.[1];
  assert.equal(chip, badge, "lw-chip and Badge differ");
  const html = await renderTree("preview/src/ui/badge.tsx", (M, h) => h(M.Badge, { className: "rounded-full" }));
  assert.ok(!html.includes("rounded-4xl"), "a call-site radius does not win");
});

test("only a destructive Alert has a red description, also inside a login-card", async () => {
  const { sel: [sel] } = STOCK_OVERRIDES.find((o) => o.decl.color === "var(--destructive)" && o.sel[0].endsWith('[data-slot="alert-description"]'));
  const [, key] = sel.match(/^\[class\*="([^"]+)"\] > /) ?? [];
  assert.ok(key, `${sel} is not keyed on the Alert that holds the description`);
  const html = await renderTree(["preview/src/ui/alert.tsx", "registry/blocks/login-card.tsx"], (M, h) => h(M.LoginCard, { title: "Sign in", notice: h("div", null,
    h(M.Alert, { id: "sent" }, h(M.AlertDescription, null, "We sent you a code.")), h(M.Alert, { id: "bad", variant: "destructive" }, h(M.AlertDescription, null, "Wrong code."))) }));
  const red = [...html.matchAll(/<div[^>]*>/g)].map((m) => m[0]).filter((tag) => tag.match(/class="([^"]*)"/)?.[1].replaceAll("&amp;", "&").includes(key));
  assert.deepEqual(red.map((tag) => tag.match(/id="(\w+)"/)?.[1]), ["bad"]);
});
