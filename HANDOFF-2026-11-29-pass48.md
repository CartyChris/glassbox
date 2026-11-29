# Handoff — pass 48 (29 Nov 2026): long work on any model, Linux everywhere, honest local measurements

The requests:
- the owner's screenshots: a RED gauntlet (`search-and-spend` "unsound") and Ollama "truncates silently";
- Linux (Unkernel) as a place GlassBox tasks act, and WebOS running off Linux;
- the full, unmodified unkernel.dev desktop inside GlassBox, connected to it;
- every model, even 2B, at its best on long agentic work, with nothing lost;
- a health check-up in the ⋯ menu;
- dismissing one bottom-bar suggestion at a time.

## What the screenshots were
- **RED gauntlet:** `spendByFeature` gave each feature cost ÷ total cost. With Auto · free every call costs $0, so every
  share was 0 and "shares add up to 1" failed. Any profile whose log held only free calls went red; it went green again
  whenever a paid call or an empty log was in place, which is why a later run was 521/521. With no cost, a share is now a
  share of calls (`basis:'calls'`). Case `spend-on-free-calls` checks it; `gb48 g1` runs the whole gauntlet on a free-only log.
- **"truncates silently"** (ollama/minicpm5-heretic, Ollama 0.40.17), measured: the model thinks before answering, and the
  probe allowed 24 tokens. Every "lost" result was `finish_reason: length` with an empty answer, while the same prompts with
  512 tokens of room kept the passphrase at 1k–16k. Past its window (32768, set in the model) Ollama answers HTTP 400
  "request (N tokens) exceeds the available context size", which is no silent cut. The probe now gives room (1024, then
  4096), reads the reasoning too, and reports `refused` and `inconclusive` separately. Old results say "measure again".
  Real silent truncation gets **Give it a bigger window**, which calls `/api/create` with `parameters.num_ctx` (no weight
  copy, about a second), plus written manual steps. Ollama's OpenAI endpoint ignores `num_ctx` in every form, measured.

## Long work (`p48x/longrun48.js`)
Every model call except `auto/free` and the Linux CLIs goes through `lr48Run`:
- **Journal.** Content and reasoning are saved to IndexedDB as they stream, throttled to 400 ms. An answer that finishes is
  removed. One cut off by a stall, an error, a reload or a closed tab stays, and is listed under Local → Interrupted work
  with Continue, Copy and Discard. On start, anything still marked running is marked interrupted.
- **Fit the window (local and on-device models).** The window used is measured, then the server's limit, then the declared
  one. Over 90% of it, `compactLadder`'s free stages run first. If the conversation still overflows, `lr48Trim` keeps every
  system message and the newest request, and drops the oldest turns first.
- **Stall or break (local models).** After a stall, an empty answer or an error that came after text, the model is
  re-prompted with its own words and the task restated (`lr48Resume`), and the result is joined at the seam. Twice at most.

## Linux (`p48x/linux48.js`)
- **"Where it acts" → Linux (Unkernel):** `uk48ShellRun` asks the chosen model for one ```sh command or `DONE:` per step,
  runs it as `user` with a 90 s limit, and shows recent output verbatim and older steps as one line each.
  `uk48Risky` covers rm -r/-f, mkfs, dd, sudo, `curl|sh`, shutdown and similar; those wait for a confirm unless "allow"
  is ticked.
- **WebOS:** the Terminal runs in Linux when no bridge is connected (`linux <cmd>` always does). Linux and the Linux
  desktop are built-in desktop icons; the feature-window path stays off the icon list, as before.
- **Linux desktop tab:** unkernel.dev in an iframe, created only when asked for, with its own https address. It also opens
  in its own window for several CPUs. `?wisp=ws://127.0.0.1:<bridge>/wisp` is set when a local bridge has the relay.
  `https://unkernel.dev` was added to frame-src in both CSPs (`APP_CSP` and vercel.json).

## The bridge's Wisp relay (`glassbox-bridge.mjs`)
- WebSocket at `/wisp`, Wisp v1, no dependencies.
- **Who may connect:** Origin unkernel.dev or GlassBox origins only, addressed as this machine only (the pass-47 Host guard).
- **Where to:** destinations go through DNS, and private or loopback addresses are refused unless
  `POST /wisp/policy {lan:true}` (the "let it reach this computer" box).
- **`glassbox`:** the name goes to the page holding `GET /gb/host` (token-gated), which answers through `uk46Conn`.
- **Fixed while testing:** data sent right after CONNECT was dropped while the name was still resolving, and is now
  buffered. The page posted response pieces as parallel fetches that could arrive out of order (the first request failed
  1 run in 2); each connection is now one ordered chain. The pass-46 attach output had the same race and the same fix.

## Interface
- **Health check-up:** the ⋯ menu has `#gauntBtn` "Run the gauntlet", tooltip "System health check-up", placed between
  the project item and Fullscreen; it runs `gauntletQuickRun`.
