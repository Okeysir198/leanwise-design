# Look back

## 2026-12-30: v9.1.0 (one place for the state and the buttons of a card)

- **Helped:** the reviewer asked what the new footer rule does to an app that changes nothing, and found four layouts it would have moved. The release check had passed: no card here has such a footer. Now the check has them.
- **Helped:** the test iPhone reads a page from the home network in half a minute; two points that had waited three days were settled in one run.
- **Cost more than it gave:** the full release check ran twice, because it started beside the review. The order stays: review first, then the full check once.
- **Missed here:** a rule for every card was set without reading every block for it; an app found the checklist an hour later (9.1.1), another the people list (9.1.2), because the search after the first looked at buttons and not at the rows that place them. A new layout rule starts with a measurement of every block at phone width.
- **Not tested:** a screen reader.

## 2026-12-30: v8.10.2 and v9.0.0 (faults in shared parts, the major version)

- **Helped:** the checks were written into `check focus` first and seen red on a second machine with the fix broken there, in its throwaway checkout. No sabotage commit, no second branch.
- **Helped:** the reviewer held the 11px letters against the README's own floor of 12px; the tighter spacing alone was enough.
- **Cost more than it gave:** every regenerate waited minutes for a shared lane, five times in one morning. From now on: collect all source changes of a release, regenerate once.
- **Missed here:** a plan note ("released when the apps are on 8.x") stood in three places; when the plan changed, each had to be found. A condition belongs in one place, the roadmap row.
- **Next:** the look on a real iPhone, with the back arrow's ring in Safari's engine. Not tested: a screen reader, React 18 itself.

## 2026-12-29: v8.10.1 (no status fill as the colour of text)

- **Helped:** an app's own gate read the installed block and named the line within hours of the release. The fix kept the painted colours, read back from the browser for each trend.
- **Missed here:** `text-success` on a line passed every contrast check, so no check here asked whether the role is meant as ink. A test now does, for every block.
- **Next:** when a role's text says "fills only", a check should hold it from the day the role is added.

## 2026-12-29: v8.10.0 (a quota on the number card)

- **Helped:** the app wrote what its card needs and what the block lacks, point by point, with its own source named. Asked, built, reviewed and released within one hour.
- **Helped:** the reviewer tried how an app would really write it (`status={over && <Badge/>}`) and found the empty place that leaves; and a limit of 0 that drew a full bar.
- **Next:** a state that only a prop combination shows (a warning trend) needs its own example on a card, or no check ever paints it.

## 2026-12-28: v8.9.1 (points of the apps and the reviews)

