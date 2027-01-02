---
name: leanwise-ui
description: Build or change UI in a LeanWise app (any project using @leanwise/design, shadcn/ui and Tailwind v4). Use when adding a page, component, form, dialog, table, dashboard, marketing section, or changing colours, buttons or styling in such an app.
---

# LeanWise UI

LeanWise apps are **stock shadcn/ui** themed by `@leanwise/design`. The theme does the
branding; your job is to compose stock pieces and use theme roles.

## Decide in this order — stop at the first that works

1. **Stock shadcn component or block, used the shadcn way.** Search first with the shadcn
   MCP (`search_items_in_registries`, `view_items_in_registries`) across the stock registry,
   then `@leanwise`. Install with `npx shadcn@latest add <name>`.
2. **Stock + a brand role.** Need a brand look shadcn has no variant for? Use a theme role
   in `className`, or a `@leanwise/*` registry item. Do not edit the component to brand it.
   The CTA is a stock `Button` with `className="bg-cta text-cta-foreground hover:bg-cta/90"`.
3. **Build your own — only if shadcn has nothing.** Build from shadcn primitives and theme
   roles. If another app would need it, propose it for the `@leanwise` registry instead.

If the official shadcn skill is not installed, install it: `npx skills add shadcn/ui`, and
follow its component guidance.

## Rules

- **Theme roles only**: `bg-primary`, `text-muted-foreground`, `border-input`, `bg-cta`,
  `bg-info-soft`, `chart-1`… No hex, no `rgb()`, no Tailwind palette classes
  (`bg-blue-500`, `text-gray-600`), no `bg-[var(--x)]` arbitrary values.
- **Series-coloured text or icons** take `text-chart-N-foreground`, never `text-chart-N`. Don't fade ink with
  `text-<role>/70` or `opacity-*`: a muted ink at 70% or an `opacity-50` icon drops below AA.
- **Amber is rationed.** Amber `cta` is the one high-energy action: once per file, unless the
  app's `package.json` sets `"lw-token-lint": { "ctaFiles": [...] }`, in which case only those
  files use it (one meaning, such as the demo action). Every other action is the default
  (cyan) button or quieter.
- **Buttons stand at the right, primary last** (`Cancel`, `Save`), one alone too: page header, toolbar (search, filters and selection stay left),
  card, form, dialog, sheet, table and list row, notice. Use `CardFooter`, `DialogFooter`, `ItemActions`, a cell with `text-right`, `SheetFooter className="flex-row justify-end"`, or
  `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end`. Not `self-start`, and no bare `<div className="flex gap-2">` around them. Left alone: full-width
  buttons (sign-in, phone), the centred one of an empty or failed page, `work-panel`, marketing, chat input, a way back, a button beside its field, a palette of tools.
- **A form's main button is never grey**: no `disabled={!valid}`. A press with something missing shows the error at the first wrong
  field and focuses it; `aria-disabled` and a `Spinner` only while the answer is awaited. **No soft status fill and no `bg-warning` on a `Button`**: it reads as a badge.
- **Tabs stay in one row**: `TabsRow` (`@leanwise/tabs-row`) in place of `TabsList` where they may not fit a phone, never `flex-wrap`.
  **A title stands once**: under an `AppHeader` with `title` the page's h1 is `max-md:sr-only`.
- **Few words, one strong thing per screen.** One number, chart or piece of waiting work leads, large. No sentence under a
  title that repeats it; explanations stand behind a `?` (ghost icon Button, stock `Popover`) or come when needed. Title
  1 to 4 words, button 1 to 3, empty page one line of up to 8 words and one button, error or question up to 12 words and the
  button that solves it. A state is a badge, icon or number. Keep, in one short sentence, what protects people: money, deleting, privacy, safety.
- **Selected states**: app sidebar = stock `isActive`; a selected row/list item =
  `bg-selected` (never `bg-accent`), which also sets the muted and link inks inside it; a row under the pointer = `hover:bg-row-hover`, which sets the link ink; in-content sections =
  `@leanwise/section-nav`; menus keep the stock tint.
