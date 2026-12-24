# Decisions

One dated line per decision. A go-ahead counts once the owner has merged it into `main`; a replaced one is marked, never deleted.

- 2026-12-23 (owner): go-ahead: merge, files not on the `critical` list of `.claude/repo-workflow.json`, by a coordinator who did not write the change and read all of it, once `npm run check` passed on that exact commit, until 2027-01-31
- 2026-12-23 (owner): go-ahead: critical, `package.json` only, on top of the merge line and after a fresh reviewer who wrote none of it read the change with nothing left open, until 2027-01-31
- 2026-12-23 (owner): go-ahead: production, pushing one release tag by name, after `node scripts/qa/smoke.mjs L2` passed on the tagged commit; way back: the next version with the fix, never a moved or deleted tag, until 2027-01-31
- 2026-12-25 (owner, question box 04:35, "Yes to both"): in every LeanWise app a new company starts at once, without approval; the shared pages "People", "Company" and "Already in a company" are approved as in `mockups/app-frame`

Still the owner's each time: workflows, settings, rules, guards and go-ahead lines, `npm publish`, GitHub releases,
deletions, spending and secrets.
