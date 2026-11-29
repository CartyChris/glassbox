# Handoff — pass 47 (29 Nov 2026): nothing off-screen, models on the device, the bridge on a phone, subscription sign-in

The requests: let Unkernel's Linux run the bridge so connectors that need it (the screenshot showed "Unreal Engine — editor
bridge", an MCP-over-stdio server) work; Chrome's built-in model everywhere it exists, mobile included if possible; sign in
to subscriptions (Codex, Anthropic, Grok Build, Kimi…); upload a .gguf and run it on iPhone/Android/tablets with WebGPU, as
large as possible; and make sure no UI or text can be scrolled off the screen (screenshots: Settings slid left with text cut
off, the Local runtimes rows squeezed into a sliver).

## Nothing scrolls off the screen (`p47x/layout47.css`, `layout47.js`)
- New check first: `pw/hscroll47.mjs` opens every page, clicks every sub-tab, opens every disclosure, and fails if the page or
  the document can be scrolled sideways, or if any box or line of text sticks out past the page's visible edge (except inside
  its own scroller). On the pass-46 build: 9 of 63 pages failed at 390 wide (WebKit). Now 0 of 63 at 375/390/430 (WebKit),
  375 (Chromium), 768 and 820 (tablets).
- Causes, in order of reach: `.btn,.chip{white-space:nowrap}` (a long label could only grow); grid columns blown wide by one
  unbroken path (`.bx-rows` → `minmax(0,1fr)`); flex rows whose label was squeezed by a 44-character error and a command (Local
  runtimes, `.ds-arow` now stacks); the webOS menu bar; and two WebKit quirks — a `<select>`'s longest option and a file input's
  inner width count as page width even though the box fits (`overflow:hidden` on both).
- `.view` cannot scroll sideways on phones, and `lay47Reset` (one passive capture listener) puts back a page that focus() or
  find-in-page slid anyway — the likely way Settings ended up shifted.

## Models on this device (`p47x/device47.js`)
- **Your .gguf**: Local → On this device → Add a .gguf file (or all parts of a split one; checked by the `GGUF` magic, not the
  name — iOS greys out unknown extensions in `accept`). Kept in OPFS (`createWritable`, or a worker with
  `createSyncAccessHandle` where only that exists), so it survives a reload. Run by wllama 3.13.0 (llama.cpp in wasm, WebGPU,
  compat build for Safari). Loading tries all layers on the GPU, then 16, then the CPU, then a smaller context
  (`gg47Tries`). `gg47Fit` gives an honest guess for this device and never refuses.
- **iOS Safari 27**: wllama's main build failed with "Memory64 is not enabled" and hung, because Safari creates a 64-bit
  `WebAssembly.Memory` yet cannot compile a module that uses one, and wllama only asks the first question.
  `gg47Mem64Agrees` compiles a 13-byte module; where the answers disagree, an i64 memory throws, wllama picks its compat build,
  and it works: in the iPhone Air simulator (iOS 27.0, real Safari) the 105 MB test model loaded in 0.6 s, answered "Hello!"
  in about 1 s, and survived a reload. (The simulator gives workers no GPU adapter, so that run was on the CPU.) A logged
  `Aborted(` now ends a load instead of waiting forever.
- **Chrome's built-in model** (`browser/gemini-nano`, the Prompt API): a row in every list where Chrome has it. Per Google's
  docs (Oct 2026) that is desktop Chrome 148+ only: not Chrome for Android or iOS, not Safari or Firefox — `bai47Support` says
  so in plain words. The download needs a tap (`bai47Get`, user activation). Conversation → `initialPrompts` + last question
  (`bai47Msgs`); streams joined either way Chrome sends them (`bai47Chunk`).
- The keyless router uses an on-device model only when it is ready, after every cloud model (score −3), and on its last hop or
  when the browser is offline — before this, the 8-hop cap was reached before the device model ever came up.

## The bridge inside Linux (`p47x/linux47.js`, bridge change)
- Unkernel → Start the bridge in Linux: the page writes `glassbox-bridge.mjs` (from this site, else GitHub) into the guest,
  starts it with the guest's node, and pairs with it at `http://glassbox-linux.invalid:8791` — a name no network answers;
  the page's `fetch` sends exactly that host to `vm.fetch()` in the guest. It is never saved as the user's bridge. Then
  stdio MCP servers, the proxy, files and the CLI models work with no computer. The image's `node` is a stand-in that
  downloads Node on first use (1–2 minutes, kept on the disk if "keep changes" is on); the status line says so.
- unkernel's public Wisp relay answers only pages on unkernel.dev and localhost (checked: 404 for this site), so on the live
  site Linux had no internet. `uk47Relay` uses Mercury Workshop's public relay (the Wisp protocol's authors) there.
- `glassbox` in Linux preferred the image's curl, a stand-in that cannot POST without the internet: real curl, then wget, then node.
- Bridge: `GLASSBOX_MCP_TIMEOUT_MS` (default 20 s); the Linux bridge sets 150 s, since `npx`/`uvx` fetch a server through a
  relay the first time. A connector card that needs a bridge now has a "Start the bridge in Linux" button.
