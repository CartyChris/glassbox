# Pass 53 — gate run (3 Dec 2026)

Served locally: 8839 is plain; 8840 adds `/linux` isolation and is the server to use for iOS.

## New gates: `node pw/p53.mjs <url> chromium|webkit`
**PASS p53** on both engines. Every gate passes: plugins, sandbox, faults, creator, makeAnything, skills, flows, n8n, mapLive,
boards, replay, agentsSee, hubRecords, probe, games, wasm, errors.
- **plugins:** /shout answered "HELLO THERE" with no model request. The model saw "hi there [via plugin]" and the answer came
  back "ECHO-CHECKED: …". The plugin tool returned "echo:x", and find_place was refused ("A plugin refused this call: not
  today"). The audit scored 100 and found 5 hooks.
- **sandbox:** the no-permission prompt hook was ignored and flagged high. The localStorage + fetch plugin had 2 high findings
  and stayed off. The throwing plugin had 3 faults and was switched off.
- **creator:** 5 trajectory steps, including "Inspected the live slots"; "Greeter" installed off, passed, with /greet.
- **flows:** done. The model node and the code node worked, the false branch was skipped, and the card was created. The n8n
  export held only n8n-nodes-base types. The round trip kept the edges and the glassbox.model type. The real n8n import gave
  15 minutes, the `{{ $json.id }}` URL, equals, ok=yes, the Slack type kept, and 4 edges. The leaked key and the loop were both
  caught.
- **map:** 2 lanes plus a merge and a tool node, a live highlight, the event-trigger card, a Running card moved to Done, the
  AI-drawn flow (2 nodes), and 2 AI-planned cards.
- **replay:** 1,959 lit samples, a recap of 4 agents, scenes build/decide/research/talk, and replay_recap listed only when
  allowed (with replay off for the area, it answered "No recorded runs in council yet.").
- **games:**
  - Chromium: the broken game was caught ("boom").
  - WebKit: it was caught as "an uncaught error (this browser hides its message…)".
  - Tier 1 was playable and measured. Tier 3 had 3/3 features passed by the harness, 3 checkpoints, and patches applied.
- **wasm:** ready; the shingles were identical to the JS path (62); the semantic cache hit at 0.953.

## Regression battery (`pw/run53a.sh`)
- **gates42 gauntlet: PASS.** 567/567 at Chromium 375, 420, 768 and 1440 and WebKit 390 and 1024; 70 tabs; no overflow, no page
  errors. There are 11 new cases.
  - The first crawl, before the new cases existed, gave 556/556 with 0 errors across every tab.
- **gates42 sabotage: PASS.** 405 earlier sabotages plus 10 new ones: 415/415 caught, and the suite is green again afterwards.
- **Other gates42 gates, all PASS:** layout (71 views, emoji left 0), tabbar, iosbar (the pass-42 build fails it, as the
  comparison expects), ui, agent, platforms, trust, upgrade, core.
- steady44: PASS.
- **hscroll47 (Chromium and WebKit, 375 and 390): PASS.** 0 of 70 pages scroll sideways.
- **Bridge, Linux and devices:**
  - dev47 and uk47 on both engines: PASS.
  - gb48 g1–g4 and g6–g13: PASS.
  - p49 d1+u1: PASS.
  - menu49 (both engines, 1280 and 390): PASS.
- **unkernel and pickers:**
  - uk50 L1, L2, S1 and L3: PASS.
  - pick50 on both engines: PASS.
- **Earlier pass tests:**
  - p51 on both engines: PASS.
  - p52 on both engines: PASS.
  - p53 on both engines: PASS.
- **stream50:** plain p95 lateness 19 ms; rich p95 lateness 38 ms.

## With a freshly started bridge
uk50 H1: PASS. uk46 on Chromium and WebKit: PASS.

## iOS (iOS Simulator, iPhone 17, iOS 27 Safari, from the 8840 server)
- The app boots.
- **Plugins:** the header, the Creator-mode card and the model picker fit the width.
- **Flows:** the toolbar, "Map an area" and a mapped Relay chart (swarm lanes, merge, card) render and fit. The page scrolls by
  touch.
- One defect was found and fixed: the "Import n8n" / "Import file" labels sat higher than their neighbours; they are now
  centred.
- **Not tested on iOS:** Games and Replay. WebKit at 390 px covers them (screenshots `pw/shot53-*-webkit-390.png`; no sideways
  overflow).

## Lint
`check.py`: no undeclared names, duplicate keys or TDZ reads. JS parses; 70 tabs, 70 sections, no duplicate declarations or ids.

## Live (https://glassbox-jet.vercel.app/, commit c17f28d)
- gates42 live: PASS. Build f515a80b2f0fc07a is the same bytes as the repo file (sha256 0eb5eba8ce0315f4), and index.html is
  identical. The live gauntlet gives 567/567 at 420 and at 1440.
- p53 on Chromium against the live origin (`GB48_LNA=1`, local stand-ins): PASS on every gate.

## Performance pass after the manual (build after f515a80b…, the drag fix)
Pass 52 (`base53.html`) against pass 53, back to back with `ab42.mjs`: medians of 3 alternating runs, 4× CPU throttle. This
machine swings ±30%.

| | Pass 52 | Pass 53 | |
|---|---|---|---|
| boot long tasks | 502 ms | 594 ms | +18% |
| boot ready | 915 ms | 949 ms | +4% |
| idle per 5 s | 5 ms | 6 ms | noise |
| tab switch p50 / p95 | 47 / 133 ms | 49 / 141 ms | noise |
| stream render | 258 ms | 243 ms | noise |
| thread re-render | 37 ms | 62 ms | see below |
| DOM nodes | 15,673 | 16,083 | +3% (four new sections) |

- **Boot.** Profiled with `boot53.mjs` (busy time, 3 runs each): 881 → 940 ms median, about 15 ms in real time. Pass-53
  functions account for under 5 ms of that; the rest is compiling the extra code.
  - Converting the 126 KB seeded-skills literal to `JSON.parse` measured 1.05 → 0.97 ms. Not done: it's not worth it.
- **Thread re-render.** Measured directly (`thr53.mjs`, 7 alternating runs): `renderAsst()` 6.0 → 7.3 ms at 4× throttle (about
  0.3 ms real). The CPU profile (`prof53.mjs`) shows no pass-53 code in the render, which points to the larger DOM. Not changed.
- **Fixed: Flows drag.** Each pointer move repainted the chart and rebuilt the inspector (including a model picker). Paint is now
  coalesced to one per frame, and the inspector rebuilds only when the selection or its last result changes. Measured with
  `drag53.mjs` (90 pointer moves):
  - Chromium (4× throttle): 92 → 1 inspector rebuilds; drag 2,444 → 2,112 ms.
  - WebKit: 92 → 1 rebuilds; drag 512 → 288 ms (−44%).
  - The node still moves.
- **After the fix:** crawl gauntlet 567/567 with no errors; p53 PASS on Chromium and WebKit; steady44 PASS; hscroll47 WebKit 390
  PASS (0 of 70 pages); sabotage 415/415 caught; layout TOTAL 0 (WebKit 440, Chromium 375).

## Live after the performance pass (commit 657511e)
- gates42 live: PASS. Build 1f404a738f43e282 is the same bytes as the repo file (sha256 1b2297b201996b9e), and index.html is
  identical. The live gauntlet gives 567/567 at 420 and at 1440.
- p53 on Chromium against the live origin: PASS.
