# Handoff — pass 58 (2026-12-05)

Source: `dev/pass58/apply58.py` on the pass-57 build (`p58x/` holds the modules).

## What changed
- **Favorites** (`fav58*`, `UI.favs`): a section above the others. Add by dragging a tab onto it (the pass-57 drag asks
  `fav58Zone`), or from the tab menu (right-click; press and hold on touch). Drag a favourite to reorder, out to remove. The
  buttons carry `data-fav58` and `data-tabaction="fav"`, never `data-view`, so nothing that counts or orders real tabs sees
  them; the bar's click handler and `buildRegistry` now select `.tab[data-view]` only.
- **Pets** (`pet58*`, store key `pets58`): 12 default pixel pets plus your own. `pet58Grid` rasterises a spec (species,
  colours, accessory) onto 20×20 with computed outline and shading; `pet58Draw` adds the face and props for idle, think,
  code, tool, error, done and sleep. A creator with a live preview, "describe a pet" (a model fills a checked spec via
  `pet58Clean`), and an on-screen pet (`#pet58-overlay`) that reacts: `streamChat` calls `pet58Busy`, hub steps flash
  tool/error, a finished run makes it hop. One timer animates every visible pet (10 fps busy, 4 fps resting, stops hidden).
- **Replay** (`replay58*`, store key `replay58`): looks (Classic plus nine; any described look becomes a checked spec via
  `replay58ThemeClean` — colours, one of ten effects, a font; never code), a scene override, story mode (letterbox, chapter
  cards from `replay58Chapters`, a narration line — drawn in the canvas, so saved videos carry it), and agents as the robot,
  any pet, or a different pet per lane (`replay58Avatar`, state from `replay58State`).
- **Fixes:** the boot call-path check (`callPathSmoke`) is marked `_hub53skip`, and runs it had recorded are dropped on load
  (it appeared in Replay as `__callpath_canary__`); the tab menu's long press now stands down for the pass-57 drag
  (`tab-lift`) and for vertical movement.
- **Performance** (measured with `pw/prof58.mjs`): the accessibility pass builds the `label[for]` set only when an element
  with an id needs it and reuses it for 250 ms (querySelectorAll at boot ≈ 22–77 ms → ≈ 5 ms); model lists build each list
  once per repaint and skip identical HTML (15–52 ms → 7 ms); prices are parsed once (3–20 ms → 0). Boot now has one long
  task instead of two.

## Verified
p58 and p57 on Chromium and WebKit, the canary check, gauntlet 587/587, and the full battery (`dev/pass58/GATES-RUN.md`).

## Next
Remaining boot cost is the first forced layout of the tab bar (`stripEdges`, ≈17 ms) and the emoji scan (`emo39Scan`,
≈10 ms); both are real work, not waste — measure again before touching them.
