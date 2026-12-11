# Pass 59 — research notes and the decisions they led to

## Automatic compression (conversation memory)
- [What Compression Preserves (NeurIPS 2026)](https://neurips.cc/virtual/2026/176246) and
  ["Must" becomes "Maybe"](https://arxiv.org/abs/2608.24569): summaries lose hard constraints and exact figures first.
  → `cx59Rules`/`cx59Anchors` pull standing instructions, numbers and links out verbatim; `cx59Check` puts back any the helper dropped.
- [Benchmarks Are Surprisingly Compaction-Friendly](https://arxiv.org/pdf/2610.31778) and
  [CompactionBench / APEC](https://microsoft.com/en-us/research/publication/benchmarking-long-horizon-agent-context-compaction-with-compactionbench):
  benchmark wins overstate real long chats. → the p59 test asks about a detail from turn 9 of 44, not a benchmark prompt.
- [The Size-Fidelity Paradox](https://arxiv.org/abs/2602.09789): a bigger summariser is not reliably more faithful.
  → the default helper is the cheapest capable model; plain extraction is the fallback, never a blocked turn.
- [Parallel compaction](https://arxiv.org/html/2605.23296v1): condense in the background, off the critical path. → `cx59` prepares notes after a turn.
- [Minions](https://arxiv.org/abs/2502.15964): a small local model reading for a large cloud one. → the device reads over-long messages in parts itself.
- Privacy: a chat with a local model is never sent to a cloud helper unless the person switches "cloud may help local" on (gauntlet + p59 privacy check).

## Routing
- [Is Escalation Worth It?](https://arxiv.org/abs/2605.06350) and [CWL](https://arxiv.org/abs/2606.11213): one escalation on a bad
  answer beats always-big. → Auto · smart scores quality/price/speed by task hardness and escalates once on an empty or refused answer.
  Short small talk ("ok thanks") is treated as easy so it goes to the cheap model.

## Live design, Juice-1, MagicPath
- Juice-1 is MagicPath's design model: [API docs](https://tryjuice.ai/platform/docs/generations), [quick start](https://tryjuice.ai/platform/docs/quick-start).
  `POST /v1/generations` then poll; about 2–3 minutes; **no streaming** (only a character count) and **no CORS**.
  → it goes through the site's gateway (host added to `api/proxy.mjs`) or the bridge; the "live" view shows real progress and then a
  replay of the finished page, labelled as a replay. Other models truly stream into the frame.
  The "92%" quality figure is the vendor's own benchmark ([explainx.ai](https://explainx.ai/blog/juice-1-design-taste-model-magicpath-schirano-slop-off-claimed-vs-verified-december-2026)).
  `juice-1.com` is not the vendor; keys only go to `api.tryjuice.ai`.
- MagicPath MCP (`https://api.magicpath.ai/mcp`): OAuth 2 with dynamic client registration and PKCE (S256, public client), CORS allows
  the app's origin. → "Sign in to MagicPath" in S1 Harness → Live design registers, signs in, and adds the connector with its token.

## Rust 3D renderer
- [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta), npm `sculta-3d` 0.4.6: a Rust/WebAssembly modeller with a small pipe
  language, watertightness checks, four-view PNG and .glb export. Licence **GPL-3.0-or-later**, so it is not bundled into the app:
  it is fetched at runtime from jsDelivr at a pinned version, checked against pinned SHA-256 sums
  (`lib/edge.mjs` THO16VSe…, `wasm/sculta.wasm` 7MIFncm0…), and run in an opaque sandboxed frame. Models can call it (`sculta_build`)
  and get the mesh measurements back to fix their own script.
