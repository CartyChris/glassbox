---
name: live-browser-verification
description: How to actually prove a browser app or game works — main-world script injection, async result readback, and the classic traps (measuring before the first frame, test-environment sabotage, off-screen guards). Use whenever verifying web apps beyond a syntax check.
---

# Live Browser Verification

Syntax checks prove a file parses. Only a running browser proves it works.

## Reaching the app's internals
- Classic `<script>` top-level `const`s are NOT on `window` and NOT visible to isolated-
  world eval (extensions, preview tools). Inject a `<script>` element into the page so
  your test code runs in the main world.
- Read results back through a channel both worlds share: `document.title` or a DOM
  node's text. Serialize with `JSON.stringify`; keep payloads under the tool's readback
  limit.
- For async tests, write a sentinel immediately ('pending'), poll the channel, and have
  the test stamp its final JSON when done.

## The traps (each one cost real debugging time)
1. **Measuring before the first frame.** Lazily-initialized systems (spawn-on-first-
   update) read as empty when checked synchronously right after `startGame()`. Wait a
   frame (`requestAnimationFrame` ×2) or a few hundred ms before asserting.
2. **The game fights your test.** A "glue the player to an enemy and wait for damage"
   test fails in town — guards keep stealing the enemy's target, which is CORRECT
   behavior. Spawn an isolated fixture far from interfering systems instead.
3. **Off-screen guards eat your probe.** UI that suppresses effects for off-screen
   entities makes a probe read zero when the camera is elsewhere. Check the entity's
   projected screen position before concluding the system is broken.
4. **Camera easing lies to synchronous reads.** After teleporting the camera/player,
   projected positions are stale until the lerp settles (~0.5s). Sleep before measuring.
5. **Silence ≠ success.** `hp` unchanged might mean "no bug — the damage went to an NPC
   the boss legitimately retargeted." Instrument the mechanism (wrap the function, count
   calls), don't just watch the output.

## A verification session worth trusting
1. Fresh state: clear the save namespace, reload, zero console errors on boot.
2. Feature probes through REAL paths (call the actual click handler / gather function,
   not a reimplementation of it).
3. Negative tests: the out-of-bounds placement is rejected; the guarded action no-ops.
4. Soak: sample entity positions every 500ms for 25s; assert no teleports (>9u/tick)
   and no chronic spinners (repeated large rotation deltas).
5. Save/load roundtrip: mutate, save, inspect the raw JSON (fields present, no leaked
   runtime refs), reload, confirm state.
6. Final: console error check + a staged screenshot as human-checkable proof.
