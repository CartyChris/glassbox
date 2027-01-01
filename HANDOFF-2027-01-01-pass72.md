# GlassBox Jet handoff, passes 63, 71 and 72 (2027-01-01)

Two pieces of unfinished work, made on two Claude accounts, joined on top of pass 70:

- **Pass 63** (built 2026-12-18, never shipped until now): pictures, MagicPath, Juice-1, Gemini Nano.
- **Pass 71** (the `pass71-readable-themes` branch): themes keep their light and dark halves together.
- **Pass 72**: the joining, the faults a review of both found, and the checks pass 71 still needed.

## What a person will notice
- **Pictures work in every chat mode** (group, MoA, Ultracode, cascade, Scouts). A model that cannot look gets a description; the
  chat says which model described it.
- **A chat on this device stays there.** A bot, a picture helper or a Scouts run could hand the words and the picture to a cloud
  model as a "backup". None of them does now, unless you listed that backup yourself.
- **MagicPath stays signed in**: its token is renewed instead of asking you to sign in again.
- **Live design**: up to four reference pictures for Juice-1. Change and Save act on the version on screen, and a change that fails
  puts the page back.
- **Themes**: the light/dark switch changes the whole theme. New Light / Dark / Auto control, and a "Check that every page is
  readable" button in Customise.

## Faults found by the review and fixed here
| Fault | From | Check |
|---|---|---|
| A group bot on an on-device model was backed up by the cloud build model | older | p72, `on-device-bot-has-no-cloud-backup` |
| A local picture helper that failed passed the picture to a cloud model | older | p72 |
| Scouts said "not sent to a cloud model", then sent it | 63 | p72, `scouts-on-this-device-stay-here` |
| The one-letter decider posted on-device prompts to OpenRouter | older | `on-device-decider-stays-here` |
| Auto · free waited 45 s, then failed, while the free models that see were resting | 63 | reproduced and rerun by hand |
| Finishing or continuing an answer about a picture lost the picture | 64, 63 | p72 |
| Renewing MagicPath erased a connector added in another tab | 63 | p72 |
| A failed Juice change blanked the finished page | 63 | p72 |
| A text colour picked on its own was thrown away | 71 | p72, `a-word-colour-is-not-a-theme` |
| A skin with its own fill and words became unreadable on the other side | 71 | p72 |
| Auto stayed on after choosing a page colour, importing a theme or loading a layout | 71 | p72 |
| The readability check rewrote your recent-tabs list, and could report a label caught mid-fade | 71 | p72 |

## Numbers
APP_BUILD `669ba4ae857d0e7c`.

- Suite: 675/675 in Chromium (375, 420, 768, 1440) and WebKit (390, 1024). Sabotage: 522/522 caught.
- `p72.mjs` passes in both engines; the build before these fixes fails 17 of its checks. `p63.mjs` passes in both.
- Themes: 2 borderline items (4.49:1 and 4.46:1 against a 4.5:1 target, both on the decorative `#jvs-core` pane) over 86 looks and
  71 pages. Pass 70 had 28,306 over 14 looks. `contrast60`: 1,065 screens, nothing under 3:1.
- Layout: no sideways scroll and nothing off screen on 71 pages; 355 phone screens in `col59`, 0 problems.
- Earlier passes' tests (51 to 70) pass, after three expectations were brought up to date with pass 64, which asks once more when a
  reply is empty or the thing asked for was not built: `p55`, `pl60 prefix`, `pl61 thinkloop`.

## Known traps
- A gauntlet case with no `anti` is rejected, not run, and the count simply does not go up. `gs62.mjs` now prints `rejected`.
- Playwright's `serviceWorkers: 'block'` throws inside sandboxed frames; that page error is the test's, not the app's.
- `p55` and `gb48 g6` both listen on port 8897. Do not run them at the same time.
- Pass 71's audit read a select's 5px arrow as its whole background and reported about 17,000 false hits; fixed in `audit71-core.js`.

## Please audit (not verified)
1. Real services: a MagicPath account, a Juice-1 key, and pictures on a real Claude plan. All were stand-ins.
2. A real iPhone. WebKit on a Mac was used instead.
3. `att61.mjs` was not run; its fixture folder no longer exists.

## Where the work is
`dev/pass72/`: `python3 apply72.py <pass-71 GlassBox.html> <out>` rebuilds this version (it runs `apply63.py` first). Tests in `pw/`.
