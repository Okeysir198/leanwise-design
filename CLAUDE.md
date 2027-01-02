# CLAUDE.md

## What this is

`@leanwise/design` — the LeanWise brand as a **shadcn/ui theme and registry**. Consumers run
stock shadcn on Tailwind v4, import `theme.css`, and install `@leanwise/*` registry items.
`package.json` is the authority for the version. README.md is the user-facing doc.

The repo is also the source of a Design System artifact in Claude
(`1cda683b-429f-44ae-ac64-5452eae1a118`); see "Claude Design sync".

## Rules

- **shadcn first.** 1) stock component/block used the shadcn way; 2) stock + a brand role via
  a theme variable or a registry item; 3) build our own only when shadcn has nothing. Never
  fork a stock component to brand it — the CTA is a stock `Button` with
  `bg-cta text-cta-foreground hover:bg-cta/90`.
- **One colour source: `src/palette.mjs`.** `theme.css` and `tokens.json` are generated from
  it (`npm run gen`), and so are the registry's `cssVars`. A new role is a palette change,
  never a local override in a consumer.
- **Three anchors are exact**: cyan `#0C727B` = primary, navy `#024576`, amber `#FCB603` = cta.
  Everything else is OKLCH derived from the logo gradient.
- **Non-status, non-chart colours stay in the brand hue band** (OKLCH hue 190–260, or
  chroma < 0.02). Status (`destructive`, `success`, `warning`, `info`, `cta`, `review`, `diff-*`),
  `chart-*` and `syntax-*` are the only exceptions.
- **Ink follows the fill** — white on cyan/navy, navy on warning, the darkest teal on the amber CTA.
- **Focus is a solid ring** on CONTROLS, stated unlayered in `theme.css` so it beats stock
  `ring-ring/50`; the generic outline is in `@layer base` so stock `outline-hidden` on menus,
  popovers and command lists wins. Selector lists: `FOCUS_CONTROLS`/`FOCUS_FIELDS` in
  `scripts/lib/theme.mjs`, pinned by `test/focus.test.mjs`.
- **Stock-default overrides are one table**, `STOCK_OVERRIDES` in `scripts/lib/theme.mjs`. It feeds
  `theme.css` and `leanwise-base`, and each rule keys on the stock class so a call-site utility wins.
  `test/stock-keys.test.mjs` fails if shadcn renames a key. Add new overrides there, never in two places.
  An entry is unlayered unless it sets `layer: "base"`: a rule keyed on a slot alone (the table row's
  inset outline) must stay beatable by a call-site utility.
- **One override lives outside that table: the button hover fills (`HOVER_UTILITIES`)**, `@utility` rules that
  rest on `--tw-sort`, a Tailwind internal. After a Tailwind bump, run `test/stock-keys.test.mjs`: it goes
  red when Tailwind sorts them differently.
- **Under Tailwind v4 an unknown utility emits NOTHING.** Presence (does it compile?) is the
  only honest test; `check presence` does it for every role.
- **Every check refuses to pass vacuously**, and every check was sabotaged (break → red →
  restore) when it was written. Do the same for any check you add or change.
- **Everything generated is committed**, because consumers install from a git tag and no
  publish step runs. Change the source, run the generator, commit both.
- No history in code or docs: no "was", no version stories, no compat aliases.
- **The repo is public: no machine paths, home directories, hostnames or private project names** in
  any committed file. Refer to consumers generically.

## Layout

