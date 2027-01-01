# GlassBox Jet handoff, pass 73 (2027-01-01)

**Nothing you make gets lost, and every main area does more.** About 160 faults fixed and improvements added on top of pass 72, in nine steps
(`dev/pass73/areas/`), each with its own self-test cases, sabotage and end-to-end test. Nothing was removed: see "Nothing missing" below.

The theme work of pass 71 went live inside pass 72. This pass adds what was left of it: every WebOS theme, and about a dozen older labels.

## What a person will notice
- **Chat:** an answer cut off by a lost connection, a locked phone or a closed page stays, with one Continue. Each chat keeps its own unsent words and
  files. Retry keeps the earlier answers. Stop works before the first word. On a phone, "All chats" searches everything said.
- **Create:** Studio has a version history, undo per file, line numbers, find and replace, and preview errors that open the right line. Paintings and
  drawings survive a tab change and a reload, and work with a finger or Apple Pencil. Generated pictures and films arrive in the library.
- **Agents:** a relay, an agent job and the factory can be continued after a reload. Paid calls are counted even when the provider says nothing; the hard
  limit refuses the next paid call; "Running now" lists what runs, with one "Stop everything".
- **Brain and Office:** the Brain picks notes by your question (it was reading the empty answer), says which notes it used, and has find, edit, undo and
  Recently deleted. Word, Excel and PowerPoint downloads work. Calc gives the right numbers and no longer freezes on running balances.
- **WebOS:** every theme can be read, ten themes that looked alike have their own look, installed apps keep their data, games can be steered by touch.
- **3D:** numbers can be typed without the field jumping, only a tap selects, every change can be undone, an Arrange panel, GLB and STL export, and a
  still scene no longer draws 60 times a second.
- **Underneath:** backups hold everything they say they hold and no keys; switching project no longer mixes chats; a restore adds instead of replacing;
  the update check asks for a few bytes instead of 7 MB.

## Worst faults found
| Fault | Check |
|---|---|
| Switching project carried long chat lists into the other project | `project-lists-have-own-place`, core |
| The workspace backup left out chats, runs, artifacts and pictures, and held the TrueForge key | `backup-holds-chats`, `backup-holds-no-key` |
| The Brain searched with the empty answer bubble, so notes never matched the question | `brain-reads-the-question` |
| Word, Excel and PowerPoint downloads failed ("not a Blob"); about 12 other downloads were named after their own contents | `word-file-is-right`, `download-has-its-contents` |
| A failed read at start, then one save, cut long lists short | core |
| "Fix errors with AI" deleted every file the model did not send back | `fix-keeps-other-files` |
| Answers from models with native tools showed "free" and passed the spending limit | agents |
| A chat finishing in the background used the model of the chat on screen, so an on-device chat could reach the cloud | chat |
| A prompt sent to Create was wiped as the page opened | `sent-prompt-stays` |
| "To the ground" put a light at minus infinity | three |
| Restoring a backup left the painting and the investigations out, and Replace brought old chats back in a project that was put away (found by the review of the pull request) | `backup-comes-back`, core |

## Numbers
APP_BUILD `4bb07f7285cf1dae`. Everything below ran in jsdom, on this page.

| Check | Result |
|---|---|
| `check.py`, `gb-lint`, `tools/check-manual.mjs` | clean |
| Self-test | 785 cases run; the same 8 that need a real layout fail here on pass 72 too; none new |
| Sabotage | 630, of which 626 are caught (629 were run on the build before the last fix, the newest one on this build). `layout-audit-blind`, `clamp-noop`, `fold-forgets-open` and `modal-notrap` need a real layout and are not caught on pass 72 here either |
| End-to-end tests, nine areas | all pass |
| A full profile, 72 to 73, back to 72, forward again | every item there |
| Contrast, 86 looks, every tab, pressed and hover states, 4.5:1 (on the build before the last fix, which changed no look) | 2 left, both `#jvs-core` at 4.46, a decoration. Pass 70 had 308,772 below 3:1 |
| WebOS contrast, 29 themes, light and dark | 11,622 before, 0 after |

## After the merge
Opened live in a real browser: it loads, and the self-test passes 784 of 785 there. The one failure, `light-tinted-buttons-readable`, was the test's own: it
measured the app's light look through whatever look was worn, so 41 of 86 looks got "the health check found something" after the update. It now measures
without the worn look (`stock73`). `pw/looks73.cjs` runs the self-test in every look; run it before a release. The self-test also no longer marks the
session's spend as an estimate.

## Nothing missing
`node dev/pass73/pw/preserve73.cjs <pass-72 page> GlassBox.html` compares ids, functions, top-level names, hooks, storage keys, exports, cases, sabotages,
tabs, styles and button words. Its list has nine entries, all accounted for: `dss-zip` and `dss-dl` are made by `dss71Show`; `data-adel` (delete a
design asset) is now a Delete button that asks first; "view" in the Brain list reads "Open"; "⬇ HTML" reads "Download HTML"; `rcache`, `dl`,
`openxmlformats` and `colour` are parts of addresses or names that the search takes for styles.

## Known traps
- The site's security policy allows `blob:` scripts and not `data:` ones, and a sandboxed page cannot read an address made outside it. `inline71`
  therefore makes a project's module addresses inside the page.
- `STYLE_END` (`</style>\n</head>`) is in the page five times. Anchor styles on `</head>\n<body>\n<div id="app">`.
- New names carry the suffix 71, because this work began as pass 71.
- Going back to pass 72 shows shorter lists (60 chats, 48 KB of creations). Everything returns in pass 73; a second copy is kept for that.
- The end-to-end tests are timing-sensitive on a busy machine. Run one again on its own before believing a failure.

## Please audit (not verified)
1. **A real iPhone, and any real browser.** This machine could not open the build in one. Self-tests and end-to-end tests ran in jsdom, which has no layout,
   no WebGL and no touch. Layout, pencil, pinch, full screen, the wake lock and the 3D drawing need eyes. `dev/pass73/audit73.html` has the checks as buttons.
2. Real services: films (Google, Replicate), Foundry orders (Meshy, Tripo), and a printer. All were stand-ins.
3. Microsoft Office. The files were opened with LibreOffice and the Python readers only.
4. Two windows of the app: paint and Calc keep the last one written; chats, Brain, creations, runs and the 3D scene merge or ask.

## Left, with reasons
- A chat on Ollama or another local server can still be finished by the cloud build model, as before; the on-device promise covers Gemini Nano and GGUF.
- The 400 newest artifacts and 120 Foundry items are kept; older ones go without a word.
- Folder backups under `backups/` are never cleaned up. Deleting a person's files needs their say.
- The settings file (Settings, export) holds API keys in plain text, and now says so.

## Where the work is
`dev/pass73/`: `python3 apply73.py <pass-72 GlassBox.html> <out>` rebuilds this version. `areas/<area>/it.cjs <page>` runs an area's end-to-end test
(needs `jsdom` and `fake-indexeddb` on NODE_PATH); `pw/upgrade73.cjs <72> <73>` walks a full profile forward, back and forward again.