- **Suggestions:** each one has its own ✕. Dismissals are keyed on surface, action and text with the numbers removed, so a
  changing count doesn't bring one back. "↺ N dismissed" restores them. Clicking a toast closes it.

## Second round (same day): the owner's minicpm5 screenshot, keyless web, the window, their own 3D models
- **A tool call nobody ran.** minicpm5 wrote `<function name="read_web_page"><param name="url">…</param></function>`, and
  `tc41Parse` only read JSON inside tags. `tc48Xml`/`tc48Params` (`p48x/ctx48.js`) read that form,
  `<invoke name><parameter name>`, Qwen's `<function=x><parameter=k>` (also inside `<tool_call>`), `<function=x>{json}` and
  the mangled form the same model wrote in the live test (`<function name="web_search(query">text</query>")`). Values
  follow the tool's schema (numbers, booleans, JSON), and only unbalanced brackets are trimmed, so `…/Foo_(bar)` survives.
- **Free web for every model (`p48x/web48.js`).** `web_search` uses DuckDuckGo's HTML results through Jina Reader (keyless,
  answers browsers), then Bing through the same reader, then Wikipedia's API. Redirect links are decoded (`uddg=`,
  Bing's `u=a1<base64>`) and ads are skipped. `read_web_page` caches the whole page (an LRU of 12) and hands it out in
  12k-character parts, each footer giving the next `start`. `find_in_page` greps the cached page with context and an
  offset to jump to. s.jina.ai needs a key and is not used. Clicking, forms and sign-ins still need a real browser:
  Connect → Playwright, through the bridge.
- **One context window (Local → "Context window for local models", default 32k, 8k–128k).** Ollama runs a model with its
  Modelfile's `num_ctx` or its own default (4k below 24 GB of VRAM), and its OpenAI endpoint ignores any size sent.
  `ctx48Ensure` reads `/api/show`. When the model's window is smaller than the setting (capped at what the model
  declares), it makes `name:ctxNk` through `/api/create` (parameters only) and uses it. It talks to `settings.ollama`, the
  address chat uses. `ctx48Known` drops what the pre-48 probe measured, so "lost at 2000" never shrinks a window, in
  `lr48Run` and in the preflight. The in-browser GGUF default rose from 4k to 8k, with 32k offered.
- **Own 3D models.** The live CSP had `connect-src * wss: https:`, and `*` never matches `blob:` or `data:`. So every model
  chosen from disk failed: the editor read a `data:` URL ("Failed to fetch") and PlayCanvas a `blob:` one ("Network
  error"), and three.js reads a GLB's embedded textures as `blob:` too. Both CSPs now allow `blob: data:` for connect.
  The editor also takes the file's bytes and parses them in the frame (no fetch). It handles .glb/.gltf (with Draco and
  Meshopt decoders), .obj, .fbx and .stl, which it listed before but could not load. It takes many files at once (up to
  600 MB each) and stands each import on the ground beside the last, then frames them all. Kimi's models are fully
  metallic PBR and rendered black with nothing to reflect, so the editor scene now has three's `RoomEnvironment`.
  Exports leave it out. PlayCanvas is told the file name, so a `blob:` address is parsed as GLB.

## Checks
See `dev/pass48/GATES.md` (gates with evidence) and `dev/pass48/GATES-RUN.md`. The new end-to-end test is
`dev/pass48/pw/gb48.mjs` g1–g13:
- g2 measured the real minicpm5 model;
- g5 booted unkernel's own `wispBackend` against the bridge, the path the site uses for `?wisp=`, and loaded the real
  unkernel.dev in the frame;
- g6 used a fake local server that stalls, overflows and is interrupted by a reload.
- g10 runs the screenshot's exact call through the Assistant on a fake local model; g11 is the live web plus the real
  minicpm5, which searched, read and answered with the right address;
- g12 uses a fake Ollama for the variants and checks that the real model (already 32k) is left alone;
- g13 loads the owner's six Kimi models under the live CSP (set `GB48_GLB_DIR`; they are not in the repo). With the old CSP
  (`GB48_VERCEL_JSON`) and the old build it fails as the screenshots did.
- Live after the push: g13 PASS; g10 PASS with `GB48_LNA=1`. Without it, headless Chrome never reaches 127.0.0.1 from the
  https site, because local network access is a permission a person grants once.

## Not done / not verifiable here
- I could not type into the cross-origin unkernel.dev frame from the test. Its path to `http://glassbox` was proven with the
  same SDK and relay it uses, not by driving its own terminal.
- Chrome asks for local-network permission when a public page (unkernel.dev) reaches 127.0.0.1, and the person must allow
  it. Safari may refuse `ws://127.0.0.1` from an https page; the relay then cannot be used there.
