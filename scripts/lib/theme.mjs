/* Builds theme.css — the whole LeanWise theme for a Tailwind v4 + shadcn/ui app —
   from src/palette.mjs. Also the one place the non-colour scales live. */
import fs from "node:fs";
import { ramp, themes } from "../../src/palette.mjs";

/* The focus ring's geometry. Both rings reach FOCUS_REACH px beyond the border box: the
   outline is RING_PX wide at a RING_PX offset, the control ring is a RING_PX background gap
   then RING_PX of ring. `focus-room` gives a scroll/clip container exactly that much room. */
const RING_PX = 2;
export const FOCUS_REACH = 2 * RING_PX;
export const FOCUS_OUTLINE = { outline: `${RING_PX}px solid var(--ring)`, "outline-offset": `${RING_PX}px` };
export const FOCUS_RING_SHADOW = `0 0 0 ${RING_PX}px var(--background), 0 0 0 ${FOCUS_REACH}px var(--ring)`;
/* Padding = the ring's reach, cancelled by a negative margin so nothing moves. Chromium
   centres a control it scrolls into view on focus; scroll-padding covers engines that align
   it to the nearest edge instead. */
export const FOCUS_ROOM = { padding: `${FOCUS_REACH}px`, margin: `-${FOCUS_REACH}px`, "scroll-padding": `${FOCUS_REACH}px` };

/* The fill, in percent, a stock Button (and a link Badge) keeps under the pointer. Stock fades to
   primary/80 (white on it is 3.8:1 in light) and deepens to destructive/20, dark /30 (4.2:1, 4.1:1 on
   a card), and an outline one in dark fills to input/50 (4.3:1 on a card). Here the primary moves towards
   the text colour (deeper in light, brighter in dark), the white one of a panel towards the panel, and the
   amber one towards black. `check contrast` measures the label on these same numbers. */
export const HOVER_FILL = { primary: 84, panelLabel: 90, ctaBlack: 6, destructive: 10, inputDark: 40 };
/* A hovered destructive button in dark: this share of black in its soft red. */
export const SOFT_HOVER = 18;
/* How much of --secondary the heading band of a table keeps over white, in light. */
export const TABLE_BAND = 25;
/* The secondary button's fill: in light the light brand tile on white, under the pointer with a little
   primary in it; in dark the accent with a share of the primary. */
export const SECONDARY_FILL = { rest: 90, hoverPrimary: 8, dark: 18 };
/* Added to the stock utility of the same name, so Tailwind sorts it with that class: --tw-sort puts
   it right after the stock fill, and every other variant background (dark:, active:, aria-*:) after
   both. A rule outside the utility would beat those. Only an element carrying the utility under
   `hover:` itself is meant: a plain, active: or group-hover: use keeps the stock fill. */
const faded = (role, pct) => `color-mix(in oklab, var(--${role}) ${pct}%, transparent)`;
const hoverFill = (utility, fill, scope = "") => {
  const own = ["^=\"", "*=\" ", "*=\":"].map((at) => `[class${at}hover:${utility}"]`).join(", ");
  return {
    [`@utility ${utility}`]: {
      "--tw-sort": "background-image",
      [`&:where(:hover):where(${own})${scope}`]: typeof fill === "string" ? { "background-color": fill } : fill,
    },
  };
};
/* The same for the dark fill at rest, under `dark:` itself: a see-through red over navy turns grey, so a
   destructive Button or Badge takes the solid soft red; an outline Button filled with grey looks switched off, so it is open. */
const atRest = (utility, decl, scope = "") => ({ [`&:where([class^="dark:${utility}"], [class*=" dark:${utility}"])${scope}:where(.dark *)`]: decl });
const restFill = (utility, fill, rules, scope = "") => ({
  [`@utility ${utility}`]: { "--tw-sort": "background-image", ...rules[`@utility ${utility}`], ...atRest(utility, { "background-color": fill }, scope) },
});
export const HOVER_UTILITIES = {
  ...hoverFill("bg-primary/80", `var(--primary-hover, color-mix(in oklab, var(--primary) ${HOVER_FILL.primary}%, var(--foreground)))`),
  ...hoverFill("bg-cta/90", `color-mix(in srgb, black ${HOVER_FILL.ctaBlack}%, var(--cta))`),
  ...restFill("bg-destructive/20", "var(--destructive-soft)", hoverFill("bg-destructive/20", faded("destructive", HOVER_FILL.destructive), ":where(:not(.dark *))")),
  ...hoverFill("bg-destructive/30", `color-mix(in srgb, black ${SOFT_HOVER}%, var(--destructive-soft))`, ":where(.dark *)"),
  /* A field in dark takes the `field` role, one step above the card: the stock fill mixes in the bright edge and looks like
     a filled button. Its placeholder and icons take the muted ink of a selected row, a Select under the pointer the text colour. */
  "@utility bg-input/30": {
    ...restFill("bg-input/30", "transparent", {}, ":where(.group\\/button)")["@utility bg-input/30"],
    ...atRest("bg-input/30", { "background-color": "var(--field)", "--muted-foreground": "var(--selected-muted-foreground)" }, ":where(:not(.group\\/button))"),
  },
  ...hoverFill("bg-input/50", { "--muted-foreground": "var(--foreground)", "background-color": faded("input", HOVER_FILL.inputDark) }, ":where(.dark *)"),
};

/* The link cyan falls under 4.5:1 on a selected row, and in dark on a hovered one; the muted ink in dark
   on a selected one. Each ground utility re-points what fails for everything inside it, under any variant
   (data-[state=selected]:bg-selected, hover:bg-row-hover). --primary itself stays, so a checkbox or
   button in the row keeps its fill: only text-primary reads --primary-ink. */
const LINK_INK = { "--primary-ink": "var(--selected-link)" };
export const ROW_INKS = {
  "@utility bg-selected": { "--muted-foreground": "var(--selected-muted-foreground)", ...LINK_INK },
  "@utility bg-row-hover": LINK_INK,
};
/* The solid brand surface. Like the row grounds it brings what reads on it to everything inside: the
   inks, the hexagon states, the fill of a hovered button, and in light a white button with a brand
   label. A Card or another white surface does not belong on it: it would take the white inks. */
export const PANEL_HOVER = 14;
const panelHover = `color-mix(in srgb, black ${PANEL_HOVER}%, var(--panel))`;
export const PANEL = {
  "@utility bg-panel": {
    "--background": "var(--panel)", "--foreground": "var(--panel-foreground)", "--muted-foreground": "var(--panel-muted-foreground)",
    "--hex-done": "var(--panel-tile)", "--hex-done-ink": "var(--cta-foreground)", "--hex-alert": "var(--panel-alert)", "--hex-alert-ink": "var(--cta-foreground)", "--warning": "var(--cta)", "--warning-foreground": "var(--cta-foreground)",
    "--muted": panelHover, "--accent": panelHover, "--accent-foreground": "var(--panel-foreground)", "--destructive": "var(--panel-foreground)", "--primary-ink": "var(--panel-foreground)",
    "&:where(:not(.dark, .dark *))": { "--primary": "var(--panel-foreground)", "--primary-foreground": "var(--panel)", "--primary-hover": `color-mix(in srgb, var(--panel-foreground) ${HOVER_FILL.panelLabel}%, var(--panel))`, "--ring": "var(--panel-foreground)", "--field": "var(--panel)" },
    /* Forced colours take the fill away but leave the drawings alone, so those take the system's ink. */
    "@media (forced-colors: active)": {
      "--primary": "CanvasText", "--primary-foreground": "Canvas", "--hex-done": "CanvasText", "--hex-done-ink": "Canvas", "--hex-alert": "CanvasText", "--hex-alert-ink": "Canvas", "--warning": "CanvasText", "--warning-foreground": "Canvas", "--ring": "Highlight",
    },
  },
};
/* The logo's honeycomb, very light, from the top left corner and faintly at the bottom right, fading
   out: on an element with the class `honeycomb`, and on the <main> of a page that is one empty
   StateView. The drawing is a mask, so it takes the primary, a tenant's too. */
