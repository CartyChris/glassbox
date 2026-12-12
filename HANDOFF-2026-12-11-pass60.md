# Handoff — pass 60 (2026-12-11)

Base: GlassBox59.html (pass 59 as shipped) → `apply60.py` + `p60x/` → GlassBox.html (index.html is a byte copy).
Source of the pass: `dev/pass60/` (apply60.py, p60x/, the pw tests, GATES.md, GATES-RUN.md).

## 1. Readable text in every theme and background
- **Cause:** one theme token. The generated light themes (Paper, Sepia, Snow…) set `--ink3` at 52 % lightness, which is
  2.9:1 on their own paper. The contrast sweep counted 15,802 runs below 3:1 across 48 theme × background combinations
  and 70 tabs. Almost all of them came from that token.
- **Fix:** `ct60Apply()` runs at the end of `applyUI`.
  - It measures each text token (`--ink`, `--ink2`, `--ink3`, `--acc`, the status colours) against the theme's own
    surfaces (`--bg`, `--bg2`, `--panel`, `--panel2`).
  - It changes only lightness, and only when a token is short of target: 7:1 for `--ink`, 4.5:1 for `--ink2`, `--ink3`
    and `--acc`, 3:1 for the rest. Hue and saturation are kept.
  - A readable theme is never touched.
  - It is cached per theme/fx/tokens key, so tab switches cost nothing.
  - `UI.readable=false` turns it off; there is no UI for that.
- **Specific spots:**
  - The Generative UI raw-output pane (the reported screenshot). The light/glass `.card` rule painted it white under
    pale code. `.card.gu-code` now stays dark in every theme, and so do its buttons.
  - The favourites star in light themes.
  - Opacity-dimmed setup rows and skill metadata.
  - The `+` tab button.
  - The empty unkernel terminal.
- **The Living background** is a WebGL canvas, and it was always dark, so in light themes dark text sat on it. The shader
  now paints the theme's `--bg` with soft accent shading when `data-theme="light"` (uniforms `k` and `L`). Dark themes
  are unchanged.
- **Audit:** `pw/contrast60.mjs`.
  - It walks real text nodes and composites the backgrounds of every ancestor.
  - It judges an empty code pane by its own colour (the "latent" check).
  - It photographs the Living canvas with the page hidden, so the real colour under the text is known.
  - It disables transitions, so colours are judged settled, not mid-theme-switch.
  - It skips colour emoji, disabled controls, design-audit samples and toasts that are mid-fade.

## 2. Local models (Ollama and other local runtimes): no caps unless set
Measured against `pw/ollama60.mjs`, a stand-in Ollama. It refuses page origins like OLLAMA_ORIGINS does, loads models
slowly, keeps a prefix cache and records request bodies. No real model over 9B was run.

- **Default caps removed.** Each cut-off came from a limit written for paid cloud calls:
  - `SAMPLING_PROFILES.ollama` set `max_tokens:4096` and overrode the model's Modelfile sampling (temperature 0.7,
    top_p 0.92, repeat_penalty 1.1). Now Ollama gets nothing, and the model's own settings apply.
  - mlx gets `max_tokens:32768`, because mlx-lm otherwise stops at 512.
  - `lc60Cap` drops a caller's budget cap of 1,500 or more on a local route. A short format cap is kept: a title, a
    verdict, a JSON plan. A cap set in Local → "Limits for local models" (`LOCALCFG.outCap`) wins.
  - No silence or total time limit applies to local calls. `lc60Time`, `LOCALCFG.timeCap`; a caller's explicit timeout
    still applies.
  - The stall watchdog only judges a stream that has started. Its default is now 0, and a stored 45 is migrated once
    (`LOCALCFG.m60`).
  - The native tool path (`nt41Turn`) on a local model is now streamed through `streamComplete` (`nt60Complete`).
    Before, it was a non-streaming request with a fixed 180 s total limit.
- **Unreachable Ollama.** `withFallback` → `lc60Reach`:
  - A "Failed to fetch" on a local model is probed. The result is cors (running but refusing this site) or down.
  - The message names the fix: OLLAMA_ORIGINS via Local → Ollama, or `ollama serve`.
  - It no longer falls back to another model on the same local server (`lc60SameServer`). That would load a second large
    model and evict the one chosen, for the same weights. A cloud fallback still runs.
- **Prompt cache.** `asstSystem(true)` splits what is the same every turn from what was picked for this message (skills,
  brain notes, tool picks, harness notes):
  - For local models, `lc60Stable` puts the picked part at the top of the newest user message.
  - The native tool list for a local chat is frozen per chat (`chat.nt60`). Only a new top-3 pick is appended.
  - Measured with questions that pick different skills: pass 59 reused 1 % of turn 2 (full re-read); pass 60 reuses 85–88 %.
- **Long tasks:**
  - Agent runs on a local model get `LOCALCFG.agentSteps` (default 40, max 100) instead of 12–30. Repeat and stuck
    detection still apply.
  - Observations are kept whole while conversation memory is on; memory condenses when the window is full.
  - An 18-step task: pass 59 stopped at the step limit; pass 60 submitted, with 88 % average prompt reuse (worst step 69 %).
  - Masking observations in batches of 8 was tried and measured no better (84 %), so it was removed.
- **While waiting:**
  - `lc60Watch` shows "Loading the model into memory · Ns" or "Reading your message (≈N tokens) · Ns" under the
    message until the first token, from `/api/ps`. Only the Assistant opts in (`opts.onWait`).
  - `lc60Keep` sends an empty `/api/generate` with `keep_alive` (default 30m, Local → Keep loaded):
    - when the person types to a local model that is not loaded;
    - after each answer.
  - It does not touch the prompt cache.
- **ctx48 variants keep their tag:** `qwen4…:loop3` → `qwen4…:loop3-ctx32k`. Two tags no longer share, and overwrite, one
  `:ctx32k` variant, so the loop-file variant is never replaced by another tag's.

## Open items
- **Real-model check.** Confirm `cached n_tokens` in the Ollama log on a real ≤9B model (minicpm) after two chat turns
  that pick different skills. Expect a high number. Not run this pass: the stand-in measures the same prefix rule.
- **The 1,500-token line in `lc60Cap`** is a heuristic that separates format caps from budget caps. A feature that needs
  a big hard cap on a local model needs a per-call flag.
- **The Living shader in light themes** is new. Its look was checked on the home tab (screenshot), not on every tab.
