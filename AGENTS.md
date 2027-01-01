# Working on Glassbox Jet (for coding agents and people)

**Start with `MANUAL.md`.** It covers the doors every feature goes through, what cannot change without a migration, recipes
for tabs, tools, plugin events, settings, skills and kernels, the verification ladder, shipping and the known traps. This file
keeps the detailed rules pass by pass. `node tools/check-manual.mjs` proves the manual still matches the code, and
`bash tools/devtree.sh` makes every `dev/pass*/pw` check runnable from a fresh clone.

One file is the app: `GlassBox.html` (`index.html` is a byte-identical copy). No build step ships it — the page is the build.

## Change it
- Edit with unique, asserted anchors (see `dev/pass36/apply36.py`): a replace that matches 0 or 2 places must fail, never guess.
- New code goes in as whole functions; export what tests need on `window.__gb` (the export object near the end of the script).
- Never put a key, token or personal value in the file. Keys live in the user's browser or `~/.glassbox/keys.json` (bridge).

## Verify (all must pass before a commit)
1. `python3 check.py` — parse, duplicate declarations/ids, empty catches around saves, plus `gb-lint.mjs` (ESLint 9 in
   `~/.cache/glassbox-lint`) for undeclared names, duplicate keys and TDZ reads.
2. `node tools/run-gauntlet.mjs GlassBox.html --json` and again with `--mobile` — the in-page regression gauntlet.
   Every case has a fixture AND an anti-fixture; a new feature adds one case and one sabotage (`GAUNTLET_SABOTAGE`).
3. Layout: `node dev/pass36/pw/crawl.mjs <url> chromium 375,420,768,1440` (and `webkit`) — every tab, no overflow, no errors.
4. `python3 check.py --stamp` before deploying (APP_BUILD drives the PWA update prompt).

## Shape of the UI (pass 36)
- Design tokens and components: `<style id="ds36">` — calm buttons (`.btn` = the one primary, `.btn.small` tinted,
  `.btn.ghost` neutral), sentence-case headings, AA contrast checked by the `text-contrast-aa` case.
- Navigation: `shellApply36()` — sidebar at ≥900px, five-item dock + "All" sheet below. Both reuse the same `.tab` buttons.
- Search: ⌘K palette covers tabs, sections, settings and content.
- Specs tab (`specs36`, IndexedDB): constitution → spec → plan → tasks with a computed ready queue; `specReady` is the rule.
- Agent tools: register in `toolCatalog()`, execute in `toolInvoke()` — never a side path around the tool gate.
- Local servers (pass 37): never declare `targetAddressSpace:'local'` for 127.0.0.1 — Chrome fails the request. Use `localFetchOpts(url)`.
- System One harness edits go through `s1PatchGate37` (frozen checks in code, loosening needs a person). Never write S1MOD directly.
- `api/terminal.mjs` is the cloud terminal (Node, @vercel/sandbox). Off unless GLASSBOX_TERMINAL_CODE is set. Test: `node dev/pass38/terminal-test.mjs`.
- S1 recall functions are shared with `glassbox-memory.mjs` — regenerate it with `dev/pass38/dev38-memory.py`, never edit its generated block.
- `api/` holds the hosted gateway (Vercel Edge). Its allowlist is the only thing it forwards to; test: `node dev/pass37/gateway-test.mjs`.
- Phone navigation (pass 39, `nav.js` in dev/pass39): the dock is FOUR HUBS + All from `hub39Slots()`. Every switched-on
  section must be in exactly one hub (`hub39Auto`/`hub39Complete`, cases `hub-tabs-hold-everything`, `hub-custom-stays-complete`).
  Phone layout (`HUB39.mode`: tabs|classic) is separate from the desktop `UI.tabPos` — read it through `navPos39()`.
- No emoji in the interface: `emo39.js` swaps them for Lucide icons at the DOM (MutationObserver, before paint). Do not add an
  emoji to `EMO39_SKIP` zones' chrome; new emoji need an entry in `dev/pass39/p39/emomap.py` (regenerate emo-data.js).
- Phone layout check: `node dev/pass39/pw/overlap39.mjs <url>` (and `ENG=chromium … 375 812`) must report TOTAL 0.
- Chat (pass 40, dev/pass40): every Assistant turn renders through `turn40HTML` (all modes — chat, bots, MoA, cascade,
  scouts, playbooks, harnesses). A turn records `t0/t1`, `th0/th1`, `meta` (`turn40Meta` + `turn40Merge` per tool round,
  `turn40Estimate` when a provider sends no usage — shown with ≈) and full tool records `{name,status,args,result,ms}`.
  Answers are Markdown via `md40` (escape first; http(s) links only). Open/closed UI state lives in `T40` WeakMaps.
