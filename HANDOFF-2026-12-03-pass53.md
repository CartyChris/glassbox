# Handoff — pass 53 (3 Dec 2026): Plugins, Flows & Boards, Agent Replay, Games in five tiers, a Rust kernel

The requests:
- a Plugins area like DeepSeek Harness's "everything is a plugin" (but better), where AI can create, modify and audit plugins,
  skills and workflows;
- n8n support, where GlassBox actually creates the node charts, plus Kanban boards, for every agent area, with monitoring
  switches and sync with the Visibility tabs;
- the Ashfall 3D skills and loop, with five game tiers;
- Fable Mode, Ponytail and Unlazy inside GlassBox;
- an Agent Replay tab (single agent or swarm, mapped separately but together, viewable by agents when allowed, switchable per
  area);
- more performance through Rust/Zig WASM, with nothing left in a non-working state;
- everything formatted for iOS and the PWA.

## The activity hub (`p53x/hub53.js`)
Every model call passes the new `streamChat` wrapper and every tool call passes `toolInvoke`. Each is recorded once into
runs.
- A run is one area (tab), with one lane per agent: a named member such as "🐝 UI", else the model.
- Runs live in memory, and the last 40 are kept in IndexedDB (`runs53`).
- `hub53Recap` writes the recap. `replay_recap` is a read-only tool, listed only when "agents can read replays" is on.
- Per area: monitor, replay, board (`HUB53.areas`).

## Plugins (`p53x/plug53.js`)
- **Engine.** `on(event, matcher?, ($, e, next) => …)`, the same shape as Claude Code mods.
  - Events: session.start, prompt.submit, model.call, tool.call, command.run, tool.run, flow.node.
  - `next` runs the plugins beneath and then GlassBox. `plug53Clean` limits what a hook may change.
  - A hook that throws or goes quiet for 4 s is skipped, and three faults switch the plugin off.
- **Sandbox.** One opaque-origin frame per plugin, with its own CSP (`connect-src 'none'` unless granted `net`). Every `$`
  request is checked against that plugin's permissions: prompts, tools, model (with a daily limit), read, write, route, net.
- **Audit.** Runs on every install and change, in three parts:
  - static rules, such as a permission used but not granted, net with prompts, eval, or an encoded blob;
  - a test run in a throwaway frame, where every hook is fired with sample data;
  - an optional AI review.

  Anything not written by the person installs switched off.
- **Creator mode.** It loads the plugin-development skill, inspects the live slots (events, tools, tabs, commands), writes the
  manifest and code, audits them and installs the plugin. The steps are shown as they happen.
- **Make anything into a plugin.** A skill (adds its instructions to matching prompts, plus a /command), a prompt (a /command
  that calls a model), a flow, a Studio page (a panel tab), an MCP server, a plugin file, or a description (AI).
- **Skills.**
  - Packs, switched on one at a time: Discipline (fable-mode, ponytail, unlazy), Ashfall 3D (14 skills), and Harness.
  - AI create, change and audit, with a static audit for injection, secret exfiltration, an unclear trigger, and bloat.
- **Tools.** A plugin tool that changes anything goes through the trust gate. `readOnly: true` maps to `readOnlyHint`.

## Flows & Boards (`p53x/flow53.js`)
- **Format.** Flows are stored in n8n's own shape. The 18 node types include n8n's manual trigger, schedule, HTTP, Code
  (sandboxed), If, Set, Merge, Wait and No-op, plus GlassBox's event trigger, model, S1 decision, tool, skill, agent step, Kanban
  card, replay note and plugin node.
- **n8n round trip.**
  - Export writes real n8n parameter shapes. GlassBox nodes become HTTP (OpenAI-compatible) or no-op nodes, with the original
    in `notes`.
  - Import maps those shapes back, and keeps n8n-only nodes (they pass items through here).
- **Running.** In topological order. Loops are refused. Templates are `{{ $json.x }}` and `{{ $node["N"].json.x }}`, with no
  code run. A per-run dollar limit applies.
- **Map an area.** The latest run becomes a chart with one branch per agent, or the area's usual shape if there is no run
  yet. A mapped flow is live (its nodes light up as the area works). "Branch off" copies it into a flow that runs on its own.
- **Event triggers** run a flow when an area finishes a run. Schedules run while the page is open.
- **AI** draws, changes and audits flows. The audit flags loops, keys or tokens written into nodes, missing parameters and
  self-triggering.
- **Boards.**
  - A run in an area with "board" on becomes a card in Running, then moves to Done or Failed.
  - A model can plan a project into cards. Cards drag with pointer or touch, or move with a select.
- **What is watched** is the per-area table, with "agents can read replays", Mission Control and Graphs.

