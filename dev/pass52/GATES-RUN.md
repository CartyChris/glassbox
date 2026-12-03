# Pass 52 — gate run (3 Dec 2026)

Build `c810d3fb0cd17d54`, served locally (8839 plain, 8840 with `/linux` isolation).

## New gates: `node pw/p52.mjs <url> chromium|webkit`
Chromium and WebKit: PASS install, references, convert, spendingLimit, build, upgradeRefs, smallModel, s1Wall, s1Harness,
decisionLab, update, errors → **PASS p52** on both engines.
- smallModel: Nano's Agent prompt is 909 characters, against 23,085 for the full prompt. Chrome's model was asked with a
  schema whose tool names are an enum, and its answer became a tool block.
- s1Wall: inside the frame `location.origin` is `null` and `parent.document` is blocked. The frame reads the `s1m.settings`
  GlassBox gave it (S1 provider `gbs1`). Its `s1m.p52probe` write reached GlassBox; a `gb.p52evil` write (by its
  localStorage and by a raw postMessage) did not. The sandbox attribute has no `allow-same-origin`.
- decisionLab: run 1 agreed 100% ("first"); after the expected answer was changed, run 2 was "worse — agreement fell 100
  points".
- update: the dropped setting was restored, and the health check ran once after the simulated update and was reported.

## Regression battery (`pw/run52a.sh`)
- **gates42 gauntlet: PASS.** 556/556 at Chromium 375, 420, 768 and 1440 and WebKit 390 and 1024; 66 tabs; no overflow, no
  page errors.
  - The first run gave 553/555. The two failures were real, both in the new S1 Harness tab:
    - `sec-frames-sandboxed`: the frame had `allow-same-origin` on GlassBox's origin.
    - `a11y-every-control-is-named`: `#dl52-type` had no name.
  - Fixed: the frame now has an opaque origin plus a storage stand-in, and the selects are labelled. A new case,
    `s1-harness-frame-is-walled-off`, and a new sabotage, `s1-frame-writes-glassbox-settings`, cover the fix.
- **gates42 sabotage: PASS.** 405/405 caught; the suite is green again afterwards.
- Other gates42 gates, all PASS: layout, tabbar, iosbar (the pass-42 build fails it, as the comparison expects), ui, agent,
  platforms, trust, upgrade, core.
- steady44: PASS.
- hscroll47 (Chromium and WebKit at 375 and 390): PASS; 0 of 66 pages scroll sideways.
- dev47 on both engines: PASS.
- uk47 on both engines: PASS on re-run (17 tools from the npx MCP server). The batch run failed at the npx download over
  the network relay.
- gb48 g1–g4, g6, g8–g13: PASS. p49 d1+u1: PASS. menu49 (both engines, 1280 and 390): PASS.
- uk50 L1, L2, S1 and L3 (WebKit): PASS. pick50 (both engines): PASS.
- p51 on both engines: PASS.
- stream50 plain: p95 lateness 12 ms. stream50 rich: p95 lateness 19 ms.

## With a freshly started bridge
- uk50 H1: PASS.
- uk46 on Chromium and WebKit: PASS ("Linux boots in the page; glassbox command, OpenAI endpoint, MCP and models answer from
  inside; …").

## Lint
`check.py`: no undeclared names, duplicate keys or TDZ reads. JS parses; 66 tabs, 66 sections, no duplicate declarations,
no duplicate ids.

## Live (https://glassbox-jet.vercel.app/, commit 5a30ce3)
- gates42 live: PASS. Build c810d3fb0cd17d54 is the same bytes as the repo file (sha256 189eefcf88c992dd), and index.html is
  identical. The live gauntlet gives 556/556 at 420 and at 1440.
- p52 on Chromium against the live origin (`GB48_LNA=1`, local stand-ins): PASS on all 12 gates.
  - WebKit can't reach the http://127.0.0.1 stand-ins from an https page, so p52 on WebKit ran locally only (PASS above).