- Tools (pass 41, dev/pass41): every loop parses calls with `tc41Parse` (block, <tool_call>, gpt-oss harmony, fenced/bare JSON,
  name(args)), resolves names with `tc41Resolve`, shapes args with `tc41Coerce` (inside toolInvoke) and lists tools with
  `tc41Block`. Native tool_calls a model streams unasked are converted in streamChat's finish (`tc41FromNative`).
  API connectors are CONNECTORS of kind `api` (`api41*`): host-locked, read-only and ask-first by default.
  `delegate` (orch41) has depth 1. Agent mode = `swe41Run`; the self-improvement loop (`evolve41`) edits only the H41
  harness — never the core protocol, tasks, verifiers or gate. E2E: start dev/pass41/pw/servers.mjs, run e2e41.mjs.

- Pass 42 (dev/pass42; `node dev/pass42/pw/gates42.mjs <gate>` runs any one check):
  - Tool approvals live in ONE place: `trust42(spec,args)` inside `toolInvoke`. A new tool source must be classed in
    `trustKind42` (unknown = change = asks). Never add a `confirm()` or a side path.
  - Streaming renders in place (`streamPatch42`/`morph42`); `stream42.mjs` checks every frame equals a fresh render. If you
    change `turn40HTML`, run it. Markdown for messages goes through `md42(m)` (cached), not `md40` directly.
  - Read layout once: mark, measure, then edit (see `clamp36`). A loop that reads `scrollHeight` after each write is a
    forced layout per item. Check with `node dev/pass42/pw/cost42.mjs <url> <tab>` (layoutCount should be small).
  - Native code: only `native/rust/simjoin` ships. Rule in `native/LEDGER.md`: ≥3× on the path people use AND identical
    output, measured by `nat42.mjs`, with the JavaScript kept as reference and fallback. After changing it run
    `bash native/build.sh` in the dev tree, rebuild the page, then `bash native/build.sh --verify`.
  - Self-upgrade: `upGate42` (panel/theme/skill/agent rule) and `coreGate42` + `coreVerdict42` (the app's own source, on
    a copy judged against an untouched copy in the same sandbox) are the gates. `coreProtected42` lists what no model
    edit may touch — the gauntlet, these gates, `trust*`, `app42Safe`, the CSP. Add new gates to that list.
  - Local models (`upIsLocal42`) are additions-only everywhere in Upgrade; ask Ollama for `reasoning:{effort:'none'}`
    when you need an answer rather than a think.
  - Nod is reached only through the bridge `/proxy` (`nodCall42`); `nodReq42` builds the request and refuses non-API paths.
  - Performance claims are old-vs-new back to back (`ab42.mjs`), never one absolute run — this machine swings ±30%.

- Pass 43 (dev/pass43): the phone tab bar.
  - Never let the page itself scroll or bounce: views scroll (`overscroll-behavior-y:contain`), `html,body` are `none`.
    Fixed chrome on iOS moves with a page bounce.
  - Anything that runs on `resize` / `visualViewport` resize writes only on change (`attr43`). Check:
    `node dev/pass43/pw/iosprobe.mjs <url>` — it must PASS (and it FAILS on the pass-42 build, so it can).
  - Never call `scrollIntoView` on navigation chrome: on iOS it can scroll the page; scroll the row itself.
  - Do not put `user-select:none` on a container that holds a text field: iOS will not type into it.
  - Tab-bar edits go through the pure `hub43*` functions and `hub39Complete`; every switched-on section must stay in
    exactly one tab (`bar43.mjs` checks it after every step). `hub39Visible` drops non-sections (the ＋ button has no id).
  - Tabs: 2–5 (`HUB43_MIN`/`HUB43_MAX`). A hub icon is an ICONS36 key or `l:<IC40 key>`; render with `hub39Ic`.
  - Any CSS or layout change after the layout audit ran means the audit runs again before shipping
    (`node dev/pass39/pw/overlap39.mjs <url> 440` and `ENG=chromium … 375`, both TOTAL 0). Pass 42 shipped 20 failures this way.
  - No `content-visibility:auto` on phone pages: its stand-in heights make the page jump while scrolling.

- Pass 44 (dev/pass44): a steady phone app.
  - Never size the page from `innerHeight`/`visualViewport`: iOS chooses those from the page's height. Home Screen fit is CSS (`ds44`).
  - Text is folded in the observer microtask, before paint, never on a timer. Opened descriptions/sections survive a redraw.
  - Write only what changed (`attr43`, `css44`, `text44`). Nothing above `#main` may change height while a page is open (`agentSlot44`).
  - Off-screen frames stop (`frameVisible44`); a `storage` listener never calls `go()` unfiltered (`storageMatters44`).
  - Check: `node dev/pass44/pw/steady44.mjs <url>` must PASS. Headless WebKit does not have iOS's viewport rule; the script emulates it,
    and the installed app on an iPhone simulator is the real check (`dev/pass44/p44/simsrv.mjs`).