```
src/palette.mjs        THE source: ANCHORS, the cyan ramp, themes.light/.dark role maps
scripts/gen.mjs        every generated file; --check fails on a stale one
scripts/check.mjs      the checks: lint | contrast | presence | a11y | rendered | focus | visual | pack
scripts/qa/smoke.mjs   the release smoke: L1 (no browser) | L2, writes .verify/<sha>.json
scripts/artifact.mjs   builds the Design System artifact of a release into .artifact/ (see "Claude Design sync")
scripts/{assets,favicon,affordance,forced-colors,templates}.mjs   standalone generators/checks
scripts/lib/           oklch, theme (theme.css), tokens-json, registry (r/), bundle (preview
                       bundle + preview.css + manifest), card-build, tw, contrast, lint, color,
                       png, cards, css, generated, parse, report, browser, rendered-contrast,
                       focus-clip (the in-page probe shared by `check focus` and the bin), key-checks
theme.css theme-strict.css tokens.json   GENERATED (theme-strict = theme without stock fallbacks; README)
registry/ registry.json r/   shadcn registry source and its built items
marketing.css          plain-CSS marketing layer over theme variables; site.css = its header and layout parts, GENERATED (scripts/lib/site-css.mjs)
fonts.css fonts/ assets/   Geist, logo and artwork
brand.js hooks.js      brandVars(hex, scheme); useTheme, useReducedMotion, useSpotlight, useCountUp,
                       usePlayerClock, THEME_KEY
theme-script.js        THEME_BOOTSTRAP (a literal) + the storedTheme/paintTheme/persistTheme useTheme runs
bin/lw-token-lint.mjs  the consumer lint
bin/lw-word-lint.mjs   the consumer check for texts that are too long (rule: README §The brand)
bin/lw-action-lint.mjs the consumer check for buttons that start at the left (rule: README §The brand)
bin/lw-focus-clip.mjs  the consumer focus-ring sweep over a running app (raw CDP, Node 22+)
skills/leanwise-ui/    the agent skill consumers copy
registry/blocks/       OUR blocks (app-shell (+ app-shell-nav), state-view, file-upload, section-nav, tabs-row, sort-menu, bottom-nav (+ bottom-nav-menu), notice-bar, save-bar, setup-checklist,
                       login-card, sign-in-form, password-input, code-input, app-header, user-menu, company-label, people-list + company-settings (+ use-answer), work-panel, hex-board,
                       stat-card, info-card, timeline, flow, story, story-player, film-player, site-header, chat (+ chat-frame), theme-toggle, theme-menu,
                       language-toggle, illustrations):
                       the one copy; the preview compiles them directly
preview/src/ui/        stock radix-nova shadcn (lucide), UNMODIFIED; shadcn-blocks/ = stock blocks
                       (sidebar-07, login-04), unmodified; index.ts = the bundle namespace
preview/cards/*.card.jsx   card sources -> generated .card.js/.card.html (@dsCard marker)
preview/artifact/      the hand-written parts of that artifact: previews, a text per component and role, the cover
mockups/app-frame/     a clickable mock-up of the app frame and sign-in; not shipped
templates/*/*.dc.html  Claude Design templates over the namespace (x-import)
```

## Commands

```bash
npm run gen         # theme.css, tokens.json, r/, preview bundle + cards + manifest, logo assets
npm run check       # gen/assets --check, tests, tsc, lint, contrast, presence, affordance, templates
npm run check:ci    # + pack, a11y, rendered, focus, forced-colors, visual --self-test (needs `npx playwright install chromium`)
npm run lint -- <dir>   # token lint (default: registry/)
node scripts/qa/smoke.mjs L1   # check + pack on the committed HEAD, recorded (skill: verify-leanwise-design)
node scripts/check.mjs visual --record | --compare [--dir d] [--report-only]
```

