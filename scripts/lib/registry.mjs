/* The LeanWise shadcn registry: registry.json (the index) and r/<item>.json
   (what `npx shadcn add @leanwise/<item>` fetches), both built from here and
   src/palette.mjs. Blocks live in registry/blocks/ and are inlined verbatim. */
import fs from "node:fs";
import path from "node:path";
import { ramp, themes } from "../../src/palette.mjs";
import { RADIUS, RADIUS_XL, BOTTOM_BARS, DARK_INK_RESET, NATIVE_CHOICE, HONEYCOMB, HONEYCOMB_GROUND, PANEL, FIELD_FOCUS, FOCUS_CONTROLS, FOCUS_OUTLINE, FOCUS_RING_SHADOW, FOCUS_ROOM, HOVER_UTILITIES, ITEM_ROWS, ROW_INKS, TABLE_STACK, TEXT_PRIMARY, stockOverridesObject } from "./theme.mjs";

const HOMEPAGE = "https://github.com/Okeysir198/leanwise-design";
const { version: VERSION } = JSON.parse(fs.readFileSync(new URL("../../package.json", import.meta.url), "utf8"));
/* A block importing the package installs it at the tag this registry is served from. */
const SELF = `@leanwise/design@github:Okeysir198/leanwise-design#v${VERSION}`;
const NS = "@leanwise";

const rampVars = Object.fromEntries(Object.entries(ramp).map(([k, v]) => [`brand-${k}`, v]));


const POINTER =
  'button:not(:disabled), [role="button"]:not([aria-disabled="true"]), [role="tab"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"], [role="switch"], [role="checkbox"], [role="radio"], a[href], summary, select, label[for], input[type="checkbox"], input[type="radio"]';


/* `parts`: further files of the block, installed beside it. */
const block = (name, title, description, registryDependencies, dependencies = [], parts = []) => ({
  name,
  type: "registry:block",
  title,
  description,
  ...(dependencies.length ? { dependencies } : {}),
  registryDependencies,
  files: [name, ...parts].map((f) => ({ path: `registry/blocks/${f}.tsx`, type: "registry:component", target: `components/${f}.tsx` })),
});

/* shadcn overwrites a project's existing vars only for the theme item named on
   the command line, so leanwise-base carries the vars itself. */
/* Layered stock overrides join the item's own @layer base block. */
const { "@layer base": baseOverrides = {}, ...overrides } = stockOverridesObject();
const cssVars = {
  theme: {
    "color-brand": "var(--brand-600)",
    "radius-xl": RADIUS_XL,
    ...TEXT_PRIMARY,
    ...Object.fromEntries(Object.keys(ramp).map((k) => [`color-brand-${k}`, `var(--brand-${k})`])),
  },
  light: { radius: RADIUS, ...rampVars, ...themes.light },
  dark: themes.dark,
};

