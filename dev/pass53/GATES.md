# Pass 53 — gates

`node pw/p53.mjs <url> chromium|webkit` prints PASS per gate, then PASS p53.

- [x] G1 Plugins: a hand-written plugin installs switched off, passes its audit, and once on:
  - /shout is answered with no model call;
  - Assistant text is rewritten before the model sees it;
  - its tool is in the catalogue and runs;
  - its gate refuses find_place;
  - its model.call hook changes the answer.

  EXPECT: PASS plugins
- [x] G2 Sandbox and permissions: a prompt hook without "prompts" never runs and is a high finding; a plugin reading
  localStorage and fetching without "net" fails its audit and stays off; a hook that throws is skipped and the plugin is
  switched off after 3 faults. EXPECT: PASS sandbox, PASS faults
- [x] G3 Creator mode and "make anything into a plugin": the trajectory shows the slots inspection, and the AI-made plugin
  installs off with its command. A prompt, a skill (fable-mode), a flow and an MCP URL each become a plugin.
  EXPECT: PASS creator, PASS makeAnything
- [x] G4 Skills: all 8 named pack skills are installed with bodies; the Discipline pack switches on; the audit catches
  injection; AI writes a new skill (installed off). EXPECT: PASS skills
- [x] G5 Flows: Set → If → model → Code (sandboxed) → Kanban card runs, and the false branch is skipped. The n8n export holds
  only n8n node types and comes back with the same edges and GlassBox types. A real n8n workflow imports (schedule, HTTP
  with an expression, If, Set, an n8n-only Slack node). The audit flags a leaked key and a loop. EXPECT: PASS flows, PASS n8n
- [x] G6 Maps, live, boards:
  - a two-agent council run maps to two lanes plus a merge and a tool node;
  - a later step lights the live node;
  - an event-triggered flow runs when the run ends;
  - a "board" area gets a Running card that moves to Done;
  - AI draws a flow and plans 2 cards.

  EXPECT: PASS mapLive, PASS boards
- [x] G7 Replay: the demo draws (lit pixels), the recap names 4 agents, scenes are picked by area, and the caption follows
  the step. replay_recap is listed only when allowed, returns the recap, and returns nothing for an area with replay off.
  The hub records the Assistant's call under its model. EXPECT: PASS replay, PASS agentsSee, PASS hubRecords
- [x] G8 Games:
  - a broken game is caught by the probe;
  - tier 1 builds a playable game that the probe measured;
  - tier 3 writes a 3-feature manifest, passes all 3 by the harness's judgement with 3 checkpoints, and applies patches;
  - every builder call carries the Ashfall skills, and later rounds carry "YOUR ONE JOB".

  EXPECT: PASS probe, PASS games
- [x] G9 The Rust kernel is ready, gives shingles identical to the JS path, and the semantic cache still hits (0.953).
  EXPECT: PASS wasm
- [x] G10 No page errors. EXPECT: PASS errors
- [x] G11 Every earlier gate passes (battery), mobile formatting holds (0 of 70 pages scroll sideways at 375/390 in both
  engines; the new tabs were checked in iOS Safari), it is pushed, and the live file equals the repo. EVIDENCE: GATES-RUN.md