| check | asserts |
|---|---|
| `lint` | no raw hex, no Tailwind palette class, no `[var(--x)]`, amber CTA (any "cta" in a `variant` value) ≤1 per file, or only in package.json `lw-token-lint.ctaFiles` |
| `lint` (words) | no default text of a block over 12 words, of a block with a form over 8 (`lw-word-lint` on `registry/blocks`) |
| `lint` (actions) | no `Button` in `registry/blocks` or the mock-up starts at the left of its place (`lw-action-lint`) |
| `contrast` | text pairs ≥4.5 in both themes; `SEPARATIONS` (border/page in light, card/page in dark, selected/hover, scroll thumb, sidebar active) above their floors; `input`/`ring`/`primary` ≥3:1 on every surface; role parity light⇄dark; anchors exact in palette and theme.css; `chart-N-foreground` ≥4.5 on every surface; chart-1..5 pairwise dE76 ≥19 normal and ≥15 worst dichromacy; code colours and film accents on their grounds; the label of a hovered button; brand hue band |
| `presence` | every role/ramp/type/radius utility compiles through Tailwind + theme.css |
| `a11y` | axe (WCAG 2.1 A/AA) over every `@dsCard` page, light and `.dark`; serious/critical fail; every template opens without a crash. A node may opt out of one rule with `data-a11y-expect="<rule-id>"` |
| `rendered` | contrast AS PAINTED over every `@dsCard` page, light and dark: alpha inks and the element/ancestor `opacity` chain composited over stacked grounds; text and placeholders ≥4.5 (large 3), `currentColor` svg icons and unchecked control borders ≥3; disabled exempt, opt-out `data-contrast-expect`. In light also what does not fit (`cut-text.mjs`): a page that scrolls sideways at the card's viewport, a line cut without an ellipsis, a button past the edge of its table; opt-out `data-cut-expect`. `--self-test`: `text-muted-foreground/70` + an `opacity-50` svg go red, the clean fixture green |
| `focus` | every focus ring painted whole over every `@dsCard` page at its declared viewport: each control in the Tab order is focused and a ring (only what focus adds) cut by a scroll/clip ancestor on its containing-block chain fails; opt-out `data-focus-expect`. Then what only a key press or a finger shows (`key-checks.mjs`): the Caps Lock line, a row reached backwards under a header's bars, five titles in a 320px bottom nav, 44px targets and the X of a window on a coarse pointer. `--self-test`: an unpadded `overflow-x-auto` strip goes red (outline and box-shadow rings), the same strips with `focus-room` green, a focusable stock table row keeps its outline inside (red without its slot), and `lw-focus-clip` agrees over CDP. Without `LW_CDP` it launches with a debug port (9339) for the bin |
| `visual` | every card x light/dark, per-shot soft/strong pixel rules; `--record` a baseline, then `--compare` |
| `pack` | `npm pack`, install the tarball in a scratch app, resolve every export, compile theme.css from it, parse `r/`, run the bin both ways |

`test/checks.test.mjs` holds the contrast and lint sabotage proofs; keep one per rule.

## Adding a stock component or block

1. Search shadcn first (MCP in `.mcp.json`). Install it with `npx shadcn add <name>` in a scratch
   project whose `components.json` has `"style": "radix-nova"` and `"iconLibrary": "lucide"`, and
   copy the output UNMODIFIED into `preview/src/ui/` (blocks: `preview/src/shadcn-blocks/<block>/`).
   The raw registry JSON holds `IconPlaceholder`, so it cannot be copied directly. Add npm deps
   as devDependencies.
2. Export it from `preview/src/index.ts`, `npm run gen`, `npm run check && npm run check:a11y`.
3. An a11y failure is fixed in the card markup or `src/palette.mjs`, never in a stock file.

## Gotchas

- Stock blocks hard-code sample content (`Acme`, `/placeholder.svg`, `/avatars/*`); leave it,
  consumers edit it after `shadcn add`.
- Stock data-table and blocks use TanStack Table **v9** (`useTable`, `FlexRender`); templates,
  which cannot call hooks, use `constructTable`.
- The rendered checks launch headless Chromium. Where that software-renders, serve the repo root
  over http and attach to a headful browser: `LW_CDP=<cdp url> LW_CARDS_URL=<http url>`.
- Templates need a literal `<main>` and must be served over http (`python3 -m http.server`).
- UI rules live in README §Brand: action order (right-aligned, primary last), sidebar
  current page via `data-active` (tint, semibold name, primary icon), `@leanwise/section-nav` in content, pointer cursor.
