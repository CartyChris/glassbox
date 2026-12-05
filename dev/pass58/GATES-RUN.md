# Pass 58 — gate results (2026-12-05)

Build `8be55d3d1b94f388`.

## Pass 58 gates (`pw/p58.mjs`, `pw/canary58.mjs`)
- Chromium: PASS on all 4 (favorites, replay, pets, errors). WebKit: PASS on all 4.
  - Favorites: right-click added Council above every section (section count unchanged); the favourite opened Council and was
    marked active; Reason Lab dragged onto the section was added with the original list unchanged; a favourite dragged out
    was removed; kept after a reload.
  - Replay: Neon look (first lane colour #ff2bd6), a different pet per agent, story mode with 4 chapters, 118 distinct colour
    buckets in the frame; "cozy lo-fi rainy night" became "Lo-fi rain" with the rain effect.
  - Pets: "a sleepy lavender dragon with a crown" became Lavender (dragon, crown), saved, in the gallery (13) and the replay
    avatars; on screen it typed during a Studio call ("Writing code…"), thought during an Assistant call, and showed a tool.
- canary: PASS on this build; the pass-57 build recorded a `home:__callpath_canary__` run (the bug, reproduced).
- Contact sheet of all 12 pets in all 7 states (`t58/pets.html`, `pw/petsheet.mjs`) reviewed by eye; it found the error eyes
  drawn "> >" instead of "> <" and feet one pixel off-centre, both fixed (the symmetry case now guards the second).

## Performance (`pw/prof58.mjs`, CPU profile of boot, 3 interleaved runs per build)
- querySelectorAll self time 22–32 ms → 11–13 ms; the accessibility pass's share ≈ 5 ms (it rebuilt every label[for] per call).
- Model-list repaint 15–16 ms → 7 ms (each list built once per repaint; identical HTML skipped).
- Price parsing 2.6–3.8 ms → 0.
- Boot long tasks: two (54–74 ms) → one (≈ 60 ms).

## Regression battery (`pw/run58a.sh`, all of pass 57's plus p58 and the canary)
- gates42 gauntlet: PASS, 587/587 at Chromium 375, 420, 768 and 1440 and WebKit 390 and 1024 (4 new cases).
- gates42 sabotage: PASS, 439/439 caught (5 new).
- layout (0 views with overlaps; 70 views — the add-sections "＋" button is no longer registered as a tab with no id), tabbar,
  iosbar, ui, agent, platforms, trust, upgrade, core, steady44, hscroll47 (both engines, 375 and 390), dev47, uk47, gb48, p49,
  menu49, uk50, pick50, p51–p58, canary58: PASS.
- stream50: plain 1 long task / 73 ms; rich 1 / 143 ms.

## Live
- glassbox-jet.vercel.app serves APP_BUILD `8be55d3d1b94f388` (6,945,206 bytes, the same as the build).
- p58 against the live site (Chromium, GB48_LNA=1 so the public page may reach the stand-in on 127.0.0.1): PASS p58.
- canary58 against the live site: PASS.
