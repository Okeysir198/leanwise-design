---
name: verify-leanwise-design
description: Use before pushing a release tag of @leanwise/design, or when asked to verify the design system end to end; runs scripts/qa/smoke.mjs on the committed HEAD and reports its per-sha record. Not for a consumer app, which is verified in its own repo after the pin bump.
---

# Verify @leanwise/design end to end

The procedure lives in `scripts/qa/smoke.mjs`; this page says which layer runs when and how to report it.

| Layer | When | What | Budget |
|---|---|---|---|
| `L1` | every release | `npm run check` (generated files, tests, types, lint, contrast, presence), then `check:pack`: install the tarball in a scratch app, resolve every export, compile `theme.css` from it, run the bin | 60 s |
| `L2` | a release that changes what a browser shows: CSS, a block, a card, the palette | L1 + a11y, rendered contrast, focus rings, forced colours and the visual self-test over every card | 10 min |

```bash
node scripts/qa/smoke.mjs L1
LW_CDP=<cdp url> LW_BROWSER_GATE=<command> node scripts/qa/smoke.mjs L2
node scripts/qa/smoke.mjs L1 --force     # re-run although a passing record exists
```

**What opens the components:** `a11y`, `rendered` and `focus` open every card in `preview/cards/` at its own size,
`a11y` and `rendered` in light and dark. A card with `press=` in its marker has its menu opened first; `a11y` then
presses what has to close it (the user menu, the phone header's menu, the sidebar's sheet on a phone).
`npm test` fails when a component, of an installable block or stock, is on no card.

## Preconditions

- Commit first: the record is keyed on HEAD, so the script refuses a dirty tree. Tag after it passes.
- `node_modules` matches the lockfile (`npm ci`).
- L2 attaches to a running headful browser at `LW_CDP` and never launches one. `LW_BROWSER_GATE` is
  a command that exits 0 when the machine may do browser work (a temperature limit, a free slot); it
  runs before each browser check. Take both from the machine's own rules, and never pass `true` to
  get past a limit. The script serves the cards itself.

## The record

`.verify/<sha>.json` (gitignored): `{sha, layer, ok, started, seconds, checks[], not_tested[]}`. The
last line is the commit trailer `Verified: <layer> <pass|fail> @<sha>`; any failure exits non-zero.

- A passing record for the same sha at the same or a higher layer is reused.
- L2 skips its browser checks when nothing a browser can see changed since the nearest ancestor with
  a passing L2 record; `--force` runs them anyway.
- A browser check the gate refuses is `not_tested`; the run is then recorded as L1 and exits non-zero.
- Nothing is recorded when the tree or HEAD changes during the run.
- Exit 75: the machine was at 78 C or more (`scripts/heat.mjs`), so nothing ran and nothing is recorded: wait, or use another machine.

## Report

Each check as pass or fail with its seconds, then every `not_tested` entry with its reason. A failure
is fixed at its cause, never re-run until it passes.