- Pass 45 (dev/pass45): the keyless auto-router (`auto/free`, `kl45*`).
  - Every model call passes `streamChat`; `auto/free` and any model that cannot run go to `kl45Run`. New direct paths to a
    model (like `ntComplete`) must check `modelRunnable` first, or a no-key user gets an error card.
  - Never ship a free model list as truth: `kl45Sync` reads each provider's `/models`; `kl45Verdict` reads the HTTP status
    before the wording (an LLM7 429 mentions "API key"). Removed models are skipped for a day, rate-limited ones as long as asked.
  - Check: `BRIDGE=1 node dev/pass45/pw/kl45.mjs <url>` with the bridge running (real calls, hand-offs, continuation).
  - The free tiers are shared per network: a long test session can use up OVH/LLM7 for an hour. Test hand-offs with scripted
    replies, real answers with few calls.

- Pass 46 (dev/pass46): Unkernel (`uk46*`) and Agent Skills (`as46*`).
  - Linux needs JSPI (`WebAssembly.Suspending`); `uk46Support` says why not. The SDK and distros are pinned (`UK46_VER`).
  - The guest reaches GlassBox only as `http://glassbox` (`UK46_IP`, TEST-NET-2) through the custom net backend `uk46Net` and
    the one-request HTTP server `uk46Conn`; `uk46Api` is the whole surface. Do not use unkernel's `fetchRoutes` (GET/HEAD only).
    Anything that changes something goes through `toolInvoke` and its trust gate, like every other tool call.
  - A CLI in Linux is a model `unkernel/<cli>` (`UK46_MODELS` joins `CATALOG`, `streamChat` routes it to `uk46CliChat`).
  - Attach: bridge `/uk/*`. One attach key per machine, `~/.glassbox/attach-key` (0600), reused by every bridge that starts
    (a second bridge used to replace it and lock the first one's terminals out).
  - Skills are Agent Skills folders: `as46Parse`/`as46Validate` hold the spec; the model gets the catalog in `load_skill`'s
    description, the body when it loads one, other files through `read_skill_file`.
  - Check: `node dev/pass46/pw/uk46.mjs <url> chromium` and `… webkit`, with the bridge running (real kernel, real network).

- Pass 47 (dev/pass47): layout (`ds47`, `lay47*`), on-device models (`bai47*`, `gg47*`, `dev47*`), the Linux bridge (`uk47*`).
  - Phones: `.view` never scrolls sideways (`ds47`; `lay47Reset` puts back a programmatic slide). `.btn,.chip` may wrap there.
    A grid column is `minmax(auto,1fr)`: one unbroken path widens the page — use `minmax(0,1fr)`. WebKit counts a `<select>`'s
    longest option and a file input's inner width as page width (`overflow:hidden` on them). Check:
    `node dev/pass47/pw/hscroll47.mjs <url> webkit 375|390|430` and `… chromium 375`, all PASS (every page, sub-tab, disclosure).
  - On-device models are `browser/gemini-nano` and `gguf/<name>` rows in `DEV47_MODELS`; `streamChat` routes them, the router
    uses one only when ready (`dev47Ready`) and last (score −3, and the final hop). Hooks that may run before the module loads
    use literals and `dev47CanRun`/`uk47On`, never the module's `const`s (TDZ).
  - wllama is pinned (`GG47_VER`). iOS Safari 27 builds a 64-bit `WebAssembly.Memory` but cannot compile one; `gg47Mem64Agrees`
    makes the two answers agree so wllama picks its compat build — without it the load hangs on iPhone. A logged `Aborted(`
    ends a load attempt. Playwright's WebKit crashes navigating away after wllama used WebGPU; the test runs the GPU in a tab it
    closes. Check: `node dev/pass47/pw/dev47.mjs <url> chromium|webkit` (a real 105 MB GGUF; Nano through a stand-in).
  - The Linux bridge's address (`glassbox-linux.invalid`) is answered by the page through `vm.fetch`; it is never saved as the
    user's bridge. unkernel's public relay answers only unkernel.dev and localhost pages; elsewhere `uk47Relay` picks Mercury
    Workshop's. The image's `node` is a stand-in that downloads Node on first use (≈1–2 min). Check:
    `node dev/pass47/pw/uk47.mjs <url> chromium|webkit` (as a phone, from the live origin, with a real npx MCP server).
  - Linux's Alpine image is served by this site (`unkernel/<UK46_VER tag>/alpine.erofs`, `uk47DistroUrl`): unkernel's mirror
    answers only unkernel.dev and localhost. Bump the image with `UK46_VER` and check its sha256 against the release.
  - Subscriptions: only the CLIs' own logins (`UK47_LOGIN`). Never reuse another app's OAuth client.
  - A device model (`browser/`, `gguf/`) is never routed to the cloud router — the person chose it to keep text on the device.
  - Bridge: outside remote mode only Host 127.0.0.1/localhost/[::1] (+`GLASSBOX_HOSTS`) is answered (DNS rebinding); `/uk/host*`
    need the token. The Linux bridge's token is never stored as `bridgeToken`.
  - Tests never touch services on this machine: block the local ports with `ctx.route` (a real Unsloth Studio on 8888 makes
    WebKit report a page error once the test page pairs with a running bridge and imports its keys).

- Pass 73 (dev/pass73; one folder per area in `areas/`, each with `it.cjs`): work that survives, and the joins between areas.
  - Long lists (`SPILL54.keys`) live in IndexedDB under a key per project (`spillAt71`). Never move or copy them by hand on a project switch. Nothing may be
    written over a list that could not be read. Limits come from `keepMax71`.
  - Studio: call `wsSave()` after any change to `WS.files` from outside the editor; that is what makes a version in History (`sv71Note`). Several files into one
    page go through `inline71`, never a string replace (a `$&` in code is changed by one).
  - A broken model call keeps its words and its cost: `holdPartial71`, `carry71`, `cost71Lost`. The person sees one Continue, on the message. Do not add another.
  - Every model call is in `FLIGHT71` (Stop everything, keep the screen on, the spending limit). A new way to call a model must be too.
  - A chat's turn keeps its own model and its own Stop (`CH_RUN71`). Never read the model of the chat on screen for work in the background.
  - "Send to" destinations return the selector of what received it, and `goTo(view,sel,why,true)` does not draw the page again.
  - New data a person can lose goes in `BACKUP71` or `BODY71`, or the backup's promise is broken. Nothing that can hold a key goes in.
  - Downloads: `downloadText(name, text, type)`.
  - WebOS text uses the two solid inks of its surface, never opacity. Its own contrast check is `areas/webos/aud71.js`.
  - The 3D Editor draws on change: a new command that alters the picture must wake it.
  - Checks: `pw/preserve73.cjs` (nothing missing), `pw/upgrade73.cjs` (a full profile forward, back, forward).
- Pass 72 (dev/pass72, holds pass 63 too): pictures in every mode (`ids59` on a chat message → `att63` → `att63Wire` at the model
  door), MagicPath renewal (`mp63*`, store key `gb.mp63`), reference pictures for Juice-1 (`LD63`, `juice63Body`), and the fixes the
  review of 63 + 71 found.
  - A model that answers on this device (`onDev72`: `gguf/…`, `browser/gemini-nano`) is never swapped, and is given no backup, unless
    the person listed one. New code that picks "another model" must ask `onDev72` first. Whether a chat is kept here is
    `att63Kept(mode, team, cfg)`; do not judge it from `cfg.model` alone (Scouts and teams use other models).
  - Anything that builds a new request from chat history keeps the picture ids: `Object.assign(att63(m), {content})`. ids59 and
    told59 never reach a provider (`att63Wire` removes them).
  - Save one connector's token with `mp63Put`, never `saveConnectors()` from a background job: another tab's list is newer.
  - The version on screen in Live design is `ld63Cur()`, not `LD59V[0]`.
  - Only the page colour says whether a theme is light or dark (`tk71Dark`); a word colour alone is a choice.
  - A gauntlet case without `antiWhat`/`anti` is rejected, not run. `gs62.mjs` prints `rejected`; check that it is empty.
  - Check: `node dev/pass72/pw/p72.mjs <url> [webkit]` (every fault the review found) and `p63.mjs`; themes: `aud72.mjs <page> 0/6`.
- Pass 71 (dev/pass71): a theme keeps both halves (`tk71*`, `LOOK71`, `keep71`, `chrome71`), Light / Dark / Auto in Customise, and
  "Check that every page is readable" (`read71*`).
  - Stored colours never change when the mode does: `tk71Now()` answers with their counterpart. Read a colour through it, not
    `UI.tokens`. A picker edit goes through `tk71Edit`.
- Pass 62 (dev/pass62): Linux CLIs as WebOS windows (`cli62*`), desktop selection and menus (`wos62*`), phone pass (`ui62*`, `zoom62*`).
  - Alpine (all the live site can serve) has no `npm` package: install lines come from `cli62Line`. `claude`, `node`, `npm` and
    `opencode` are installer links into `/usr/lib/kw`, so `command -v` proves nothing; resolve with `readlink -f` first.
  - Test Linux at `http://localhost:…`, never 127.0.0.1. Two windows can ask for Linux at once: wait while `UK.busy`.
  - The viewport is locked only in the installed app (`zoom62Meta`, set before first paint); a browser tab always zooms.
  - `.more36` has a bigger tap area on phones; its bottom margin must stay 0 or it covers the control below (layout gate).
  - CLI builds are 130-160 MB and the hosted page's Linux relay moves about 0.3 MB/s, so `cli62Pull` fetches them from npm in the
    page, checks npm's SHA-512 and hands them over through `/mnt/glassbox`. The terminal install stays as the fallback.
  - The WebOS Browser (`bw62*`): guest curl, one redirect at a time, each hop through `bw62Allowed` (public sites and this Linux's
    own localhost only). Pages go in an opaque `srcdoc` frame with a nonce CSP; site scripts never run. Never add
    `allow-same-origin`, and do not loosen `frame-src` in vercel.json for it.
  - A menu's Escape must stop there (`wos62Menu`), or it also closes the window behind it.
  - Build: `dev/pass62/apply62.py`; checks: `pw/{cli62,wos62,fix62,zoom62,web62,rev62}.mjs`; phone audit: `pw/audit62.mjs`, `AUDIT-62.md`.

- Pass 61 (dev/pass61): Mac apps, iPhone apps and folders as attachments (`att61*`), read and never run.
  - A picked `.app` arrives as `Name.app.zip` (Chrome and Safari zip packages); read it from the zip index
    (`att61ZipIndex`), never `lxUnzip` the whole file. Only Info.plist, 4 KB of the executable and an Electron
    `package.json` are inflated.
  - Local calls keep only a probe's cap (≤16 tokens); the loop guard also watches thinking, and `lr48Run` never re-sends
    a stream the guard stopped.

- Pass 60 (dev/pass60): readable text in every theme (`ct60*`, `UI.readable`), local models uncapped and kept warm
  (`lc60*`, `nt60Complete`, LOCALCFG `outCap`, `timeCap`, `keepAlive`, `warm`, `agentSteps`, `m60`; chat key `nt60`).
  - Colour fixes go through `ct60Apply` (end of `applyUI`), not per element. Check with `pw/contrast60.mjs` (0 runs below 3:1).
  - Never test a local model over 9B: use `pw/ollama60.mjs`, the stand-in Ollama, through `pw/pl60.mjs`.
  - A local call gets no output cap, no silence limit and no total limit unless Local sets one; a cap under 1,500 that
    a feature asked for is a format and is kept (`lc60Cap`).
  - For local models, the picked parts of the Assistant prompt go into the newest user message (`asstSystem(true)`,
    `lc60Stable`), so the opening never changes. Do not put anything per-message back into the system prompt.
  - Never fall back from a local model to another model on the same local server (`lc60SameServer`).

- Pass 59 (dev/pass59): conversation memory (`cx59*`, store key `cx59`), Auto · smart (`sr59*`), Flows in parallel with retry,
  backup model and resume (`flow59*`); phones (`layout59*`, `hold59*`, `edge59*`, `col59*`, `kb59`), attachments (`att59*`,
  IndexedDB `att59:<id>`), live design + Juice-1 (`ld59*`, `juice59`, store keys `ld59`, `juice59key`), MagicPath OAuth (`mp59*`,
  sessionStorage `mp59`), Sculta (`sc59*`, tool `sculta_build`, source `sculta`).
  - A chat with a local model never reaches a cloud helper unless `CX59.cloudForLocal` is on; keep that test green.
  - Gauntlet cases are synchronous; async work belongs in `pw/` tests.
  - Juice-1 has no CORS and no stream: call it through the gateway (`api/proxy.mjs` HOSTS) or the bridge, and label the replay.
  - Sculta is GPL: load it at runtime at the pinned version and checksums (`SC59`), in an opaque frame; never inline it.
  - Hold/drag: select `button[data-sub39]` (the root element also carries `data-sub39`); while a hold is pending the native
    `contextmenu` is swallowed.

- Pass 58 (dev/pass58): Favorites (`fav58*`, `UI.favs`), pets (`pet58*`, store key `pets58`), Replay looks and story
  (`replay58*`, store key `replay58`).
  - Favourite buttons never carry `data-view` (they use `data-fav58` and `data-tabaction="fav"`); anything that walks the
    tabs must select `.tab[data-view]`.
  - A described pet or look is only ever data, cleaned by `pet58Clean` / `replay58ThemeClean`; never draw or eval
    model-written code in the replay.
  - Internal self-checks that call a model pass `_hub53skip:1`, or they become runs in Replay and make the pet react.
  - Pets animate from one timer (`pet58Tick`) that stops when no pet canvas is visible or the page is hidden; keep it that
    way (steady44 checks nothing draws off screen).
- Pass 57 (dev/pass57): updates (`upd57*`, store key `gb.upd57`), the fixer's clean-copy check (`gfx57Env`,
  `gfx57Recheck`, verdict states `environment` and `no-bug`), tab drag (`drag57*`, `tabDropTarget(nav,held,x,y)`), and
  resizable panes (`pane57*`, store key `pane57`).
  - `pwaCheckUpdate` asks for the page's OWN address (`upd57SelfUrl`); never compare with another file. "Update to latest"
    (`upd57Apply`) escalates: reload → clear this app's worker and caches → stop and explain (`upd57Plan`).
  - While the self-test runs (`SPILL54.hold`), `spill54Set` still writes only the head to localStorage.
  - Hit-testing cases use `elementsFromPoint`, so an overlay over a control is not the control ignoring taps.
  - `gfx54Fix` evaluates an untouched copy first; cases that pass there are never sent to a model.
  - Drop targets are chosen in 2-D and within the tab's own section; the slot comes from layout positions (`offsetTop/Left`)
    so slide animations never make it jitter; the release point always decides the slot.
  - `pane57Attach(box,key,{a,fixed,gaps,stack,first,card,body})`: column widths are `calc()` of the container, so the page
    re-flows without measuring; `stack` is the same breakpoint as the CSS that stacks the panes.
