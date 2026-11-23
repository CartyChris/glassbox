# Gates: GlassBox Jet pass 43 — a steady iOS tab bar, fully arrangeable, with nothing from pass 42 lost

Scope: the phone tab bar must not glitch in the Home Screen app (bounce, flashes, rebuilds, resize storms, the keyboard,
landscape notch) and must be arrangeable — 2–5 tabs of pages or groups, any icon, names, drag reorder, labels, what a tab
opens, presets — while every pass-42 check still passes. Shipped to GitHub + Vercel.

- [ ] G1: pass 42 intact before work started: repo clean and pushed, live = repo = working build bytes
  EVIDENCE: pending

- [ ] G2: the iOS bar probe passes on the new build and fails on the pass-42 build (each check can go red)
  CHECK: cd ~/glassbox-work/pw && node gates42.mjs iosbar
  EXPECT: PASS
  EVIDENCE: pending

- [ ] G3: every customisation path works end to end in WebKit and Chromium, survives a reload, and keeps every section in exactly one tab
  CHECK: cd ~/glassbox-work/pw && node gates42.mjs tabbar
  EXPECT: PASS
  EVIDENCE: pending

- [ ] G4: gauntlet passes every case in Chromium 375/420/768/1440 and WebKit 390/1024, no errors, no overflow
  CHECK: cd ~/glassbox-work/pw && node gates42.mjs gauntlet
  EXPECT: PASS
  EVIDENCE: pending

- [ ] G5: every sabotage is caught, including the 8 new tab-bar ones
  CHECK: cd ~/glassbox-work/pw && node gates42.mjs sabotage
  EXPECT: PASS
  EVIDENCE: pending

- [ ] G6: phone layout audit 0 overlaps/spills and 0 emoji, on every section
  CHECK: cd ~/glassbox-work/pw && node gates42.mjs layout
  EXPECT: PASS
  EVIDENCE: pending

- [ ] G7: pass-42 end-to-end gates still pass: ui, upgrade, core, nod, trust, platforms, agent, native, terminal, trustboot, stream
  EVIDENCE: pending

- [ ] G8: static checks pass on the shipped file and the build stamp is current; the native bytes still match their source
  CHECK: cd <repo> && python3 check.py --release GlassBox.html && bash native/build.sh --verify
  EXPECT: PASS: the WebAssembly
  EVIDENCE: pending

- [ ] G9: docs: README describes the tab bar, AGENTS.md has the pass-43 rules, a pass-43 handoff exists, README carries the final pass-42 numbers
  CHECK: cd <repo> && grep -c "Tab bar" README.md && grep -c "Pass 43" AGENTS.md && ls HANDOFF-*pass43*.md
  EXPECT: /HANDOFF-.*pass43/
  EVIDENCE: pending

- [ ] G10: shipped: pushed to main, live bytes = repo, live gauntlet passes at 420 and 1440
  CHECK: cd ~/glassbox-work/pw && node gates42.mjs live
  EXPECT: PASS
  EVIDENCE: pending

- [ ] G11: a real iPhone engine has seen it (the iOS Simulator, or a person's phone)
  EVIDENCE: pending