- If git has no identity configured, commit with `git -c user.name=… -c user.email=…`.
- `check` failing with "Can't resolve 'shadcn/tailwind.css'" means `node_modules` is older than
  the lockfile: `npm ci`.
- With `LW_CDP` on a long-lived browser, its HTTP cache can serve a stale `_ds_bundle.js`:
  send CDP `Network.clearBrowserCache` before a rendered/visual run (`setCacheDisabled` is not enough).
- `test/_css.mjs`: `rule(sel)` also matches a selector list containing `sel`; use `exactRule(sel)`
  when the test means that one rule alone.

## Releasing

The git tag, `package.json#version` and the content must agree.

1. Bump `package.json#version`, README's install `#vX.Y.Z` and registry `/vX.Y.Z/r/` URLs, then
   `npm run gen` (`r/theme-toggle.json` pins the package at `#v<version>`), in one commit on a branch.
2. Run the `verify-leanwise-design` skill on that commit: L1 (it includes `npm run check`), or L2 when a
   browser can see the change.
3. Open a pull request and merge it with a merge commit, never a squash: the tag points at the verified commit.
4. `git tag vX.Y.Z <that commit>`, then push that tag by name.
5. Tell each consumer the version; it bumps its own pin. Its lockfile must resolve the new tag's SHA
   (`grep leanwise-design <lockfile>`): npm can report "up to date" on the old commit, and the fix
   is `npm install github:Okeysir198/leanwise-design#vX.Y.Z` explicitly.

Never move a published tag — cut the next version.

## Claude Design sync

The design system is an artifact made from the Design System type, reached with the `claude-artifacts`
tools from its own account; its rules are the type's `SKILL.md`. After a release, one command builds what
it should hold, all of it from the tag, the hand-written parts in `preview/artifact/` too:

```bash
node scripts/artifact.mjs                       # the tag of package.json's version -> .artifact/project/
node scripts/artifact.mjs --live F --index G    # and lists what to send and what to remove
```

`F` is the answer of `list_files`, saved, or the session transcript that holds it; `G` is the artifact's own
`project/design-system.json`, read right before.

1. **Edits made on the page**: run it with `--ref` of the last synced release (`lastChange.via` in `G`).
   Anything it lists beyond a change of the build itself was edited there: bring it into the repo or ask, before it is overwritten.
2. Run it for the new release. `publish_files` with the listed files (`as` = the path shown), `mode: "patch"`,
   `base_version` from `list_files`; the index is last in the list and goes in the LAST call.
3. Look at each `remove` line before removing: a person may have added the file.
4. `list_files` again, then the same command: "the artifact already holds exactly this".

`scripts/lib/artifact.mjs` makes the only differences from the repo: assets in groups, the fonts inside `components/bundle.css`, dark mode
that also answers to `data-theme`, a React 18 adapter in `components/bundle.js` (design canvases supply 18), `tokens.json` in the
type's list form, and `using.md` after the README. A new component needs a preview and a text in
`preview/artifact/`, a new role a text in its `tokens.json`: the build and `npm test` stop without them.

Anything computed there is a claim: re-derive every colour here and run `npm run check` before
trusting it. `NAMESPACE` in `scripts/lib/bundle.mjs` is the global every card and template
resolves; renaming it regenerates all of them.

## Consumers

- **A consumer on the pre-shadcn line** (imports `tokens.css`/`reset.css`/`base.css`, uses
  `.lw-*` app-component classes, or a Tailwind v3 preset) cannot take a pin bump: this package
  ships none of that. Its only `.lw-*` classes are `marketing.css`'s. Moving it is a re-platform onto `theme.css` + shadcn, planned as such.
- **A token-bridge consumer reads this repo's *source files* by path**, not the package, so
  deleting or renaming a generated file breaks it silently. Grep the consumers for the file
  name before removing or renaming any file here.

Before bumping a consumer's pin: `npx lw-token-lint <consumer>/src`.