- Pass 56 (dev/pass56): WebOS (`wos56*`, `WOS56_*`, `play56Doc`) and the Claude Artifact build (`make_artifact56.py`,
  `p56x/art56-head.html`).
  - `wosRender` builds the desktop shell once, then writes only what changed; windows are reconciled by id (`wos56Wins`),
    and a window's body is rebuilt only when `wosWinBody` returns different HTML. Never set `#wos-root` innerHTML again:
    that tore down every running app and game whenever any window opened, closed, minimised or snapped.
  - App frames are filled once (`dataset.filled`). Minimised windows are hidden, not removed.
  - Every frame that can show an app or a game has `allow-pointer-lock`; documents pass through `play56Doc` (raw mouse via
    `unadjustedMovement`, falling back to a plain lock). `safeSrcdoc54` applies it too.
  - `openSandboxed` opens a `noopener` blob window on desktops: its own process. The old `about:blank` popup ran on this
    page's thread, which made mouse-look in a popped-out game choppy (measured: input every 35 ms instead of every frame).
    A popped-out WebOS app is paused on the desktop (`w.popped`).
  - Root state attributes are `data-wglassy` and `data-wgstyle`; controls use `data-w56*` (see the comment in `wosInit`
    about controls that share a name with a root attribute).
  - The Artifact build: an artifact's frame refuses `confirm`, `prompt`, `alert` and page-started downloads, so
    `art56-head.html` turns them into a repeat-to-confirm bar, an in-page box, a bar, and the `downloads` capability.
