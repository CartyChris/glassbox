# GlassBox Jet — instructions for Claude Code

Read `MANUAL.md` first. It covers the doors every feature goes through, what is load-bearing, the recipes, and how to verify and
ship. Then read `AGENTS.md` for the per-pass rules, and the newest `HANDOFF-*.md` for what changed last.

The non-negotiables, in short:
- **One file.** `GlassBox.html` is the app; `index.html` is a byte copy. Edit with unique, asserted anchors.
- **No secrets.** Never put a key, token, personal path or email address in any file.
- **Use the doors.** Model calls go through `streamComplete`, tools through `toolCatalog`/`toolInvoke`, approvals through
  `trust42`. Never build a path around them.
- **Opaque sandboxes** for anything GlassBox did not write.
- **People's data.** Never rename `gb.*` storage keys, tab ids, seeded skill names or `window.__gb` exports.
- **Prove it.** Run `python3 check.py`, `node tools/run-gauntlet.mjs GlassBox.html`, and the phone checks. Each feature adds
  one gauntlet case and one sabotage.
- **Ship.** `python3 check.py --stamp`, copy to `index.html`, push to `main` (Vercel deploys), then confirm the live
  `APP_BUILD`.