- **Helped:** a check written for one fault found another. The new key check measured that focus on the header's menu button moved the page by 300 px, in the fix and in the released v8.9.0. Room above a focused control is now its own margin, not padding of the page.
- **Helped:** three reviewers, each on the lines the one before had not seen. The first found that our own README recipe would land anchors 56 px too low; the last, that a rule meant for a pinned list also took the room from one that is not pinned.
- **Helped:** an app measured its offline files and saw a font nobody needed. A report with a number is fixed in an hour.
- **Cost more than it gave:** the first fix was pushed before its browser check had run. The check then failed, and the fix was rebuilt. Wait for the browser before calling a keyboard fault fixed.
- **Next:** a card with a coarse pointer in the release check, so touch sizes are not measured by a script outside the repo (#67). Not tested: a real iPhone, a screen reader.

## 2026-12-27: v8.9.0 (one line for the whole app, `site.css`)

- **Helped:** the fresh reviewer read what else on a page is sticky or lifted. Card buttons slid over the notice and a keyboard stop could hide under it; 313 passing tests and a first browser test on a short page had shown neither. The second test used a low window, so that the page really scrolled.
- **Helped:** two apps had each built the same offline line. Reading the apps' own components finds a missing part before anyone asks for it.
- **Helped:** the release check ran on a fast machine in 43 seconds in place of 7 minutes. A result that quick was read log by log before it was believed.
- **Nearly wrong:** a script that removes unused CSS also took two rules that share a selector with a used class. Comparing the old and the new sheet rule by rule found them.
- **Next:** a test for key events (#64). Not tested: a screen reader, a real iPhone or iPad.

## 2026-12-27: v8.8.0 (points the apps reported)

- **Helped:** the reviewer asked what happens between pressing and releasing the mouse. A line that vanished on blur moved the button away, and 306 passing tests had not shown it.
- **Helped:** a test of the registry's own CSS found that a second `.dark` key overwrote the first.
- **Next:** key events have no unit test here; the Caps Lock line was checked in a browser with a simulated key. Not tested: a screen reader, a real iPad.

## 2026-12-27: v8.7.0 (few words per screen, lw-word-lint)

- **Why it was needed:** the rules covered colour, icons and layout, never the number of words. Each app explained itself in sentences, and no check could see it.
- **Helped:** the fresh reviewer fed the new check the ways people really write JSX text. It had missed sentences with a name in them, entities and `setError("…")`: an app would have passed while full of words.
- **Helped:** one app tried the commit on the smallest phone and found the button 2 px too low.
- **Cost more than it gave:** an hour of waiting for the browser. Asking for the lane every few seconds loses to those who queue; wait in both lanes at once, and the first one wins.
- **A rule nearly broken:** the first commit carried the marker for changes that need no review. It was stopped. The review comes before the commit, without a marker, also when it is late.

## 2026-12-26: v8.6.0 (long texts, tablets, tables in narrow places)

- **Helped:** collecting the apps' reports until a fixed hour. The findings of four apps became one release and one bump.
- **Helped:** the fresh reviewer read the library under the tooltip and saw that it takes the first Escape: the menu needed two. The walk through the menu had pressed Escape with the focus on the brand, where one was enough. A card's marker can now name the place (`escape=`).
- **Helped:** one app ran the commit without its own workaround while the release check ran. No time lost, and the frame was seen in a real app before the tag.
- **Next:** a key test starts from the item a person is most likely on, not from where the focus happens to land. Not tested: a screen reader, a real iPad.

## 2026-12-26: v8.5.0 (taps in the phone menu, file-upload without its drop zone)

- **Helped:** real taps on the iPhone before any code. They showed the menu fault as reported, and that the other report (a small native select zooms the page) does not hold on iOS 26: a 14 px text field zooms, a 14 px select does not. One change less.
- **Helped:** the fresh reviewer took a rule out of the code and the new test stayed green. A stand-in for a page element has to contain itself, as the real one does.
- **Next:** a tap test on the phone for each block that opens and closes; Chrome gives a tapped link the focus, Safari does not.

## 2026-12-24: v8.0.0, v8.1.0, v8.2.0

- **Splitting and briefing:** the look was built in one long session with the owner, which was right for the many small design answers. v8.2.0 went to one fresh worker with one issue (list, what is not in it, checks): 8 items in under 40 minutes, one question-free report, no rework.
- **Testing:** L2 passed on each released commit (about 60 s) and found nothing that the tests had missed. What it can't show, an app showed: v8.0.0 went out with sidebar links that reload the page, found by the first app that took it, 16 minutes after the release note.
- **Review:** `/code-review` found 4 faults in v8.0.0, a fresh reviewer 1 in v8.1.0 (the phone menu stayed open); all fixed before their tag. v8.2.0: none.
- **Cost:** the most went into the length of the coordinator's session, read again at every step, and into small design rounds built one by one. v8.1.0 waited 8 minutes for a lane after a first run had queued beside it.
- **Changed here:** before a release that changes the frame or sign-in, one real app tries the commit first (its own branch, not deployed). A finished package ends the session that built it.
- **For all repos:** a shared package tells its consumers after one of them has tried it, not before.

## 2026-12-25: v8.4.1 (icons on every action button, a shorter release check)

- **Helped:** five minutes with a real iPhone. Safari showed a provider's mark on top of its label in the sign-in form, which no check had found: it is contrast and focus they measure, not overlap. The fresh reviewer found that the first fix of the invitation row missed the case with four buttons.
- **Cost more than it gave:** the release check was started twice before the phone and the reviewer had spoken. Order from now on: check, reviewer and phone first, then the full check once.
- **Shorter:** the visual self-test shot every card and judged one. It now shoots one: 2 s, not 484 s; the whole L2 took 383 s.
- **Next:** answer what the apps report. For a major version: the size of `marketing.css`, a clearer name for the exported `Action` of the sign-in form. Not tested: a screen reader.

## 2026-12-25: v8.4.0 (room for app content in the people list)

- **Helped:** the reviewer's question "does an app that changes nothing keep its page?" found three faults that all tests passed. The trial in a real app found the one button that had to go.
- **Cost more than it gave:** the visual self-test took 484 s of the 777 s release check, over the budget of 600 s, while the machine was busy.

## 2026-12-25: v8.3.0 (people-list, company-settings)

- **Repo workflow, helped:** one real app tries the commit before the tag. It found four gaps that the tests, 27 browser steps and two reviews had not shown, all fixed before the release.
- **Repo workflow, cost more than it gave:** the full release check on every candidate commit: three runs of about 5 minutes, each after a wait for the lane. The second failed on an example card only. From now on: the affected checks while fixing, the full one once, on the commit that gets the tag.
- **Repo workflow, to remove:** the notice before a pull request that counts lines since the last `/code-review`. It does not see a fresh reviewer's reading, so it asks for a review that was already done.