- Pass 55 (dev/pass55): Claude on your plan (`cs55*`, models `claudeai/<api id>`, only where `window.claude.use` exists),
  Ultracode (`uc55Run`, `uc55Call`, `UC55`, OUT51 key `ultra`), skills that attach themselves (`SEED_SKILLS_7`, `SK55_AUTO`,
  `sk55Auto`, `sk55Held`), corrected 3D MCP presets and new `LANG52` targets.
  - `cs55Chat` sends instructions as a leading user turn (the runtime has no system role) and maps effort to low, medium or
    high. Never claim a model answered without `modelApplied`.
  - `uc55Call` is a drop-in for `streamComplete`; it stays one call for swarm members (label starting with 🐝).
  - Held-back skills (`SK55_AUTO`) never go into a prompt without a query; Next.RS is attached in full only when named
    (`NRS55_USE`) and otherwise at most offered (`NRS55_FIT`).
- Pass 54 (dev/pass54): fixing the health check with any model (`gfx54*`, `GFX54`), the saved build (`<script id="alt54">`,
  `gfx54Alt*`, IndexedDB `alt54:html` / `alt54:patches`, localStorage `gb.alt54`), list spill (`spill54*`, `SPILL54`), and
  previews that never strobe (`safeSrcdoc54`).
  - The Fix dialog's "Any model, here" route judges every candidate with the app's own gauntlet on a sandboxed copy
    (`coreEval42` with sabotages) plus `coreGate42` (allow = the failing case's own block, protect = the sabotage list and
    runner) and `gfx54Weakens`. The model never decides whether a fix worked (`gfx54Verdict`).
  - `<script id="alt54">` is the first script after the launcher tokens. It swaps in a saved build with
    `document.write('<plaintext>')` and then `document.open/write` after DOMContentLoaded (`window.stop()` breaks
    `document.open` in both engines). `?official` always opens the official build; two failed starts switch the saved build
    off. Do not move it, and keep `pwaCheckUpdate` skipping when `window.__GB_ALT` is set.
  - `store.set` for `assistantchats` and `runs` goes through `spill54Set`: the newest prefix stays in localStorage and the
    whole list in IndexedDB (`spill54:<key>`). `boot()` awaits `spill54Hydrate()` first; the gauntlet sandbox freezes spill.
  - Any frame that shows a live preview gets its content through `safeSrcdoc54(frame, html)` (at most one reload per
    0.7 s, newest wins, fade over a dark backdrop). Generative UI shows a placeholder for an app until the answer is final.