const LATTICE = `url("data:image/svg+xml,${encodeURIComponent(fs.readFileSync(new URL("../../assets/hex-lattice-ink.svg", import.meta.url), "utf8").trim().replaceAll('"', "'").replace(/ stroke-opacity='[^']*'/, "")).replace(/%(20|2F|3A|3D|2C)/g, decodeURIComponent)}")`;
const comb = (pct) => `color-mix(in oklab, var(--primary) ${pct}%, transparent)`;
const COMB = {
  content: '""', position: "absolute", inset: "0", "z-index": "-1", "pointer-events": "none", "background-color": comb(10),
  "mask-image": `${LATTICE}, radial-gradient(min(44rem, 110vw) min(30rem, 44svh) at 2% 2%, #000 6%, transparent 82%), radial-gradient(min(30rem, 80vw) min(20rem, 30svh) at 100% 100%, rgb(0 0 0 / 0.75), transparent 80%)`,
  "mask-size": "132px 76.2px, auto, auto", "mask-composite": "intersect, add, add",
};
const COMB_ON = ':is(.honeycomb, main:has([data-slot="state-view"][data-page]))';
export const HONEYCOMB = { [`${COMB_ON}::before`]: COMB, [`.dark ${COMB_ON}::before`]: { "background-color": comb(7) } };
/* Layered, so an element that is `fixed` or `absolute` stays so. While the phone's menu is open the page is
   no layer of its own: the menu, inside this <main>, has to cover a bottom-nav outside it. */
export const HONEYCOMB_GROUND = {
  [COMB_ON]: { position: "relative" },
  [`${COMB_ON}:not(:has([data-slot="app-header"] details[open]))`]: { isolation: "isolate" },
};
/* A dark panel inside a light selected row starts afresh. Layered, so an element that is both keeps the link ink. */
export const DARK_INK_RESET = { ".dark": { "--primary-ink": "initial" } };
export const TEXT_PRIMARY = { "text-color-primary": "var(--primary-ink, var(--primary))" };

/* A browser draws an empty radio or checkbox of its own in a neutral grey, which looks brown on the dark navy, and takes no colour for it:
   drawn here while it is empty, at the browser's size. A chosen one stays the browser's, with the page's accent colour. */
const EMPTY_CHOICE = ':where([type="radio"], [type="checkbox"]:not(:indeterminate)):where(:not([data-slot], [aria-hidden], :checked, :disabled)):where(.dark *)';
export const NATIVE_CHOICE = {
  [`input[type]${EMPTY_CHOICE}`]: {
    appearance: "none", width: "13px", height: "13px", "flex-shrink": "0",
    border: "1px solid var(--input)", "border-radius": "2.5px", "background-color": "var(--field)",
  },
  [`input[type="radio"]${EMPTY_CHOICE}`]: { "border-radius": "50%" },
};

/* Every Button, also one that a menu trigger or a dialog's close gave its own data-slot (`asChild`). */
const BUTTON = ".group\\/button";
/* An unlayered rule beats `md:h-11`, which tailwind-merge keeps beside the stock class: such an element is left alone. */
const noVariant = (utility) => `:not([class*=":${utility}-"])`;
const OUTLINE = `${BUTTON}.border-border.bg-background`;
/* The sidebar's current page: data-active is "true" on Radix, empty on Base UI, and "false" on the other Radix items. */
const ACTIVE = '[data-active]:not([data-active="false"])';
const CURRENT_PAGE = `[data-slot="sidebar-menu-button"]${ACTIVE}`;
const COLLAPSED_PAGE = `[data-collapsible="icon"] [data-slot="sidebar-menu-button"].data-active\\:bg-sidebar-accent${ACTIVE}`;

/* A CardFooter that leaves its layout to the stock row, and a button in it (a checkbox, a switch and a select trigger are buttons with a role). */
const FOOTER_FREE = `[data-slot="card-footer"]:not([class*="justify-"], [class*="flex-col"], [class*="grid"], [class*="reverse"], :has(> :is(${["ml", "mr", "mx", "ms", "me"].map((m) => `[class*="${m}-auto"]`).join(", ")})))`;
const ACTION = ':is(button:not([role]), [data-slot="button"])';

/**
 * Overrides of STOCK shadcn defaults, keyed on the stock class so a call-site utility
 * (tailwind-merge drops the default) still wins. ONE table: theme.css prints it,
 * the registry's leanwise-base spreads it, and test/stock-keys.test.mjs fails when a
 * `keys` class disappears from the stock source (a shadcn bump would otherwise make the
 * rule silently match nothing). `media` wraps a rule in that media query; `layer` puts
 * it in that cascade layer (unlayered otherwise): a rule keyed on a slot alone, which a
 * call-site utility on the same element must still beat.
 */
