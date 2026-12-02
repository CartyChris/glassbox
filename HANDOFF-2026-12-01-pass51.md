# Handoff — pass 51 (1 Dec 2026): every provider's request shape, reasoning you can see, output settings beside every model

The requests:
- GPT models failed with "HTTP 400: Unsupported parameter: 'max_tokens' … Use 'max_completion_tokens' instead" (other
  providers probably have their own versions of this);
- the Assistant's typing box should sit at the bottom of the window;
- the output settings (budget and the like) should be adjustable in every section that has a model selector;
- Reason Lab's Raw Chain-of-Thought, Provider Summary and Encrypted trace showed nothing for GPT models (or for the free
  Gemini Nano);
- effort levels and "fast mode" for every provider and model that supports them.

## The request each provider gets (`p51x/out51.js`, applied in `streamChat45` and in `ntComplete`)
- **OpenAI itself** (`provider === 'openai'` or api.openai.com):
  - the token limit is always sent as `max_completion_tokens`, which every OpenAI chat model accepts and its reasoning-era
    models require;
  - reasoning models (o*, gpt-5+, codex) get no `temperature`/`top_p`, since they refuse anything but the default.
- **Effort** now reaches direct providers as `reasoning_effort`. Before, only OpenRouter got it, so "Think high" and Reason
  Lab's effort slider did nothing on OpenAI, Gemini, Groq or local servers.
  - GlassBox's scale maps onto the providers': `max` → `xhigh`, `off` → `none`.
- **Fast mode** depends on the route:
  - OpenAI: `service_tier: "priority"` (priority processing);
  - OpenRouter: `provider.sort: "throughput"` (the fastest provider for the model);
  - Groq and Cerebras are fast already; other providers have no switch, and the setting is left out.
- **Repairs learned from errors.** When a provider answers 400/422 naming a parameter, `repair51` fixes exactly that
  parameter and the request goes again:
  - renamed (`Use 'x' instead`), unsupported, unknown field (Gemini's `Unknown name`), extra inputs not permitted;
  - an unsupported value is replaced by the nearest supported one (`Supported values are: …`), or dropped when only the
    default is allowed;
  - the fix is stored per provider and model (`quirks51`), so the next call is right first time;
  - the conversation itself (`model`, `messages`, `input`, `instructions`) is never altered.
- **Rate limits.** A 429 with a Retry-After of 20 s or less waits, then tries again (twice at most).

## Reasoning you can see
- OpenAI's Chat Completions API never returns reasoning. So a call to OpenAI directly that asks for reasoning — Reason
  Lab, an effort setting, or the Assistant's Think — goes to its **Responses API** (`toResp51`):
  - the request sets `reasoning: {effort, summary: "auto"}`, `include: ["reasoning.encrypted_content"]` and `store: false`;
  - the stream (`resp51Event`) fills the reasoning summary, the encrypted reasoning item, the answer, and the usage
    (including reasoning tokens) in the same accumulator every pane already reads;
  - calls with tools or JSON-schema output stay on Chat Completions;
  - a server without `/responses` (404/405) falls back to Chat Completions and is remembered.
- **When summaries are refused.** OpenAI sends summaries only to verified organisations. That refusal is repaired by
  dropping the summary, so the encrypted trace still comes back, and the Provider Summary pane says how to verify.
- **Raw Chain-of-Thought.** OpenAI never releases raw reasoning for its models. The pane now says so, and other empty panes
  say why too (`lab51Why`):
  - on-device models (Gemini Nano, .gguf) have no reasoning channel;
  - other providers sent none.
- **The Assistant** shows OpenAI's reasoning summary as its thinking.

## Output settings beside every model
Settings live in `OUT51` (`store 'out51'`) for every section (`all`) and per section (`views[viewId]`): most output tokens,
reasoning effort, fast mode, temperature, and the per-request cost warning.
- **Precedence:** a section's own value, then every section's, then the feature's default. A call reads the section it was
  started from (`_view`, else `currentView()`). Reason Lab keeps its own cap when it cuts off after planning (`_keepCap`).
- **Where to change them:**
  - every model menu has a row with Effort and Fast;
  - every section's model picker has a ⚙ that opens all five settings, with a dot when the section has its own;
  - the Assistant's composer bar has **Fast on/off** and **Output** chips;
  - the top-right model's menu sets the values for every section.
- **The cost warning** ("Estimated ~$… exceeds your $… per-request warning") uses the section's own limit (0 = never).

## The Assistant's typing box
On desktop the Assistant section is a flex column and its two panes fill it, so the composer sits 8 px above the window's
bottom strip. Before, a fixed `calc(100vh − chrome)` height and 40 px of padding left about 74 px under it. Phones are
unchanged.

## Checks
`dev/pass51/GATES.md`, `dev/pass51/GATES-RUN.md`. New test: `dev/pass51/pw/p51.mjs`, run in Chromium and WebKit. It uses a
stand-in for OpenAI's API that answers with OpenAI's own error texts and streams Responses events, plus a generic provider
that refuses `max_tokens`.

## Not done
- **Gemini's thought summaries** (`include_thoughts` through its OpenAI-compatible endpoint) are not requested: the request
  shape could not be checked without a key. Gemini still gets the effort setting.
- **Anthropic's own fast output** is not offered: GlassBox reaches Anthropic through its OpenAI-compatible endpoint, which
  has no such switch.
