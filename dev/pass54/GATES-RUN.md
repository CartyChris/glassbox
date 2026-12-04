# Pass 54 — gate results (2026-12-04)

## Pass 54 gates (`pw/p54.mjs`)
- Chromium: PASS on all 13 (spill, spillReload, dialog, warn, guided, saveAlt, github, altRuns, carry, agent, strobe,
  loaderSafety, errors).
- WebKit: PASS on all 13.
- Fix dialog screenshots (`pw/shot54.mjs`, Chromium 1440 and WebKit 390, each route): nothing wider than the screen; the
  save options wrap beside their checkboxes.

## Regression battery (`pw/run54a.sh`)
- **gates42 gauntlet: PASS.** 572/572 at Chromium 375, 420, 768 and 1440 and WebKit 390 and 1024; 70 tabs. 5 new cases.
- **gates42 sabotage: PASS.** 421/421 caught (6 new), suite green again afterwards.
- **Other gates42 gates, all PASS:** layout, tabbar, iosbar (the pass-42 build fails it, as expected), ui, agent,
  platforms, upgrade, core, and trust. The first trust run failed because the battery exported GB_REPO only after it, so
  its bridge could not start; with GB_REPO set it passes. run54a.sh now exports GB_REPO at the top.
- steady44, hscroll47 (both engines, 375 and 390): PASS.
- dev47, uk47 (both engines), gb48 g1–g4 and g6–g13, p49, menu49, uk50 L1/L2/S1/L3, pick50: PASS.
- p51, p52, p53, p54 on Chromium and WebKit: PASS.

## Live
- glassbox-jet.vercel.app serves APP_BUILD `bd0ceb5dec575859` (6,741,073 bytes), the pass-54 build.
