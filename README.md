# @leanwise/design

The LeanWise brand as a **shadcn/ui theme and registry**. You build with stock shadcn
components; this package supplies the colours, type, focus ring and a handful of brand
blocks, so every LeanWise app looks like one product without anyone forking a component.

- [What ships](#what-ships)
- [The rule: shadcn first](#the-rule-shadcn-first)
- [Quick start](#quick-start)
- [Dark mode](#dark-mode)
- [The brand](#the-brand)
- [Roles](#roles) and [Type](#type)
- [Blocks](#blocks)
- [Marketing sites](#marketing-sites)
- [Per-tenant theming](#per-tenant-theming)
- [Checks for your app](#checks-for-your-app)
- [Agent tooling](#agent-tooling)
- [Developing this package](#developing-this-package)

## What ships

| Path | What it is |
|---|---|
| `theme.css` | The whole theme for Tailwind v4 + shadcn: every role as a CSS variable, light and `.dark`, registered as utilities (`bg-primary`, `bg-cta`, `text-muted-foreground`…), the type scale, the radius, the solid focus ring and `focus-room`, pointer cursors, 44px touch targets |
| `theme-strict.css` | `theme.css` with the stock Tailwind palette cleared, so `bg-emerald-500` compiles to nothing |
| `r/*.json`, `registry.json` | The shadcn registry: `leanwise-theme`, `leanwise-font`, `leanwise-font-mono`, `leanwise-base`, and the [blocks](#blocks) |
| `marketing.css` | Plain-CSS layer for marketing sites and the story/film blocks, over theme variables only |
| `site.css` | The part of `marketing.css` an app needs: header, brand, chip and page layout, a quarter of the size. Import one of the two, never both |
| `fonts.css`, `fonts/` | Geist + Geist Mono, self-hosted, Vietnamese subsets included |
| `assets/` | Logo mark, lockups, favicon, hero artwork, and the Google and Microsoft marks for a sign-in button |
| `brand` | `brandVars(hex, scheme)`: per-tenant theming |
| `hooks` | `useTheme`, `useReducedMotion`, `useSpotlight`, `useCountUp`, `usePlayerClock`, `THEME_KEY` |
| `theme-script` | `THEME_BOOTSTRAP`, the inline script that paints the stored theme before first paint |
| `tokens.json` | The palette as DTCG, resolved to hex, for tools that cannot read CSS |
| `lw-token-lint`, `lw-word-lint`, `lw-action-lint`, `lw-focus-clip` | The [consumer checks](#checks-for-your-app) (bins) |
| `skills/leanwise-ui/` | The agent skill for apps built on this package |

Everything is generated from one file, `src/palette.mjs`.

## The rule: shadcn first

Every UI decision goes down this list and stops at the first step that works.

1. **A stock shadcn component or block, used the shadcn way.** `npx shadcn add button`.
   Composition, variants and props as the shadcn docs show them. The theme already makes it
   LeanWise.
2. **Stock component + a brand role.** When the brand needs something shadcn has no variant
   for, reach it through a theme variable or a `@leanwise` registry item, never by editing
   the component. The CTA is the example: a stock `Button` with
   `className="bg-cta text-cta-foreground hover:bg-cta/90"`.
3. **Build your own, only when shadcn has nothing.** Build it from shadcn primitives and theme
   roles; if a second app will need it, it belongs in this registry.

Keep local edits to installed components small, so `npx shadcn add <name> --diff` keeps
showing you real upstream changes.

## Quick start

In a Tailwind v4 app:

```bash
npx shadcn@latest init --base radix
npm i github:Okeysir198/leanwise-design#v9.9.0
```

Set the shadcn **Nova** style in `components.json` (`"style": "radix-nova"`,
`"iconLibrary": "lucide"`) and add the registry:

```json
{
  "registries": {
    "@leanwise": "https://raw.githubusercontent.com/Okeysir198/leanwise-design/v9.9.0/r/{name}.json"
  }
}
```

In your global CSS, after Tailwind, and delete the colour block `shadcn init` wrote
(`:root`, `.dark`, `@theme inline`), so `theme.css` is the one source:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@leanwise/design/fonts.css";
@import "@leanwise/design/theme.css"; /* or theme-strict.css */
```

Then install the base and whatever you need:

```bash
npx shadcn add @leanwise/leanwise-base
npx shadcn add @leanwise/app-shell @leanwise/stat-card   # frame and number tiles
npx shadcn add button card dialog table           # stock, as always
```

**`--overwrite` also replaces stock files.** A block names the stock components it needs, so
`npx shadcn add @leanwise/<name> --overwrite` writes those in `components/ui` again as well: your edits
there are gone, and the new files import `cn` from the `cn` package instead of your `@/lib/utils`. To keep
your own, leave `--overwrite` out and answer no for each file in `components/ui`; or commit first, run it,
and take them back with `git checkout -- components/ui`.

Stock Nova needs three things from you:

- `shadcn/tailwind.css` (above). It defines `data-checked:`, `data-open:` and their siblings;
  without it those states silently lose their styles.
- A `TooltipProvider` at the app root: Nova's `Tooltip` does not bring its own.
- A `Command` inside `CommandDialog`.

Pin the same tag in both places, the npm dependency and the registry URL. After bumping it,
check the lockfile resolved the new tag (`grep leanwise-design package-lock.json`); if npm says
"up to date" on the old commit, run `npm i github:Okeysir198/leanwise-design#vX.Y.Z` explicitly.

## Dark mode

Dark mode is the `.dark` class on an ancestor (shadcn's convention). `useTheme()` from
`@leanwise/design/hooks` sets it (and `data-theme`) and stores the choice in localStorage and
the `lw-theme` cookie. Its first render is a fixed default, so the server HTML is the same for
every visitor; the stored choice arrives in a mount effect. Every `useTheme` on the page, and in
other tabs, follows a change made by any of them.

To paint the stored choice before React runs, put `THEME_BOOTSTRAP` first in `<head>` and render
`<html suppressHydrationWarning>` (the script changes its class before hydration). It reads
localStorage, then the cookie, then `<html data-theme-default>`, then `prefers-color-scheme`,
exactly as the hook does:

```tsx
import { THEME_BOOTSTRAP } from "@leanwise/design/theme-script"

<html suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
    {/* …the rest of head */}
  </head>
```

A site whose default is not the system's sets `data-theme-default="dark"` (or `"light"`) on
`<html>`, renders that theme on the server (`<html class="dark" data-theme="dark"
data-theme-default="dark">`) and passes `defaultTheme="dark"` to `ThemeToggle` (or
`useTheme("dark")`).

`@leanwise/theme-toggle` is one compact button on `useTheme`:

- By default it cycles light, dark and system and its accessible name states the mode.
- `binary` makes it a light/dark switch: it shows what is painted and a press sets the other
  theme, so with nothing stored the page follows the system until the first press. Its name
  says what a press does ("Theme: Light. Switch to Dark"); its icon follows `<html class="dark">`
  by CSS, so it is right before hydration.
- `labels`, or `describe(current, next)`, words it in another language. 44px on a coarse pointer.

`@leanwise/theme-menu` is the same choice as one row of the person's menu, with the same `labels`:
`<UserMenu user={user}><ThemeMenu labels={{ theme: "Giao diện", light: "Sáng", dark: "Tối", system: "Theo thiết bị" }} />…</UserMenu>`.
The row exists only while the menu is open, so call `useTheme()` once in the app's frame as well: that is what
follows the device and other tabs while the menu is closed. In a phone's `AppHeader` menu use
`<AppHeaderRow>Theme<ThemeToggle /></AppHeaderRow>`.

## The brand

- **Three fixed anchors**, asserted exact by `npm run check`: cyan `#0C727B` (`--primary`),
  navy `#024576` (`--navy`), amber `#FCB603` (`--cta`). Everything else is derived from the
  logo gradient, navy to cyan.
- **Logo**: `assets/logo-lockup.svg` on light, `assets/logo-lockup-ondark.svg` on navy,
  `assets/logo-mark.svg` alone, `assets/logo-favicon.svg` for the tab. Never recolour it.
- **Amber is rationed.** It is the one high-energy action: once per file by default, or, where an
  app gives it one meaning (say, "Book a demo"), only in the files that render that action.
  Everything else is the default (cyan) button or quieter. `lw-token-lint` enforces either form.
- **One name for one thing, in every app.** The brand is written `LeanWise` (`LeanWise Chat`). The page with a company's people is
  "Nhân viên" (People).
- **Few words, one strong thing.** People come to a screen to do something, not to read it.
  - One thing leads: a number, a chart or the work that waits, large (`work-panel`, `hex-board`, `stat-card`). The rest is quieter.
  - At rest a screen explains nothing. No sentence under a title that repeats the title; how something works stands
    behind a `?` (a `ghost` icon Button with an `aria-label`, opening a stock `Popover`) or comes when it is needed.
  - Title 1 to 4 words, button 1 to 3. An empty page: one line of up to 8 words and one button. An error, or the question
    before an action: up to 12 words, what happened, and the button that solves it. `lw-word-lint` finds longer ones.
  - In a form: a label of 1 to 4 words, no explaining line under a field, and a message of up to 8 words that says what to do
    ("Check the email address."). One sentence, one thought.
  - A state is a badge, an icon or a number, not a sentence, and a thing is said once per screen.
  - About 70 words on a phone's first screen and 90 on a computer's, the people's own data included; tables and documents apart.
  - What protects people stays, in one short sentence: money, deleting, privacy, safety. Never cut a legal text for length.
- **Ink follows the fill.** White on cyan and on navy; navy on warning; the darkest teal on the amber button.
- **Where the buttons stand: at the right, primary last** (`Cancel`, then `Save`), also when there is only one. `lw-action-lint` finds the others.

  | Place | How |
  |---|---|
  | A page's header | title at the left, its actions at the right: `app-shell`'s `actions`, or `flex items-center justify-between` |
  | A toolbar | search, filters, view switches and what selects rows at the left; what acts (`New`, `Export`) at the right with `ml-auto` |
  | A card | `CardFooter`, which sets them right by itself |
  | A form, a list with `Add` below it | `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end`: on a phone full width, the primary on top |
  | A dialog | `DialogFooter`, `AlertDialogFooter` |
  | A sheet | `SheetFooter className="flex-row justify-end"`; the stock one stacks them full width |
  | A row of a table or list | the last cell with `text-right`, `ItemActions` in an `Item` |
  | An error or a notice inside a page | `state-view` with `compact`, `ChatNotice`, or the row above under an alert's text |

  Not at the right, on purpose: the full-width buttons of sign-in and of a phone; the centred button of a page that is empty or failed
  (`state-view`, `Empty`); the one button under the sentence of a `work-panel` and on marketing pages; a chat's send button and suggestions;
  a way back; a button beside its field (`Search`); a picker; a palette of tools.
- **A destructive button stands apart.** In a form or a page's button row, `Delete` or `Reject` goes to the far left
  (`className="mr-auto"`), never next to the primary. In a dialog that asks "Delete this?" it is the answer, so it
  takes the primary's place at the right, after `Cancel`. In a table row it comes last; on an `info-card`, see below.
- **An action carries its icon**, the same one in every app (lucide, `data-icon="inline-start"`, before the label): new
  `PlusIcon`, save `SaveIcon`, approve `CheckIcon`, reject `XIcon`, delete and remove `Trash2Icon`, edit `SquarePenIcon`,
  open `EyeIcon`, invite `UserPlusIcon`, send `SendIcon`, filter `FunnelIcon`, search `SearchIcon`, copy `CopyIcon`, download
  `DownloadIcon`, upload `UploadIcon`, choose a file `FolderOpenIcon`, undo and withdraw `Undo2Icon`, try again `RotateCwIcon`, book a demo `CalendarIcon`, share `Share2Icon`; a button that goes to a page takes that page's icon from
  the navigation. No icon on `Cancel` and `Back`, nor on the one full-width button of a sign-in form, unless the app gives it a `submitIcon`.
- **One layout for a card or a row:** icon (`HexMark`) with title and description at the top left, the state as one
  `Badge` at the top right; the content; more information (who, when) at the bottom left, buttons at the bottom right.
  `@leanwise/info-card` lays it out. In a stock `Card` the badge is in `CardAction` and the buttons are in `CardFooter`,
  which sets buttons that are its direct children right, spaced with `gap-*`; a footer with a layout of its own (`justify-*`, `flex-col`,
  a grid, an `ml-auto` or `mr-auto` on a child) keeps it, and a wrapper around the buttons takes `ml-auto`. In a stacked table: `data-corner`.
- **A card is one calm surface.** No line and no tinted bar inside it, a hexagon in the light brand tint, and the state said
  once, by the badge. The whole card is the link (`href`), so it has no "Open" button; a button stands on it only where
  something waits for a decision, two at most, the refusing one as `ghost` with `text-destructive`.
- **A phone's start page fits one screen**, with the `bottom-nav` in place: the `work-panel` and the two or three newest
  rows, each on one line (`truncate`); the rest is behind its tab. Lists, reports and forms scroll; never shrink text to avoid it.
- **Cards side by side are equally high.** Put them in a `grid` and leave its `items-*` alone: it stretches them, and the
  last line of an `info-card` stays at the bottom. A card inside a wrapper, such as an `<li>`, takes `h-full`.
- **A form is at most 40rem wide** (`max-w-160` on its fields' wrapper), also in a card that is wider: a one-line field across a
  whole page is hard to read. A search field, a table and a long text area take the width they need.
- **Menus and selects have a floor:** a menu is at least 12rem wide, a select field 10rem. Change it with `min-w-*`; on a dropdown menu or a select
  field a `w-*` does it too.
- **Button order.** One amber CTA per view; `default` (solid cyan) for the first choice; `outline`
  for the second choice beside it; `secondary` (light cyan) for small tools in a toolbar or table;
  `ghost` for the least important.
- **The main button of a form is never grey.** It can always be pressed: a press with something missing shows the
  error at the first wrong field and moves the focus there. A grey button says no without saying why. Only while the
  answer is awaited is it `aria-disabled`, with a `Spinner`; what a person may not do at all is not shown, or a short line says why.
- **A button does not look like a badge.** No soft status fill (`bg-warning-soft`, `bg-success-soft`) and no `bg-warning` on a
  `Button`: the refusing choice is `ghost` or `outline`, the accepting one `default`. `lw-token-lint` reports it.
- **Tabs stay in one row.** Two to four short ones fit a phone in a stock `TabsList`; where they may not, take `TabsRow`
  (`@leanwise/tabs-row`), never `flex-wrap`. More than six: a `section-nav` or pages of their own.
- **Selected states.** App sidebar: stock `isActive`: the `sidebar-accent` tint, a semibold name and a
  primary icon; a solid primary square when the sidebar is collapsed. A selected table
  row or list item: `data-[state=selected]:bg-selected`, distinct from the `hover:bg-row-hover`
  tint under the pointer. `text-muted-foreground` and `text-primary` inside `bg-selected` take inks
  that read on it, with no extra class, as links do on `bg-row-hover`; a status word in a row takes
  its `-soft-foreground` ink (`text-success-soft-foreground`), which reads on it too; `bg-selected/50` and other
  opacities do not. In-page navigation: the `@leanwise/section-nav` block. Menus and dropdowns keep
  the stock tint.
- **Light is white, dark is navy.** In light the page and the sidebar are a very light cool white (`#FBFCFF`), cards, popovers and fields pure white: a card
  stands out by its hairline edge, with no shadow. Table rows are never striped: a line parts them, the heading band is near-white,
  and only a selected or active one carries teal. `muted` is
  for small recessed things only (quote boxes, placeholders, idle states). Dark steps up from sidebar to page to card.
  The one large tint is a document viewer's canvas behind the page (`bg-muted/30`).
- **Fills are flat.** No gradient, shine or shadow on a surface, a hexagon or a chart; only the logo keeps its own light.
- **One solid brand surface on a page:** `bg-panel text-panel-foreground`, teal in light and blue in dark. It re-points
  the inks, the button and the hexagon states inside it, so stock buttons and text read on it; put no Card on it (`work-panel`, `FeatureCard` and the
  brand side of `login-card` use it).
- **The honeycomb is for a page with nothing on it:** `<StateView state="empty" page>` inside the page's `<main>`, and
  the form side of `login-card`. It stands very light in two corners and fades out. Pages with content stay plain;
  the class `honeycomb` puts it on another empty ground.
- **Borders** are quiet (`border`); **control boundaries** are stronger (`input`, 3:1 on every
  surface) so a text field reads as a field.
- **Messages and status chips are soft.** A soft trio, e.g. `bg-info-soft
  text-info-soft-foreground border-info-border`, for alerts, callouts and status chips
  (`info`, `success`, `warning`, `destructive`, `review`); solid fills are for badges and buttons.
- **Charts** use `chart-1`..`chart-5`, separable under normal vision and all three dichromacies.
  Text or an icon in a series colour takes `text-chart-N-foreground`.
  Bars: `radius={[4, 4, 0, 0]}` and `maxBarSize={28}`. Lines: `type="monotone"`, 2px; `natural` curves past the
  data. A fill under a line fades to nothing (a `linearGradient`), and only one series is filled.
- **Focus is a solid brand ring**, never faded. `theme.css` states it unlayered, so it beats the
  stock `ring-ring/50` with no component edited.
- **Focus has room.** The ring sits 4px outside the control, so a scroll or clip container flush
  to its controls cuts it (`overflow-x-auto` clips all four sides). Put `focus-room` on that
  container (`<ul className="focus-room flex gap-1.5 overflow-x-auto">`): it pads by the ring's
  reach and cancels it with a negative margin. A container with padding or margin utilities of
  its own: wrap it, or keep its padding and add `scroll-p-1`. A border on it moves out with the
  margin: put it on the children. A focusable stock `TableRow` draws its outline inside its edge;
  keep it there (no `focus-visible:ring-*` of your own on a row, or make it `ring-inset`).
- **The X of a stock dialog or sheet is named "Close" in English.** In another language pass
  `showCloseButton={false}` and place your own last in the content: a `DialogClose asChild` around a ghost
  `icon-sm` Button with an `XIcon`, your `aria-label` and `className="absolute top-2 right-2"`; in a sheet
  `SheetClose` and `top-3 right-3`.
- **Stock parts carry a few English words for a screen reader.** They are in the app's own copies under
  `components/ui`, which shadcn hands over to be edited: translate them there once, or per use where a prop takes it.

  | Stock file | The word | Per use |
  |---|---|---|
  | `dialog.tsx`, `sheet.tsx` | "Close", the name of the X; the "Close" button of `DialogFooter showCloseButton` | your own X, as above; your own `DialogClose` button in the footer |
  | `spinner.tsx` | `aria-label="Loading"` | `<Spinner aria-label={t.loading} />`, or `aria-hidden="true"` beside words that say it |
  | `breadcrumb.tsx` | "More" in `BreadcrumbEllipsis` | hidden from a screen reader as it stands; as the trigger of a menu, name the trigger: `aria-label={t.more}` |
  | `sidebar.tsx` | "Toggle Sidebar" | `aria-label` on `SidebarTrigger`, `aria-label` and `title` on `SidebarRail`; `app-shell` passes its `toggleLabel` to both |
  | `sidebar.tsx` | "Sidebar" and "Displays the mobile sidebar.", the hidden title and description of the sidebar as a phone's sheet | none: edit the file |
  | `pagination.tsx` | "Previous", "Next", "Go to previous page", "Go to next page", "More pages" | `text` and `aria-label` on `PaginationPrevious` and `PaginationNext`; "More pages" in the file |
  | `command.tsx` | "Command Palette", "Search for a command to run..." | `title` and `description` on `CommandDialog` |

  The blocks here take every word as a prop with an English default (`texts`, `menuLabel`, `showLabel`, …): pass them all in another language.
- **Touch targets are 44px** on a coarse pointer: every stock control, menu item and link row,
  square icon buttons, the X of a dialog or sheet, and the checkbox, radio and switch hit areas. That X draws its focus ring inside itself there, so a window that scrolls its own content cuts nothing. A mouse keeps Nova's
  density. **Pointer cursor** on everything interactive. **Scrollbars** use the `scrollbar` role
  (native and `ScrollArea`); a scroll area that should rest quiet (a chat log, a side panel)
  takes the `scrollbar-subtle` utility: a thin faint thumb in Firefox, a 6px rounded thumb with no
  arrow buttons on a fine pointer where `::-webkit-scrollbar` exists (Chromium, Safari; touch keeps
  its native overlay), full strength on hover or focus. **Switch off** uses the `switch-track` role. `theme.css`
  sets all of these; no component is edited.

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
| `accent` (+ `-foreground`) | Hover and active surface for ghost items, not a brand colour |
| `accent-border` | The edge of an `accent` ground |
| `destructive` (+ `-foreground`) | Errors, delete |
| `destructive-soft`, `-soft-foreground`, `-border` | Error alerts and callouts |
| `info` (+ `-foreground`) | Informational fill |
| `info-soft`, `info-soft-foreground`, `info-border` | Info alerts and callouts |
| `success`, `warning` (+ `-foreground`) | Status fills |
| `success-soft`, `warning-soft` (+ `-soft-foreground`, `-border`) | Status chips and callouts |
| `review` (+ `-foreground`, `-soft`, `-soft-foreground`, `-border`) | Fifth status, violet: a second-phase / review state |
| `selected` (+ `-foreground`) | A selected table row or list item |
| `selected-muted-foreground`, `selected-link` | Muted text on `selected` and in dark in a field (its placeholder), links on `selected` and `row-hover`; `bg-selected` and `bg-row-hover` apply them (`theme.css` and `leanwise-base`) |
| `row-hover` | A table row or list item under the pointer, paler than `selected` |
| `scrollbar`, `scrollbar-subtle` | Scroll thumbs; set by `theme.css` and the `scrollbar-subtle` utility |
| `diff-add` / `diff-del` / `diff-mod` (+ `-line`) | Opaque diff and heatmap cell grounds: matched, mismatched, not found. Body text sits on them |
| `cta` (+ `-foreground`) | The amber call to action, rationed |
| `navy` (+ `-foreground`) | Brand dark panels and bands |
| `border` | Dividers, card edges |
| `input` | Control boundaries (3:1) |
| `field` | The faint ground of a filled input, select or text area |
| `ring` | Focus |
| `chart-1` … `chart-5` | Data series |
| `panel` (+ `-foreground`, `-muted-foreground`) | The one solid brand surface of a page, and its inks |
| `panel-tile`, `panel-alert` | A done hexagon and a failed one on `panel`. Fills only, never text |
| `destructive-bright` | A failed hexagon, bar or trend line on a card. A fill, never text |
| Hexagon states | Teal: done, as planned. Amber (`warning`): waits for someone. Red (`destructive-bright`): failed or late. Green (`success`) is for a change for the better, its trend line included, and a passed label, not for a hexagon |
| `chart-1-foreground` … `chart-5-foreground` | A series colour as text or icon on any surface (legend labels, KPI deltas), 4.5:1. Not ink on the chart fill |
| `film-accent-1` … `film-accent-4` (+ `-soft`, `-border`) | Accent hues for the narrated-article films, one per topic. Ink on the fixed dark film ground (the dark theme's `background`/`card`), a soft tile fill that keeps the ink at 4.5:1, and a 3:1 border. The same values in both themes |
| `sidebar`, `sidebar-foreground`, `sidebar-primary`(`-foreground`), `sidebar-accent`(`-foreground`), `sidebar-border`, `sidebar-ring` | shadcn's sidebar |
| `brand-50` … `brand-900`, `brand` | The cyan ramp (`brand` = 600). For illustration and data, not UI state |

Never write a hex or a Tailwind palette class (`bg-blue-500`) in app code, and never reach a role
through an arbitrary value (`bg-[var(--primary)]`): use the utility. Under Tailwind v4 an unknown
utility emits nothing, so a misspelt role fails silently; `lw-token-lint` catches the rest.

## Type

Geist for text, Geist Mono for code and figures. App body is 14px (`text-sm`); 12px
(`text-xs`) is the floor.

| Utility | Size / line height |
|---|---|
| `text-xs` | 12 / 16 |
| `text-sm` | 14 / 20, body |
| `text-base` | 16 / 24 |
| `text-lg` | 18 / 28 |
| `text-xl` | 20 / 28 |
| `text-2xl` | 24 / 32 |
| `text-3xl` | 30 / 36 |
| `text-display-sm` | fluid 28–48, marketing |
| `text-display` | fluid 38–72, marketing |

Radius follows size: a control is `rounded-lg` (`--radius`, 0.5rem), a card or panel `rounded-xl` (0.75rem),
a chip or a small inner tile `rounded-md`. People (Avatar) and switches stay round. `rounded-sm/md/lg/xl` scale from `--radius`.

## Blocks

Install any of these with `npx shadcn add @leanwise/<name>`. Blocks marked **mkt** are styled by
`marketing.css`, so import it too; `site-header` and `app-header` need only the smaller `site.css`.

| Block | What it is |
|---|---|
| `app-shell` | The stock `sidebar-07` shape with the nav as data: collapsible sidebar, grouped menu, current page via `isActive`; between `md` and `lg` the sidebar starts folded and opens over the page (`open` and `onOpenChange` are about `lg` and up); `linkAs` takes the router's Link; `phoneHeader` takes an `app-header` for below `md`; `toggleLabel` names the fold button in the app's language; `at`, the page's address, for pages that share one nav item; `notice` takes a `notice-bar`; `fill` makes the shell exactly as high as the screen, for panes that scroll by themselves (each takes `min-h-0 flex-1 overflow-y-auto`; the content area has no padding then) |
| `app-header` | An app's header on a phone: one bar with the brand, the page's title or the way back, one action and a full-screen menu; it steps aside on the way down; `app-shell` takes over from `md`; `back.onClick` lets the app go back itself |
| `company-label` | Which company the person works in, at the top of the `user-menu` or on an invitation |
| `people-list` | The page of who works in the company: invite, change a role, remove, withdraw an invitation ([People and company](#people-and-company)) |
| `company-settings` | The company's own page: `CompanySettings` (name, tax code, customer number) and `CloseAccount` |
| `user-menu` | The person signed in, their company and their menu: a sidebar row; `UserLabel` heads the phone's menu and shows a long name whole; in a row of a fixed height give the row `[&>span>span]:truncate` |
| `work-panel` | The top of a start page: what needs the person, one button, and all the work as a `hex-board` |
| `stat-card` | The numbers of a report page: a number with its base (`note`, an array for up to three lines), its change and trend, or its share of a limit (`meter`, `tone`, `status`) for a quota, a share as the logo's hexagon, the one filled card of a page, and a share bar for a table cell |
| `info-card` | One thing with its state on one calm surface; with `href` the whole card is the link |
| `code-input` | A 6-digit sign-in code; each digit draws one side of the logo's hexagon |
| `hex-board` | Work as a honeycomb in the logo's hexagon: one cell per lot, person or conversation, marked by state, with its legend; `HexMark` puts a company or a row in that shape |
| `state-view` | Empty, loading, error, offline and no-access states on stock `Empty`; `page` for one that is the whole page; `compact` for one row inside a card; `onRetry` gives an error or a lost connection its button; `texts` words the titles and that button |
| `file-upload` | Drop zone, browse button and removable file list, with optional progress; `dropzone="row"` is one line, for a form or a card with other fields; `onReject(files, reason)` says what was too large or, when dropped, not in `accept`: name the endings there (`.csv`), as some systems give a file another type or none. `dropzone={false}` leaves the browse button, the hint and the list, for a phone or a narrow place; `browseVariant` and `browseSize` style the button |
| `section-nav` | In-page section navigation: a thin rail, the current section marked by a brand segment |
| `tabs-row` | `TabsRow` in place of `TabsList`: where the tabs do not fit, one row that scrolls, the chosen tab in view, an edge with more behind it faded |
| `bottom-nav` | An app's three to five sections: a bar at the bottom of a phone, an underlined row (`row`) or nothing from `md` up |
| `bottom-nav-menu` | `BottomNavMenu`, the last entry of a phone's `bottom-nav` (`menu`): a sheet with the other pages, the person, language and sign out |
| `password-input` | A password field with a show and hide button; `showLabel` and `hideLabel` word it; a line under the field while Caps Lock is on (`capsLabel`), so its parent is a `Field` or a `flex flex-col gap-*` |
| `notice-bar` | One line under the header for a state the whole app is in: `NoticeBar` with `tone` and `action`, `OfflineBar` while the connection is gone, `useOnline`; pass it to `app-shell` as `notice` |
| `save-bar` | A sticky note, Undo and Save, shown only while a form has unsaved changes; `error` says why a save was refused |
| `sort-menu` | The one button that sorts a list on a phone, above a `table-stack` ([tables](#toasts-loading-and-tables-on-a-phone)) |
| `setup-checklist` | Getting started in three or four steps, the next one highlighted |
| `login-card` | The sign-in page: one card under the app's name (`logo`) or, with `aside`, the form beside a brand panel, on a phone a low band without its `hex-board`; `corner` and `footer` slots |
| `sign-in-form` | The form inside a `login-card`, the same in every app ([Sign-in](#sign-in)) |
| `timeline` | What happened and what comes next, in order: a vertical history, or `milestones`, side by side: up to four on every screen, five or six from `md` up. The current step is the one solid mark |
| `theme-toggle` | The theme button ([Dark mode](#dark-mode)) |
| `theme-menu` | The theme as a row of the `user-menu`: light, dark and system |
| `language-toggle` | One link to the other locale, or with `onClick` a button |
| `illustrations` | A matched icon and 16:9 illustration per module |
| `site-header` **mkt** | Marketing header that works with JavaScript off |
| `flow` **mkt** | A pipeline or workflow diagram, server-rendered |
| `story` **mkt** | A product told as app frames beside their captions, driven by scroll |
| `story-player` **mkt** | A product told as one app window that plays its scenes |
| `film-player` **mkt** | A product told as a short film of its app |
| `chat`, `chat-frame` **mkt** | A chat panel's markup and styling: frame, header, messages, chips, sources, actions, notices and composer |

### section-nav

`<SectionNav sticky>` pins the rail at `--anchor-offset` (the line a `#fragment` lands on under
the marketing header). Mark the item whose section is on screen `current`; a `#hash` item renders
`aria-current="location"`.

### Sign-in

- **Two shapes, one form.** An app picks one and keeps it for every step. **With the picture**: the form beside the brand panel, a third of the page (`aside`: the name or logo first, then one sentence and a `HexBoard`, all centred), a low
  teal band on a phone, where the name keeps the same space on both sides and a small size (13px at 375px), so it stays in the middle and clear of `corner`. **Without it**: leave `aside` out and
  give `logo` the app's name; one card stands in the middle. `corner` holds `LanguageToggle`, then `ThemeToggle`, in both.

```tsx
import google from "@leanwise/design/assets/providers/google.svg"

<main>{/* LoginCard draws no landmark of its own */}
  <LoginCard title={<h1>Sign in</h1>} notice={refused ? <Alert variant="destructive">…</Alert> : null}>
    <SignInForm
      providers={[{ label: "Continue with Google", icon: <img src={google} alt="" />, href: "/auth/google" }]}
      identifier="email-or-username" password busy={busy} errors={errors}
      onSubmit={({ identifier, password, form }) => signIn(identifier, password)}
      link={{ label: "Email me a code", onClick: toCode }}
    />
  </LoginCard>
</main>
```

- **`identifier`** is `email` (the default: checked for a complete address, field name `email`) or
  `email-or-username` (no format check, field name `username`). Without `password` the button asks for
  a code, and `CodeInput` is the next step.
- **A refused sign-in is the card's `notice`**, one message that never says which of the two details was
  wrong. `errors` is for `email`, `username` or
  `password` on its own; the first wrong field takes the focus.
- **`children` are the app's own fields** above the button: a stock `Field` whose input has a `name`; read it from
  `form`. A `required` one left empty stops the form; a message from the server is the app's to show at the field.
- **Every word is in `texts`**, English by default. The Google and Microsoft marks ship in
  `assets/providers/`; no provider passed, no buttons and no "or".

### People and company

```tsx
<PeopleList title={<h1>People</h1>} people={people} roles={[{ id: "admin", label: "Admin", may: "People and settings." }, { id: "member", label: "Member" }]}
  onInvite={async ({ email, role }) => (await invite(email, role)).problem} onRoleChange={…} onRemove={…} onWithdraw={…} />
<CompanySettings company={{ name, taxCode, customerNo }} onSave={save} />
<CloseAccount name={name} onClose={close} />
```

- **The app does every request.** A handler may return a promise. A returned sentence is a no and is shown where it was
  asked; nothing returned is a yes. Answer once the new `people` are in, or the old ones show for a moment. The server
  checks each request itself: a missing button protects nothing.
- **A removal and a new role ask first.** Say in `removeText(person)` and `roleText(person, role)` what follows in your
  app: that the account is deleted, or what an admin may do.
- **An invitation** says "Invited", or your `state` ("Expired"; with `ended` in a calm look). `onResend` gives it a button
  to send it again. `detail` is a second line for any person, such as until when an invitation is good.
- **`unsaved`** starts `CompanySettings` as changed, so one press saves what your app filled in; `hint` is a line above the button.
- **Your own parts in the list:** `status={{ label, tone }}` on any person ("Not invited", "Deactivated"), `invitable` on one who
  is listed but was never invited, `rowActions={(person) => …}` for your buttons in a row (`ghost`, size `sm`), `actions` for
  a search or "Invite several" beside "Invite", and `empty` for a list with nobody in it. Leave `onRemove` out where people
  are deactivated instead, and `onInvite` where the app has its own dialog or invites nobody. An invited person whose name
  is known shows no role: put it in `detail`. With a search, `people` holds only those found, so your server says when an address is already there. `rowActions` is also called for the person's own row; return nothing there for what they must not do.
- **The person's own row has nothing to press** (`you`), so the last admin can't step down by mistake.
- **`customerNo` is read-only** and shown only when it is set. `readOnly={["name"]}` does the same for the name, `"taxCode"` for
  the tax code; plain `readOnly` leaves no form and no "Save".
- **Someone invited who already has a company** gets a `LoginCard` with the title "Already in a company", a
  `CompanyLabel` of the company they are in, one sentence on what to do, and one `outline` button to that company.
- **Every word is in `texts`**, English by default; those that name a person or a number are functions.

### bottom-nav, save-bar and setup-checklist

```tsx
<BottomNav row aria-label="Sections" items={[{ title: "Customers", href: "#customers", icon: UsersIcon, current: true }, …]} />
<form onSubmit={save}>… <SaveBar changed={changed} saving={busy} error={refused} onUndo={reset} /></form>
<SetupChecklist title="Get started" steps={[{ title: "Add a site", detail: "…", done: true }, { title: "Try it", detail: "…", action: { label: "Try", href: "#try", icon: MessageSquareIcon } }]} />
```

- **One `BottomNav` per page**, placed where the desktop row belongs: the phone bar is fixed, so its
  place in the markup does not matter, as long as no ancestor has a transform. While it is on the page
  `theme.css` sets `--bottom-nav-h` below 48rem; give the page content
  `max-md:pb-(--bottom-nav-h)` so its end is not under the bar.
- **One menu on a phone, and it is in the bar.** The four most used pages stand in `items`; the last entry is
  `menu={<BottomNavMenu items={…} account={…} footer={…} />}` with every other page, the person, language, dark mode and
  sign out (`closeKey` is the path; with it the focus returns to the entry when the app stops a page change). Where the bar is a `row` on wider screens the entry stays at its end; where an
  `app-shell` takes over it goes with the bar. The sheet is modal: nothing behind it can be pressed, a toast neither, so
  "Sign out" stands in a stock `SheetClose asChild` and asks once the menu is closed.
  The `AppHeader` above then takes no `items`, `account` or `footer` and shows no menu button. The entry says "Menu", in Vietnamese too.

  ```tsx
  /* A page chosen in it closes the menu; a button in `footer` does when it stands in a SheetClose. */
  <BottomNav items={daily} menu={<BottomNavMenu items={rest} account={<UserLabel user={user} />} footer={<AppHeaderRow>…</AppHeaderRow>} />} />
  ```
- **`SaveBar` is the form's last child.** Save submits the form, as Enter in a field does. It sits on the
  bottom nav on a phone, 1rem above the bottom elsewhere. A stock `Card` around the form is fine; any other
  `overflow-hidden` ancestor keeps it from sticking (use `overflow-clip`).
- **`error` is why a save was refused**, a sentence above the buttons that a screen reader reads out when it
  appears. Clear it when the next save starts.
- **A focused field scrolls clear of both bars** when the page itself scrolls (`scroll-padding-bottom`
  on `html`, in `@layer base`). A scroll area of your own takes
  `scroll-pb-(--bottom-clear)`.
- **Every word is a prop**: `note`, `undoLabel`, `saveLabel`; `progress(done, total)` and `doneLabel`.
  `AppShell`, `BottomNav` and `SetupChecklist` take `linkAs`.

### app-header

- **The title stands once.** On a phone the bar carries it (`title`), so the page's own heading stays for a screen
  reader and leaves the screen: `<h1 className="max-md:sr-only">`. A line or a count under it that only repeats the title goes too.

### Toasts, loading and tables on a phone

- **Toasts are stock Sonner** (`npx shadcn add sonner`). With `richColors`, `toast.success`, `.error`,
  `.warning` and `.info` take the soft status trios. `--bottom-clear` keeps them above a
  `bottom-nav` and a `save-bar`; pass one offset for both widths:

  ```tsx
  const offset = { bottom: "var(--bottom-clear, 1rem)" }
  <Toaster theme={theme} richColors position="bottom-right" duration={5000} offset={offset} mobileOffset={offset} />
  ```
- **Loading placeholders are the stock `Skeleton`**, laid out in the app like the content they stand in
  for, inside one `<div role="status" aria-busy="true" aria-label="…">`. With no shape to hold, use
  `state-view`.
- **A list in a card** is the stock `ItemGroup` with `className="item-rows"`: one hairline between rows, no boxes.
- **A table that becomes cards where its place is narrower than 40rem** (a phone, beside a sidebar, a narrow
  card): `<Table className="table-stack">`, and `data-label` (the column's heading) on each `TableCell`. A class
  for the cards alone asks the same place, not the window: `@max-[40rem]/table:hidden`. A cell with no `data-label` shows no label.
  It measures the stock `data-slot="table-container"`, which the app's `table.tsx` keeps, and whose parent has a
  width of its own (not `w-fit` or an `auto` column).
  The column headings are hidden there, except one that holds a control (sort, help, select all): it stays in
  a row above the cards. A control that stands elsewhere on a phone takes `@max-[40rem]/table:hidden` on its
  `TableHead`, or on `TableHeader` when no other is left; its button has no negative margin, which cuts its ring. **The state's cell takes `data-corner`**: its `Badge` stands at the
  top right of the card, beside the first cell (keep that one visible), without a label. The cell with the row's buttons takes `text-right` and no `data-label`. **In a stock `Card` the rows are lines**, a hairline between them, not cards in a card; put the table directly in `CardContent`, or in one wrapper with `data-slot="table-frame"` that neither scrolls nor has an edge, so its words stand on the card's line; a border of your own around the table goes on a phone (`max-sm:border-0`).
  More than one column to sort by: `SortMenu` (`@leanwise/sort-menu`) above the table, which shows there only, both in one plain
  `<div data-slot="table-frame">` (no `gap`), and `@max-[40rem]/table:hidden` on the `TableHeader`. Chromium still exposes the table, its rows and cells, and reads
  each `data-label` as part of its cell.

### language-toggle and illustrations

`LanguageToggle` shows a globe and the code of the language it goes to (`other`, "VI" on an English
page). Its accessible name is that code followed by `label`, the other language's own name, marked
`lang`; `hrefLang` describes the target and `linkAs` renders it. 44px on a coarse pointer. An app whose
languages share one address passes `onClick` in place of `href` and gets a button.

`illustrations` exports `TestPlanIcon` + `TestPlanIllustration` and `CrossCheckIcon` +
`CrossCheckIllustration`, coloured by theme roles so they follow `.dark`. The icons are
lucide-compatible (24px, `currentColor`): pass them as a site-header link's `icon` and the
illustrations as its `image`.

### site-header

Complete with JavaScript off: the nav renders twice, in the bar and in the menu.

- **Items.** A nav item with `items` is a native `<details>` that opens a panel of link cards. A
  link may carry `description`, `status` (`{ label, tone }`, an `lw-chip`), `icon` (in a soft brand
  tile) and `image` (16:9, desktop card only); a card's rows line up across the panel. A group may
  add `heading` and `status` for the panel's top line, `featured` (a right-hand column) and
  `footer` (`{ title, href, current? }`, a "Title →" row).
- **The bar.** Labels never wrap; the current page, or its group, has a 2px brand underline.
  `actions` and `cta` stay in the bar at every width.
- **Below 1024px** the nav moves into a `<details>` menu: a sheet under the bar (full width on a
  phone, 24rem from 640px) over a dimmed, scroll-locked page, with `menuFooter` pinned at its foot.
- **Links** render through `linkAs`, which receives `href`, `className`, `aria-current` and
  `children`. Pass `closeKey` (the pathname) to close open menus on navigation; Escape and an
  outside click close them too (`useDisclosureDismiss`, exported for your own `<details>`).
- **Brand.** At least the mark's 1.75rem, and 2.75rem to press on a touch screen. From 640px the image is `--site-brand-h` tall (default
  2.25rem); below, 1.75rem. A phone has no room for the lockup: swap it for the mark below 480px
  with `<picture>`.
- **Layout.** Panels and the sheet align to `--lw-gutter`, the `.lw-container` padding: change the
  gutter through it, not through `padding-inline`. `--header-h` sizes the sticky header.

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

### flow

Draws a pipeline or workflow (`.lw-flow*`). Edges between consecutive nodes give a chain of cards;
any other edge gives a graph laid on a grid whose connectors are CSS borders, so it renders on the
server with no SVG and no measurement. A graph also renders a visually hidden successors table for
screen readers, so it needs `label` and `tableLabels`. Below 768px both forms stack.

### chat

Presentational only: your app keeps sending, streaming, scroll pinning, focus and history. Compose:

```tsx
<ChatFrame asChild size={messages.length ? "full" : "compact"} style={{ "--vv-height": ..., "--vv-bottom": ... }}>
  <SheetContent side="right" showCloseButton={false}>        {/* or DrawerContent, or a <dialog> */}
    <ChatHeader title={<ChatTitle asChild><SheetTitle>LeanWise AI</SheetTitle></ChatTitle>}>
      <Button variant="ghost" size="icon-sm" aria-label="Close"><XIcon /></Button>
    </ChatHeader>
    <ChatLog aria-label="Conversation">
      <ChatEmpty title="Ask about LeanWise"><ChatChips label="Try asking" chips={starters} /></ChatEmpty>
      <ChatMessage from="user" label="You">…</ChatMessage>
      <ChatMessage from="assistant" label="LeanWise AI">
        …<ChatSources label="Sources" links={links} linkAs={RouterLink} onLinkClick={(event, link) => …} />
        <ChatActions aria-label="Answer actions"><ChatAction label="Helpful" pressed={vote === "up"}><ThumbsUpIcon /></ChatAction></ChatActions>
        <ChatChips label="Ask next" chips={followUps} />
      </ChatMessage>
      <ChatThinking>Thinking…</ChatThinking>
      <ChatNotice tone="error" role="alert" action={<Button variant="outline" size="sm">Try again</Button>}>…</ChatNotice>
    </ChatLog>
    <ChatComposer onSubmit={submit} status={reconnecting} hint={counter} disclosure={<>AI-generated answers. <a href="/privacy">Read about privacy</a></>}>
      <ChatTextarea label="Ask a question" value={draft} onChange={…} />
      <ChatSubmit label="Send" ready={canSend} />   {/* mode="stop" in the same slot while answering */}
    </ChatComposer>
  </SheetContent>
</ChatFrame>
```

- **The frame** (`.lw-chat-frame`, unlayered in `marketing.css`, so it beats the overlay's own
  geometry): below 640px an inset card 8px from the edges, from 640px a 24rem card at the bottom
  end corner, `min(40rem, 100dvh - 2rem)` tall. On a phone `size="full"` is the visual viewport
  less 1.5rem and `size="compact"` is `min(34rem, 68%)` of it until the composer has focus; set
  `--vv-height` and `--vv-bottom` from `visualViewport` (without them, `100dvh`). It hides vaul's
  drag handle, sets its own 1rem radius, rings itself inset only on keyboard focus (a pointer
  focus draws none), and a closed `<dialog>` stays hidden. A `<dialog>` frame enters with the
  Sheet's and Drawer's slide and fade (none under reduced motion); a Sheet or Drawer keeps its own.
- **Two modules.** `chat-frame` (`ChatFrame`, `ChatHeader`, `ChatTitle`, `CHAT_LINK_CLASS`) is
  apart, so a loading stand-in imports only it; `chat` re-exports it with every other piece.
- **Links.** Any link without a `data-slot` inside the frame is underlined; in a notice or the
  disclosure it is also a 44px target on touch, while one in an answer stays inline so it wraps
  (layered, so a utility still wins). `CHAT_LINK_CLASS` is the 44px form for a link outside it.
- **Composer.** `hint` (a counter; `false` or `""` shows none) is a muted line under the input that
  describes the textarea;
  `ChatTextarea`'s `label` renders its visually hidden `<label>`.
- **Pieces.** The empty state is one title line above its chips, anchored to the composer. Chips
  are full-width rows (follow-ups: two at most). An answer is full width below 640px. Send is
  never `disabled`, only `aria-disabled` until `ready`. Every control is 44px on touch.

### story, story-player and film-player

Three ways to tell a product in app drawings whose words stay in the page. All three render every
step in order with no motion (reduced motion, scripting off, print), so they are complete without
JavaScript. Draw frames with `lw-story-row` (`data-tone="brand"|"danger"`, `data-muted`),
`lw-story-bubble`, `lw-story-pill` (`data-active`; a pressable one is a `button` with
`aria-pressed`) and `lw-story-drop`; pieces marked `lw-story-part` step in, staggered by
`--lw-part-i`.

- **`story`** (`.lw-story*`): at most six steps. With view timelines and from 1024px, captions
  scroll on the left while the frames share one sticky cell on the right, each fading in as its
  caption crosses the middle of the viewport. Scroll drives it; nothing plays by itself.
  `--lw-story-frame-h` sets the frame height (default 20rem).
- **`story-player`** (`.lw-player*`): ONE app window that plays its scenes beside the steps. One
  clock (`sceneMs`, default 5000) advances the scene; it runs only while the window is half in view
  and the tab visible, never under reduced motion until the reader presses play, and stops on pause
  or a press inside a scene. A step plays from its start; the scrubber (a slider) seeks. Inside the
  playing scene `lw-story-pop` pops a chip in, `lw-story-wipe` draws a line or types a sentence, and
  `lw-story-cursor` (aria-hidden, waiting for piece `--lw-cursor-at`) glides in and presses. The
  tallest scene sets the window's height.
- **`film-player`** (`.lw-film*`, `.lw-app-*`): an explainer-video film of the app. A chapter pill,
  then each chapter as the whole app window (icon rail, breadcrumb bar, panes set by `panes`) with
  its subtitle, then play/pause, the scrubber and the chapter list. It runs on `usePlayerClock`
  (`chapterMs`, default 7000). `focus: [from, to]` moves the camera in on the chapter's
  `[data-focus]` piece and dims the rest. Sizes are in em on a stage that scales with its width:
  landscape from 880px of stage, below that a portrait stage shows the pane marked `data-narrow`.
  Heights are minimums, so a longer translation grows the window instead of clipping. App pieces:
  `lw-app-pane`, `-pane-head`, `-pad`, `-item` (`data-active`), `-card` (`data-tone`), `-note`,
  `-quote`, `-bubble`, `-page`.

## Marketing sites

`marketing.css` is plain CSS over the theme variables: no JavaScript, with or without React.

```css
@import "tailwindcss";
@import "@leanwise/design/fonts.css";
@import "@leanwise/design/theme.css";
@import "@leanwise/design/marketing.css";
```

An app that shows only a header, the brand and its own pages imports `site.css` in its place. It holds the site chrome with
`lw-announce` and `lw-footer`, `lw-container`, `lw-section`, the display type, `lw-eyebrow`, `lw-lead`, `lw-prose`,
`lw-chip` and the shared variables. Everything else in the table below needs `marketing.css`.

| Classes | For |
|---|---|
| `lw-container`, `lw-section` | Page rhythm |
| `lw-page-ground` (+ `data-ground="mist"`), `lw-page-dark`, `lw-aurora` | Page backgrounds |
| `lw-site-header`, `lw-site-brand` (+ `img.is-ink`/`img.is-ondark`, `lw-site-brand-name`), `lw-site-nav`, `lw-site-actions`, `lw-announce` | Site chrome (the `site-header` block emits the rest) |
| `lw-chat-frame` (+ `data-size`), `lw-chat-mark` | The chat panel's frame and mark (the `chat` block emits them) |
| `lw-chip` + `data-tone` (`success`, `warning`, `danger`, `info`, `neutral`) | A status chip that wraps |
| `lw-hero`, `lw-hero-compact`, `lw-hero-plain`, `lw-hero-actions`, `lw-display`, `lw-display-sm`, `lw-display-fit`, `lw-eyebrow`, `lw-lead` | Hero and display type |
| `lw-features`, `lw-feature`, `lw-steps`, `lw-step` | Feature grids and flows |
| `lw-card-lit` (+ `is-static`, `lw-lit-icon`, `useSpotlight`) | A card with a lit top edge, a corner glow and a pointer spotlight |
| `lw-form-calm` | Calm form fields (card in light, page in dark) and 44px controls |
| `lw-plan`, `lw-plan-featured`, `lw-compare` | Pricing (cards for your own grid) and comparison |
| `lw-stat-row` (+ `is-centered`), `lw-logo-rail` (+ `is-interactive`), `lw-quote`, `lw-media-plate`, `lw-prose` | Proof and content |
| `lw-footer` | Footer |
| `lw-reveal`, `lw-reveal-group`, `lw-settle` (scale only) | Scroll reveal, CSS only |

- **Dark and motion.** Dark follows `.dark`. Ambient motion is off unless an ancestor sets
  `data-ambient="on"`, and `prefers-reduced-motion` always stops it.
- **Chips.** A stock `Badge` is one clipped line; `lw-chip` wraps a long (translated) label inside
  a narrow card and keeps Badge's 20px box on one line. Use it alone
  (`<span className="lw-chip" data-tone="success">`) or on a Badge.
- **Reveal.** `lw-reveal` fades an element in as it scrolls into view; `lw-reveal-group` staggers
  its children. Both show outright without view-timeline support, under reduced motion and in
  print. Use them on small children (a heading block, a card grid), never a page-sized band.
- **Anchors.** `--anchor-offset` (`--header-h` + 0.5rem) is the `scroll-margin` on
  `.lw-section[id]` and `.lw-prose` headings, so a `#fragment` lands below the sticky header.
  Re-point `--header-h` if your header is taller (e.g. with `.lw-announce`), give any other anchor
  target `scroll-margin-block-start: calc(var(--anchor-offset, 0.5rem) + var(--notice-h, 0px))`, and do not also set
  `scroll-padding-top` on `html`: the two add up. theme.css keeps a focused control clear of an `app-header` (on a phone, and at every width where it stands alone) and of a `notice-bar`
  with a margin on that control; the controls of a toolbar you pin at the top take `scroll-mt-0`.
- **Fitted titles.** `lw-display-fit` (with `lw-display`) sets each `<br>`-separated line of a
  title to fill its container without wrapping, once the container is at least 40rem wide;
  narrower, it is the plain `lw-display` size and wraps. Set `--fit-em` to the longest line's width
  in em plus about 4% (`el.scrollWidth / fontSize` with the class on); `--fit-max` caps the size
  (default 4.5rem). Keep the title a direct child of its `.lw-container`.

```html
<div class="lw-container">
  <h1 class="lw-display lw-display-fit" style="--fit-em: 15.7">Automated test planning.<br> <em>Review the pack with confidence.</em></h1>
</div>
```

## Per-tenant theming

A tenant's accent colour re-points the brand roles for its workspace only:

```tsx
import { brandVars } from "@leanwise/design/brand"

<div style={brandVars(org.accent, resolvedTheme)}>…</div>
```

One hex in; `--primary`, `--primary-foreground`, `--ring`, the sidebar twins, `--selected-link` and the
`--brand-50..900` ramp out, with lightness clamped so white ink still clears AA. It returns `{}`
for no usable colour, so the LeanWise theme applies unchanged. Scope it to the workspace element,
not `<html>`. An app that sets `--primary` itself sets `--selected-link` too, the link ink inside
`bg-selected` and `bg-row-hover`. The CTA, navy and status roles never change per tenant.

## Checks for your app

Run the lint before every commit, and before bumping this package's pin:

```bash
npx lw-token-lint src
```

It fails on a raw hex, a Tailwind palette class (`bg-blue-500`), a role reached through an
arbitrary value (`bg-[var(--primary)]`), the amber CTA used more than once in a file,
a `Button` with a soft status fill or `bg-warning`, and
`import { cn } from "cn"` unless your `package.json` lists `cn` and the installed one is shadcn's
own (its `repository` is `shadcn-ui/cn`); otherwise import it from `@/lib/utils`. A "cta" string
anywhere in a JSX `variant=` value counts, once per attribute; a value built elsewhere
(`variant={v}`) is not seen. Files under `components/ui/` are stock shadcn, so the colour rules
skip them. It fails when it finds no source files, so a wrong path cannot pass.

To give amber one meaning instead, list the only files that may use it, as often as they need, in
the `package.json` of the directory you run the lint from (in a monorepo, the app's folder); any
other file using it fails, and so does an entry that is not a file:

```json
"lw-token-lint": { "ctaFiles": ["src/components/demo-button.tsx"] }
```

Find the texts that are too long for a screen, in the source or in the file that holds the app's words:

```bash
npx lw-word-lint [--max 12] [--allow 0] src
```

It lists every text over 12 words, the longest first, and fails when there are more than `--allow`. An app that has
long texts today puts their number there and lowers it with each package. A text that has to be long (legal, a
sentence that protects someone) stays with the comment `lw-words: ok` on its line, or on the line above it or its
tag; JSON has no comments, so there only `--allow` helps. Tests, `new …Error(…)` and `console.…(…)` are not read. Name the
folder of the screens, not the server's.

Find the buttons that start at the left of their place:

```bash
npx lw-action-lint [--allow 0] src
```

It reads the `.tsx` and `.jsx` files with a parser of its own, whatever TypeScript the app has, and lists each `Button` in a form, card, cell or row that nothing
sets right, centred or full width, and where: on a phone, on a computer, or everywhere. `--allow` is a number that only goes down, as above.
One that stands at the left on purpose keeps the comment `lw-actions: ok` with the reason, on its line or the line above it.

It leaves alone what it cannot see, so look at the page too: a row inside a component of your own (`<Toolbar>`), class names
imported from another file, buttons after a search field, a plain `<button>`, and the order of the buttons.

Sweep running pages with scroll strips for focus rings a container cuts:

```bash
npx lw-focus-clip --cdp http://127.0.0.1:9222 [--widths 390,768,1280] <page-url>...
```

It drives a browser you already run with `--remote-debugging-port` (or `LW_CDP`) and never
launches one; it waits for a client-rendered page to draw its controls. Fix what it names with
`focus-room`; a node meant to clip opts out with `data-focus-expect="<why>"`. Restart a dev server
after bumping the package, or it may keep serving the old `theme.css`.

## Agent tooling

For Claude Code and other agents building LeanWise UIs:

- **shadcn MCP**: search and install stock and `@leanwise` items from the agent. This repo ships
  `.mcp.json`; in an app, add the same:
  ```json
  { "mcpServers": { "shadcn": { "command": "npx", "args": ["shadcn@latest", "mcp"] } } }
  ```
- **The official shadcn skill**: `npx skills add shadcn/ui`.
- **The `leanwise-ui` skill**: copy `skills/leanwise-ui/` from this package into your app's
  `.claude/skills/`. It carries the shadcn-first order, theme roles only and the checks above.

## Developing this package

```bash
npm install
npm run gen        # src/palette.mjs -> theme.css, tokens.json, r/, preview bundle
npm run check      # generated files current, tests, types, lint, contrast, presence
npm run check:ci   # + pack, a11y, rendered contrast, focus clip, visual self-test (needs a Chromium)
```

A new role is a change to `src/palette.mjs`, then `npm run gen`, never a local override in an app.
`check contrast` holds it to the contract: every text pair 4.5:1, controls and focus 3:1, the
anchors exact, the chart series separable under colour blindness, and every non-status colour
inside the brand hue band. Generated files are committed, because consumers install from a git tag.

## References

- shadcn theming: https://ui.shadcn.com/docs/theming
- shadcn registry: https://ui.shadcn.com/docs/registry
- shadcn MCP: https://ui.shadcn.com/docs/mcp
- shadcn skills: https://ui.shadcn.com/docs/skills
