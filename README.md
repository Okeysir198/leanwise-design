# @leanwise/design

The LeanWise brand as a **shadcn/ui theme and registry**. You build with stock shadcn
components; this package supplies the colours, type, focus ring and a handful of brand
blocks, so every LeanWise app looks like one product without anyone forking a component.

What ships:

| Path | What it is |
|---|---|
| `theme.css` | The whole theme for Tailwind v4 + shadcn: every role as a CSS variable, light and `.dark`, registered as utilities (`bg-primary`, `bg-cta`, `text-muted-foreground`…), the type scale, the radius, the solid focus ring and `focus-room`, pointer cursors |
| `r/*.json`, `registry.json` | The shadcn registry: `leanwise-theme`, `leanwise-font`, `leanwise-font-mono`, `leanwise-base`, and the blocks `state-view`, `file-upload`, `app-shell`, `section-nav`, `flow`, `story`, `story-player`, `login-card` (one-column sign-in), `site-header`, `theme-toggle`, `language-toggle`, `illustrations` |
| `marketing.css` | Plain-CSS layer for marketing sites (hero, sections, plans, footer), over theme variables only |
| `fonts.css`, `fonts/` | Geist + Geist Mono, self-hosted, Vietnamese subsets included |
| `assets/` | Logo mark, lockups, favicon, hero artwork |
| `brand` | `brandVars(hex, scheme)` — per-tenant theming |
| `hooks` | `useTheme`, `useReducedMotion`, `useSpotlight`, `useCountUp`, `THEME_KEY` |
| `theme-script` | `THEME_BOOTSTRAP`, the inline script that paints the stored theme before first paint |
| `tokens.json` | The palette as DTCG, resolved to hex, for tools that cannot read CSS |
| `lw-token-lint` | The consumer lint (bin) |

Everything is generated from one file, `src/palette.mjs`.

## The rule: shadcn first

Every UI decision goes down this list and stops at the first step that works.

1. **A stock shadcn component or block, used the shadcn way.** `npx shadcn add button`.
   Composition, variants and props as the shadcn docs show them. The theme already makes it
   LeanWise.
2. **Stock component + a brand role.** When the brand needs something shadcn has no variant
   for, reach it through a theme variable or a `@leanwise` registry item — never by editing
   the component. The CTA is the example: a stock `Button` with
   `className="bg-cta text-cta-foreground hover:bg-cta/90"`.
3. **Build your own — only when shadcn has nothing.** Then build it from shadcn primitives
   and theme roles, and if a second app will need it, it belongs in this registry.

Keep local edits to installed components small, so `npx shadcn add <name> --diff` keeps
showing you real upstream changes.

## Quick start

A Tailwind v4 app with shadcn:

```bash
npx shadcn@latest init --base radix
npm i github:Okeysir198/leanwise-design#v7.19.0
```

In your global CSS, after Tailwind:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@leanwise/design/fonts.css";
@import "@leanwise/design/theme.css";
```

The components are shadcn's **Nova** style: `"style": "radix-nova"` and `"iconLibrary": "lucide"`
in `components.json`, with Geist from this package. Three things stock Nova needs:

- `shadcn/tailwind.css` defines `data-checked:`, `data-open:` and their siblings. Without it
  Tailwind emits nothing for them and those states silently lose their styles.
- A `TooltipProvider` at the app root: Nova's `Tooltip` does not bring its own.
- A `Command` inside `CommandDialog`.

To make raw Tailwind palette classes (`bg-emerald-500`) compile to nothing, import
`@leanwise/design/theme-strict.css` instead of `theme.css`: the same theme with the stock
palette cleared (`white`, `black`, `transparent`, `current` stay).

`theme.css` replaces the colour block `shadcn init` writes into your CSS — delete that block
(`:root`, `.dark`, `@theme inline`) so there is one source.

Add the registry to `components.json`:

```json
{
  "registries": {
    "@leanwise": "https://raw.githubusercontent.com/Okeysir198/leanwise-design/v7.19.0/r/{name}.json"
  }
}
```

Then install the base and whatever blocks you need:

```bash
npx shadcn add @leanwise/leanwise-base
npx shadcn add @leanwise/app-shell dashboard-01   # metric tiles: stock section-cards
npx shadcn add button card dialog table   # stock, as always
```

Dark mode is the `.dark` class on an ancestor (shadcn's convention). `useTheme()` from
`@leanwise/design/hooks` sets it (and `data-theme`) and remembers the choice in localStorage and
the `lw-theme` cookie. Its first render is a fixed default (`system`), so the server HTML is the
same for every visitor; the stored choice arrives in a mount effect. To paint that choice before
React runs, put `THEME_BOOTSTRAP` first in `<head>` (it reads localStorage, then the cookie, then
`<html data-theme-default>`, then `prefers-color-scheme`, exactly as the hook does):

```tsx
import { THEME_BOOTSTRAP } from "@leanwise/design/theme-script"

