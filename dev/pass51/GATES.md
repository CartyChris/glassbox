# Pass 51 — gates

Requests (1 Dec 2026):
1. GPT models fail with HTTP 400 on `max_tokens` (and other providers may have their own quirks);
2. the Assistant's typing box at the bottom of the window;
3. output settings (budget and the like) adjustable in every section with a model selector;
4. Reason Lab's Raw Chain-of-Thought / Provider Summary / Encrypted trace empty for GPT models;
5. effort levels and fast mode for every provider and model that supports them.

All of these are checked by `node pw/p51.mjs <url> chromium|webkit` (prints PASS per gate, then PASS p51).

- [x] G1 OpenAI gets `max_completion_tokens` the first time, with no temperature on reasoning models
  - in chat, in the agent's native tool calls, and in a section's own token limit;
  - a generic provider that refuses `max_tokens` is fixed once and right the second time (2 requests, then 1).
  EXPECT: PASS chat, PASS tools, PASS section, PASS learned
- [x] G2 Refusals and limits are handled:
  - an effort value the model doesn't take drops to the nearest one it does (xhigh → high);
  - a 429 with Retry-After waits and succeeds;
  - a server without the Responses API falls back to Chat Completions.
  EXPECT: PASS effort, PASS retry429, PASS noResponses
- [x] G3 Reasoning from OpenAI arrives through the Responses API
  - summary, encrypted trace, answer and reasoning tokens all come back; the request carries reasoning effort,
    summary "auto", `store: false` and the encrypted include;
  - an unverified organisation still gets the encrypted trace, and the Provider Summary pane says how to verify;
  - in Reason Lab, the raw pane says OpenAI never releases raw chain-of-thought.
  EXPECT: PASS reasoning, PASS unverified, PASS lab, PASS labUnverified
- [x] G4 Fast mode: `service_tier: priority` to OpenAI, `provider.sort: throughput` to OpenRouter.
  EXPECT: PASS fast
- [x] G5 Output settings:
  - the model menu row (effort and fast) and the ⚙ popover save per section, show a dot, and reset;
  - the Assistant bar's Fast and Output chips work;
  - the per-request cost warning uses the section's own limit, and 0 means never.
  EXPECT: PASS menu, PASS assistant, PASS guard
- [x] G6 The Assistant composer sits 8 px above the window's bottom strip on desktop.
  EXPECT: PASS assistant (gapBelow ≤ 50: 34 px tips strip + 8 px)
- [x] G7 Every earlier gate passes on the shipped build (gauntlet with the six new cases, sabotage with the four new
  sabotages, and the pass-50 battery); it is pushed, and the live file equals the repo.
  EVIDENCE: GATES-RUN.md
