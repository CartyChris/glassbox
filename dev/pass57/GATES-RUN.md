# Pass 57 — gate results (2026-12-04)

Build `99be22fbe8b1245d`.

## Pass 57 gates (`pw/p57.mjs`)
- Chromium: PASS on all 5 (drag, update, panes, fixer, errors). WebKit: PASS on all 5.
  - Drag: Council released over the top half of Reason Lab landed between Assistant and Reason Lab; saved; no navigation.
  - Update: reload (attempt 1, `?gbv=`), clear caches (attempt 2), then "keeps loading build …" with no reload.
  - Panes: code pane 497 → 297 px for a 200 px drag; collapse to the right edge; double-click restores; preview 220 → 370 px
    tall, kept after a reload; full screen; Studio splitter.
  - Fixer: `store-no-bulk-in-localstorage` → `environment`, 0 calls.
- The first WebKit runs found that a release in the middle of an animation frame dropped the last movement (51 of 200 px):
  the release point is now applied before finishing, in the panes and the tab drag.

## Regression battery (`pw/run57a.sh`)
- gates42 gauntlet: PASS, 583/583 at Chromium 375, 420, 768 and 1440 and WebKit 390 and 1024 (5 new cases).
- gates42 sabotage: PASS, 434/434 caught (5 new).
- layout, tabbar, iosbar, ui, agent, platforms, trust, upgrade, core, steady44, hscroll47 (both engines, 375 and 390), dev47,
  uk47, gb48, p49, menu49, uk50, pick50, p51–p57: PASS.
- p56 on WebKit failed once in the battery: the test navigated to WebOS a few milliseconds before boot's own "open on Home"
  landing fired, which then took it back to Home (a person clicking a tab as the app appears hit the same thing). The landing
  now yields when anything navigated in between; p56 WebKit then passed 3 of 3, and ui (Home is still the landing page),
  steady44, p57 and the gauntlet passed again.
- stream50: plain 1 long task / 80 ms; rich 1 / 170 ms.

## Live
- glassbox-jet.vercel.app serves APP_BUILD `99be22fbe8b1245d` (6,889,550 bytes, the same as the build).
- p57 against the live site (Chromium): PASS p57.