<head>
  <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
  {/* …the rest of head */}
</head>
```

Render `<html suppressHydrationWarning>`: the script changes its class before hydration.
A site whose default is not the system's sets `data-theme-default="dark"` (or `"light"`) on
`<html>`: with nothing stored, that theme is the mode instead of `system`. Render the same theme
on the server (`<html class="dark" data-theme="dark" data-theme-default="dark">`) and pass
`defaultTheme="dark"` to `ThemeToggle` (or `useTheme("dark")`), so its server HTML shows it too.
`npx shadcn add @leanwise/theme-toggle` gives a compact button cycling light, dark and system
on `useTheme` (44px on a coarse pointer, its accessible name states the mode, `labels` for
other languages). `binary` makes it a light/dark switch: it shows what is painted and a press
sets the other theme, so with nothing stored the page follows the system until the first press.
In binary mode the name also says what a press does ("Theme: Light. Switch to Dark") and the
server HTML reads "Light" for every visitor; the painted theme arrives at hydration. Its icon is
picked by CSS from `<html class="dark">` (not a `.dark` island around it), so it is right before
hydration too; its name catches up at hydration. Every `useTheme`
on the page follows a change made by any of them, and by another tab, so a toggle in the bar and
one in the menu agree.
`describe(current, next)`, given the two labels, words the name in another language. It imports `@leanwise/design/hooks`; `shadcn add` installs the package at the
registry's tag.

## The brand

- **Three fixed anchors**, asserted exact by `npm run check`:
  cyan `#0C727B` (`--primary`), navy `#024576` (`--navy`), amber `#FCB603` (`--cta`).
  Everything else is derived from the logo gradient, navy to cyan.
- **Logo**: `assets/logo-lockup.svg` on light, `assets/logo-lockup-ondark.svg` on navy,
  `assets/logo-mark.svg` alone, `assets/logo-favicon.svg` for the tab. Never recolour it.
- **Amber is rationed.** Amber is the one high-energy action: by default once per file, or,
  where an app gives it one meaning (say, "Book a demo"), only in the files that render that
  action. Everything else is the default (cyan) button or quieter. `lw-token-lint` enforces
  either form (below).
- **Action order follows shadcn.** Button groups sit on the right with the primary action
  last: `Cancel` then `Save`. Use the stock `DialogFooter`/`AlertDialogFooter`/`SheetFooter`;
  elsewhere use `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end`, which stacks full
  width with the primary on top on phones.
- **Selected states.** App sidebar: stock `isActive` (the `sidebar-accent` tint). A selected
  table row or list item: `data-[state=selected]:bg-selected` (the `selected` role, distinct
  from the `row-hover` tint a row shows under the pointer). Inside the content, use the `@leanwise/section-nav` block. Menus
  and dropdowns keep the stock tint.
- **Scrollbars** use the `scrollbar` role: `theme.css` points native scrollbars and the stock
  `ScrollArea` thumb at it, so no component is edited.
  A scroll area that should rest quiet (a chat log, a side panel) takes the `scrollbar-subtle`
  utility: a thin thumb in the `scrollbar-subtle` role that turns to `scrollbar` under the pointer or focus.
- **Switch off** uses the neutral `switch-track` role, keyed on the stock class, no component edited.
- **Ink follows the fill.** White on cyan and on navy; navy on amber and on warning.
- **Focus is a solid brand ring**, never faded. `theme.css` states it unlayered, so it wins
  over the `ring-ring/50` stock components carry — no component needs editing.