export const STOCK_OVERRIDES = [
  { why: "Stock breadcrumbs set the current page in the same weight as the trail; it is where the reader is.",
    sel: ['[data-slot="breadcrumb-page"].font-normal'], decl: { "font-weight": "600" },
    keys: [["breadcrumb", "font-normal text-foreground"]] },
  { why: "Stock Card padding is 16px at every width; from a tablet up 20px gives the content air. A smaller Card and a call-site --card-spacing keep theirs.",
    media: "(width >= 48rem)",
    sel: ['[data-slot="card"].\\[--card-spacing\\:--spacing\\(4\\)\\]:not([data-size="sm"])'], decl: { "--card-spacing": "1.25rem" },
    keys: [["card", "[--card-spacing:--spacing(4)]"]] },
  { why: "Stock table rows are 36px and touch each other; 44px reads and taps better. A cell's height is a minimum, and a call-site height wins. Figures line up in every table.",
    layer: "base",
    sel: ['[data-slot="table-cell"]'], decl: { height: "2.75rem", "font-variant-numeric": "tabular-nums" },
    keys: [["table", 'data-slot="table-cell"']] },
  { why: "Stock table headings look like the rows under them; a flat, near-white band sets them apart, so that only what is selected carries the brand hue. Not `muted`: bg-panel re-points that one, and a ghost sort button in the band fills with it.",
    layer: "base",
    sel: ['[data-slot="table-header"]'], decl: { "background-color": `color-mix(in srgb, var(--secondary) ${TABLE_BAND}%, white)` },
    keys: [["table", 'data-slot="table-header"']] },
  { why: "The same in dark, where the band takes the brighter step.",
    layer: "base",
    sel: ['[data-slot="table-header"]:where(.dark *)'], decl: { "background-color": "var(--secondary)" },
    keys: [["table", 'data-slot="table-header"']] },
  { why: "The stock table marks a selected row with the near-white muted ground; it takes the selected one and the inks that read on it, as bg-selected gives. Not on bg-panel, whose white inks need its own tint, nor where the call site colours the selected row under one more variant.",
    sel: ['[data-slot="table-row"].data-\\[state\\=selected\\]\\:bg-muted[data-state="selected"]:not(.bg-panel *, [class*=":data-[state=selected]:bg-"], [class*="data-[state=selected]:hover:bg-"])'], decl: { "background-color": "var(--selected)", ...ROW_INKS["@utility bg-selected"] },
    keys: [["table", "data-[state=selected]:bg-muted"]] },
  { why: "On an iPhone a date, time or month field is the system's own control, which ignores width and height and runs out of its place. A call-site appearance wins.",
    layer: "base",
    sel: ['[data-slot="input"]:is([type="date"], [type="time"], [type="month"], [type="week"], [type="datetime-local"])'], decl: { appearance: "none" },
    keys: [["input", 'data-slot="input"']] },
  { why: "The lines between rows are finer than the edge of the Card around them, so the figures stand out. A call-site border colour wins.",
    layer: "base",
    sel: ['[data-slot="table-row"]'], decl: { "border-color": "color-mix(in oklab, var(--border) 65%, transparent)" },
    keys: [["table", "border-b transition-colors"]] },
  { why: "A table that runs to the edges of its Card (CardContent px-0) starts and ends on the Card's own text edge.",
    sel: ['[data-slot="card-content"].px-0 [data-slot="table-row"] > :first-child'], decl: { "padding-inline-start": "var(--card-spacing)" },
    keys: [["table", 'data-slot="table-row"'], ["card", 'data-slot="card-content"']] },
  { why: "The same, at the end.",
    sel: ['[data-slot="card-content"].px-0 [data-slot="table-row"] > :last-child'], decl: { "padding-inline-end": "var(--card-spacing)" },
    keys: [["table", 'data-slot="table-row"'], ["card", 'data-slot="card-content"']] },
  { why: "The ink of those headings.",
    sel: ['[data-slot="table-header"] [data-slot="table-head"].text-foreground'], decl: { color: "var(--secondary-foreground)" },
    keys: [["table", "whitespace-nowrap text-foreground"]] },
  { why: "Their weight, in its own rule: a call-site weight replaces the class it is keyed on.",
    sel: ['[data-slot="table-header"] [data-slot="table-head"].font-medium'], decl: { "font-weight": "600" },
    keys: [["table", "align-middle font-medium whitespace-nowrap"]] },
  { why: "Stock CardFooter starts at the left, so each app had its buttons elsewhere: they stand at the bottom right, what stands before them stays left. A footer with a layout of its own (justify, column, grid, reverse, an auto margin on a child) keeps it.",
    layer: "base",
    sel: [`${FOOTER_FREE} > ${ACTION}:not(${ACTION} ~ *)`], decl: { "margin-inline-start": "auto" },
    keys: [["card", "flex items-center rounded-b-xl"], ["button", 'data-slot="button"']] },
  { why: "Stock Card titles are medium at body size, so a page of cards has no headings to scan; semibold gives it some.",
    sel: ['[data-slot="card-title"].font-medium'], decl: { "font-weight": "600", "letter-spacing": "-0.01em" },
    keys: [["card", "text-base leading-snug font-medium"]] },
  { why: "Stock fills a hovered sidebar item like the current page, so two items look current; hover is half that tint.",
    sel: [`[data-slot="sidebar-menu-button"].hover\\:bg-sidebar-accent:not(${ACTIVE}):hover`],
    decl: { "background-color": "color-mix(in oklab, var(--sidebar-accent) 45%, transparent)", color: "var(--sidebar-foreground)" },
    keys: [["sidebar", "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"]] },
  { why: "A button's label is semibold, so it reads as something to press and not as text in a box. A call-site weight wins.",
    sel: [`${BUTTON}.font-medium`], decl: { "font-weight": "600" },
    keys: [["button", "text-sm font-medium"]] },
  { why: "On a white page the stock outline button is a grey hairline, a box more than a button; a clear brand edge says it can be pressed. Dark has its own stronger edge. The variable, not the edge itself, so focus, an invalid state and a call-site border keep theirs.",
    sel: [`${OUTLINE}:not(.dark *)`], decl: { "--border": "color-mix(in oklab, var(--primary) 75%, var(--card))" },
    keys: [["button", "border-border bg-background hover:bg-muted"]] },
  { why: "Its label takes the brand colour. Layered, so a call-site ink wins.",
    layer: "base",
    sel: [OUTLINE], decl: { color: "var(--primary-ink, var(--primary))" },
    keys: [["button", "border-border bg-background hover:bg-muted"]] },
  { why: "The same button under the pointer: the light brand tint, and the full brand colour on its edge.",
    sel: [`${OUTLINE}[class*="hover:bg-muted hover:text-foreground"]:not(.dark *):hover`], decl: { "--border": "var(--primary)", "background-color": "var(--accent)", color: "var(--accent-foreground)" },
    keys: [["button", "hover:bg-muted hover:text-foreground"]] },
  { why: "The stock secondary fill is the pale tint of badges and avatars, so the button does not look pressable; it takes the clear light brand colour.",
    sel: [`${BUTTON}.bg-secondary:not(.dark *)`], decl: { "--secondary": `color-mix(in oklab, var(--panel-tile) ${SECONDARY_FILL.rest}%, var(--card))` },
    keys: [["button", "bg-secondary text-secondary-foreground"]] },
  { why: "The same in dark.",
    sel: [`${BUTTON}.bg-secondary:is(.dark *)`], decl: { "--secondary": `color-mix(in oklab, var(--primary) ${SECONDARY_FILL.dark}%, var(--accent))` },
    keys: [["button", "bg-secondary text-secondary-foreground"]] },
  { why: "The light one under the pointer.",
    sel: [`${BUTTON}.bg-secondary[class*="hover:bg-[color-mix(in_oklch,var(--secondary)"]:not(.dark *):hover`], decl: { "background-color": `color-mix(in oklab, var(--primary) ${SECONDARY_FILL.hoverPrimary}%, var(--panel-tile))` },
    keys: [["button", "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary)"]] },
  { why: "Those two variables are the button's own: a Separator or a Badge inside it keeps the page's.",
    sel: [`${BUTTON}:is(.border-border.bg-background, .bg-secondary):not(.dark *) > *`], decl: { "--border": themes.light.border, "--secondary": themes.light.secondary },
    keys: [["button", "border-border bg-background hover:bg-muted"], ["button", "bg-secondary text-secondary-foreground"]] },
  { why: "The same in dark, where only the secondary is changed.",
    sel: [`${BUTTON}.bg-secondary:is(.dark *) > *`], decl: { "--secondary": themes.dark.secondary },
    keys: [["button", "bg-secondary text-secondary-foreground"]] },
  { why: "The one amber button of a page stands a step above the others: 36px. A call-site height wins, one at a breakpoint too.",
    sel: [`${BUTTON}.bg-cta.h-8${noVariant("h")}`], decl: { height: "2.25rem" },
    keys: [["button", "h-8 gap-1.5 px-2.5"]] },
  { why: "And has a little more air at its end; a call-site px- or pr- wins.",
    sel: [`${BUTTON}.bg-cta.h-8.px-2\\.5${noVariant("px")}:not([class*=" pr-"])`], decl: { "padding-inline-end": "0.875rem" },
    keys: [["button", "h-8 gap-1.5 px-2.5"]] },
  { why: "The same at its start, where no icon stands.",
    sel: [`${BUTTON}.bg-cta.h-8.px-2\\.5${noVariant("px")}:not([class*=" pl-"], :has(> [data-icon="inline-start"]))`], decl: { "padding-inline-start": "0.875rem" },
    keys: [["button", "h-8 gap-1.5 px-2.5"], ["button", "has-data-[icon=inline-start]:pl-2"]] },
  { why: "Stock menus are as wide as the button that opens them, down to 128px, so a name breaks or is cut. 192px holds an icon and two or three words. A call-site min-width wins, on a dropdown menu a call-site width too.",
    sel: ['[data-slot="dropdown-menu-content"].min-w-32.w-\\(--radix-dropdown-menu-trigger-width\\)', '[data-slot="dropdown-menu-sub-content"].min-w-\\[96px\\]', '[data-slot="context-menu-content"].min-w-36',
          '[data-slot="context-menu-sub-content"].min-w-32', '[data-slot="select-content"].min-w-36'].map((sel) => sel + noVariant("min-w")),
    decl: { "min-width": "12rem" },
    keys: [["dropdown-menu", "w-(--radix-dropdown-menu-trigger-width) min-w-32"], ["dropdown-menu", "min-w-[96px]"], ["context-menu", "min-w-36"], ["context-menu", "min-w-32"], ["select", "min-w-36"]] },
  { why: "A select that takes the width of its text jumps with every choice and is hard to hit; 160px at least. Keyed on the stock w-fit, so a call-site width wins, and layered, so a call-site min-width does too.",
    layer: "base",
    sel: ['[data-slot="select-trigger"].w-fit', '[data-slot="native-select-wrapper"].w-fit'], decl: { "min-width": "10rem" },
    keys: [["select", "flex w-fit items-center"], ["native-select", "relative w-fit"]] },
  { why: "Stock sidebar items touch, so the hovered one and the current page beside it read as one box.",
    sel: ['[data-slot="sidebar-menu"].gap-0'], decl: { gap: "0.25rem" },
    keys: [["sidebar", "flex w-full min-w-0 flex-col gap-0"]] },
  { why: "The current page in the sidebar is a tint alone, a weak sign on its own: its name is semibold.",
    sel: [`[data-slot="sidebar-menu-button"].data-active\\:font-medium${ACTIVE}`], decl: { "font-weight": "600" },
    keys: [["sidebar", "data-active={isActive}"], ["sidebar", "data-active:font-medium"]] },
  { why: "The same page's icon takes the primary, so the row is marked twice.",
    layer: "base",
    sel: [`${CURRENT_PAGE} > svg`], decl: { color: "var(--sidebar-primary)" },
    keys: [["sidebar", "data-active={isActive}"]] },
  { why: "Collapsed to icons there is no name to embolden, so the current page is a solid square with a light icon.",
    sel: [COLLAPSED_PAGE, `${COLLAPSED_PAGE} > svg`],
    decl: { "background-color": "var(--sidebar-primary)", color: "var(--sidebar-primary-foreground)" },
    keys: [["sidebar", "data-active:bg-sidebar-accent"], ["sidebar", 'data-collapsible={state === "collapsed" ? collapsible : ""}']] },
  { why: "Forced colours drop every tint, the current page's too; the system's own selection colours mark it.",
    media: "(forced-colors: active)",
    sel: [CURRENT_PAGE, `${CURRENT_PAGE} > svg`, COLLAPSED_PAGE, `${COLLAPSED_PAGE} > svg`],
    decl: { "forced-color-adjust": "none", "background-color": "Highlight", color: "HighlightText" },
    keys: [["sidebar", "data-active={isActive}"]] },
  { why: "The stock ScrollArea thumb paints bg-border, too faint to find on a card.",
    sel: ['[data-slot="scroll-area-thumb"]'], decl: { "background-color": "var(--scrollbar)" },
    keys: [["scroll-area", 'data-slot="scroll-area-thumb"']] },
  { why: 'Stock Switch paints "off" with --input, a teal-grey too close to the primary "on".',
    sel: ['[data-slot="switch"]:is([data-state="unchecked"], [data-unchecked])'], decl: { "background-color": "var(--switch-track)" },
    keys: [["switch", "data-unchecked:bg-input"]] },
  { why: "Stock inactive Tabs trigger is text-foreground/60: 4.5:1 exactly on muted, under once rendered.",
    sel: ['[data-slot="tabs-trigger"].text-foreground\\/60:not([data-state="active"], [data-active], :hover)'],
    decl: { color: "var(--muted-foreground)" },
    keys: [["tabs", "text-foreground/60"]] },
  { why: "The line under the current tab is stock foreground; every other current mark (section nav, bottom nav, sidebar) is the primary.",
    sel: ['[data-slot="tabs-trigger"].after\\:bg-foreground::after'], decl: { "background-color": "var(--primary)" },
    keys: [["tabs", "after:bg-foreground"]] },
  { why: "Stock fills the Command search field with input/30: on a white panel that is the grey of a disabled field.",
    sel: ['[data-slot="command-input-wrapper"] > .bg-input\\/30:not(.dark *)'], decl: { "background-color": "transparent", "border-color": "var(--input)" },
    keys: [["command", "border-input/30 bg-input/30"]] },
  { why: "A stock Badge is a full pill, softer than anything beside it; a chip has the small corner of the same scale. A call-site radius wins.",
    sel: ['[data-slot="badge"].rounded-4xl'], decl: { "border-radius": "calc(var(--radius) * 0.8)" },
    keys: [["badge", "rounded-4xl"]] },
  { why: "The neutral secondary chip has no edge: on a selected row it is the same tint as the ground and disappears. The soft status chips all carry a -border role; this gives it one (not while focused, where the stock focus border wins).",
    sel: ['[data-slot="badge"].bg-secondary:not(:focus-visible)'], decl: { "border-color": "var(--accent-border)" },
    keys: [["badge", "bg-secondary"]] },
  { why: "Stock Alert description is text-destructive/90: an alpha-faded fill ink that fails 4.5 on the deepened destructive-soft tint; full --destructive reads the same and passes.",
    sel: ['[class*="alert-description]:text-destructive/90"] > [data-slot="alert-description"]'],
    decl: { color: "var(--destructive)" },
    keys: [["alert", "text-destructive/90"]] },
  { why: "The search words of a stock Command name no colour, and Tailwind's own is half the text colour: 3.2:1 on the popover, 2.7:1 in dark.",
    sel: ['[data-slot="command-input"]::placeholder'], decl: { color: "var(--muted-foreground)" },
    keys: [["command", 'data-slot="command-input"']] },
  { why: "Stock Command search icon is opacity-50: 2.0:1 on the popover, under the 3:1 an icon needs.",
    sel: ['[data-slot="command-input-wrapper"] svg.opacity-50'], decl: { opacity: "1" },
    keys: [["command", "size-4 shrink-0 opacity-50"]] },
  { why: "Stock dark invalid fields fade the border to destructive/50: 2.7:1, under the 3:1 a control boundary needs.",
    sel: ['.dark [data-slot="input"][aria-invalid="true"]', '.dark [data-slot="textarea"][aria-invalid="true"]',
          '.dark [data-slot="native-select"][aria-invalid="true"]', '.dark [data-slot="select-trigger"][aria-invalid="true"]',
          '.dark [data-slot="checkbox"][aria-invalid="true"]', '.dark [data-slot="radio-group-item"][aria-invalid="true"]'],
    decl: { "border-color": "var(--destructive)" },
    keys: [["input", "dark:aria-invalid:border-destructive/50"], ["textarea", "dark:aria-invalid:border-destructive/50"],
           ["native-select", "dark:aria-invalid:border-destructive/50"], ["select", "dark:aria-invalid:border-destructive/50"],
           ["checkbox", "dark:aria-invalid:border-destructive/50"], ["radio-group", "dark:aria-invalid:border-destructive/50"]] },
  { why: "On touch the collapsed sidebar rail holds 44px buttons, its padding and its 1px edge. Stock SidebarProvider sets --sidebar-width-icon as an inline style, which only !important in a stylesheet can override.",
    media: "(pointer: coarse)",
    sel: ['[data-slot="sidebar-wrapper"]'], decl: { "--sidebar-width-icon": "3.8125rem !important" },
    keys: [["sidebar", '"--sidebar-width-icon": SIDEBAR_WIDTH_ICON']] },
  { why: "Stock squares a menu button of the collapsed rail to 32px; on touch it is 44px, with its icon, or the person's picture, in the middle. In the base layer, where !important beats stock's own in the utilities layer.",
    media: "(pointer: coarse)", layer: "base",
    sel: ['[data-collapsible="icon"] [data-sidebar="menu-button"]'], decl: { "min-width": "2.75rem", "min-height": "2.75rem", padding: "0.875rem !important" },
    keys: [["sidebar", 'data-sidebar="menu-button"'], ["sidebar", "group-data-[collapsible=icon]:size-8!"], ["sidebar", "group-data-[collapsible=icon]:p-2!"]] },
  { why: "The same for a large one, such as the person's row: a 32px picture.",
    media: "(pointer: coarse)", layer: "base",
    sel: ['[data-collapsible="icon"] [data-sidebar="menu-button"][data-size="lg"]'], decl: { padding: "0.375rem !important" },
    keys: [["sidebar", "group-data-[collapsible=icon]:p-0!"]] },
  { why: "On touch every stock control reaches a 44px target (WCAG 2.5.5, the platform guidelines) for a thumb or a gloved finger; a mouse keeps Nova's density. min-height, so a taller control is untouched and a call-site height still sets the desk size. A Button used as a menu, popover or dialog trigger (`asChild`) has its slot replaced by the trigger's own, so `button[data-slot$=\"-trigger\"][data-size]` keeps it on the floor; the two buttons of an AlertDialog have slots of their own as well.",
    media: "(pointer: coarse)",
    sel: ['[data-slot="button"]', '[data-slot="input"]', '[data-slot="native-select"]', '[data-slot="select-trigger"]',
          '[data-slot="input-group"]', '[data-slot="toggle"]', '[data-slot="toggle-group-item"]', '[data-slot="tabs-trigger"]',
          '[data-slot="pagination-link"]', '[data-slot="accordion-trigger"]', '[data-slot="sidebar-menu-button"]',
          '[data-slot="dropdown-menu-item"]', '[data-slot="dropdown-menu-checkbox-item"]', '[data-slot="dropdown-menu-radio-item"]',
          '[data-slot="dropdown-menu-sub-trigger"]', '[data-slot="context-menu-item"]', '[data-slot="select-item"]',
          '[data-slot="command-item"]', 'a[data-slot="item"]', 'button[data-slot="item"]', 'button[data-slot$="-trigger"][data-size]', 'button[data-slot$="-close"][data-size]', 'button[data-slot="alert-dialog-action"]', 'button[data-slot="alert-dialog-cancel"]'],
    decl: { "min-height": "2.75rem" },
    keys: [["button", 'data-slot="button"'], ["input", 'data-slot="input"'], ["native-select", 'data-slot="native-select"'],
           ["select", 'data-slot="select-trigger"'], ["input-group", 'data-slot="input-group"'], ["toggle", 'data-slot="toggle"'],
           ["toggle-group", 'data-slot="toggle-group-item"'], ["tabs", 'data-slot="tabs-trigger"'],
           ["pagination", 'data-slot="pagination-link"'], ["accordion", 'data-slot="accordion-trigger"'],
           ["sidebar", 'data-slot="sidebar-menu-button"'], ["dropdown-menu", 'data-slot="dropdown-menu-item"'],
           ["dropdown-menu", 'data-slot="dropdown-menu-checkbox-item"'], ["dropdown-menu", 'data-slot="dropdown-menu-radio-item"'],
           ["dropdown-menu", 'data-slot="dropdown-menu-sub-trigger"'], ["context-menu", 'data-slot="context-menu-item"'],
           ["select", 'data-slot="select-item"'], ["command", 'data-slot="command-item"'], ["item", 'data-slot="item"'],
           ["dropdown-menu", 'data-slot="dropdown-menu-trigger"'], ["dialog", 'data-slot="dialog-close"'], ["sheet", 'data-slot="sheet-close"'],
           ["alert-dialog", 'data-slot="alert-dialog-action"'], ["alert-dialog", 'data-slot="alert-dialog-cancel"'], ["button", "data-size={size}"]] },
  { why: "On touch every Button is 44px wide as well as tall: a square icon one, and a short one whose label is hidden on phones (`sr-only sm:not-sr-only`). A labelled Button is already wider, so min-width changes nothing there.",
    media: "(pointer: coarse)",
    sel: ['[data-slot="button"]', 'button[data-slot$="-trigger"][data-size]', 'button[data-slot$="-close"][data-size]', 'button[data-slot="alert-dialog-action"]', 'button[data-slot="alert-dialog-cancel"]', '[data-slot="pagination-link"][data-size^="icon"]'],
    decl: { "min-width": "2.75rem" },
    keys: [["button", "data-size={size}"], ["pagination", 'size = "icon"']] },
  { why: "The X in the corner of a dialog or sheet grows evenly to its 44px, so it stays where a mouse sees it and off the title.",
    media: "(pointer: coarse)",
    sel: ['button[data-slot$="-close"][data-size="icon-sm"].absolute'], decl: { margin: "-0.5rem" },
    keys: [["dialog", "absolute top-2 right-2"], ["sheet", "absolute top-3 right-3"]] },
  { why: "Grown to the corner, that X would paint its focus ring outside the window, where a window that scrolls its own content cuts it. On touch the ring is drawn inside the X.",
    media: "(pointer: coarse)",
    sel: ['button[data-slot$="-close"][data-size="icon-sm"].absolute:focus-visible'], decl: { "box-shadow": `inset 0 0 0 ${RING_PX}px var(--ring)` },
    keys: [["dialog", "absolute top-2 right-2"], ["sheet", "absolute top-3 right-3"]] },
  { why: "The stock title of a dialog is one line high, so the lines of a long one touch. A call-site leading wins.",
    sel: ['[data-slot="dialog-title"].leading-none'], decl: { "line-height": "1.375" },
    keys: [["dialog", "text-base leading-none font-medium"]] },
  { why: "That height is taken back above and below, so a title of one line stays where it is. A call-site margin wins.",
    layer: "base",
    sel: ['[data-slot="dialog-title"].leading-none'], decl: { "margin-block": "-0.1875em" },
    keys: [["dialog", "text-base leading-none font-medium"]] },
  { why: "The horizontal tabs list is a fixed h-8; on touch it grows with its 44px triggers instead of clipping them.",
    media: "(pointer: coarse)",
    sel: ['[data-slot="tabs-list"]'], decl: { height: "auto" },
    keys: [["tabs", "group-data-horizontal/tabs:h-8"]] },
  { why: "Stock checkbox, radio and switch extend their hit area with an after: box 32px tall; on touch it reaches 44px, the visible control unchanged.",
    media: "(pointer: coarse)",
    sel: ['[data-slot="checkbox"]::after', '[data-slot="radio-group-item"]::after', '[data-slot="switch"]::after'],
    decl: { inset: "-0.875rem" },
    keys: [["checkbox", "after:-inset-y-2"], ["radio-group", "after:-inset-y-2"], ["switch", "after:-inset-y-2"]] },
  { why: "A focusable stock table row is as wide as its scroller, so no room fits the outline around it: it is drawn inside the row's edge. Layered, beside the generic outline, so a call-site ring or outline utility still wins.",
    layer: "base",
    sel: ['[data-slot="table-row"]:focus-visible'], decl: { "outline-offset": `-${FOCUS_REACH}px` },
    keys: [["table", 'data-slot="table-row"']] },
  { why: "A table wider than its container scrolls a focused cell control into view; an engine that aligns it to the edge leaves the ring this room.",
    layer: "base",
    sel: ['[data-slot="table-container"]'], decl: { "scroll-padding": `${FOCUS_REACH}px` },
    keys: [["table", 'data-slot="table-container"']] },
  { why: "Stock SidebarInset is a flex item at min-width auto, so a wide child (a tab row, a long code line) widens the page instead of scrolling inside it.",
    layer: "base",
    sel: ['[data-slot="sidebar-inset"]'], decl: { "min-width": "0" },
    keys: [["sidebar", 'data-slot="sidebar-inset"']] },
  { why: "Sonner's `richColors` paints its own green, blue, yellow and red; these are the soft status trios. Its --success/info/warning-border share our role names, so `inherit` takes the role back from the page. It also sets its own font stack.",
    sel: ["[data-sonner-toaster].toaster[data-sonner-theme]"],
    decl: {
      "font-family": "inherit",
      "--success-bg": "var(--success-soft)", "--success-border": "inherit", "--success-text": "var(--success-soft-foreground)",
      "--info-bg": "var(--info-soft)", "--info-border": "inherit", "--info-text": "var(--info-soft-foreground)",
      "--warning-bg": "var(--warning-soft)", "--warning-border": "inherit", "--warning-text": "var(--warning-soft-foreground)",
      "--error-bg": "var(--destructive-soft)", "--error-border": "var(--destructive-border)", "--error-text": "var(--destructive-soft-foreground)",
    },
    keys: [["sonner", "toaster group"]] },
  { why: "Stock Card is overflow-hidden, which makes it the scroll container of a sticky child: a save-bar in it would never pin to the screen. clip still cuts at the rounded corner and is no scroll container.",
    sel: ['[data-slot="card"].overflow-hidden:has([data-slot="save-bar"])'], decl: { overflow: "clip" },
    keys: [["card", "overflow-hidden rounded-xl"]] },
  { why: "overflow-hidden also let that Card shrink in a grid or flex row; clip does not.",
    layer: "base",
    sel: ['[data-slot="card"]:has([data-slot="save-bar"])'], decl: { "min-width": "0" },
    keys: [["card", 'data-slot="card"']] },
];

