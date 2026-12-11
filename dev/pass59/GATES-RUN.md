# Pass 59 — gate results (2026-12-11)

Build `d6a631e44a7bc736`.

## Pass 59 tests
- `pw/p59.mjs` Chromium and WebKit: PASS — memory, stable prefix, dead helper, privacy (0 cloud calls for a local chat
  until allowed), over-window message read in parts, Auto · smart, Flows, UI, clean.
- `pw/p59b.mjs` (Chromium, real touch events): PASS — ⋯ Tab bar/Classic both ways, header back button, Favorites fold in Classic
  (Favorites label ≤ 200 px; pass 58 made it 526 px), hold = right click with nothing selected, drag scrolls the list to
  Favorites (phone and desktop), Home + attachments into every mode, Writer with the keyboard, landscape rail.
- `pw/ld59.mjs`: PASS — live page visible mid-stream; Juice-1 through a mocked gateway (progress, labelled replay, whole page,
  refused key and no-route messages); MagicPath OAuth against a mocked server (public client + PKCE, state checked, token and
  tools stored, address cleaned); real Sculta 0.4.6 build (`flange: 160 triangles, watertight`), tool errors returned.
- `pw/col59.mjs` WebKit: tabs 320×700 + 390×844 — 140 screens, 0 one-letter columns; Classic 390×844, 844×390, 956×440 —
  210 screens, 0.

## Gauntlet
- gates42 gauntlet: PASS, 606/606 at Chromium 375, 420, 768, 1440 and WebKit 390, 1024 (10 new cases).
- gates42 sabotage: PASS, 456/456 caught (8 new).

## Regression battery (`pw/run59a.sh`)
All of pass 58's plus the above: PASS, after three fixes found by it —
- p57/p58 tab drag: a pass-59 rule hid the sidebar filter while dragging, which moved the list under the pointer; removed.
- gb48 g6: pass-59 memory condensed the conversation before the older compaction ran, so no "compacted" note was shown; the
  door now adds one.
- uk47 Chromium failed once on the live relay and passed on rerun.

## Performance (`pw/perf59.mjs`, two interleaved runs per build, Chromium 1440)
- Boot 266–273 ms (pass 58) vs 267–268 ms; streaming ticks equal (0.3–2.2 ms); idle long tasks 0.
- First render of a 120-message chat: 56.5 ms (pass 58) vs 61 ms at first; traced with a rule-by-rule bisect to two `… *` selectors in the
  pass-59 stylesheet; removed → 49.6 ms vs 49.9 ms on pass 58 (same machine, same run).
- The pass's real saving is tokens: a 46-message chat goes as at most 21 messages with notes (p59 memory check).
