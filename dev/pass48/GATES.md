# Pass 48 — gates

Requests (29 Nov 2026): (1) fix what screenshot 1 shows; (2) the Ollama "truncates silently" result, with a manual fix;
(3) Unkernel/Linux as a place GlassBox models and agentic tasks can act, and WebOS running off Linux; (4) the full,
unmodified unkernel.dev desktop inside GlassBox, connected to it; (5) any model, even 2B, at its best on long agentic work:
automatic compaction, re-prompting on stalls, and every character saved so work resumes where it stopped.

- [x] G1 Gauntlet is green on a real log of free ($0) calls (the `search-and-spend` case went RED for the owner).
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g1
  EXPECT: PASS g1
  EVIDENCE: PASS g1 — full gauntlet on a log of 40 free ($0) calls: 531/531 (after the reader case followed the web48 tools).
- [x] G2 The truncation probe tells the truth on the owner's real Ollama model (minicpm5-heretic, 2.5B, thinks first):
  not "truncates silently"; an explicit context error is reported as a refusal; a one-click bigger-window variant is
  created through Ollama's /api/create and removed again by the test; the manual fix is written on the page.
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g2
  EXPECT: PASS g2
  EVIDENCE: PASS g2 — real minicpm5-heretic on Ollama 0.40.17: kept at every size to 32k, refused (HTTP 400) at 64k with limit 32768; variant made and removed; Ollama left with its own two models.
- [x] G3 "Linux (Unkernel)" is a place a task acts: a model drives a shell in GlassBox's Linux, one command per step,
  output read back, risky commands wait for approval.
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g3
  EXPECT: PASS g3
  EVIDENCE: PASS g3 (batch run 29 Nov).
- [x] G4 WebOS runs off Linux: its Terminal app gives a Linux shell with no bridge; Linux and the full Linux desktop are
  WebOS apps.
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g4
  EXPECT: PASS g4
  EVIDENCE: PASS g4 (batch run 29 Nov).
- [x] G5 The full unkernel.dev, unmodified, opens in GlassBox (tab + WebOS + own window), and when the bridge runs its
  Linux reaches GlassBox at http://glassbox through the bridge as its Wisp relay (tested with unkernel's own wispBackend,
  which is what the site uses for ?wisp=).
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g5
  EXPECT: PASS g5
  EVIDENCE: PASS g5 — hosting + wisp, tabs and /v1/models from inside Linux, internet through the relay, LAN refused, evil origin 403, real unkernel.dev loaded with ?wisp=. A first run right after a bridge restart failed once; rerun passed.
- [x] G6 Long-horizon local models: (a) a prompt over a local model's window is compacted before it is sent;
  (b) a model that stalls mid-answer is re-prompted with its own partial text and the answer is completed, joined at the
  seam; (c) every character streamed is journaled and survives a reload, with Continue.
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g6
  EXPECT: PASS g6
  EVIDENCE: PASS g6 (batch run 29 Nov): stall re-prompted and joined, overflow compacted, reload kept the journal, Continue finished.
- [x] G8 The ⋯ menu has "Run the gauntlet" under the current project and above Fullscreen; hovering it says
  "System health check-up"; it opens the gauntlet.
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g8
  EXPECT: PASS g8
  EVIDENCE: PASS g8 — projpill,gauntBtn,fsBtn in the ⋯ sheet; title "System health check-up"; opens the gauntlet.
- [x] G9 Each notification or tip in the bar at the bottom can be dismissed on its own (✕), without acting on it and without
  turning the others off; clicking it still acts.
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g9
  EXPECT: PASS g9
  EVIDENCE: PASS g9 (batch run 29 Nov).
- [x] G10 A local model's tool calls are run whatever format it writes them in: <function name=…><param name=…>,
  <invoke>/<parameter>, <function=name>{json} and <function=name><parameter=k> (the owner's minicpm5 wrote the first and
  nothing ran).
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g10
  EXPECT: PASS g10
  EVIDENCE: PASS g10 — the screenshot's exact <function name="read_web_page"><param name="url">…> ran in the Assistant (tools: read_web_page:ok); 2nd model call held the page; answer "The top trending repository is fixture-org/fixture-repo."
- [x] G11 Free web for every model, no key: web_search returns real results (titles, links, snippets); read_web_page reads a
  whole long page in parts; find_in_page greps a page; a local model answers from what it read.
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g11
  EXPECT: PASS g11
  EVIDENCE: PASS g11 — live: 8 DuckDuckGo results; Wikipedia LLM page 324,905 chars read in parts (next start 11818, part 2 differs); find_in_page 20 matches; catalog web_search,read_web_page,find_in_page. Real minicpm5 (2.5B): tools web_search:ok, read_web_page:ok, answer "https://docs.ollama.com/context-length" in 28.5 s.
- [x] G12 Local context window: no 2k default anywhere; one setting (default 32k, easy to change) that GlassBox makes real
  for Ollama models (a :ctxNk variant through /api/create when the model's own window is smaller) and uses for compaction;
  results from the old probe never shrink a window.
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g12
  EXPECT: PASS g12
  EVIDENCE: PASS g12 ×3 — Local shows 32k (box ticked); fake Ollama got fake:ctx32k@32768, then fake:ctx64k@65536 after the change; chat went to the variants; a {measured:1000,firstBad:2000} record did not shrink anything (19,870 of 19,870 chars sent); real minicpm5 (num_ctx 32768) left as is; owner's Ollama still lists only its two models.
- [x] G13 The owner's own .glb models (six made in Kimi, 3–5 MB, fully metallic PBR) load: chosen together in the 3D editor
  they all appear, textured, side by side; one opens in PlayCanvas; all of it under the live site's CSP. Reproduced first:
  the shipped build fails exactly as the screenshots do ("Failed to fetch", "Network error").
  CHECK: node pw/gb48.mjs http://127.0.0.1:8839/GlassBox.html g13
  EXPECT: PASS g13
  EVIDENCE: PASS g13 — 6/6 Kimi models chosen together load in the editor, 539 colours (61 when they rendered black, before the studio environment), no errors, no CSP or texture console lines; PlayCanvas "ready", 1 mesh, 9400 tris. Old build + old CSP: FAIL with "could not load astral_voidwalker.glb: Failed to fetch" and PlayCanvas "Network error" — the screenshots.
- [x] G7 All earlier gates still pass on the shipped build (gauntlet, sabotage, layout, sideways, steady, uk46, uk47,
  dev47), it is pushed, and the live file equals the repo.
  EVIDENCE: gates42 gauntlet PASS 531/531 ×6 sizes; sabotage PASS 386/386; layout, tabbar, iosbar, ui, agent, platforms, trust, upgrade, core PASS; steady44 PASS; hscroll47 PASS chromium/webkit × 375/390 (0 of 64 pages); dev47 PASS ×2; uk47 PASS ×2; uk46 PASS ×2 (GB_REPO set); kl45 PASS. Push and live check: below.