/* What a rule stands in, the outermost first. */
const atRules = (r) => [r.layer && `@layer ${r.layer}`, r.media && `@media ${r.media}`].filter(Boolean);

/** `{selector: declarations}` for the registry's cssVars/css object. */
export const stockOverridesObject = () => {
  const out = {};
  for (const r of STOCK_OVERRIDES) {
    const into = atRules(r).reduce((o, at) => (o[at] ??= {}), out);
    into[r.sel.join(", ")] = r.decl;
  }
  return out;
};

/* Declarations, one per line, an object value as a nested rule; `decl` writes custom properties. */
const css = (obj, indent = "  ", pre = "") =>
  Object.entries(obj).map(([k, v]) =>
    typeof v === "object" ? `${indent}${k} {\n${css(v, indent + "  ")}\n${indent}}` : `${indent}${pre}${k}: ${v};`).join("\n");
const decl = (obj, indent) => css(obj, indent, "--");

const ruleCss = (r, pad) =>
  `${r.sel.map((s) => pad + s).join(",\n")} {\n${css(r.decl, pad + "  ")}\n${pad}}\n`;

const STOCK_OVERRIDES_CSS = STOCK_OVERRIDES.map((r) => {
  const ats = atRules(r), pads = ats.map((_, i) => "  ".repeat(i));
  return `${r.why ? `/* ${r.why} */\n` : ""}${ats.map((at, i) => `${pads[i]}${at} {\n`).join("")}${ruleCss(r, "  ".repeat(ats.length))}${pads.reverse().map((pad) => `${pad}}\n`).join("")}`;
}).join("\n");

