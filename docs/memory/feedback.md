# Look back

## 2026-12-24: v8.0.0, v8.1.0, v8.2.0

- **Splitting and briefing:** the look was built in one long session with the owner, which was right for the many small design answers. v8.2.0 went to one fresh worker with one issue (list, what is not in it, checks): 8 items in under 40 minutes, one question-free report, no rework.
- **Testing:** L2 passed on each released commit (about 60 s) and found nothing that the tests had missed. What it can't show, an app showed: v8.0.0 went out with sidebar links that reload the page, found by the first app that took it, 16 minutes after the release note.
- **Review:** `/code-review` found 4 faults in v8.0.0, a fresh reviewer 1 in v8.1.0 (the phone menu stayed open); all fixed before their tag. v8.2.0: none.
- **Cost:** the most went into the length of the coordinator's session, read again at every step, and into small design rounds built one by one. v8.1.0 waited 8 minutes for a lane after a first run had queued beside it.
- **Changed here:** before a release that changes the frame or sign-in, one real app tries the commit first (its own branch, not deployed). A finished package ends the session that built it.
- **For all repos:** a shared package tells its consumers after one of them has tried it, not before.