export const ITEMS = [
  {
    name: "leanwise-theme",
    type: "registry:theme",
    title: "LeanWise theme",
    description: "LeanWise colours for shadcn/ui: cyan primary, navy, the amber cta, status roles and the brand-50..900 ramp, light and dark.",
    cssVars,
  },
  {
    name: "leanwise-font",
    type: "registry:font",
    title: "Geist",
    description: "Geist as --font-sans.",
    font: {
      family: "'Geist Variable', sans-serif",
      provider: "google",
      import: "Geist",
      variable: "--font-sans",
      subsets: ["latin", "latin-ext", "vietnamese"],
      dependency: "@fontsource-variable/geist",
    },
  },
  {
    name: "leanwise-font-mono",
    type: "registry:font",
    title: "Geist Mono",
    description: "Geist Mono as --font-mono.",
    font: {
      family: "'Geist Mono Variable', monospace",
      provider: "google",
      import: "Geist_Mono",
      variable: "--font-mono",
      subsets: ["latin", "latin-ext", "vietnamese"],
      selector: "code, kbd, pre, samp",
      dependency: "@fontsource-variable/geist-mono",
    },
  },
  {
    name: "leanwise-base",
    type: "registry:theme",
    title: "LeanWise base",
    description: "Theme + fonts + the behaviours stock shadcn lacks: a pointer cursor on every interactive element, a solid brand focus ring, focus-room for scroll strips, and a findable scroll thumb.",
    registryDependencies: [`${NS}/leanwise-font`, `${NS}/leanwise-font-mono`],
    cssVars,
    css: {
      "@layer base": {
        [POINTER]: { cursor: "pointer" },
        ":root": { "color-scheme": "light" },
        ".dark": { "color-scheme": "dark", ...DARK_INK_RESET[".dark"] },
        html: { "scrollbar-color": "var(--scrollbar) transparent" },
        /* Layered so a stock outline-hidden (menus, popovers, command lists) still wins. */
        ":focus-visible": FOCUS_OUTLINE,
        ...BOTTOM_BARS,
        ...NATIVE_CHOICE,
        ...HONEYCOMB_GROUND,
        ...TABLE_STACK.base,
        ...baseOverrides,
      },
      ...overrides,
      /* Unlayered on purpose: beats the layered ring-ring/50 utilities of stock controls. */
      [`${FOCUS_CONTROLS}:focus-visible`]: {
        outline: "none",
        "--tw-ring-color": "var(--ring)",
        "box-shadow": FOCUS_RING_SHADOW,
      },
      /* Room for the ring inside a scroll/clip container that sits flush to its controls. */
      "@utility focus-room": FOCUS_ROOM,
      ...HOVER_UTILITIES,
      ...ROW_INKS,
      ...PANEL,
      ...HONEYCOMB,
      ...TABLE_STACK.unlayered,
      ...ITEM_ROWS,
      ...FIELD_FOCUS,
    },
    docs: "The call to action is amber, one per view, on the stock Button: <Button className=\"bg-cta text-cta-foreground hover:bg-cta/90\">. Status fills: bg-success/warning/info/destructive with their -foreground; soft callouts: bg-info-soft text-info-soft-foreground border-info-border. Metric tiles: the stock dashboard-01 block (npx shadcn add dashboard-01, or copy its section-cards.tsx).",
  },
  block("state-view", "State view", "Empty, loading, error, offline and no-access states on shadcn Empty, with a retry button for an error or a lost connection, a compact row for inside a card and every word in `texts`.", ["button", "empty", "item", "spinner"], ["lucide-react"]),
  block("file-upload", "File upload", "Drop zone on Empty + browse button + removable file list on Item, with optional Progress; `dropzone=\"row\"` is one line, `dropzone={false}` leaves the button and the list.", ["button", "empty", "item", "progress"], ["lucide-react"]),
  block("section-nav", "Section nav", "In-page section navigation: a thin rail, the current section marked by a brand segment; `sticky` pins it at --anchor-offset.", []),
  block("tabs-row", "Tabs row", "A stock TabsList in one row that scrolls where its tabs do not fit: the chosen tab in view, an edge with more behind it faded.", ["tabs"]),
  block("sort-menu", "Sort menu", "The one button that sorts a list on a phone, above a table-stack: it names the column in force, its menu holds the columns, and it says the direction to a screen reader.", ["button", "dropdown-menu"], ["lucide-react"]),
  block("bottom-nav", "Bottom nav", "An app's three to five sections as a bar fixed to the bottom of a phone, icon above label, clear of the safe area; hidden from md up, or an underlined row with `row`. Links render through linkAs.", [], [], ["focus-room"]),
  block("bottom-nav-menu", "Bottom nav menu", "The last entry of a phone's bottom-nav: a sheet from the bottom with the other pages, the person, language and sign out.", ["badge", "button", "sheet", `${NS}/bottom-nav`], ["lucide-react"]),
  block("notice-bar", "Notice bar", "One line across the page for a state the whole app is in, read out when it comes and at the top while the page scrolls; OfflineBar shows it while the connection is gone. The `notice` of an app-shell.", [], ["lucide-react"]),
  block("save-bar", "Save bar", "A sticky bar shown only while a form differs from what was saved: a note, Undo and Save, and why a save was refused; sits above a bottom-nav on a phone.", ["button", "spinner"], ["lucide-react"], ["focus-room"]),
  block("setup-checklist", "Setup checklist", "Getting started in three or four steps on a Card: number or check, title, detail and action; the next step is highlighted and has the only primary button.", ["button", "card"], ["lucide-react"]),
  block("flow", "Flow", "A pipeline or workflow diagram: a chain of cards, or a branching graph drawn with CSS on a grid, server-rendered, with a hidden successors table. Styled by marketing.css.", []),
  block("story", "Story", "A product told as a few app frames beside their captions: static and complete without motion, scroll-scrubbed with a sticky frame on wide screens. Styled by marketing.css.", []),
  block("story-player", "Story player", "A product told as one app window that plays its scenes like a short film beside the steps it plays through: one clock, play/pause, step and scrubber seeking, runs only in view; every scene shows with scripting off. Styled by marketing.css.", [], ["lucide-react", SELF]),
  block("film-player", "Film player", "A product told as a short film of its app: a chapter pill, each chapter the whole app window (icon rail, breadcrumb bar, panes) with its subtitle, a camera that moves in on a focus piece, play/pause, scrubber and chapter list; the story player's clock; every chapter shows with scripting off. Styled by marketing.css.", [], ["lucide-react", SELF]),
  block("login-card", "Login card", "The sign-in page: a single Card centred on the muted ground, or, with `aside`, the form beside a brand panel. Logo, title and description, a notice slot, the form, a corner for the language and theme, a footer.", ["card"]),
  block("theme-toggle", "Theme toggle", "One compact button cycling light, dark and system (or, with `binary`, switching light/dark) on useTheme from @leanwise/design/hooks (installed with it). Same HTML for every visitor; pair it with THEME_BOOTSTRAP from @leanwise/design/theme-script.", ["button"], ["lucide-react", SELF]),
  block("theme-menu", "Theme menu", "The theme as one row of a user-menu or any DropdownMenu: it names the choice in force and opens to light, dark and system, on useTheme from @leanwise/design/hooks.", ["dropdown-menu", `${NS}/theme-toggle`], [SELF]),
  block("site-header", "Site header", "Marketing header that works with JavaScript off: nav groups open native <details> panels of link cards (image, icon, status, description, featured column, footer link); below 1024px a <details> menu opens a sheet over a dimmed page with menuFooter at its foot; actions and the CTA stay at every width; links render through linkAs. Styled by site.css, or marketing.css.", [], ["lucide-react"]),
  block("chat-frame", "Chat frame", "The chat block's frame, header and title alone (ChatFrame, ChatHeader, ChatTitle, CHAT_LINK_CLASS), for a loading stand-in that should not carry the rest. Styled by marketing.css.", [], ["radix-ui"]),
  block("chat", "Chat", "A presentational chat panel: frame (an inset card on a phone, a bottom-end card from 640px; on a Sheet, Drawer or native <dialog>), header, log, bottom-anchored empty state, full-width question chips, user and assistant messages, sources, answer actions, thinking row, notices and the composer. Markup and styling only; the consumer owns behaviour. Styled by marketing.css.", ["button", "input-group", "spinner", `${NS}/chat-frame`], ["lucide-react", "radix-ui"]),
  block("language-toggle", "Language toggle", "One link to the other locale: a globe and the code it goes to, named by that code and a label you pass; links render through linkAs. With onClick in place of href, a button.", ["button"], ["lucide-react"]),
  block("illustrations", "Illustrations", "A matched lucide-compatible icon and abstract 16:9 inline SVG per module (test plan, cross-check), coloured by theme roles, so both themes work.", []),
  block("hex-board", "Hex board", "Work as a honeycomb in the logo's hexagon: HexBoard (one cell per lot, person or conversation, coloured and marked by state), HexLegend (the counts) and HexMark (a company or a row in that shape).", []),
  block("timeline", "Timeline", "What happened and what comes next, in order: a vertical history or, with `milestones`, steps side by side: up to four on every screen, five or six from md up. Nodes are the hex-board's HexMark.", [`${NS}/hex-board`], ["lucide-react"]),
  block("password-input", "Password input", "A password field with a show/hide button on the stock InputGroup; hidden again when the form is sent. A line under the field says when Caps Lock is on.", ["input-group"], ["lucide-react"]),
  block("sign-in-form", "Sign-in form", "The form inside a login-card: provider buttons, an email or an email-or-username field, an optional password, one link, the app's own fields, and an error at its field. The app gets the values and does the request.", ["button", "field", "input", "spinner", `${NS}/password-input`]),
  block("company-label", "Company label", "Which company the person works in, for the top of the user-menu and an invitation: its hexagon and name, nothing to press.", [`${NS}/hex-board`]),
  block("people-list", "People list", "The page of who works in the company: invite someone with a role, change a role or remove a person after a question, send an invitation again or withdraw it. The app does each request; an answer in words is shown where it was asked. The app adds a status, buttons in a row and beside Invite.", ["alert-dialog", "avatar", "badge", "button", "card", "dialog", "field", "input", "item", "native-select", "spinner"], ["lucide-react"], ["use-answer"]),
  block("company-settings", "Company settings", "The company's own page: CompanySettings (name, tax code and the customer number LeanWise sets; name and tax code can be read-only) and CloseAccount (the end of the account, with its question).", ["alert-dialog", "button", "card", "field", "input", "spinner"], ["lucide-react"], ["use-answer"]),
  block("user-menu", "User menu", "The person signed in, their company and their menu items: a row at the foot of the sidebar. UserLabel is its picture and name alone, for a phone's menu.", ["avatar", "dropdown-menu", "sidebar", `${NS}/company-label`], ["lucide-react"]),
  block("app-header", "App header", "An app's header on a phone: one bar with the brand, the page's title or the way back, one action, and a full-screen native <details> menu with the person, the pages and a footer. It steps aside while the page scrolls down. Styled by site.css, or marketing.css.", ["badge", `${NS}/site-header`], ["lucide-react"]),
  block("stat-card", "Statistic card", "The numbers of a report page: StatCard (a number, its change and its trend, or its share of a limit), HexGauge (a share as the logo's hexagon), FeatureCard (the one filled card of a page), Meter (a share in a table cell) and StatChange.", ["card", `${NS}/hex-board`], ["lucide-react"]),
  block("info-card", "Info card", "One thing with its state on one calm surface: icon, title and description at the top left, the badge at the top right, more information at the bottom left, at most two buttons at the bottom right. With `href` the whole card is the link; links render through linkAs.", ["card", `${NS}/hex-board`], ["lucide-react"]),
  block("work-panel", "Work panel", "The top of a start page: what needs the person, one button, and all the work as a hex-board with its counts.", [`${NS}/hex-board`]),
  block("code-input", "Code input", "A 6-digit sign-in code on the stock InputOTP; each digit draws one side of the logo's hexagon.", ["input-otp"]),
  block("app-shell", "App shell", "The stock sidebar-07 shape with the nav as data: collapsible Sidebar, grouped menu with badges, rail, and a header with trigger + Breadcrumb slot. The nav renders through linkAs.", ["sidebar", "separator", "breadcrumb", "tooltip"], [], ["app-shell-nav"]),
];

const SCHEMA = "https://ui.shadcn.com/schema/registry.json";
const ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";
const json = (o) => JSON.stringify(o, null, 2) + "\n";

export const buildRegistryJson = () =>
  json({ $schema: SCHEMA, name: "leanwise", homepage: HOMEPAGE, items: ITEMS });

function buildItem(ROOT, item) {
  const out = { $schema: ITEM_SCHEMA, ...item };
  if (item.files) {
    out.files = item.files.map((f) => ({ ...f, content: fs.readFileSync(path.join(ROOT, f.path), "utf8") }));
  }
  return json(out);
}

/** { "<relative path>": () => content } for gen.mjs's outputs map. */
export function registryOutputs(ROOT) {
  const out = { "registry.json": buildRegistryJson, "r/registry.json": buildRegistryJson };
  for (const item of ITEMS) out[`r/${item.name}.json`] = () => buildItem(ROOT, item);
  return out;
}