- **Focus has room.** The ring sits 4px outside the control, so a scroll or clip container
  flush to its controls cuts it — `overflow-x-auto` clips all four sides. Put the `focus-room`
  utility on that container (`<ul className="focus-room flex gap-1.5 overflow-x-auto">`): it
  adds padding equal to the ring's reach and cancels it with a negative margin, so a container
  with no padding or margin utilities of its own does not move (wrap one that has them, or
  keep its padding and add `scroll-p-1` alone, so a control focus scrolls to stops 4px short of the edge). A
  border on that container moves out with the margin: put it on the children instead. Stock components already pad their scroll areas. A row as
  wide as its scroller has no room to give: a focusable stock `TableRow` draws the outline
  inside its edge, so keep the outline there (no `focus-visible:ring-*` of your own on a row,
  or make it `ring-inset`). `npx lw-focus-clip` finds the cut
  rings on a running app (see [The lint](#the-lint)).
- **Borders** are quiet (`border`); **control boundaries** are stronger (`input`, 3:1 on
  every surface) so a text field reads as a field.
- **Touch targets are 44px.** On a coarse pointer (phone, tablet) `theme.css` gives every stock
  control, menu item and link row a 44px minimum, square icon buttons 44px wide, and the
  checkbox, radio and switch a 44px hit area; a mouse keeps Nova's density. No component is edited.
- **Pointer cursor** on everything interactive — buttons, tabs, menu items, options,
  switches, links, `summary`. `theme.css` sets it.
- **Messages and status chips are soft.** Use a soft trio, e.g. `bg-info-soft
  text-info-soft-foreground border-info-border`, for alerts, callouts and status chips
  (`info`, `success`, `warning`, `destructive`); the solid fills are for badges and buttons.
- **Charts** use `chart-1`..`chart-5`, checked for separation under normal vision and all
  three dichromacies. Text or an icon in a series colour takes `text-chart-N-foreground`.

## Roles

Every role is a CSS variable in `:root` and `.dark`, and a Tailwind colour: `bg-<role>`,
`text-<role>`, `border-<role>`, `ring-<role>`, `fill-<role>`, with `/<opacity>`.

| Role | Use |
|---|---|
| `background` / `foreground` | The page and its text |
| `card`, `popover` (+ `-foreground`) | Raised surfaces |
| `primary` (+ `-foreground`) | Cyan. Default buttons, links, selection |
| `primary-border` | A cyan-tinted edge: a selected card or chip, a primary callout |
| `secondary` (+ `-foreground`) | Quiet cyan-tinted buttons and chips |
| `muted` / `muted-foreground` | Recessed surfaces; secondary text |
| `accent` (+ `-foreground`) | Hover and active surface for ghost items — not a brand colour |
| `accent-border` | The edge of an `accent` ground |
| `destructive` (+ `-foreground`) | Errors, delete |
| `destructive-soft`, `-soft-foreground`, `-border` | Error alerts and callouts |
| `info` (+ `-foreground`) | Informational fill |
| `info-soft`, `info-soft-foreground`, `info-border` | Info alerts and callouts |
| `success`, `warning` (+ `-foreground`) | Status fills |
| `success-soft`, `warning-soft` (+ `-soft-foreground`, `-border`) | Status chips and callouts |
| `selected` (+ `-foreground`) | A selected table row or list item; distinct from `row-hover` |
| `row-hover` | The tint of a table row or list item under the pointer: `hover:bg-row-hover`, paler than `selected` |
| `scrollbar` | Scroll thumbs (native and `ScrollArea`); set by `theme.css` |
| `scrollbar-subtle` | The resting thumb of a `scrollbar-subtle` scroll area |
| `diff-add` / `diff-del` / `diff-mod` (+ `-line`) | Opaque diff and heatmap cell grounds: matched, mismatched, not found. Body text sits on them |
| `review` (+ `-foreground`, `-soft`, `-soft-foreground`, `-border`) | Fifth status, violet: a second-phase / review state |
| `cta` (+ `-foreground`) | The amber call to action — one per view |
| `navy` (+ `-foreground`) | Brand dark panels and bands |
| `border` | Dividers, card edges |
| `input` | Control boundaries (3:1) |
| `field` | The faint ground of a filled input, select or text area: `bg-field` |
| `ring` | Focus |
| `chart-1` … `chart-5` | Data series |
| `chart-1-foreground` … `chart-5-foreground` | A series colour as text or icon on any surface (legend labels, KPI deltas): 4.5:1. Not ink on the chart fill |
| `sidebar`, `sidebar-foreground`, `sidebar-primary`(`-foreground`), `sidebar-accent`(`-foreground`), `sidebar-border`, `sidebar-ring` | shadcn's sidebar |
| `brand-50` … `brand-900`, `brand` | The cyan ramp (`brand` = 600). For illustration and data, not UI state |

**Surfaces are white in light mode.** The page, cards, popovers, the sidebar, panes, toolbars and
panel headers all sit on `background`/`card` and separate by `border`, never by a tint. `muted`
is for small recessed things only: table header rows, read-only quote boxes, placeholders, idle
states — never a whole pane or toolbar strip. The one sanctioned large tint is a document viewer's
canvas behind the page (`bg-muted/30`), so the white page keeps its edge.

Never write a hex or a Tailwind palette class (`bg-blue-500`) in app code, and never reach a
role through an arbitrary value (`bg-[var(--primary)]`) — use the utility.

## Type

Geist for text, Geist Mono for code and figures. App body is 14px (`text-sm`); 12px
(`text-xs`) is the floor.

| Utility | Size / line height |
|---|---|
| `text-xs` | 12 / 16 |
| `text-sm` | 14 / 20 — body |
| `text-base` | 16 / 24 |
| `text-lg` | 18 / 28 |
| `text-xl` | 20 / 28 |
| `text-2xl` | 24 / 32 |
| `text-3xl` | 30 / 36 |
| `text-display-sm` | fluid 28–48, marketing |
| `text-display` | fluid 38–72, marketing |

Radius: `--radius` is 0.625rem; `rounded-sm/md/lg/xl` scale from it.

## Marketing sites

`marketing.css` is plain CSS over the theme variables — no JavaScript, works with or
without React.

```css
@import "tailwindcss";
@import "@leanwise/design/fonts.css";
@import "@leanwise/design/theme.css";
@import "@leanwise/design/marketing.css";
```

| Classes | For |
|---|---|
| `lw-container`, `lw-section`, `lw-section-head`, `lw-section-muted` | Page rhythm |
| `lw-page-ground` (+ `data-ground="mist"`), `lw-page-dark`, `lw-aurora` | Page backgrounds |
| `lw-site-header`, `lw-site-brand` (+ `img.is-ink`/`img.is-ondark` with `assets/logo-mark-ondark.svg`, `lw-site-brand-name`), `lw-site-nav`, `lw-site-actions`, `lw-announce` | Site chrome (the `site-header` block emits the rest) |
| `lw-chip` + `data-tone` (`success`, `warning`, `danger`, `info`, `neutral`) | A status chip that wraps |
| `lw-hero`, `lw-hero-compact`, `lw-hero-plain` (no brand mark), `lw-hero-actions`, `lw-display`, `lw-display-sm`, `lw-display-fit`, `lw-eyebrow`, `lw-lead` | Hero and display type |
| `lw-features`, `lw-feature`, `lw-feature-icon`, `lw-steps`, `lw-step` | Feature grids and flows |
| `lw-card-lit` (+ `is-static`, `lw-lit-icon`, `useSpotlight`) | A card with a lit top edge, a corner glow and a pointer spotlight |
| `lw-form-calm` | Calm form fields (card in light, page in dark) and 44px controls |
| `lw-plans`, `lw-plan`, `lw-plan-featured`, `lw-compare` | Pricing and comparison |
| `lw-stat-row` (+ `is-centered`), `lw-logo-rail` (+ `is-interactive`), `lw-quote`, `lw-media-plate`, `lw-prose` | Proof and content |
| `lw-footer`, `lw-cookie` | Footer and consent |
| `lw-reveal`, `lw-reveal-group`, `lw-settle` (scale only) | Scroll reveal, CSS only |

`lw-display-fit` (with `lw-display`) sets each `<br>`-separated line of a title to fill its
container at most, and a line never wraps, once the container is at least 40rem wide; narrower
(a phone) the title is the plain `lw-display` size and wraps. Set `--fit-em` to the longest
line's width in em, measured in Geist 600 at the display tracking, plus about 4%
(`el.scrollWidth / fontSize` with the class on). `--fit-max` caps the size (default 4.5rem).
Keep the title a direct child of its `.lw-container`, which becomes the size container. A size in `cqi` does not grow with browser zoom until the cap binds.

```html
<div class="lw-container">
  <h1 class="lw-display lw-display-fit" style="--fit-em: 15.7">Automated test planning.<br> <em>Review the pack with confidence.</em></h1>
</div>
```

Dark follows `.dark`. Ambient motion is off unless an ancestor sets `data-ambient="on"`,
and `prefers-reduced-motion` always stops it.

`--header-h` sizes the sticky `.lw-site-header`, and `--anchor-offset` (header + `0.5rem`) is the
`scroll-margin` on `.lw-section[id]` and `.lw-prose` headings, so a `#fragment` lands below the
header. Re-point `--header-h` if your header is taller, e.g. with `.lw-announce` inside it. Give
any other anchor target `scroll-margin-block-start: var(--anchor-offset)` too. Do not also set
`scroll-padding-top` on `html`: the two add up and the target lands twice as low.
`<SectionNav sticky>` pins the contents rail at the same `--anchor-offset`; mark the item whose
section is on screen `current` (it renders `aria-current="location"` for a `#hash`).

`@leanwise/site-header` is the marketing header, complete with JavaScript off (the nav renders
twice, in the bar and in the menu). A nav item with `items` is a native `<details>` that opens a
panel of link cards: each link may carry `description`, `status` (`{ label, tone }`, a `lw-chip`),
`icon` (in a soft brand tile) and `image` (16:9, at the foot of the desktop card only). Across a
row of cards the icon, title, status line, description and image line up (a card spans four
subgrid rows; a card without a status keeps its slot), and a panel without `featured` is as wide
as its cards, up to three to a row; a group may add a
`heading` and `status` for the panel's top line, `featured` (a right-hand column) and `footer`
(`{ title, href, current? }`, a "Title →" row; a current footer marks the group too). The panel opens under its summary and stays inside the bar's
container (without JavaScript, at its end). Bar labels never wrap; the current page, or the group
holding it, has a 2px brand underline. Below 1024px the nav moves into a `<details>` menu: the
burger turns into an X and opens a sheet under the bar (full width on a phone, 24rem from 640px)
over a dimmed page, with the page's scroll locked, every link as a row and `menuFooter` (say the
language toggle, theme toggle and CTA) pinned at its foot. The frosted background is the
header's `::before`, so nothing in the header traps a panel. `actions` and `cta` stay in the bar
at every width. Panels and the sheet align to `--lw-gutter`, the `.lw-container` padding: change
the gutter through it, not through `padding-inline`.
Every link renders through `linkAs`, which receives `href`, `className`, `aria-current` and
`children`; pass `closeKey` (the pathname) to close open menus on navigation. Escape and an
outside click (or one on the menu's backdrop) close them too (`useDisclosureDismiss`, exported for
your own `<details>`). The
brand keeps at least the mark's 1.75rem; on a phone the actions and CTA leave no room for a
lockup, so swap it for the mark below 480px with `<picture>`, as above. From 640px the
image is `--site-brand-h` tall (default 2.25rem; set it on `:root` or `.lw-site-brand`); below
640px it is 1.75rem whatever `--site-brand-h` says.

```tsx
import { Link, useLocation } from "@tanstack/react-router"
import { SiteHeader, type SiteHeaderLinkProps } from "@/components/site-header"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageToggle } from "@/components/language-toggle"

/* Split the hash off for the router; exact matching keeps its own aria-current from
   overriding the one SiteHeader passes. A localised site wraps its locale-aware link here. */
const RouterLink = ({ href, ...p }: SiteHeaderLinkProps) => {
  const [to, hash] = href.split("#")
  return <Link to={to} hash={hash} activeOptions={{ exact: true, includeHash: true }} {...p} />
}

<SiteHeader
  brand={<Link to="/" className="lw-site-brand"><picture><source media="(max-width: 479.98px)" srcSet={mark} /><img src={lockup} alt="LeanWise" /></picture></Link>}
  items={[{ title: "Product", items: [{ title: "Overview", href: "/product" }] }, { title: "Pricing", href: "/pricing", current: true }]}
  actions={<><LanguageToggle href="/vi" other="VI" label="Tiếng Việt" hrefLang="vi" lang="vi" /><ThemeToggle binary /></>}
  menuFooter={<LanguageToggle href="/vi" other="VI" label="Tiếng Việt" hrefLang="vi" lang="vi" />}
  cta={<Button asChild className="bg-cta text-cta-foreground hover:bg-cta/90"><Link to="/demo">Book a demo</Link></Button>}
  linkAs={RouterLink}
  closeKey={useLocation().pathname}
/>
```

`@leanwise/language-toggle` is one link to the other locale: a globe and the code of the
language it goes to (`other`, "VI" on an English page); its accessible name is that code
followed by `label` (the other language's own name, marked `lang`), `hrefLang` describes the target, `linkAs` renders it, and it is 44px on a coarse
pointer.
`@leanwise/illustrations` holds a matched icon and 16:9 illustration per module, coloured by
theme roles so they follow `.dark`: `TestPlanIcon` + `TestPlanIllustration`, and
`CrossCheckIcon` + `CrossCheckIllustration`. The icons are lucide-compatible (24px,
`currentColor`); pass them as a link's `icon` and the illustrations as its `image`.

`lw-chip` is a status chip for marketing copy. A stock `Badge` is one clipped line; a chip wraps
a long label (a translated status) onto a second line inside a narrow card, and a one-line chip
keeps Badge's 20px box. Use it alone (`<span className="lw-chip" data-tone="success">`) or on a
Badge (`<Badge className="lw-chip" data-tone="warning">`). Tones are the soft status trios.

`@leanwise/flow` (a registry block, styled by the `.lw-flow*` classes here) draws a pipeline or
workflow. Edges between consecutive nodes give a chain of cards; any other edge gives a graph laid
on a grid, whose connectors are CSS borders, so it renders on the server with no SVG and no
measurement. A graph also renders a visually hidden successors table, which is what a screen
reader gets, so it needs `label` and `tableLabels`. Below 768px both forms stack.

`@leanwise/story` (a registry block, styled by the `.lw-story*` classes here) tells a product as
a few app frames, each beside the sentence it illustrates; at most six steps. A frame is a
drawing whose words stay in the page. Without motion (no view timelines, reduced motion, print,
or under 1024px) every step is its caption and its frame, in order. Otherwise the captions
scroll on the left while the frames share one sticky cell on the right: each frame fades in as
its caption crosses the middle of the viewport and out as the next one arrives, and pieces
marked `lw-story-part` (staggered by `--lw-part-i`) step in on the same range. Scroll drives it,
so nothing plays by itself. `--lw-story-frame-h` sets the frame height (default 20rem). Draw a
frame with `lw-story-row` (`data-tone="brand"|"danger"`, `data-muted`), `lw-story-bubble`,
`lw-story-pill` (`data-active`) and `lw-story-drop`.

`@leanwise/story-player` (a registry block, `.lw-player*` here) tells a product as ONE app window
that plays its scenes like a short film, beside the steps it plays through. One clock (`sceneMs`
per scene, default 5000) advances the scene and fills the progress; it runs only while the
window is half in view and the tab visible, never under reduced motion until the reader presses
play, and stops on pause or when the reader presses a button inside a scene. A step plays from
its start; the scrubber (a slider: pointer or arrow keys) seeks. Inside the playing scene,
`lw-story-part` pieces step in by `--lw-part-i`, `lw-story-pop` pops a chip in after its piece,
`lw-story-wipe` draws a line or types a sentence, a `data-tone="danger"` row flags itself once,
and `lw-story-cursor` (an aria-hidden span placed inside the piece it presses, waiting for piece
`--lw-cursor-at`) glides in and presses. A pill the reader can press is a `button.lw-story-pill`
with `aria-pressed`. The server renders scene 1 and every scene's words; with scripting off and
in print every scene shows in order. Inactive scenes stay in the DOM at opacity 0 (inert and
aria-hidden once live). The scenes share one cell, so the tallest sets the window's height.

`@leanwise/film-player` (a registry block, `.lw-film*` and `.lw-app-*` here) tells a product as a
short film of its app, the way a product explainer video does: a chapter pill, then each chapter
as the whole app window (an icon rail, a breadcrumb bar with drawn actions, panes side by side
set by `panes`) with its subtitle under it, then play/pause, the scrubber and the chapter list
(band, number, name). It runs on the story player's clock (`usePlayerClock` from
`@leanwise/design/hooks`, `chapterMs` default 7000) and plays the same `lw-story-*` pieces. A
chapter with `focus: [from, to]` has the camera move in on its `[data-focus]` piece for that
part of the chapter and dim the rest; only the clock sets it, so the static state is never
zoomed. Type and spacing are in em on a stage that scales with its width (landscape from 880px
of stage; below, a portrait stage shows the pane marked `data-narrow` and only dims); heights
are minimums, so a longer translation grows the window instead of being clipped. App pieces:
`lw-app-pane`, `-pane-head`, `-pad`, `-item` (`data-active`), `-card` (`data-tone`), `-note`,
`-quote`, `-bubble`, `-file`, `-drop`, `-row` (`data-cols="link"|"3"`, `data-head`, `data-tone`,
`data-muted`), `-page` (a page drawn as text bars), `-btn` (`data-tone="brand"`). The server
renders chapter 1 and every chapter's words; with scripting off and in print every chapter
shows in order.

`lw-reveal` fades an element in as it scrolls into view; `lw-reveal-group` staggers its
children. Both are shown outright without view-timeline support, under reduced motion and in
print. Use them on small children (a heading block, a card grid), never on a page-sized band:
the fade is proportional to the element's height, so a very tall one is still fading while read.

## Per-tenant theming

A tenant's accent colour re-points the brand roles for its workspace only:

```tsx
import { brandVars } from "@leanwise/design/brand";

<div style={brandVars(org.accent, resolvedTheme)}>…</div>
```

One hex in; `--primary`, `--primary-foreground`, `--ring`, the sidebar twins and the
`--brand-50..900` ramp out, with lightness clamped so white ink still clears AA. Returns
`{}` for no usable colour, so the LeanWise theme applies unchanged. Scope it to the
workspace element, not `<html>`. The CTA, navy and status roles never change per tenant.

## Agent tooling

For Claude Code and other agents building LeanWise UIs:

- **shadcn MCP** — search and install stock and `@leanwise` items from the agent. This repo
  ships `.mcp.json`; in an app, add the same:
  ```json
  { "mcpServers": { "shadcn": { "command": "npx", "args": ["shadcn@latest", "mcp"] } } }
  ```
- **The official shadcn skill** — `npx skills add shadcn/ui`.
- **The `leanwise-ui` skill** — `skills/leanwise-ui/SKILL.md` in this package: the
  shadcn-first order, theme roles only, amber rationed by the token lint. Copy it into your app's
  `.claude/skills/`.
- **The lint** — `npx lw-token-lint src` before every commit; `npx lw-focus-clip` over pages
  with scroll strips.

## The lint

```bash
npx lw-token-lint src
```

Fails on a raw hex, a Tailwind palette class (`bg-blue-500`), a role reached through an
arbitrary value (`bg-[var(--primary)]`), or the amber CTA used more than once in a file. A "cta"
string anywhere in a JSX `variant=` value counts, once per attribute
(`variant={demo ? "cta" : "outline"}` too); a value built elsewhere (`variant={v}`) is not
seen. To give amber one meaning instead, list the only files that may use it, as often as
they need, in the `package.json` of the directory you run the lint from (in a monorepo, run it
from the app's folder); any other file using it fails, and so does an entry that is not a file:

```json
"lw-token-lint": { "ctaFiles": ["src/components/demo-button.tsx"] }
```

Files under `components/ui/` are shadcn's stock, used unmodified, so those colour rules skip
them; every file, stock included, fails on `import { cn } from "cn"` (a stray npm package:
import it from `@/lib/utils`). It also fails when it finds no source files, so a wrong path
cannot pass.

```bash
npx lw-focus-clip --cdp http://127.0.0.1:9222 [--widths 390,768,1280] <page-url>...
```

Sweeps running pages, at each width, for focus rings a scroll or clip container cuts. It
drives a browser you already run with `--remote-debugging-port` (or `LW_CDP`) and never
launches one; it waits for a client-rendered page to draw its controls. Restart a dev server
after bumping the package, or it may keep serving the old `theme.css`. Fix what it names with `focus-room`; a node meant to clip opts out with
`data-focus-expect="<why>"`.

## Developing this package

```bash
npm install
npm run gen        # src/palette.mjs -> theme.css, tokens.json
npm run check      # generated files current, tests, types, lint, contrast, presence
npm run check:ci   # + pack, a11y, rendered contrast, focus clip, visual self-test (needs `npx playwright install chromium`)
```

A new role is a change to `src/palette.mjs`, then `npm run gen` — never a local override in
an app. `check contrast` then holds it to the contract: every text pair 4.5:1, controls and
focus 3:1, the anchors exact, the chart series separable under colour blindness, and every
non-status colour inside the brand hue band.

## References

- shadcn theming — https://ui.shadcn.com/docs/theming
- shadcn registry — https://ui.shadcn.com/docs/registry
- shadcn MCP — https://ui.shadcn.com/docs/mcp
- shadcn skills — https://ui.shadcn.com/docs/skills
