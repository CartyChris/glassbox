# Pass 59 gates
Stage 1 cx59 compression engine (pure parts + door hook) → gauntlet cases + p59.mjs
Stage 2 helper model (auto / chosen / off; cloud-for-local opt-in) + chat UI → p59.mjs
Stage 3 auto/smart router + one escalation → gauntlet + p59.mjs
Stage 4 Flows: parallel, retry, backup model, resume → gauntlet + p59.mjs
Stage 5 performance: measure → fix measured hot spots → before/after numbers
Stage 6 ship: check.py, gauntlet, sabotage, full battery, docs, push, live, artifact
- [x] G1 no local text reaches a cloud helper unless the person switched that on (test fails if it does)
  EVIDENCE: p59.mjs privacy: leak 0 cloud calls for a local chat with a cloud helper chosen; 1 after allowing (Chromium + WebKit PASS)
- [x] G2 long chat on the wire is smaller, standing rules + numbers survive, visible chat unchanged
  EVIDENCE: p59.mjs memory: at most 21 messages on the wire for a 46-message chat; rule, $4,250 and link kept; visible chat unchanged
- [x] G3 background prep never blocks a turn; a dead helper falls back to the mechanical digest
  EVIDENCE: p59.mjs dead: helper dead → both turns answered, "plain extraction" noted
- [x] G4 a single over-long message no longer overflows silently
  EVIDENCE: p59.mjs big: an over-window message read in ≥3 parts on the device, the needle found, nothing sent to the cloud
- [x] G5 auto/smart runs, says why, and moves on from a failing model
  EVIDENCE: p59.mjs smart: "ok thanks" → big-1-mini; a hard ask → big-1; a failed mini answer moves on to big-1 ("after big-1-mini")
- [x] G6 flow: siblings run together, retry works, backup model works, resume skips finished nodes
  EVIDENCE: p59.mjs flows (3 side by side, 3 tries, backup model, resume runs only the unfinished node) + gauntlet flow-runs-side-by-side / flow-tries-again
- [x] G7 measured speed-ups recorded
  EVIDENCE: GATES-RUN.md Performance: boot and streaming equal to pass 58; a 4 ms chat-render regression found by bisect and removed (49.6 vs 49.9 ms); token savings measured in p59 memory
- [x] G8 gauntlet + sabotage + battery green on Chromium and WebKit
  EVIDENCE: 606/606 gauntlet, 456/456 sabotage, run59a all PASS after the three fixes listed in GATES-RUN.md
- [ ] G9 live APP_BUILD matches; artifact republished at the same link

# Added 2026-12-11 (second half of pass 59)
Stage map: 1 fix the 3 red p59 checks → 2 research (Rust renderer link, Juice1, MagicPath) → 3 iOS/PWA bugs (classic view both ways, favorites in classic, Help overlap, one-letter columns, Writer with keyboard, card gaps) → 4 Home "+" attach → 5 drag-to-Favorites auto-scroll + long-press menu → 6 S1 live design + MagicPath + Rust renderer → 7 full battery, ship, republish
- [x] G10 Home "+" attaches files/images/video/audio/apps in Chat, Agent and Research, by picker, paste and drop, and they reach the sent message
  EVIDENCE: p59b: Home + sheet, picture as image part to a vision model, csv as text, description for a blind model, kept across modes
- [x] G11 Classic view works on a phone and the ⋯ menu goes back to the new view; Favorites open in Classic
  EVIDENCE: p59b: ⋯ two-way switch, Classic on/off, header back button, Favorites fold in Classic; Classic Favorites label 114–137 px (was 526 px on pass 58)
- [x] G12 dragging an icon near the sidebar edge scrolls it, so it can be dropped in Favorites
  EVIDENCE: p59b: drag near the top scrolls the list up and drops on Favorites (phone and desktop)
- [x] G13 press and hold ~0.75 s opens the same menu as right click, with no text selected; a scroll cancels it
  EVIDENCE: p59b: hold 0.9 s opens the menu, no selection, release does not press, a scroll opens nothing
- [x] G14 no element on any of the 70 tabs at 320/375/390/844x390 shows text one letter per line
  EVIDENCE: col59 WebKit: tabs 320x700+390x844 140 screens 0 problems; classic 390x844+844x390+956x440 210 screens 0 problems
- [x] G15 Writer usable with the keyboard up on a phone
  EVIDENCE: p59b: Writer with keyboard: page keeps most of the screen (PASS)
- [x] G16 S1 live design: a person watches the screen being built; Juice1 wired if it is real and reachable
  EVIDENCE: ld59: page shown while still streaming; Juice-1 via gateway: progress, labelled replay, whole page; refused key/no route explained
- [x] G17 MagicPath support, stated honestly
  EVIDENCE: ld59: MagicPath OAuth (registration, PKCE, token, state check) adds the connector with its tools (mocked server); preset listed
- [x] G18 Rust 3D renderer from the link: read, then integrated or declined with the reason
  EVIDENCE: ld59: real Sculta 0.4.6 download, checksum, sandboxed build: "flange: 160 triangles, watertight"; tool returns errors to fix