/* The bars of the bottom-nav and save-bar blocks cover the foot of the page, the app-header of a phone and the notice-bar its top. --bottom-nav-h is
   the nav's height (save-bar sits on it); --bottom-clear is what a focused field must scroll
   clear of, read by html here and by an inner scroller as scroll-pb-(--bottom-clear). In
   @layer base, so a page's own value wins. The save-bar rule comes second: it counts the nav in. */
/* At the top the room is a margin of the focused control, never scroll-padding of the page: a control
   of the bar itself would lie in that padding, and its focus would move the page. For the same reason
   not on a section-nav that is pinned there. */
const BELOW_BARS = ':focus-visible:not([data-slot="app-header"] *, [data-slot="notice-bar"] *, [data-slot="section-nav"][class*="sticky"] *, [role="dialog"] *, [role="alertdialog"] *)';
const ROOM_ABOVE = { "scroll-margin-top": "calc(var(--app-header-clear, 0.5rem) + var(--notice-h, 0px))" };
/* An app-header that stands alone stays at the top at every width; the one AppShell holds is gone from md up. */
const HEADER_ALONE = 'html:has([data-slot="app-header"]:not([data-slot="app-shell-phone"] *))';
export const BOTTOM_BARS = {
  /* The media query is outermost: the shadcn CLI drops one nested inside a selector. */
  "@media (width < 48rem)": {
    'html:has([data-slot="bottom-nav"])': {
      "--bottom-nav-h": "calc(3.5rem + 1px + env(safe-area-inset-bottom))",
      "--bottom-clear": "calc(var(--bottom-nav-h) + 0.5rem)",
    },
    /* The header and room for a focus ring. Also while it is away: scrolling up to the focused field brings it back. */
    'html:has([data-slot="app-header"])': { "--app-header-clear": "4rem" },
    [`html:has([data-slot="app-header"]) ${BELOW_BARS}`]: ROOM_ABOVE,
  },
  "@media (width >= 48rem)": {
    [HEADER_ALONE]: { "--app-header-clear": "4rem" },
    [`${HEADER_ALONE} ${BELOW_BARS}`]: ROOM_ABOVE,
  },
  'html:has([data-slot="save-bar"])': { "--bottom-clear": "calc(var(--bottom-nav-h, 1rem) + 4.5rem)" },
  /* Room for a refusal of three lines. */
  'html:has([data-slot="save-bar-error"])': { "--bottom-clear": "calc(var(--bottom-nav-h, 1rem) + 9rem)" },
  'html:has([data-slot="bottom-nav"], [data-slot="save-bar"])': { "scroll-padding-bottom": "var(--bottom-clear, auto)" },
  /* The notice-bar stands under a header, so the two heights add up. Two lines on a phone.
     `auto`: see ROOM_ABOVE; stated, so a theme installed as a copy holds no padding either. */
  'html:has([data-slot="notice-bar"] > [data-tone])': { "--notice-h": "2.5rem", "scroll-padding-top": "auto" },
  [`html:has([data-slot="notice-bar"] > [data-tone]) ${BELOW_BARS}`]: ROOM_ABOVE,
  "@media (width < 40rem)": { 'html:has([data-slot="notice-bar"] > [data-tone])': { "--notice-h": "3.5rem" } },
};

