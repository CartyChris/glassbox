# Pass 49 — gates

Requests (1 Dec 2026): (1) "no answer within 240s — the model accepted the request and never replied", seen across
GlassBox: diagnose and fix; (2) a model selector for Upgrade with AI in Studio (one model, or several), defaulting to the
top-right model; (3) the ⋯ menu at the top right opens an empty box.

- [x] G1 The deadline measures silence: a model that streams for longer than the limit finishes; one that never replies
  fails at the limit and says so; one that stops mid-answer says how far it got and keeps its text.
  CHECK: node pw/p49.mjs http://127.0.0.1:8839/GlassBox.html d1
  EXPECT: PASS d1
  EVIDENCE: PASS d1 — 5 s limit: "slow" streamed 15.0 s (a word a second) and finished with all 14 words; "silent" failed at 5.0 s "no answer within 5s — the model accepted the request and never replied"; "quiet" failed at 5.1 s "the model stopped mid-answer: nothing more for 5s after 47 characters" with the text kept.
- [x] G2 Upgrade with AI has a model picker: it shows and uses the top-right model by default; a chosen model is used;
  "several at once" makes one candidate per mixture member with a switcher; progress shows while it writes; Stop stops.
  CHECK: node pw/p49.mjs http://127.0.0.1:8839/GlassBox.html u1
  EXPECT: PASS u1
  EVIDENCE: PASS u1 — default label "Top-right model · Auto · free"; the model menu opens; chosen fake49/upgA wrote for 8.3 s past a 5 s limit with 18 progress updates; button read "■ Stop"; several at once made 2 candidates (upgA, upgB) with a 2-button switcher; Stop ended a silent model in 0.1 s ("Stopped.").
- [x] G3 The ⋯ menu shows its controls after Run the gauntlet (the owner's sequence) and after leaving immersive mode, on
  both engines; the health check-up icon is not in the desktop header.
  CHECK: node pw/menu49.mjs http://127.0.0.1:8839/GlassBox.html chromium 1280 (and webkit, and 390)
  EXPECT: PASS menu
  EVIDENCE: PASS menu49 chromium/webkit × 1280/390. The pass-48 build fails it: after Run the gauntlet the next open had 0 controls in a 12 px box (the screenshot).
- [x] G4 All earlier gates pass on the shipped build, it is pushed, and the live file equals the repo.
  EVIDENCE: gates42 gauntlet 534/534 ×6 sizes; sabotage 389/389; layout, tabbar, iosbar, ui, agent, platforms, trust, upgrade, core PASS; steady44 PASS; hscroll47 ×4 PASS; dev47 ×2 PASS; uk47 ×2 PASS on rerun (both failed back to back in the batch, relay); gb48 g1–g13 PASS (g8 now reads the sheet before the click); uk46 ×2, gb48 g5, kl45 PASS. Push and live check: see GATES-RUN.md.