- Honest limit, stated on the card: a connector that drives an app on a computer (Unreal, Blender, Godot) still needs that
  app reachable; Linux reaches the internet, not the local network (unless pointed at the user's own Wisp relay there).

## Subscription sign-in
- Grok Build (`@xai-official/grok`, `grok -p`) joins the CLIs. Each installed CLI gets **Sign in**, which runs its own login in a
  terminal: `codex login --device-auth`, `grok login --device-auth`, `/login` in Claude Code and Kimi Code, `/auth` in Qwen Code,
  `opencode auth login`, Gemini's Google sign-in (or a free API key if it insists on a browser inside Linux). Links and codes
  printed in the terminal become buttons above it (`uk47FindLinks`). GlassBox never sees or keeps the account, and does not
  reuse any vendor's OAuth client.

## Review (four reviewers; their notes salvaged after a usage limit stopped the verifiers, each finding re-checked by hand)
Fixed, each confirmed in the code first:
- **Privacy:** an on-device model that could not run (Nano not downloaded, a .gguf kept "for this visit only" after a reload)
  was handed to the cloud free router, though the card promises nothing leaves the device. Device models now answer on the
  device or say why; rows only list models that can still run; visit-only entries are forgotten after a reload.
- Router: the device penalty could push a slow device model below zero ("not now") for good. It is now applied last and
  floored at 0.01; offline, a model on localhost or on the device is preferred.
- .gguf storage: a split model added one part per pick replaced its earlier parts (now merged); a failed save left GBs of
  orphaned files (now removed, and storage is swept for files nothing lists); re-adding a kept file no longer rewrites it.
- .gguf runtime: long chats now trimmed to the context (`gg47Fit2`, retry with the last question on a context error); a
  crashed model is dropped instead of staying "loaded"; a model still loading is stopped when the page goes away; a page
  restored from the back/forward cache redraws.
- Linux bridge: a failed start no longer leaves an orphan bridge holding the port; an old bridge ending cannot stop a new
  one; its token is kept in memory, so it no longer replaces the Mac bridge's saved token; it never triggers the Mac key
  import; the page never hosts Linux shells through the bridge that runs in that Linux; one tab at a time hosts them
  (Web Locks), where two tabs used to take the stream from each other every 3 s.
- Bridge (pre-existing, found now): **DNS rebinding** — a site re-pointed at 127.0.0.1 is same-origin and sends no Origin,
  which the bridge read as "a program on this machine" (token from /pair, shell hosting). Outside remote mode the bridge
  now answers only Host names that mean this machine (`GLASSBOX_HOSTS` adds more), and hosting shells needs the token.
  Also: the attach key is owner-only and never followed through a symlink; `attach` tries every local bridge; a page that
  gives up stops the MCP server it started.
- Tests: four UI gates counted a page error caused by the owner's real Unsloth Studio on port 8888 (reached because the test
  page paired with the running bridge and imported its keys). Like the newer tests, they no longer touch local services.

## Found during the final gates: unkernel's mirror closed its doors
Between the morning and afternoon of 29 Nov, `mirror.unkernel.dev` started answering "Origin not allowed" (HTTP 403) to every
page except unkernel.dev and `localhost` — 127.0.0.1 and glassbox-jet.vercel.app included. That broke Linux on the live site
(pass 46 as shipped), not only the tests. GitHub's release downloads have no CORS headers, and unkernel's npm package does
not include the images. So GlassBox now serves Alpine itself: `unkernel/v0.2.0-261127-3b71fa5/alpine.erofs` (4 MB, the
release's sha256 checked, NOTICE beside it), chosen by `uk47DistroUrl` for any http(s) page the mirror refuses. Unkernel
reads it with Range requests (Vercel serves them; the tests answer them in a route). Debian (78 MB) stays on the mirror;
where the mirror refuses it, the tab says so and points to Alpine.
- Shell hosting now needs the bridge token, so a page that loaded after the bridge's 10-minute pairing window cannot host
  Linux shells for an attached terminal (like the bridge's other token-gated features); it stops retrying until it pairs.

## Checks (all on the shipped build)
See `dev/pass47/GATES.md`. New: `hscroll47.mjs` (above), `dev47.mjs` (a real GGUF added from disk, answering, kept across a
reload, in Chromium on WebGPU and WebKit — GPU in its own tab, since Playwright's WebKit crashes navigating away after wllama used
WebGPU; Nano through a stand-in: lists, history, download message, router's last resort), `uk47.mjs` (as a phone from the live
origin: bridge starts and pairs in Linux, a stdio MCP server and the real `@modelcontextprotocol/server-everything` via npx answer
through it, the proxy, internet through the open relay, sign-in links as buttons, `glassbox` offline), `wl47test.html`
(the standalone iOS Safari check above).

## Live (https://glassbox-jet.vercel.app, after the push of a39338f)
- The deployed file is byte-identical to the repo (sha256 8c6de7f0a9b3c207…); the Alpine image answers Range requests (206)
  with the long cache header; the deployed bridge has the Host guard.
- `uk47.mjs` against the live site, WebKit and Chromium: PASS — Linux boots from this site's own image, the bridge starts
  and pairs inside it, a real `npx` MCP server answers (17 tools), internet through the open relay.
- `dev47.mjs` against the live site, WebKit and Chromium: PASS — the GGUF loads under the live content-security policy,
  answers, is still there after a reload; the router falls back to the on-device model with the cloud unreachable.
  (The test now blocks service workers: Playwright's routes cannot see what the site's service worker fetches, so in WebKit
  the "cloud unreachable" step had still reached the gateway. It ignores the one error that setting itself causes.)

## Not done / not verifiable here
- Gemini Nano itself was not run (headless browsers do not ship it); the wiring was tested with a stand-in.
- No real iPhone GPU: the simulator has no WebGPU adapter in workers. If Safari ever shows "a problem occurred" when leaving a
  page whose model ran on the GPU, Run on → CPU only (the Local page says this on Safari-family browsers).
- Real sign-ins were not performed (they need the owner's accounts).