- Pass 53 (dev/pass53): the activity hub (`hub53*`, `RUNS53`, `HUB53`), Plugins (`plug53*`, `PLUG53`, `PLUG53_EVENTS`,
  `PLUG53_CAPS`, `PACK53`, `skill53*`), Flows & Boards (`flow53*`, `board53*`, `FN53`, `FLOW53`), Replay (`replay53*`,
  `REPLAY53`), Games (`game53*`, `GAME53_TIERS`), the similarity kernel (`sim53*`, Rust source in `dev/pass53/wasm53`).
  - Every model call passes `streamChat` (the pass-53 wrapper), then `streamChat0`. Plugins' `model.call` hooks and the hub's
    record both live in that wrapper. Never call `streamChat0` directly.
  - A plugin hook may change only what `plug53Clean` allows. Plugins run in opaque frames with their own CSP. `net` is the
    only way to the network, and `prompts` or `tools` are needed to see prompts or tool calls. Anything not written by the
    person installs switched off.
  - A plugin tool that changes anything goes through the trust gate (approval). Only `readOnly: true` tools skip it, the same
    rule as MCP `readOnlyHint`.
  - Flows are stored in n8n's shape (unique node names, connections keyed by source name). GlassBox nodes export as HTTP or
    no-op nodes with the original in `notes` (`glassbox:{…}`). Keep `flow53FromN8n(flow53ToN8n(f))` lossless.
  - Games tiers 3–5 drive the long-horizon runner (`LH`, `buildManifest`, `lhBrief`, `lhJudgeFeature`): only the harness marks
    a feature passed. The probe must run in a visible frame (browsers pause hidden ones); a hidden probe is "not measured",
    never a failure.
  - `sim53HashJs` must stay bit-identical to the Rust kernel (`sim53Boot` refuses a kernel that disagrees).