- **App furniture is the registry's**: `@leanwise/bottom-nav` (phone section bar, `row` for the desktop
  row; four pages and, as `menu`, `@leanwise/bottom-nav-menu` with the rest, the person, language and sign out; `AppHeader` then takes no `items`), `@leanwise/save-bar` (unsaved changes), `@leanwise/notice-bar` (no connection, one state of the whole app), `@leanwise/setup-checklist` (first-run steps);
  `@leanwise/app-shell` with `@leanwise/user-menu` (`@leanwise/theme-menu` is its theme row), and `@leanwise/app-header` on a phone; sign-in is
  `@leanwise/login-card` with its brand panel (`aside`) or without it (`logo`), `@leanwise/sign-in-form` and `@leanwise/code-input`; a company's own pages are
  `@leanwise/people-list` and `@leanwise/company-settings`; numbers are `@leanwise/stat-card`, work by state is `@leanwise/hex-board`, a history is `@leanwise/timeline`, and one thing
  with a state and buttons is `@leanwise/info-card` (`href` makes the whole card the link, so no "Open" button; at most two buttons, only for a
  decision). In a form or dialog the first choice stands at the far right, a destructive one at the far left. An action button carries its icon, the same in every app
  (`<SaveIcon data-icon="inline-start" />Save`; the list is in the README); `Cancel` has none.
- **Toasts are stock Sonner** with `richColors` (themed by `theme.css`), never a hand-made toaster. **A table in a
  narrow place** (a phone, beside a sidebar) is `<Table className="table-stack">` with `data-label` on each `TableCell`; the state's cell also takes `data-corner` (its `Badge` at the top right of the card), the buttons' cell `text-right` and no `data-label`; a heading with a control (sort) stays above the cards; several sortable columns become one `SortMenu` (`@leanwise/sort-menu`) above the table. In a `Card` its rows are lines, not cards. In a stock `Card` the `Badge` is in `CardAction` (top right), the buttons in `CardFooter` as direct children (bottom right by themselves).
- **Alerts and callouts are soft**: `bg-info-soft text-info-soft-foreground border-info-border`,
  and the `success-soft`, `warning-soft`, `destructive-soft` trios; status chips use the
  same trios. Solid status fills are for badges. On a marketing page a status label that can
  run long (a translation) is `lw-chip` with `data-tone`, which wraps; a stock `Badge` clips.
- **Marketing chrome is the registry's**: `@leanwise/site-header` (no-JS `<details>` nav, panels
  of link cards with `description`/`status`/`icon`/`image`, `menuFooter` in the phone sheet,
  links through `linkAs`), `@leanwise/language-toggle`, `@leanwise/theme-toggle` (`binary` for a
  light/dark switch, `defaultTheme` with `<html data-theme-default>`), `@leanwise/illustrations`,
  `@leanwise/chat` (a chat panel's markup on a Sheet, Drawer or `<dialog>`; your app keeps the behaviour),
  `THEME_BOOTSTRAP` from `@leanwise/design/theme-script` first in `<head>`, `<SectionNav sticky>`
  for a contents rail. Never keep a local copy of a block to add a field: ask for it upstream.
- **A title that must keep its lines takes `lw-display-fit`** (with `lw-display`, lines split by
  `<br>`, `--fit-em` = longest line in em + ~4%, a direct child of `.lw-container`): never a local
  `--text-display` override.
- **A scroll or clip container flush to its controls takes `focus-room`**: the focus ring
  sits 4px outside a control, and `overflow-x-auto`/`overflow-hidden` cut it (overflow-x-auto
  clips all four sides). `focus-room` gives the ring that room without moving anything, on a
  container with no padding, margin or border of its own (wrap one that has them, move the
  border onto the children, or keep a padded scroller's padding and add `scroll-p-1`), e.g.
  `<ul className="focus-room flex gap-1.5 overflow-x-auto">`. A focusable `TableRow` keeps
  the theme's inset outline: never give a full-width row an outer `focus-visible:ring-*`
  (use `ring-inset` if it needs a ring).
- **Dark mode is `.dark`** on an ancestor; every role already has a dark value. Never write
  `dark:` colour overrides with literal colours.
- **A role that does not exist is a change to `@leanwise/design`** (`src/palette.mjs`), not
  a local CSS variable or override in the app. Say so instead of inventing one.
- **Keep local edits to installed shadcn components small**, so
  `npx shadcn add <name> --diff` keeps showing real upstream changes.
- Do not fork, copy or restyle a stock component to "make it LeanWise" — the theme already
  did that.

## Verify

```bash
npx lw-token-lint src
npx lw-word-lint src     # or the file that holds the app's texts
npx lw-action-lint src   # buttons that start at the left
```

The second lists texts over 12 words, the third buttons at the left; `--allow N` is the number an app still has, and only goes down. The first fails on raw hex, palette classes, arbitrary `var()`, and the amber CTA more than once in
a file, or, with `ctaFiles` set, anywhere outside those files. Run it before you finish, and fix what it reports rather than silencing it.

For a page with a scroll strip, tab bar or other clipping container, sweep the running app
in a browser you already started with `--remote-debugging-port`:

```bash
npx lw-focus-clip --cdp http://127.0.0.1:9222 http://localhost:3000/some-page
```

It fails on every focus ring a clipping ancestor cuts, at 390, 768 and 1280px.