/* A table that reads as a list of cards where its own place is narrower than 40rem, on a phone, beside a
   sidebar or in a narrow card: `table-stack` on the stock Table, `data-label` on each cell. One DOM at both widths; the hidden column heading becomes the cell's label.
   Plain rules, not an @utility: the shadcn CLI breaks `&` under a media query. The layout is in
   @layer base, so a call-site utility (`hidden`, `p-4`) wins; what must beat a stock utility is
   unlayered and keyed on that class. */
const STACK_NARROW = "@container table (width < 40rem)";
const ROWS = '.table-stack > :is([data-slot="table-body"], [data-slot="table-footer"])';
const ROW = `${ROWS} > [data-slot="table-row"]`;
const CELL = `${ROW} > :is([data-slot="table-cell"], [data-slot="table-head"])`;
/* A heading that holds a control (sort, help, select all) stays, in a row above the cards. */
const HELD = ":has(a[href], button, input, select)";
const HEADER = '.table-stack > [data-slot="table-header"]';
const HEAD_ROW = `${HEADER} > [data-slot="table-row"]`;
const HEADING = `${HEAD_ROW} > [data-slot="table-head"]`;
/* `data-corner` on the state's cell: at the top right of the card, beside the first cell, as on every card. */
const CORNERED = `${ROW}:has(> [data-corner])`;
/* In a Card its rows are lines with a hairline between them: no card inside a card. Directly in a
   CardContent that has an inset, or in a `data-slot="table-frame"` in it (a wrapper that neither scrolls nor has an edge), their words stand on its line and the row reaches 0.5rem past it on both sides, for its
   tint, its outline and the ring of a button; anywhere else they keep an inset of their own. */
