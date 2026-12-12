# Pass 61 gates

Base: GlassBox60.html (pass 60 as shipped) → apply61.py + p61x/ → GlassBox.html. Model tests use the stand-in Ollama (pw/ollama60.mjs); no real model over 9B runs.

## Attachments
- [x] G1 A Mac app picked under "An app or project" (it arrives zipped, as Chrome and Safari send it) is described: name, bundle id, version, macOS needed, chips, what it is built with, permissions, document types, links, helpers, languages, signature, size, its package.json; never run
  CHECK: node pw/att61.mjs <url> chromium / webkit   EXPECT: PASS (menu, mac, ios, big, plain, dmg, folder, appFolder, drop)   (pass 60: the picker greyed out apps; a 260 MB app was refused)
  EVIDENCE: att61 chromium PASS, webkit PASS (menu, mac, ios, big 260 MB in ~15 ms, plain, dmg, folder, appFolder, drop); real macOS picker in Chrome shows .zip/.html selectable and other types greyed under the new filter (computer-use screenshot); Applications folder not opened (Chrome is read-only to computer use)
- [x] G2 The + menu says what each row takes and fits a 320×480 screen   CHECK: menu61 probe   EVIDENCE: menu61 probe 320×480: menu 464 px tall, scrolls (scrollHeight 561, overflow auto); 375×667 fits
## Local models
- [x] G3 A feature's 300-token cap is not sent to a local thinking model; the answer arrives   CHECK: pl61 formatcap   EXPECT: PASS (pass 60: max_tokens 300, empty answer)
  EVIDENCE: pl61 formatcap PASS chromium+webkit; pass 60 FAIL (max_tokens 300 sent, empty answer)
- [x] G4 A model circling inside its thinking is stopped early, ≤ 2 requests; varied long thinking is not   CHECK: pl61 thinkloop,thinkok   EXPECT: PASS (pass 60: read all 270,000 characters)
  EVIDENCE: pl61 thinkloop PASS (stopped at ~800 chars of thinking, 2 requests), thinkok PASS (36,396 chars, not stopped), both engines; pass 60 thinkloop FAIL (read all 270,000 chars)
## Suite
- [x] G5 check.py two OK lines   EVIDENCE: check.py: OK gb-lint; OK js parses | 70 tabs | 70 sections | no dup decls | no dup ids
- [x] G6 gauntlet all cases × 6 sizes; sabotage all caught   EVIDENCE: gauntlet 611/611 at 375/420/768/1440 chromium + 390/1024 webkit; sabotage 462/462 caught; fails44 n=611 fails []
- [x] G7 run61a battery (run60a + att61 + pl61): no FAIL lines except the known WebKit Auto·smart flake   EVIDENCE: run61a: all PASS except the known p59 webkit smart flake (PASS on its re-run in the same battery); pl60 webkit, contrast60 (1050 screens, 0 unreadable), att61, pl61 re-run after a server restart: all PASS
- [x] G8 perf: render and tab switch no slower than pass 60   EVIDENCE: perf59 ×2: boot 270/279 → 287/265 ms; renderAsst first 55.2/56.1 → 58.1/55.2 ms; stream tick @115k 2.1 → 2.1 ms — same within noise
- [ ] G9 shipped: live APP_BUILD = stamped; artifact republished at the same slug   EVIDENCE: pending
