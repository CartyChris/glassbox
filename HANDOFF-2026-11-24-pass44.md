# Handoff — pass 44 (24 Nov 2026): nothing on a phone moves by itself

Reproduced on an iPhone Air simulator (iOS 27) with the app installed to the Home Screen. Root cause: pass 39's bottom-gap
correction measured `innerHeight` and made the page taller by the shortfall; iOS answers a taller page with a taller viewport,
so the correction undid itself, 25–29 full relayouts a second for as long as the app was open. Now CSS only (`ds44`):
`html{height:min(100lvh,calc(100% + env(safe-area-inset-top)))}`, the bar anchored to the page. Never size the page from a
number the size changes.

Measured, old → new: layout flips in a tour of 62 pages on the simulator 3,920 → 1 (the launch); descriptions changing height
after paint 65 → 0; redraws of Home at rest after a WebOS section window 355 → 0; local-server probes 218 → 14; pictures drawn
at start 3 → 1; same-value attribute writes per page switch 209 → 6. Gate: `dev/pass44/pw/steady44.mjs` (fails 9 of 10 on the old build).

## Open (the adversarial review was stopped early; its notes are unverified unless listed as fixed)
- Ops page: 53 px sideways overflow at 375 px wide (16 px fields; was 0). Other narrow rows may squeeze a text field.
- Candidates to reproduce: one-shot scroll reset if the keyboard closes slowly; clicks on buttons inside `<summary>` recorded as
  a toggle; `pagehide` ledger flush after a restore/wipe; toast hidden from the accessibility tree; typing inside an iframe no
  longer hides the bar; text edited while a storage sync is skipped is not retried.
- Streaming speed gate read −47 % (needs −60 %) with the simulator and four reviewers running; re-run on a quiet machine, with
  the old-vs-new tabs/boot/idle/thread gates, which were not run on this build.
- Desktop DMG/zip not rebuilt for this build. Rotation not checked on the simulator (its rotate command timed out).