const IN_CARD = '[data-slot="card"]';
const ROOMY = '[data-slot="card-content"]:not([class*="px-0"], [class*="p-0"])';
const INSET = `:is(${ROOMY}, ${ROOMY} > [data-slot="table-frame"]) > [data-slot="table-container"]`;
const SECTION = ':is([data-slot="table-body"], [data-slot="table-footer"])';
export const TABLE_STACK = {
  base: {
    '[data-slot="table-container"]:has(> .table-stack)': { container: "table / inline-size" },
    [STACK_NARROW]: {
      [`.table-stack, ${ROWS}`]: { display: "flex", "flex-direction": "column", gap: "0.75rem" },
      [`${HEADER}:not(${HELD})`]: { display: "none" },
      [`${HEADER}${HELD}`]: { display: "block", "background-color": "transparent" },
      [HEAD_ROW]: { display: "flex", "flex-wrap": "wrap", "align-items": "center" },
      /* The room of a focus ring: the stock container cuts what reaches past it. */
      [`${HEADING}${HELD}`]: { "padding-block": "0.25rem" },
      /* Below the cards, as caption-bottom puts it below the table. */
      '.table-stack > [data-slot="table-caption"]': { display: "block", order: "1" },
      [ROW]: { display: "flex", "flex-direction": "column", gap: "0.375rem", padding: "0.75rem 1rem", "border-radius": "var(--radius)" },
      [CELL]: { height: "auto", "overflow-wrap": "anywhere" },
      [`${CELL}[data-label]::before`]: {
        content: "attr(data-label)", display: "block", "font-size": "var(--text-xs)",
        "line-height": "var(--text-xs--line-height)", "font-weight": "400", color: "var(--muted-foreground)",
      },
      [CORNERED]: { display: "grid", "grid-template-columns": "minmax(0, 1fr) fit-content(50%)", "column-gap": "0.75rem" },
      [`${CORNERED} > *`]: { "grid-column": "1 / -1" },
      [`${CORNERED} > :first-child`]: { "grid-area": "1 / 1" },
      [`${CORNERED} > [data-corner]`]: { "grid-area": "1 / 2" },
      [`${CORNERED} > [data-corner]:first-child + *`]: { "grid-area": "1 / 1" },
      [`${IN_CARD} .table-stack, ${IN_CARD} ${ROWS}`]: { gap: "0" },
      [`${IN_CARD} ${ROW}`]: { "border-radius": "0" },
      [`${IN_CARD} ${HEAD_ROW}`]: { "padding-inline": "0.75rem" },
      [`${INSET} > ${ROW}`]: { "margin-inline": "-0.5rem", "padding-inline": "0.5rem" },
      [`${INSET} > ${HEAD_ROW}`]: { "padding-inline": "0" },
      /* A state says itself what it is. */
      [`${CELL}[data-corner]::before`]: { content: "none" },
    },
  },
  unlayered: {
    [STACK_NARROW]: {
      '.table-stack > [data-slot="table-footer"].border-t': { border: "0" },
      '.table-stack > [data-slot="table-footer"].bg-muted\\/50': { "background-color": "transparent" },
      [`${HEAD_ROW}.border-b`]: { border: "0" },
      [`${HEADING}.px-2`]: { "padding-inline": "0.25rem" },
      [`${HEADING}.h-10`]: { height: "auto" },
      [`${HEADING}.whitespace-nowrap`]: { "white-space": "normal" },
      /* Hidden from the eye only: a screen reader counts the columns, so each cell keeps its own heading. Its column's width is no width here. */
      [`${HEADING}:not(${HELD})`]: { position: "absolute", padding: "0", width: "1px", "min-width": "0", "max-width": "1px", height: "1px", overflow: "hidden", "clip-path": "inset(50%)" },
      [`${ROW}.border-b`]: { border: "1px solid var(--border)" },
      [`${IN_CARD} ${ROW}.border-b`]: { border: "0" },
      [`${IN_CARD} ${ROW}.border-b:not(:first-child), ${IN_CARD} .table-stack > ${SECTION} ~ ${SECTION} > [data-slot="table-row"].border-b`]: { "border-top": "1px solid var(--border)" },
      [`${CELL}.p-2`]: { padding: "0" },
      [`${CELL}.px-2`]: { "padding-inline": "0" },
      [`${CELL}.h-10`]: { height: "auto" },
      [`${CELL}.whitespace-nowrap`]: { "white-space": "normal" },
      [`${CELL}[data-label]`]: { "text-align": "start" },
    },
    /* The room those rows reach into; what is in the table stays where it was. */
    [`${INSET}.w-full:has(> .table-stack)`]: { width: "calc(100% + 1rem)", "margin-inline": "-0.5rem", "padding-inline": "0.5rem" },
  },
};

/* `item-rows` on an ItemGroup: one list with a hairline between rows, not a stack of boxes.
   Unlayered and keyed on the slots: it replaces the stock gap, radius and side padding. */
export const ITEM_ROWS = {
  '.item-rows[data-slot="item-group"]': { gap: "0" },
  '.item-rows[data-slot="item-group"] [data-slot="item"]': { "border-radius": "0", "border-width": "0", "padding-inline": "0", "padding-block": "0.75rem" },
  /* The row is the Item, or a role="listitem" around an Item that is a link or a button. */
  '.item-rows[data-slot="item-group"] > :not(:first-child)': { "border-top": "1px solid var(--border)" },
};

export const FONTS = {
  sans: '"Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
};

/* App type scale: size / line-height. 14 is app body, 12 the floor. */
export const TYPE = {
  xs: ["0.75rem", "1rem"],
  sm: ["0.875rem", "1.25rem"],
  base: ["1rem", "1.5rem"],
  lg: ["1.125rem", "1.75rem"],
  xl: ["1.25rem", "1.75rem"],
  "2xl": ["1.5rem", "2rem"],
  "3xl": ["1.875rem", "2.25rem"],
  /* Marketing display — fluid. */
  "display-sm": ["clamp(1.75rem, 3.4vw, 3rem)", "1.1"],
  display: ["clamp(2.375rem, 5vw, 4.5rem)", "1.05"],
};

/* Stock slots that are controls and carry a focus ring. */
export const FOCUS_CONTROLS =
  ':is([data-slot="button"], [data-slot$="-trigger"]:not([data-slot$="sub-trigger"]), [data-slot="checkbox"], [data-slot="radio-group-item"], ' +
  '[data-slot="switch"], [data-slot="toggle"], [data-slot="toggle-group-item"], [data-slot="slider-thumb"], ' +
  '[data-slot="badge"], [data-slot="sidebar-menu-button"], [data-slot="sidebar-menu-sub-button"], ' +
  '[data-slot="pagination-link"], [data-slot="alert-dialog-action"], [data-slot="alert-dialog-cancel"], ' +
  '[data-slot="dialog-close"], [data-slot="sheet-close"], [data-slot="sidebar-menu-action"], ' +
  '[data-slot="sidebar-group-action"], [data-slot="sidebar-rail"], [data-slot="navigation-menu-link"])';
/* Stock field slots, native fields outside any slot, and the input group around its control. */
export const FOCUS_FIELDS =
  ':is([data-slot="input"], [data-slot="textarea"], [data-slot="select-trigger"], [data-slot="native-select"], [data-slot="sidebar-input"], ' +
  'input:not([data-slot]):not([type="checkbox"]):not([type="radio"]), textarea:not([data-slot]), select:not([data-slot])):focus-visible, ' +
  '[data-slot="input-group"]:has([data-slot="input-group-control"]:focus-visible)';
/* A field the browser filled in looks like the others. Its own colours are !important, so ours are painted over them:
   the ink as the text's fill, the ground as an inner shadow, which a ring joins through --autofill. In an input
   group the group is the ground, and the browser's stays behind the letters. */
const FILLED_IN = ':is(input, textarea, select):autofill';
const FILLED = `${FILLED_IN}:not([data-slot="input-group-control"])`;
const AUTOFILL = "var(--autofill, 0 0 #0000)";
/* Selector -> declarations, unlayered, for theme.css and leanwise-base. A refused form puts the focus in the first wrong
   field: that one stays red, with a solid ring. */
export const FIELD_FOCUS = {
  /* Forced colours leave a text's fill alone, so there the system's own ink stays. */
  "@media (forced-colors: none)": {
    [FILLED_IN]: { "-webkit-text-fill-color": "var(--foreground)", "caret-color": "var(--foreground)" },
    [`[data-slot="field"][data-invalid="true"] ${FILLED_IN}`]: { "-webkit-text-fill-color": "var(--destructive)" },
  },
  [FILLED]: { "--autofill": "inset 0 0 0 100rem var(--field)", "box-shadow": AUTOFILL },
  /* The stock halo of a refused field, 20% in light and 40% in dark. */
  [`${FILLED}[aria-invalid="true"]`]: { "box-shadow": `${AUTOFILL}, 0 0 0 3px color-mix(in oklab, var(--destructive) 20%, transparent)` },
  [`${FILLED}[aria-invalid="true"]:is(.dark *)`]: { "box-shadow": `${AUTOFILL}, 0 0 0 3px color-mix(in oklab, var(--destructive) 40%, transparent)` },
  [`${FILLED_IN}[data-slot="input-group-control"]`]: { "background-clip": "text" },
  [FOCUS_FIELDS]: { outline: "none", "border-color": "var(--ring)", "box-shadow": `${AUTOFILL}, 0 0 0 1px var(--ring)` },
  [`:is(${FOCUS_FIELDS}):is([aria-invalid="true"], :has([aria-invalid="true"]))`]: { "border-color": "var(--destructive)", "box-shadow": `${AUTOFILL}, 0 0 0 2px var(--destructive)` },
};

