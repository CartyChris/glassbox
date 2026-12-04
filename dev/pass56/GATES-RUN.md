# Pass 56 — gate results (2026-12-04)

Build `9367091aa1a8cab8` (passes 55 and 56).

## Pass 56 gates (`pw/p56.mjs`)
- Chromium: PASS on all 11 (dock, store, keep, pop, back, pin, linux, mon, saver, glass, errors).
- WebKit: PASS on all 11. The first WebKit runs found a real bug: the bubbles screensaver passed NaN to
  createRadialGradient on a frame where the desk had no size; that frame is now skipped.
- Mouse input in a popped-out game while the opener is busy (`pw/choppy56.mjs`, Chromium, 360 moves through the input
  pipeline, opener busy 35 ms in every 50): old same-thread popup p50 35.2 ms / p95 36.6 ms between events; new noopener
  window p50 16.7 ms / p95 18.3 ms (one per frame).
- The Claude Artifact build against a fake runtime (`pw/art56.mjs`): boots with no doctype, starts on
  claudeai/claude-sonnet-5-5, confirm needs a repeat, prompt opens a box and the repeat gets the answer, a download goes
  through the downloads capability, a Claude call answers. Published privately; the live viewer needs the owner's sign-in.

## Regression battery (`pw/run56a.sh`, all of pass 54's plus p55 and p56)
- **gates42 gauntlet: PASS.** 578/578 at Chromium 375, 420, 768 and 1440 and WebKit 390 and 1024; 70 tabs.
- **gates42 sabotage: PASS.** 429/429 caught (8 new), suite green afterwards.
- **gates42 layout: PASS.** 0 views with overlaps at WebKit 440 and Chromium 375; no emoji in the interface. The first run
  found two real problems on phones — glass-tile icons on the old 92 px row pitch, and icons under the floating dock —
  fixed by a taller row pitch, reserving the dock's height, and 76 px icons with 52 px tiles below 500 px.
- **hscroll47 (both engines, 375 and 390): PASS.** The first run found the Liquid Glass wallpaper's blobs extending past the
  desktop; they are now full-size layers that only fade and scale at or below 1.
- steady44: PASS (the Activity Monitor's frame loop and a running screensaver stop when WebOS is left).
- tabbar, iosbar (pass-42 build fails it, as expected), ui, agent, platforms, trust, upgrade, core: PASS.
- dev47, uk47 (both engines), gb48 g1–g4, g6, g8, g10–g13, p49, menu49, uk50 L1/L2/S1/L3, pick50: PASS. gb48 g9 failed once
  in the loaded battery and passed alone (earlier g2 and g3 did the same).
- p51, p52, p53, p54, p55, p56 on Chromium and WebKit: PASS.
- stream50 rich, run back to back with the pass-54 build: 3 long tasks / 280–300 ms versus 4 / 352–392 ms (no regression).

## Live
- glassbox-jet.vercel.app serves APP_BUILD `9367091aa1a8cab8` (6,859,420 bytes, the same as the build).
- p56 against the live site (Chromium): PASS p56.
- p55 against the live site (Chromium, with GB48_LNA=1 so the public page may reach the stand-in on 127.0.0.1): PASS p55.