- Pass 52 (dev/pass52): Studio (`isHtml52`, `stc52*`, `LANG52`, `refs52Block`, `ref52Github`), small models (`sm52Small`,
  `tc52Block`, `sm52Compact`, `sm52Prompt`), the S1 Harness and Decision Lab (`S1H52_SRC`, `s1Decide52`, `s1Parse52`,
  `DL52`, `dl52Verdict`), updates (`upd52Boot`, `snap52`, `upd52report`).
  - Never decide "is this a web page" by the file name alone; use `isHtml52(name, text)`.
  - The S1 Harness frame has an opaque origin: never add `allow-same-origin` to `S1H52_SANDBOX` (the gauntlet's
    `sec-frames-sandboxed` and `s1-harness-frame-is-walled-off` fail). Its localStorage is a stand-in seeded with the `s1m.*`
    keys; writes come back by postMessage and `s1hKeyOk52` keeps only `s1m.*` keys under 2 MB. Its requests to https://glassbox.invalid/ are answered by
    `s1hServe52`. Update `p52x/s1-harness-mobile.html` only by replacing the file, and keep the provider patch's anchor
    (`systemone:{label:"Custom decisions server (SGLang)"`).
  - Tab ids: letters and hyphens only (check.py and tab discovery ignore digits).
  - `upd52` puts back only settings that are missing or unreadable after an update, never ones the update changed and that
    still parse.
- Pass 51 (dev/pass51): request shape per provider (`shape51`, `repair51`, `post51`, `Q51`), OpenAI's Responses API
  (`toResp51`, `resp51Event`), output settings (`OUT51`, `out51For`, `out51Open`, the model-menu row), Reason Lab's empty-pane
  reasons (`lab51Why`).
  - Every model request goes through `streamChat45` (or `ntComplete`), which calls `shape51` and `post51`. Never build a
    provider body elsewhere. Never send `max_tokens` to OpenAI.
  - A 400 that names a parameter is repaired once per parameter and learned per provider+model. `repair51` must never touch
    model/messages/input/instructions.
  - Reasoning from OpenAI goes to /responses only without tools or response_format; 404/405 falls back and is remembered.
  - Output settings: a section's value > every section's > the feature's default. A feature that needs an exact cap passes
    `_keepCap`; a feature that runs in the background passes `_view`.