## Replay (`p53x/replay53.js`)
- **Scenes.** Picked by the area:
  - build — a construction site;
  - research — a constellation of sources;
  - decide — a river of forks;
  - talk — an orbit.
- **Swarms.** One lane per agent on one clock, with arcs for hand-offs.
- **Playback.** Play, step, a scrubber, 1–8× speed, live follow, and reduced motion.
- **Outputs.** Save the replay as a video (MediaRecorder). The recap comes from the record; a model can write a story version
  on request. A demo run is labelled as a demo.

## Games (`p53x/game53.js`)
- **Tiers.**
  1. Basic prototype.
  2. Detailed prototype (a character with walk and idle animation, NPCs, a small detailed town, physics, a third-person camera,
     touch sticks).
  3. Final simple game (9 features).
  4. Indie / AA (16 features).
  5. AAA looped like Ashfall (26 features, the Ashfall skills, the art bible first).
- Tiers 3–5 drive the long-horizon runner that existed with no caller (it had UI-less code only) (`buildManifest`, `lhBrief`,
  `lhJudgeFeature`, `lhRestore`).
- **Probe.** It runs the game in a visible, sandboxed 390-px frame and measures errors, fps, draw calls (WebGL hooked), the
  canvas, touch and keys, sideways overflow, and a screenshot.
  - A hidden probe is "not measured".
  - In WebKit, error messages from opaque frames are hidden and are reported as "an uncaught error".
- **Judging.** A judge model, seeing the screenshot when it can, scores the round, capped by the probe score. Regressions are
  a frame-rate drop over 30% or a lost canvas.
- **Token economy.** Rounds after the first send FIND/REPLACE patches (the existing `parsePatches`/`applyPatches`). Skills are
  trimmed per tier. The judge is skipped when the probe already failed. The dollar limit is checked before every call.
- **Your Studio project.** It is backed up before a build replaces it ("Restore my Studio project"). Checkpoints can be rolled
  back.

## The similarity kernel (`p53x/sim53.js`, `wasm53/`)
- **Kernel.** Rust (`no_std`, `cdylib`), built to 5,064 bytes of WebAssembly and embedded as base64. It produces word-trigram
  hashes, sorted and de-duplicated, and Jaccard is a linear merge.
- **Fallback.** `sim53HashJs` is bit-identical, and `sim53Boot` refuses a kernel that disagrees with it.
- **Callers.** The semantic response cache, bullet ranking, task de-duplication and drift checks.
- **Measured** in Node, same texts, against the old Set-of-strings code:

  | Text | Old | JS hashed | WASM | 60-entry cache lookup |
  |---|---|---|---|---|
  | 300 words | 0.071 ms | 0.023 ms | 0.011 ms | 0.11 → 0.03 ms |
  | 4,000 words | 0.54 ms | 0.074 ms | 0.042 ms | 0.6 → 0.06 ms |
  | 40,000 words | 6.6 ms | 1.0 ms | 0.42 ms | 6.1 → 0.52 ms |

  Similarity values are identical (for example 0.7714 / 0.7714, 0.667 / 0.667).
- **In the browser, on the build** (`dev/pass53/pw/nat53.mjs`, 60-entry cache lookup): Chromium 0.073 → 0.020 ms
  (300 words, 3.7×), 0.387 → 0.053 ms (4,000, 7.2×), 3.5 → 0.43 ms (40,000, 8.1×). WebKit 0.4 → 0.067 ms (6×) and
  3.3 → 0.67 ms (5×); its 1 ms timer cannot resolve the 300-word case. Identical similarity in every case. These are the
  figures to quote; the Node table above runs faster than a browser.
- The source is also `native/rust/sim53`, built and byte-verified with the existing kernel by `bash native/build.sh --verify`.
- **Rejected:** moving anything else to WASM without a measured hot path. The game loop and rendering in generated games are
  not GlassBox's cost.

## Also fixed in passing
- The long-horizon runner was dormant (no caller). Games now drives it.
- Plugin test frames were registered after they loaded, so every audit waited 5 s and reported "does not start". It is now
  registered before it loads.

## Checks
- `dev/pass53/GATES.md`, `dev/pass53/GATES-RUN.md`.
- New test: `dev/pass53/pw/p53.mjs` (Chromium and WebKit; a stand-in model server on 8895).
- Screenshots: `pw/shot53.mjs`.
- iOS: checked in the iOS Simulator (iOS 27 Safari) from the 8840 server. Python's `http.server` on 8839 stalls a 6.5 MB page
  in the simulator's Safari (pass 52's file stalls the same way), so use glassbox-serve.py for iOS checks.