/* 8px for a control; a card or panel is 12px, a chip 6px. */
export const RADIUS = "0.5rem";
export const RADIUS_XL = "calc(var(--radius) * 1.5)";


/* Every palette role, plus the ramp, becomes a Tailwind colour utility. */
const colorNames = Object.keys(themes.light);

export function buildThemeCss({ strict = false } = {}) {
  const rampVars = Object.fromEntries(Object.entries(ramp).map(([k, v]) => [`brand-${k}`, v]));
  const themeInline = {
    ...Object.fromEntries(colorNames.map((n) => [`color-${n}`, `var(--${n})`])),
    ...Object.fromEntries(Object.keys(ramp).map((k) => [`color-brand-${k}`, `var(--brand-${k})`])),
    "color-brand": "var(--brand-600)",
    ...TEXT_PRIMARY,
    "font-sans": "var(--font-sans)",
    "font-mono": "var(--font-mono)",
    "radius-sm": "calc(var(--radius) * 0.6)",
    "radius-md": "calc(var(--radius) * 0.8)",
    "radius-lg": "var(--radius)",
    "radius-xl": RADIUS_XL,
  };
  /* Emitted unconditionally (`static`) so plain CSS such as marketing.css can read
     the scale even where no utility uses it. */
  const typeScale = Object.fromEntries(
    Object.entries(TYPE).flatMap(([k, [size, lh]]) => [
      [`text-${k}`, size],
      [`text-${k}--line-height`, lh],
    ]),
  );

  const reset = strict
    ? "  /* strict: Tailwind's stock palette is cleared, so bg-emerald-500 emits nothing. */\n" +
      "  --color-*: initial;\n  --color-white: #fff;\n  --color-black: #000;\n" +
      "  --color-transparent: transparent;\n  --color-current: currentColor;\n"
    : "";
  return `/* GENERATED by \`npm run gen\` from src/palette.mjs — do not edit.
   LeanWise theme for Tailwind v4 + shadcn/ui. Import once, after tailwindcss:
     @import "tailwindcss";
     @import "@leanwise/design/${strict ? "theme-strict" : "theme"}.css";${strict ? `
   theme-strict.css is theme.css with Tailwind's stock colour palette removed, so a raw
   palette class compiles to nothing instead of an off-brand colour.` : ""}                                  */

@custom-variant dark (&:is(.dark *));
/* current: an element marked as the current one, whatever the token (page, step, location, true);
   one selector set for every pill, row or tab, instead of one per aria-current value. */
@custom-variant current (&[aria-current]:not([aria-current="false"]));

:root {
  color-scheme: light;
  --radius: ${RADIUS};
  --font-sans: ${FONTS.sans};
  --font-mono: ${FONTS.mono};
${decl(rampVars)}
${decl(themes.light)}
}

.dark {
  color-scheme: dark;
${decl(themes.dark)}
}

@theme inline {
${reset}${decl(themeInline)}
}

@theme static {
${decl(typeScale)}
}

@layer base {
  * {
    @apply border-border outline-ring;
  }
  body {
    @apply bg-background text-foreground font-sans;
    font-size: var(--text-sm);
    line-height: var(--text-sm--line-height);
    -webkit-font-smoothing: antialiased;
  }
  /* Every interactive element shows the pointer — shadcn's Button no longer does. */
  button:not(:disabled),
  [role="button"]:not([aria-disabled="true"]),
  [role="tab"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"],
  [role="option"], [role="switch"], [role="checkbox"], [role="radio"],
  a[href], summary, select, label[for], input[type="checkbox"], input[type="radio"] {
    cursor: pointer;
  }
  /* Native scrollbars take the thumb role and follow the theme (color-scheme). */
  html {
    scrollbar-color: var(--scrollbar) transparent;
  }
  /* A focused field scrolls clear of the bars at the foot and the top of the page. */
${css(BOTTOM_BARS, "  ")}
  /* A dark panel inside a light selected row takes its own link ink. */
${css(DARK_INK_RESET, "  ")}
${css(NATIVE_CHOICE, "  ")}
${css(HONEYCOMB_GROUND, "  ")}
}

${STOCK_OVERRIDES_CSS}
/* Focus is a SOLID brand ring, never faded.
   1. The generic outline sits in @layer base, so a stock \`outline-hidden\` on a menu,
      popover or command list still wins: content surfaces show no ring.
   2. The ring override is UNLAYERED so it beats the \`ring-ring/50\` utilities stock
      controls carry — but only on CONTROLS (stock gives them a ring), never on a
      *-content surface or an item that marks focus with a background.
   3. Fields: border + 1px ring. A borderless input inside a composite (Command, the
      input-group control) is not a field; its group is. */
@layer base {
  :focus-visible {
${css(FOCUS_OUTLINE, "    ")}
  }
}
${FOCUS_CONTROLS}:focus-visible {
  outline: none;
  --tw-ring-color: var(--ring);
  box-shadow: ${FOCUS_RING_SHADOW};
}
/* A scroll or clip container flush to its controls cuts the ring (overflow-x-auto clips all
   four sides). \`focus-room\` on that container gives the ring room without moving anything. */
@utility focus-room {
${css(FOCUS_ROOM)}
}
/* The label of a hovered primary or destructive Button stays at 4.5:1. */
${css(HOVER_UTILITIES, "")}
/* bg-selected and bg-row-hover also set the inks that read on them. */
${css(ROW_INKS, "")}
/* bg-panel: the solid brand surface, with everything that reads on it. */
${css(PANEL, "")}
/* honeycomb: the logo's lattice in two corners of an empty page or a sign-in form. */
${css(HONEYCOMB, "")}
/* table-stack on a Table: a list of cards in a place narrower than 40rem, each cell under its data-label. */
@layer base {
${css(TABLE_STACK.base)}
}
${css(TABLE_STACK.unlayered, "")}
/* item-rows on an ItemGroup: one list with a hairline between rows. */
${css(ITEM_ROWS, "")}
/* A scroll area that rests quiet (a chat log, a side panel): a thin, faint thumb that takes the
   full thumb role while the pointer or focus is inside it. Where ::-webkit-scrollbar exists
   (Chromium, Safari), \`thin\` still draws a 10px bar with arrow buttons on a fine pointer, so
   the bar is a 6px rounded thumb there; a touch device keeps its native overlay. Chromium reads
   those pseudo-elements only while scrollbar-width and scrollbar-color are auto
   (scrollbar-color also inherits from html). */
@utility scrollbar-subtle {
  scrollbar-width: thin;
  scrollbar-color: var(--scrollbar-subtle) transparent;
  &:hover, &:focus-within {
    scrollbar-color: var(--scrollbar) transparent;
  }
  @supports selector(::-webkit-scrollbar) {
    @media (pointer: fine) {
      &, &:hover, &:focus-within {
        scrollbar-width: auto;
        scrollbar-color: auto;
      }
      &::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }
      &::-webkit-scrollbar-button {
        display: none;
      }
      &::-webkit-scrollbar-track, &::-webkit-scrollbar-corner {
        background: transparent;
      }
      &::-webkit-scrollbar-thumb {
        border-radius: 9999px;
        background: var(--scrollbar-subtle);
      }
      &:is(:hover, :focus-within)::-webkit-scrollbar-thumb {
        background: var(--scrollbar);
      }
    }
  }
}
${Object.entries(FIELD_FOCUS).map(([sel, decl]) => `${sel} {\n${css(decl)}\n}`).join("\n")}
`;
}
