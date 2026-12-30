# Roadmap
**Target:** every LeanWise app has one look and loads its shared components from this package, so a fix or a new look reaches all of them with one version bump.

## Milestones
| # | Milestone | Delivers | Acceptance test | State | Date | Note |
|---|---|---|---|---|---|---|
| 8.0 | The approved look | Flat teal colours, calm cards and buttons, the shared app frame and sign-in | The release check passes on the tagged commit | done | 2026-12-24 | with 8.1 and 8.2 the same day |
| 8.3 | People and Company pages | `people-list` and `company-settings` for every app | One real app tries the commit before the tag | done | 2026-12-25 | |
| 8.4 | Room for the app's own content | App parts in the people list, a compact state view, an icon on every action button | The release check passes; the pages look right on a real iPhone | done | 2026-12-25 | 8.4.0 and 8.4.1 |
| 8.5 | Phone menu and small upload | Taps in the open phone menu count in iPhone Safari; `file-upload` without its drop zone (#46) | Real taps on an iPhone open a page, sign out and open the file choice | done | 2026-12-26 | the select's text size stays: it does not zoom on iOS 26 |
| 8.6 | Every screen fits | Long texts whole, the sidebar over the page on a tablet, tables as cards in a narrow place (#50) | The release check passes and finds cut texts and hidden buttons; one real app tries the commit before the tag | done | 2026-12-26 | |
| 8.7 | Few words per screen | The rule, and `lw-word-lint`, which lists texts over 12 words (#53) | The check finds real sentences in five apps and no code; one app tries the commit before the tag | done | 2026-12-27 | the apps shorten their screens in their own repos |
| 8.8 | Points the apps reported | Rail buttons of 44 px on touch, `color-scheme` for light, `note`, `offline` and `denied`, a Caps Lock line, a language button (#58) | Rail measured on a touch window; a real mouse press under the Caps Lock line counts once | done | 2026-12-27 | the apps raise their pin |
| 8.9 | One line for the whole app | `notice-bar` with its place in `app-shell`, `site.css`, `back.onClick`, the Caps Lock line follows every field (#62) | With the connection switched off, nothing covers the line and no focused field hides under it at three widths | done | 2026-12-27 | |
| 8.9.1 | Points of the apps and the reviews | One font file less for Vietnamese, 44 px for the X of a window on touch, room in the tablet header, a focused field clear of the phone header, key checks in `check focus` (#66) | The key checks fail without the fixes; a Vietnamese page loads 37 KB of text font in place of 54 | done | 2026-12-28 | open points: #67 |
| 8.10 | A quota on the number card | `stat-card`: a share of a limit (`meter`), a warning tone, a state in words (`status`), notes in lines (#69) | A quota card with a long Vietnamese state fits a phone, light and dark | done | 2026-12-29 | asked for by an app |
| 8.10.1 | A fault an app reported | `stat-card` and `company-settings` take no status fill as the colour of text; a test keeps every block so (#70) | The test fails on the three places without the fix; the trends paint the same colours | done | 2026-12-29 | found by an app's own gate |
| 8.10.2 | Faults in shared parts | On touch the X of a window keeps its ring inside; a header alone keeps its room on a wide screen; no layout effect on a server; touch sizes in `check focus` (#73) | The new checks fail without the fixes | done | 2026-12-30 | four of five points of #67 |
| A | The apps take the design over | Each app runs on 8.x or later and loads its shared components from here | The take-over issue in each of the seven apps is closed | building | - | 5 of 7 closed; the other two are worked on in their own repos |
| B | Pages for the team | The design system page and the mock-up show the latest release | Both pages show 9.0.0 | done | 2026-12-30 | the owner shares them |
| 9.0 | A smaller marketing layer, clear names, an app's accessibility points | `marketing.css` without 52 unused classes; `SignInAction` and `SignInLink` in `sign-in-form`; a spinner that says nothing in English beside words, five titles on a 320px bottom nav, the words inside stock parts named in the README (#63) | The release check passes; each app builds after its bump | done | 2026-12-30 | released with five of seven apps on 8.x, on the owner's word to finish open work; an app stays on its pin until it bumps |

Not tested yet: a screen reader. Small gaps the apps report are collected in issues for the next 8.x release.
