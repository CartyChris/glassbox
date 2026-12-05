# Handoff — pass 57 (2026-12-04)

Source: `dev/pass57/apply57.py` on the pass-56 build (`p57x/` holds the modules).

## Why the owner's fix run said "Not fixed"
Neither failing case was an app bug, so the Agent was right to make no edit; it just could not say so.
- `store-no-bulk-in-localstorage`: real localStorage held 45 KB (the spill works); during the self-test spill was frozen and
  `spill54Set` wrote the whole 294 KB list, which this case then measured. Now the head-only shape holds during the test too.
- `group-chip-is-really-clickable`: the update banner covered the bottom of the sidebar, so `elementFromPoint` hit the banner.
  Now `elementsFromPoint` (a chip with `pointer-events:none` is still never in that list).
- The fixer now checks an untouched copy first and reports `environment` with no model call; the Agent sees its turns left,
  may answer `DONE NO-BUG: why`, defaults to 12 turns, and an Agent run with no edit hands the budget to guided candidates.

## The banner that kept coming back
`pwaCheckUpdate` compared the page with `./index.html`; where the page is another file (the desktop launcher serves
`GlassBox.html` from a folder) the two never agree, and "Update now" reloaded without noticing. Now: the page's own address,
`gb.upd57` remembers attempts, and "Update to latest" escalates reload → clear caches → explain and stop.

## Also
- Tab drag: carried copy, FLIP slide, 2-D drop within the section, edge auto-scroll; section drag fixed the same way.
- Panes: Generative UI and Studio splitters, Generative UI height and corner handles, full screen, new tab.

## Verified
p57 on Chromium and WebKit (5 gates each), gauntlet 583/583, and the full battery (`dev/pass57/GATES-RUN.md`).
