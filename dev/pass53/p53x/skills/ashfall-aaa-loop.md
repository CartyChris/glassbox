---
name: ashfall-aaa-loop
description: The loop that took a single-file three.js FPS (Ashfall) to an AAA look — art bible first, one feature per round, measured gates, regression A/B, and the measurement traps that produce confident wrong answers. Use when building or upgrading a browser game toward realistic, shipped quality, or when a game "looks fake", runs slowly, or keeps regressing.
---

# The Ashfall AAA loop

Ashfall went from prototype to a realistic, shipped-looking FPS in one HTML file. What worked was not
one trick but a loop with gates that cannot be talked past.

## 1. Before any code: the art bible
Write it once and quote it in every round. Mood references (real photographs, not other games),
palette (5–7 colours), materials list (what is rusted, wet, dusty, painted), time of day and weather,
scale (a door is 2.1 m, a street 8–12 m), and what the camera sees first. Every later visual change is
judged against it — "more detail" without a bible drifts into a toy look.

## 2. One feature per round, judged by the harness
- A manifest of 20–30 features, every one failing at the start, criteria written as what a player DOES.
- Each round: the brief names ONE feature and the features already passing ("do not break them").
- The model never marks a feature passed. A measured probe does: zero console errors, frames per
  second, draw calls, the canvas drawn, input wired, no sideways scroll on a phone — then a judge that
  can see a screenshot scores it. Pass = no errors AND no regressions AND score ≥ 80.
- A checkpoint per passed feature. A bad round is rolled back, never patched on top of.

## 3. Realism comes from these, in this order
1. **Lighting**: sun + sky/hemisphere, soft shadows with a sensible shadow camera, ACES tone mapping,
   exposure set once, fog or atmospheric perspective for depth. Most "fake" looks are lighting.
2. **Materials**: MeshStandard/Physical everywhere; roughness variation and normal/bump detail from
   canvas-generated textures (noise, grime at the base of walls, edge wear). Nothing pure white or black.
3. **Proportion and silhouette**: models at real-world scale with bevels and secondary shapes. A crate
   is planks, not a cube; a window has a frame, a sill and glass that reflects.
4. **Motion**: procedural gait with weight shift, head bob a few centimetres, weapon sway and recoil
   that settles, camera FOV kick on sprint. Static scenes read as dioramas.
5. **Post** within budget: bloom on emissives only, colour grade, subtle vignette; screen-space AO only
   if the draw-call budget allows (an AO depth prepass roughly doubles draw calls).
6. **Audio**: spatialised, with distance falloff and a little reverb; silence breaks immersion fast.

## 4. Performance budget — the renderer is draw-call bound
Triangles are cheap; draw calls are the wall. Merge static geometry per material, instance repeats,
use LOD for distance, cull by chunk. Keep 50+ fps and under ~300 draw calls for a web build that must
also run on phones. Profile before choosing a technology — Ashfall rejected WASM for its game loop
because simulation was under 1 ms and rendering was 20+ ms.

## 5. Measure, don't eyeball — the traps that lie
- Frame time is meaningless while the tab or pane is hidden (the compositor throttles it). Quote draw
  calls instead, or measure only when visible.
- Let the world settle before sampling (streaming takes hundreds of frames). Compare builds at the same
  start position on a fresh load.
- Read the data shape before scanning it (a label can be a string, a getter or a function; an audit can
  return {checked, bad:[]} rather than an array).
- A/B every "regression" against the previous build in a second tab before believing it.
- Ask the player's question: not "is the ground within 2 m" but "is there somewhere to stand".

## 6. Two bug classes that recur
- Gating logic on a cache that refreshes on a timer (it reads empty before the first tick, so the
  feature silently never runs). Count live.
- Using an unguarded raycast or floor-finding result as a position (a miss becomes NaN and an actor
  vanishes). Guard every lookup, fall back to the last good value.

## 7. Token economy for the loop
Plan with a strong model once; build each feature with a cheaper one; send patches, not whole files;
keep the system prompt and skills stable so the provider caches the prefix; skip the judge when the free
probe already shows the round failed; stop at a dollar limit, not a round count.
