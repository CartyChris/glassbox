---
name: single-file-game-dev
description: Patterns for evolving large single-file browser games (Three.js/canvas) across many versions without breaking them — version branching, save isolation, animation contracts, and per-frame performance rules. Use when editing HTML5/WebGL games or any large single-file app.
---

# Single-File Game Development

## Version control without git
- Branch by copy: `cp game-vN.html game-vN+1.html`. Never edit a shipped version.
- Bump the save namespace every version (`game_v36_save_v1`) including export filenames —
  isolated saves mean a broken version can never corrupt an older one's progress.
- Bump the `<title>` so you can always tell which version a browser tab is running.
- Preservation-first: only add or fix; removal needs explicit sign-off. Dead code you
  *proved* dead (duplicate hoisted function definitions) is the exception — verify with
  a grep for definitions AND call sites before deleting.

## Animation/rig contracts are load-bearing
Shared animation functions reach into meshes by structure: `children[0]` as the body,
`getObjectByName('leg_fl')`, position heuristics for the head. These are CONTRACTS.
- Before reshaping a mesh builder, grep every consumer of its structure.
- Prefer named groups (`headGroup`) over position heuristics, but keep the old heuristic
  as a fallback so legacy meshes keep animating.
- Store per-instance anchor values in `mesh.userData` (e.g., `bodyBaseY`) with the old
  hardcoded value as the fallback — new variants work, old callers are untouched.
- New creature variants: retint/rescale a proven rig (`v35TintMesh(makeFoxMesh(1.05), ...)`)
  instead of building new geometry — every animation contract survives for free.

## Per-frame performance rules
- **Registry over traversal.** Never `scene.traverse()` per frame to find objects you
  created — push them into an array at creation time and iterate that.
- **Edge-trigger over re-assert.** Write state only when it changes (`if(isNight !==
  lastIsNight)`), and set correct initial state at creation time — an edge-triggered
  system misses objects born after the last edge.
- **Cap everything spawnable**: floating text, particles, concurrent emote bubbles, log
  entries. Silent unbounded growth is the classic single-file leak.
- **Throttle by distance tier** (Near/Mid/Far), but never throttle a state machine mid-
  commitment — a wound-up attack must resolve even if the player runs away.
- NaN-guard shared movement resolvers (`if(!isFinite(res.x)) revert`) — one bad frame
  must never poison an entity's position permanently.

## Renderer gotchas (Three.js)
- Changing `renderer.shadowMap.type` at runtime requires BOTH disposing the light's
  `shadow.map` AND setting `material.needsUpdate = true` scene-wide — otherwise stale
  shaders sample a mismatched render target and the whole frame corrupts.
- Never blindly zero an emissive to "restore" a material — some materials are inherently
  emissive. Save the original value at first touch, restore that.
- Clone materials before tinting; shared materials tint every user at once.

## Save/load safety
- New save fields: add to the save object AND the load assignments, and default at
  READ time (`(a && a.field) || 'default'`) — old saves' objects overwrite fresh
  defaults wholesale on `Object.assign`.
- Strip runtime references before saving: `placed.map(p => ({id, x, z, ry}))` — a
  `_mesh` reference serialized into localStorage is a bug you find much later.
