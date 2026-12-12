# Pass 60 gates

Base: GlassBox59.html (pass 59 as shipped) → apply60.py + p60x/ → GlassBox.html. Every model test uses a stand-in Ollama (pw/ollama60.mjs); no real model over 9B is run.

## Readability
- [x] G1 Every tab, 16 themes × glass/none: no text below 3:1 (WCAG large-text floor; body text tokens are fitted to 4.5:1)
  CHECK: node pw/contrast60.mjs http://127.0.0.1:8840/GlassBox.html themes=light,dark,paper,contrast,snow,sepia,daylight,linen,mint,sky,lavender,blush,sand,ink,forest,ember fx=glass,none
  EXPECT: PASS contrast60 … 0 unreadable  (pass 59: 15,802 runs, 79 kinds)
  EVIDENCE: PASS contrast60: 2240 screens, 0 unreadable (16 themes × glass/none × 70 tabs). Later edits (Living shader, Spline hint) do not touch glass/none; the battery re-ran light/dark/paper/sepia/contrast × glass/none/living on the final build: 1050 screens, 0.
- [x] G2 Same, 4 themes × the other 8 backgrounds (frost, soft, neon, crt, aurora, jet, contrast, living)
  CHECK: node pw/contrast60.mjs … themes=light,paper,dark,sepia fx=frost,soft,neon,crt,aurora,jet,contrast,living
  EXPECT: PASS … 0 unreadable
  EVIDENCE: PASS contrast60: 2240 screens, 0 unreadable (light/paper/dark/sepia × frost/soft/neon/crt/aurora/jet/contrast/living, final build). Before the Living fix, light themes on Living had ~5,000 runs below 3:1.
- [x] G3 The Generative UI raw-output pane stays dark with light code in every theme (the reported screenshot)
  CHECK: contrast60 latent check on pre#gu-raw (empty pane judged by its own colour) inside G1
  EXPECT: no gu-raw / gu-copy rows
  EVIDENCE: no gu-raw / gu-copy rows in G1 or G2. Screenshot of the same text in light theme: pass 59 near-invisible, pass 60 light-on-dark.

## Local models
- [x] G4 Ollama refusing the site: explained in under 15 s with the OLLAMA_ORIGINS fix, no fallback to the same server
  CHECK: node pw/pl60.mjs <url> refused   EXPECT: PASS   (pass 59: "Failed to fetch — and the fallback to …:plain failed too")
  EVIDENCE: PASS pl60 refused (battery, chromium + webkit): message in 18 ms naming OLLAMA_ORIGINS, 0 chat requests, no fallback.
- [x] G5 A 6,000-word answer arrives whole; no max_tokens is sent   CHECK: pl60 cap   EXPECT: PASS (pass 59: cut at 4,000)
  EVIDENCE: PASS pl60 cap: 34,897 chars ending THE-END, 1 request, no max_tokens.
- [x] G6 The model's own sampling settings are not overridden   CHECK: pl60 sampling   EXPECT: PASS (pass 59: temperature 0.7, top_p 0.92, repeat_penalty 1.1 forced)
  EVIDENCE: PASS pl60 sampling: no temperature, top_p or repeat_penalty sent.
- [x] G7 A model that takes 250 s to load answers, and the wait says "Loading the model into memory"   CHECK: LOADMS=250000 pl60 slow
  EXPECT: PASS (pass 59: killed by the 240 s silence limit, then a second 250 s load of the :plain fallback)
  EVIDENCE: PASS pl60 slow at LOADMS=250000 (250,057 ms, answered, status 'Loading the model into memory · 248s'); battery LOADMS=70000 PASS.
- [x] G8 Turn after turn with different skills picked, ≥ 60 % of each later prompt is reused from Ollama's cache   CHECK: pl60 prefix
  EXPECT: PASS (pass 59: turn 2 reused 1 %)
  EVIDENCE: PASS pl60 prefix: turn 2 and 3 reuse 88 % and 85 % (pass 59: 1 % and 95 %).
- [x] G9 An 18-step agent task on a local model finishes, ≥ 80 % prompt reuse per step   CHECK: pl60 agent
  EXPECT: PASS (pass 59: stopped at the 12-step limit)
  EVIDENCE: PASS pl60 agent + agentCache: 18 requests, submitted, 88 % average reuse, worst 69 %.

## Suite
- [x] G10 check.py: two OK lines   EVIDENCE: OK  js parses | 70 tabs | 70 sections | no dup decls | no dup ids (final build).
- [x] G11 gates42 gauntlet all cases on 6 sizes; sabotage all caught   EVIDENCE: gauntlet PASS 610/610 on chromium 375/420/768/1440 + webkit 390/1024 (final build); sabotage PASS 460/460 caught (battery).
- [x] G12 fails44: 0 fails   EVIDENCE: fails44: "fails": [] (final build).
- [x] G13 run60a battery (run59a + pl60 + contrast60): no FAIL lines   EVIDENCE: run60a: every line PASS except 'p59 webkit (again)' smart:BAD — pre-existing flake: pass 59 fails the same check 1 run in 3 on WebKit (measured 1/3 on both builds), cloud routing only, untouched by this pass. Background sweep (6 themes × 8 backgrounds, 3360 screens) found 2 runs on the Spline empty stage; fixed.
- [x] G14 chat render and tab switch no slower than pass 59 (perf59)   EVIDENCE: perf59, 2 runs each: boot 262 vs 264 ms, renderAsst first 54.6 vs 55.0 ms, again 1.5 vs 1.5, stream tick @115k 2.1 vs 2.1–2.2, tab switches ≈12 ms both, heap 37 MB both.
- [ ] G15 shipped: live APP_BUILD equals the stamped build; artifact republished at the same slug   EVIDENCE: pending