- Pass 50 (dev/pass50): Linux on several cores (`uk50*`, `/linux`), the data disk, safety levels (`safe50*`), the glassbox
  command (`p50x/glassbox.sh` → `uk46Script`, `uk50Api`) and the bridge's `/gb/http` + host CLI.
  - Several cores need a cross-origin isolated page: `/linux` (vercel.json and glassbox-serve.py send COOP same-origin + COEP
    credentialless). Never isolate the main page; it embeds other sites. In worker mode unkernel takes only specs for disks
    and the network, so `glassbox` on several cores is the host command `gb-http` behind the guest's busybox nc (Alpine) or
    perl (Debian) on 127.0.0.1:80, plus a hosts line that the 1-core boot removes again.
  - The Linux disk is `{kind:'data',template:'bundled',name:'glassbox-unkernel'}` under the Web Lock `glassbox-unkernel-disk`;
    `openDataDisk()` needs a template (calling it without one throws, which hid the missing disk from pass 46 to 49).
  - A credentialless iframe of a COEP page is itself isolated: that is how the unkernel.dev desktop gets several cores in /linux.
  - Safety levels only set existing switches (`trustSet42`, `TRI`, `NET`, `EVO41`, `S1CFG`, `APP42`, `UK46.net`) plus
    `SAFE50S.shell`; Locked down remembers the Linux network it turned off and Balanced/Full trust restore it.
  - Performance: measure with `dev/pass50/pw/perf50.mjs` (THROTTLE=6, PROFILE=1) and `stream50.mjs` before and after.
    - Never read layout (clientHeight, scrollHeight, getBoundingClientRect) between DOM writes in a loop; read everything first.
    - A streaming message must keep its existing nodes (`mdTail42`; stream50 checks it against a full render).
    - Inactive sections stay `display:none`: code reads `getClientRects()`/`offsetParent` as "visible", so
      `content-visibility:hidden` (tried) made hidden panels poll.
  - `glassbox` sends prompts and files as raw text/plain bodies; never build JSON in sh. `/gb/http` on the bridge needs the
    attach key and writes the page's raw HTTP reply straight to the socket.
- Pass 49 (dev/pass49): the call deadline (`callDeadline`, `callDeadlineMsg`), Upgrade's model (`stx49*`), the ⋯ sheet.
  - The default deadline is silence (`settings.callTimeout`, reset by every streamed piece) under a ceiling
    (`settings.callCap`, 30 min); an explicit `opts.timeout` is a total limit. Never wrap a long-running call in a
    second stopwatch. Work that runs between streamed pieces (hand-offs, queues) calls `opts._alive()`.
  - Close the ⋯ sheet only with `window.tbClose()`; removing its `on` class leaves the header controls inside it.
- Pass 48 (dev/pass48): long work (`lr48*`), the honest probe (`ctx48*`), Linux tasks and desktop (`uk48*`), the bridge's Wisp
  relay, interface (`sug48*`, `#gauntBtn`).
  - Every model call passes `lr48Run` (via `streamChat`) except `auto/free` and `unkernel/`: journaled to IndexedDB
    (`lr48:<id>`, throttled), and for local/on-device models compacted (`compactLadder`, then `lr48Trim`) and re-prompted on
    a stall (`lr48Resume` + `kl45Join`, 2 tries). A finished answer must set `rec.closed` before `lr48Drop` (a late throttled
    save re-created it).
  - The truncation probe gives 1024 then 4096 tokens of room and reads the reasoning too; an HTTP 400 "exceeds the
    available context size" is `refused`, never `firstBad`. Records carry `v:48`; older ones show "measure again".
  - Never trust a LOCAL_CTX record without `v>=48` for a window: read it through `ctx48Known`. The window for local models
    is `LOCALCFG.ctxWindow`; `ctx48Ensure` makes it real for Ollama via `/api/create` at `settings.ollama` (the chat
    address, not `localBase`). Tests must never leave a variant on the owner's Ollama (g12 refuses to run the real check
    unless the window is 32k, which the real model already has).
  - Text tool calls: `tc41Parse` also reads `tc48Xml` forms. Add new formats there, with a case.
  - Web tools are `web48*` (source `web48`), keyless. Do not add s.jina.ai (key) or scrape with a model.
  - The live CSP must keep `blob: data:` in connect-src (both `vercel.json` and `APP_CSP`): `*` does not match them, and the
    3D editor, PlayCanvas and three.js's embedded textures read them. The 3D editor takes bytes (`buf`) and parses in
    the frame; keep `json48()` (no environment in exports).
  - Ollama's OpenAI endpoint ignores `num_ctx` in any form (measured on 0.40.17): only `/api/chat`, a Modelfile, `/api/create`
    (`parameters`) or `OLLAMA_CONTEXT_LENGTH` set it.
  - Bridge `/wisp` (Wisp v1): only Origin unkernel.dev or GlassBox origins, only when addressed as this machine; private and
    loopback destinations refused unless `/wisp/policy {lan:true}`; the name `glassbox` goes to the page holding
    `/gb/host` (token), answered by `uk46Conn`. Bytes posted back per connection must stay in order (one chained fetch per
    connection) — parallel POSTs scrambled HTTP responses.
  - `check.py` always reads `GlassBox.html` in its working directory, whatever argument it is given.
  - Check: `node dev/pass48/pw/gb48.mjs <url> g1…g9` (g2 uses a real local Ollama model ≤9B; g5 needs a freshly started bridge).

## Deploy
`vercel --prod --yes --scope cloud-ops-game-time` from this folder, then confirm the live `GlassBox.html` hash equals the local one.
