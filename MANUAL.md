# GlassBox Jet — the developer manual (for people and for AI agents)

Read this first if you are about to change GlassBox Jet, whether you are a person, Claude Code, Codex, Hermes, DeepSeek
Harness or any other agent. It says what the app is made of, which parts are load-bearing, where new things plug in, how to
prove you broke nothing, and how to ship.

It sits alongside four other documents:
- `AGENTS.md` holds the detailed rules, pass by pass.
- `HANDOFF-*.md` (the newest one) says what changed last and what is in flight.
- `native/LEDGER.md` holds the rule for native (WebAssembly) code.
- `DEPLOY.md` covers publishing.

`node tools/check-manual.mjs` fails if any function, constant or file this manual names no longer exists. Run it after you
change the manual or rename something it mentions.

---

## 0. The one-minute version

1. **The app is one file**, `GlassBox.html`: about 85,000 lines and 6.7 MB, with no build step and no bundler.
   - `index.html` is a byte-identical copy. Keep them identical.
   - Pushing to `main` deploys to https://glassbox-jet.vercel.app on its own. Never run `vercel --prod` by hand.
2. **Everything passes through a few doors** (section 3). Add to a door; never build a second path around one. Model calls
   go through `streamChat`, tool calls through `toolCatalog` / `toolInvoke`, approvals through `trust42`, navigation through
   `go`, and the record of activity through `logEvent` and `hub53Step`.
3. **Never put a key, token or personal value in the file.** Keys live in the user's browser, or in `~/.glassbox/keys.json`
   behind the local bridge.
4. **Every untrusted thing runs in an opaque sandbox**: plugins, generated apps, the S1 Harness, code nodes and game probes.
   Never add `allow-same-origin` to a frame that runs content GlassBox did not write.
5. **People's data lives under fixed names.** That covers localStorage `gb.*` keys, IndexedDB `glassbox` keys, seeded skill
   names, tab ids, and the plugin and flow formats. Renaming one loses someone's work (section 4).
6. **Prove it, don't claim it.** Run `python3 check.py`, the in-page gauntlet, and the phone layout checks. A new feature adds
   one gauntlet case (with an anti-case) and one sabotage the gauntlet must catch.
7. **Phones are first-class.** No sideways scrolling, no page bounce, and no layout writes on resize (section 6).
8. **Ship.** Run `python3 check.py --stamp`, copy the file to `index.html`, grep for secrets, commit, push, then check that
   the live `APP_BUILD` matches (section 9).

---

## 1. What is where

| Path | What it is | Touch it when |
|---|---|---|
| `GlassBox.html` | The whole app: CSS, HTML and one `<script>` (from about line 7,100). | Almost always. |
| `index.html` | A byte copy of `GlassBox.html`; Vercel serves it at `/`. | Every time `GlassBox.html` changes. |
| `check.py`, `gb-lint.mjs` | Static gates: parse, duplicate declarations or ids, unsafe patterns, lint, `APP_BUILD` stamp. | Run before every commit. |
| `tools/run-gauntlet.mjs` | Runs the in-page self-test suite headless. | Run before every commit. |
| `tools/devtree.sh` | Builds a flat folder where every `dev/pass*/pw` check runs from a fresh clone. | Once per machine; again after pulling. |
| `tools/check-manual.mjs` | Checks that this manual matches the code. | After editing this manual. |
| `dev/passNN/` | Each pass's change scripts (`applyNN.py`), modules (`pNNx/`), tests (`pw/`), and `GATES*.md` evidence. | Read for history. Add a new `dev/passNN/` for your own pass. |
| `AGENTS.md` | Detailed rules per pass. | Add your pass's rules. |
| `HANDOFF-YYYY-MM-DD-passNN.md` | What a pass did, measured, and left. | Write one per pass. |
| `glassbox-bridge.mjs` | Local companion (Node, no dependencies): proxy, MCP, CLIs, keys, Linux attach. Token pairing; 10-minute pairing window. | Native capabilities. |
| `glassbox-serve.py` | Local static server: no-cache, Range, cross-origin-isolated `/linux`. | Serving locally, and iOS checks. |
| `glassbox-memory.mjs` | Shared recall code; its generated block is regenerated, never edited. | Rarely. |
| `api/` | Vercel functions: gateway proxy (allowlist), health, cloud terminal (off unless the owner sets `GLASSBOX_TERMINAL_CODE`). | Hosted features. |
| `vercel.json` | Headers: CSP, the `/linux` COOP/COEP isolation, rewrites. | New origins or headers. |
| `sw.js`, `manifest.webmanifest` | PWA: network-first shell, install. | Rarely, and carefully. |
| `native/` | Rust kernels (`rust/simjoin`, `rust/sim53`), `build.sh --verify`, `LEDGER.md`. | Native speed work. |
| `unkernel/` | The pinned Linux image served by this site. | Bumping Linux. |
| `desktop/` | Desktop launchers and packages. | Leave the `.dmg` and `.zip` alone unless you are rebuilding them. |
| `cloud/` | Docker files for a hosted bridge or terminal. | Rarely. |

---

## 2. How the app is built inside

- **One script, in order.** The top-level `const`/`let` declarations run in file order. A function can be called before its
  definition (hoisting), but a `const` read before its line throws (TDZ). `gb-lint.mjs` catches same-function TDZ reads;
  cross-module ones show up only when the page runs. Hooks that may fire before a module loads must use `typeof` guards or
  literals.
- **Modules** are plain blocks of functions inserted before `/* ═══════════════════ ASSISTANT — the front door`. That is the
  anchor every `applyNN.py` uses (`module()`).
- **Boot** is `boot()`. Each step runs through `bootSafe(fn, …)` / `bootRun`, so one failing feature never stops the app; failures
  are recorded rather than thrown. Async boot work must catch its own errors.
- **A tab** is a `.tab[data-view="id"]` button plus a `<section class="view" id="view-id">`, listed in one `TAB_GROUPS`
  group. It is drawn by `go(id)` → `panelGuard(id, renderFn)`. Phone navigation (`hub39Complete`, the dock and the "All"
  sheet) picks new tabs up automatically.
- **State** has three homes:
  - `store` — a localStorage wrapper. Keys are saved as `gb.<name>`, with JSON and defaults handled.
  - `IDB` — IndexedDB database `glassbox`, for anything large: code, runs, snapshots.
  - In-memory objects, saved through a `saveX()` function.
- **The test surface.** `window.__gb` (near the end of the script) exports functions and getters for the gauntlet, the
  sabotage runner and the Playwright tests. `glassbox.d.ts` types part of it.
- **The gauntlet** lives inside the app (Settings → health). It has 567 cases. Each case has a fixture and an anti-fixture.
  `GAUNTLET_SABOTAGE` (415 entries) breaks one export at a time to prove some case notices. `gauntletRun()` must stay
  synchronous.
- **Observability.** `logEvent(kind, data)` writes to a ring buffer read by Mission Control (`LOG_LISTENERS`).
  `spanStart` / `spanEnd` build the run tree. The pass-53 activity hub (`hub53Step`, `RUNS53`) records model and tool calls
  per area and agent for Flows, Boards and Replay.
- **Updates.** `APP_BUILD` is a hash of the script (`check.py --stamp`). The PWA compares it to offer updates. On a new build,
  `upd52Boot` restores lost settings from a snapshot and runs the health check once.

---

## 3. The doors: every feature goes through these

| Concern | The one door | What it guarantees | If you add a new … |
|---|---|---|---|
| Model calls | `streamComplete` → `streamChat` (pass-53 wrapper) → `streamChat0` → `streamChat45` (`shape51`, `post51`) | Provider quirks, the keyless router (`kl45Run`, `modelRunnable`), fallback, deadlines, plugin `model.call` hooks, the activity record, usage and cost tally. | …feature that calls a model: call `streamComplete({model, messages, maxTokens, _view:'<tab>'}, onUpdate, signal, '<label>')`. Never `fetch` a provider yourself, and never call `streamChat0`. |
| Agent tools | `toolCatalog()` lists; `toolInvoke(name, args)` runs | Schema coercion (`tc41Coerce`), argument checks, approvals (`trust42`), the lethal-trifecta guard, the injection scan, spans, logging, plugin `tool.call` gates. | …tool: push it in `toolCatalog()`, add a `spec.source` branch in `toolInvoke`, and class the source in `trustKind42` (unknown means "change", which asks the person). |
| Approvals | `trust42(spec, args)` inside `toolInvoke` | Reads run; changes wait for the person; declines block. | …risky action: route it through a tool. Never `confirm()` around a side path. |
| Network | `fetch(url, {…, signal})` | `check.py` fails a `fetch(` with no `signal` in its arguments. Local servers use `localFetchOpts(url)`. | …request: pass an AbortSignal. |
| Navigation | `go(view)`; `currentView()` | Hidden tabs redirect; per-tab chrome; render through `panelGuard`. | …tab: see recipe 7a. |
| Activity / visibility | `logEvent`, `spanStart`/`spanEnd`, `hub53Step` | Mission Control, Graphs, Flows, Boards and Replay all read the same record. | …agent loop: use `streamComplete` with a meaningful label and `_view`, and the record happens on its own. Use `hub53Step` only for steps that are not model or tool calls. |
| Plugins | `plug53Emit(event, e, base)` with `PLUG53_EVENTS` and `plug53Clean` | Each hook sees only what its grants allow, and may change only the fields the event permits. Faults are skipped; three faults switch the plugin off. | …extension point: add the event to `PLUG53_EVENTS` (with its permission), the allowed fields to `plug53Clean`, emit at one door, and document it in the `glassbox-plugin-development` skill. |
| Self-change | `upGate42`, `coreGate42` + `coreVerdict42`, `coreProtected42`, `s1PatchGate37` | A model never edits the gauntlet, the gates, the trust code or the CSP. Changes are judged on a copy. | …gate: add it to `coreProtected42`. |
| Untrusted content | Sandboxed iframes without `allow-same-origin` (case `sec-frames-sandboxed`) | A plugin, generated app or harness frame cannot read keys or storage. | …embedded app: use an opaque frame plus `postMessage`, and check `e.source` (see `S1H52_SANDBOX`, `plug53Doc`). |
| Settings carried over updates | `store` keys `gb.*` + `upd52Collect` / `upd52Boot` | A new build puts back settings the old one had. | …setting: store it under a `gb.` key with defaults merged on read. |
| Live previews | `safeSrcdoc54(frame, html)` | At most one reload per 0.7 s, newest content wins, fade-in over a dark backdrop: no strobing. | …preview frame: set its content through `safeSrcdoc54`, never `frame.srcdoc =` in a loop. |
| Repairing GlassBox itself | `gfx54Fix` → `gfx54Judge` (`coreEval42` with sabotages, `coreGate42`, `gfx54Weakens`) → `gfx54Verdict` | A fix is accepted only when the copy starts, the failing case passes, nothing else breaks and its sabotages still bite. | …repair route: judge it with `gfx54Judge`; never let a model report its own success. |
| Calling a model several times for one request | `uc55Call(opts, onUpdate, signal, label)` | Ultracode when the section has it on; otherwise exactly `streamComplete`. | …feature that should support Ultracode: call `uc55Call` where you would call `streamComplete`, with `_view`. |
| WebOS windows | `wosRender` → `wos56Wins` | Windows are reconciled by id; a body is rebuilt only when its HTML changes; frames fill once. | …WebOS view: return stable HTML from its view function; update live parts yourself. Never replace `#wos-root` wholesale. |
| Game and app frames | `play56Doc(html)` and `allow-pointer-lock` | Clicking into a game captures the mouse; raw movement where supported. | …frame that can show a game: add `allow-pointer-lock` (never `allow-same-origin`) and pass the document through `play56Doc` (or `safeSrcdoc54`). |
| Resizable panes | `pane57Attach(box, key, opts)` | A splitter, edge and corner handles, collapse, full screen, sizes kept per pane; widths are CSS of the container. | …two-pane layout: call `pane57Attach` after it renders, with the same `stack` breakpoint as its CSS. |
| Updates | `pwaCheckUpdate` → `upd57Served` / `upd57Apply` | Compares this page's own address; escalates instead of looping. | …update path: go through `upd57Apply`; never reload and hope. |
| Pets | `pet58Grid` / `pet58Draw` / `pet58Canvas`; `pet58Busy` and `pet58Flash` for activity | One checked spec format for every pet; one timer animates all of them and stops off screen. | …place that shows a pet: use `pet58Canvas(spec,state,size)`; …new activity: call `pet58Flash(state, words, ms)`. |
| Long-horizon work | `buildManifest`, `lhBrief`, `lhJudgeFeature`, `lhRestore` | One feature per round. The harness, never the model, marks a feature passed. Checkpoints. | …autonomous builder: drive these (Games does). |

---

## 4. Load-bearing: do not change these without a planned migration

Each item below breaks something specific if renamed, removed or reshaped.

| Thing | Why it is load-bearing | To change it safely |
|---|---|---|
| **Single file, no build** | The PWA, desktop launchers, offline copy, gauntlet, `check.py` and every test assume one HTML file. | Don't split it. Add modules inside it. |
| **`index.html` == `GlassBox.html`** | Vercel serves `/` from `index.html`. The live gate compares bytes. | Copy after every change. |
| **Launcher tokens in the first 4,000 bytes** (`glassbox-jet-v1`, `GlassBox — Reasoning Studio`) | Installed desktop apps check that the served page holds them, and quit if not. | Never move or remove them (`check.py` enforces this). |
| **`APP_BUILD`** | Installed PWAs compare it to offer updates. | Always `check.py --stamp` before shipping. |
| **`store` keys (`gb.<name>`) and IndexedDB keys** | This is the user's data. `upd52` snapshots `gb.*`. `store.get(key, default)` ignores a saved value whose shape differs from the default's (a list versus an object), so changing a default's shape silently resets everyone's setting. | Read the old key, write the new one, keep reading the old for a while. Never reuse a key, or change a default's shape, without a migration. |
| **Seeded skills** (`SEED_SKILLS…`, `SEED_ALL`, flags `skillsSeededN`) | Unedited seeded skills are stored as stubs and rehydrated from the seed by name (`skillsSlim`/`skillsFat`). Removing or renaming a seed drops that skill from every user; reusing a flag skips a new seed. | Add a new `SEED_SKILLS_N` with a new flag, and include it in `SEED_ALL`. Fix text in place; never rename. |
| **Tab ids** (`data-view`) | User tab layouts, hubs, Customise, `TAB_GROUPS`, links, tests. Letters and hyphens only: `check.py` and tab discovery ignore digits. | Never rename. To retire one, hide it and keep its section. |
| **`window.__gb` export names** | The gauntlet cases, sabotages, Playwright tests and `glassbox.d.ts` call them. | Keep the old name exported, or update every caller in the same pass. |
| **Message protocols between frames** (`__plug`, `__gp53`/`__gp53r`, `__gb52`/`__gb52r`/`__gb52ls`, `__g53probe`) | The plugin, S1 Harness and probe frames speak them. | Version a new protocol; never change one in place. |
| **The plugin format** (`glassbox:'plugin/1'`, `on(event, matcher, hook)`, `$`) | Exported plugins and the `glassbox-plugin-development` skill rely on it. | Add events and `$` methods; never remove or rename one. Bump to `plugin/2` for breaking changes, keep loading `plugin/1`. |
| **Flows in n8n's shape** (unique node names, connections keyed by source name, `glassbox:` notes on export) | Import and export with n8n, plus users' saved flows. | Keep `flow53FromN8n(flow53ToN8n(f))` lossless (gauntlet case `n8n-round-trip-keeps-everything`). |
| **The S1 Harness's `s1m.*` keys** | The embedded harness stores its settings there. | Leave the patch anchor in `dev/pass52` intact. |
| **CSP**, in two places: `vercel.json` and `APP_CSP` (the deploy kit) | Security; also what lets the CDNs and frames load. | Change both, then run the full battery. |
| **Native kernels** (`NAT42_SJ_B64`, `SIM53_WASM_B64`) | They must be byte-identical to a fresh build from `native/rust`. | Use `bash native/build.sh --verify`, and apply the ledger rule (at least 3× faster with identical output). |
| **The gauntlet contract** | Synchronous cases; each with a fixture and an anti-fixture; sabotage must turn it red. | Add, don't weaken. A case you cannot make pass is information, not something to delete. |
| **The saved-build loader** (`<script id="alt54">`, IndexedDB `alt54:*`, `gb.alt54`) | People who saved a fixed build start it from here. It must run before anything else in the page. | Keep it the first script after the launcher tokens; keep `?official` and the two-failures switch-off. |
| **Spilled lists** (`SPILL54`, IndexedDB `spill54:assistantchats` / `spill54:runs`) | Chat and run history live partly in localStorage and wholly in IndexedDB. | Keep `spill54Hydrate` first in `boot()`; read both places when changing these keys. |
| **WebOS root attributes** (`data-wtheme`, `data-wchrome`, `data-wicons`, `data-wdock`, `data-wglassy`, `data-wgstyle`) | The delegated click handler uses `closest('[data-…]')`; a control with the same attribute name matches the root on every click. | Name controls `data-w56…` or another name the root never carries (case `wire-root-attr-collision`). |
| **Claude model ids** (`claudeai/<api id>`) | Saved model choices in the Artifact build. | Add ids to `cs55Models`; never rename one. |
| **Bridge pairing** | Token header `x-glassbox-token`; pairing only for 10 minutes after start; Host allowlist (DNS rebinding). | Keep these. Tests that need the bridge start a fresh one. |
| **Keyless mode** (`auto/free`) | A person with no key must still get answers. | New direct model paths check `modelRunnable` first. |

---

## 5. Security and privacy: non-negotiable

- No secrets in the file, repo, URLs or logs.
  - Keys stay in the person's browser or `~/.glassbox/keys.json` (served only to a paired page).
  - Before committing, grep the file and the repo for key patterns and personal paths.
- **Frames.** Opaque sandboxes for anything GlassBox did not write; `postMessage` with `e.source` checks; per-frame CSP where
  network access must be controlled (plugins, code nodes).
- **Gates.** Tool calls pass `trust42`. Anything that changes things asks, unless the person chose otherwise. A tool's own
  "read-only" claim is a hint (`readOnlyHint`) and does not outrank its name.
- **Plugins.**
  - A plugin gets only the permissions it declares: prompts, tools, model, read, write, route, net.
  - `net` plus `prompts` or `tools` is a high audit finding.
  - AI-made or imported plugins install switched off.
- **Never weaken an existing gate** to make a test pass. A red gate is information.
- **OAuth.** Only the CLIs' own logins. Never reuse another app's OAuth client.
- **The cloud terminal** stays off unless the owner sets `GLASSBOX_TERMINAL_CODE` on Vercel.
- **Tests.** They block local service ports (`ctx.route(/:(8791|11434|…)\//, abort)`) and never change the owner's real Ollama or
  other services.

---

## 6. Phones and iOS: rules that have each broken before

Full detail and history are in `AGENTS.md` (passes 39, 43, 44 and 47).
- **No sideways scrolling, anywhere.**
  - Grid columns are `minmax(0,1fr)`, never `minmax(auto,1fr)`.
  - In WebKit, `<select>` and file inputs need `overflow:hidden`.
  - Checked by `hscroll47.mjs` at 375 and 390 in both engines.
- **The page never scrolls or bounces itself.** Views scroll (`overscroll-behavior-y:contain`); `html,body` do not. Never call
  `scrollIntoView` on navigation chrome.
- **Never size from `innerHeight` / `visualViewport`.** The Home Screen fit is CSS. On resize, write only what changed
  (`attr43`, `css44`, `text44`). Nothing above `#main` may change height while a page is open.
- No `content-visibility:auto` on phone pages, and no `user-select:none` around a text field.
- **No emoji in the chrome.** `emo39` swaps them for icons; a new emoji needs a map entry.
- **Animations stop when off-screen** (`frameVisible44`, and the Replay player stops when its tab is left). Browsers pause
  `requestAnimationFrame` in hidden or off-screen cross-origin frames, so anything that measures frames (the Games probe) must
  run visible and treat hidden as "not measured".
- **Real iOS checks.** Use the iOS Simulator against `glassbox-serve.py` (port 8840). Python's plain `http.server` stalls the
  6.7 MB page in the simulator's Safari. Playwright WebKit is close but is not iOS.

---

## 7. Recipes

### 7a. A new tab
1. Add a button: `<button class="tab" data-view="mytab">🔧 My tab</button>`. The id uses letters and hyphens only; the emoji
   becomes an icon.
2. Add a section: `<section class="view" id="view-mytab"><div class="wrap"></div></section>`.
3. Put the id in one group of `TAB_GROUPS`.
4. In `go()`, next to the others, add `if(view==='mytab')panelGuard(view,myRender);`.
5. Make `myRender()` idempotent and quick: build once, update in place, no layout reads after writes. Make it phone-safe:
   `minmax(0,1fr)` grids, wrapping rows.
6. Anything driven by pointer moves, scroll or a timer paints at most once per frame (`requestAnimationFrame` coalescing, as
   in `flow53Paint`), and never rebuilds a form or a picker inside that paint. Rebuild only when what it shows changed. Measure
   it: `dev/pass53/pw/drag53.mjs` caught 92 inspector rebuilds in one drag.
7. `check.py` must report one more tab and one more section. `hscroll47` and the crawl must stay at 0.

### 7b. A feature that calls a model
- Use `streamComplete({model, messages, maxTokens, _view:'mytab'}, onUpdate, signal, 'mytab: step')`.
- Let the person pick the model with `makePicker('#host', {value, role:'any', onchange})`. Show cost with
  `money(priceIn(model)*tokensIn + priceOut(model)*tokensOut)`, and stop before a spending limit is passed.
- Parse JSON defensively: `JSON.parse`, then the first `{…}`, then give up gracefully.

### 7c. A new agent tool
1. Push `{name, description, schema, source:'mysource'}` in `toolCatalog()`. Names must be unique; the first registration wins.
2. Add `else if(spec.source==='mysource') result=await myRun(name,args);` in `toolInvoke`.
3. Class it in `trustKind42` (read or change).
4. Add one gauntlet case for the tool's pure logic.

### 7d. A plugin event (an extension point)
1. Add `{id, cap, what, e}` to `PLUG53_EVENTS`.
2. Add the fields a hook may change to `plug53Clean`.
3. At the one door, call `await plug53Emit('my.event', e, base)` only `if(plug53Any('my.event'))`, so it costs nothing
   otherwise.
4. Document the event in `p53x/skills/glassbox-plugin-development.md`.

### 7e. A setting that must survive updates
- Load: `let X = Object.assign({}, DEFAULTS, store.get('mykey', {}))`.
- Save with a `saveX()`.
- The key becomes `gb.mykey` and `upd52` carries it across updates.
- Never rename the key (section 4).

### 7f. A seeded skill
- Add a `SEED_SKILLS_N` array with a new `skillsSeededN` flag, append it to `SEED_ALL`, and seed it switched off.
- Every skill needs a description that says when to use it. `dev/pass53/apply53.py` refuses one under 30 characters and folds
  YAML `description: >` blocks.
- Strip personal paths, and keep the licence notices of third-party skills.

### 7g. A native (WebAssembly) kernel
- Profile first. Most of GlassBox's cost is DOM and layout, not compute (`native/LEDGER.md`).
- Ship only if it is at least 3× faster on the path people use, with identical output, measured in Chromium and WebKit on the
  build.
- Keep the JS version as reference and fallback.
- Put the source under `native/rust/<name>`, add it to `native/build.sh` (build plus `--verify`), and write the ledger entry.

### 7h. A gauntlet case and its sabotage
```js
add({id:'my-thing-does-x',sub:'area',uses:['myFn'],what:'my thing does X',
  run:()=>g.myFn('input'), expect:v=>v==='output',
  antiWhat:'and refuses Y', anti:()=>g.myFn('bad'), antiExpect:v=>v===null});
```
```js
{id:'my-thing-broken',export:'myFn',why:'what a person would lose',broken:()=>()=>'output'},
```
Export `myFn` on `window.__gb`. Cases call `g.*`, never the bare name, so a sabotage can replace it. Cases must be
synchronous.

### 7i. A Flows node type
Add `{type:'glassbox.x', label, icon, params}` to `FN53`, a `case` in `flow53Exec`, and an n8n mapping in `N853_OUT` (or let it
export as a no-op with `glassbox:` notes). The round-trip case must stay green.

---

## 8. Proving nothing broke

Run these in order. Each one must pass; quote its numbers, don't paraphrase them.

| Step | Command | Green means |
|---|---|---|
| Setup (once) | `bash tools/devtree.sh` | A flat folder `~/glassbox-devtree` with every check script, the old builds the A/B gates compare against, and Playwright (it installs `playwright@1.63.0` plus Chromium and WebKit; `--no-install` prints the command instead). |
| Static | `python3 check.py` | `OK gb-lint …` and `OK js parses | 70 tabs | 70 sections …` (counts grow as tabs are added). Needs ESLint 9 in `~/.cache/glassbox-lint` (the message says how). |
| Gauntlet (fast) | From the dev tree (it finds Playwright there): `cd ~/glassbox-devtree && node <repo>/tools/run-gauntlet.mjs <repo>/GlassBox.html --json`, then with `--mobile` | `"ok":true` and `✓ GREEN — 567/567` at pass 53. Without Playwright it says how to install it (exit 2). |
| Serve | `python3 glassbox-serve.py 8839 ~/glassbox-devtree` (copy a changed `GlassBox.html` in first, or re-run devtree) | Most scripts default to `http://127.0.0.1:8839/GlassBox.html`; `GB_URL` overrides the gate runner. |
| Full battery | `GB_WORK=~/glassbox-devtree GB_REPO=<repo> zsh ~/glassbox-devtree/pw/run53a.sh` (`GB_REPO` lets the Linux and bridge tests find `glassbox-bridge.mjs`) | Every line PASS. The iosbar gate prints "pass-42 build: FAIL" on purpose: it proves the check can fail. |
| Gates one by one | `GB_WORK=~/glassbox-devtree node ~/glassbox-devtree/pw/gates42.mjs <gauntlet|sabotage|layout|tabbar|iosbar|ui|agent|platforms|trust|upgrade|core|live>` | PASS. |
| Newest pass | `node ~/glassbox-devtree/pw/p53.mjs http://127.0.0.1:8839/GlassBox.html chromium` (and `webkit`) | `PASS p53`. |
| Bridge tests | Start a fresh bridge (`GLASSBOX_BRIDGE_PORT=8791 node glassbox-bridge.mjs`), then `uk46.mjs`, and `uk50.mjs http://127.0.0.1:8840 H1` | PASS (pairing closes 10 minutes after the bridge starts). |
| Native | `bash native/build.sh --verify` | `PASS: … byte-identical`. |
| This manual | `node tools/check-manual.mjs` | `OK`. |

**Rules for evidence.**
- Performance is A/B, old against new, back to back (`ab42.mjs`), never one absolute run; this machine swings ±30%.
- Check the probe before believing a finding. Most "defects" found here were the probe being wrong; see the traps in
  section 10.

---

## 9. Shipping

1. `python3 check.py --stamp`, then `python3 check.py`.
2. Copy `GlassBox.html` to `index.html`.
3. Grep both for key patterns, personal paths and email addresses. Do not commit the `desktop/*.dmg` and `*.zip` unless you
   rebuilt them.
4. Write `dev/passNN/GATES.md` (what must be true) and `GATES-RUN.md` (the evidence), a `HANDOFF-…-passNN.md`, your
   `AGENTS.md` rules, and a README "What the latest passes added" entry.
5. Commit with a message that says what changed for a person. Push to `main`, and Vercel deploys.
6. Wait until `curl -s https://glassbox-jet.vercel.app/ | grep -o "APP_BUILD='[^']*'"` shows your stamp. Then run
   `GB_WORK=… node pw/gates42.mjs live` (same bytes, live gauntlet) and your pass test against the live URL. Record the
   results in `GATES-RUN.md`.

---

## 10. Traps that have produced confident wrong answers

- **Hidden panes lie about time.** A hidden browser pane throttles `requestAnimationFrame` and timers. Measure frame time only
  in a visible page; prefer counts (draw calls, layouts).
- **Test init scripts run inside sandboxed iframes too.** `localStorage` there throws "sandboxed" or "insecure" errors that are
  not the app's. Wrap init scripts in `try`.
- **WebKit hides error messages** from opaque-origin frames ("Script error."). Count the error; say the message is hidden.
- **Top-level `const` and `let` are not on `window`.** Read them through `__gb` getters or bare names in an evaluate, never
  `window.X`.
- **A trust gate waits for a person.** A test that calls a "change" tool hangs headless. Give test tools `readOnly:true` or
  set the trust mode.
- **A frame must be registered before its `srcdoc` loads**, or its first message (`ready`) is dropped.
- **Long batches use up free tiers and close the bridge's pairing window.** Re-run a network-dependent test alone before calling
  it a regression.
- **A feature can exist and do nothing.** Count the readers of a table or function before trusting it. The long-horizon runner existed with no caller for many passes,
  until pass 53 wired it to Games.
- **Big edits to one file.** Use unique, asserted anchors (`rep(old, new)` that fails on 0 or 2 matches), never a fuzzy
  replace.

---

## 11. Keep enhancing (open, honest)

- **Plugins:** a shared registry or marketplace (DeepSeek Harness uses a GitHub topic); signed plugins; a `plugin/2` with
  plugin-to-plugin services (`needs`); live reload while editing.
- **Flows:** validate exports by importing them into a real n8n instance; more node types (loops over items, sub-flows, error
  branches); credentials kept in the browser's key store.
- **Games:** run tiers 4–5 with real models and record the cost per completed feature; a vision judge by default when the
  person has one; asset generation hooks (3D, textures, audio).
- **Replay:** a shareable export (a self-contained HTML replay); a timeline that zooms into long runs.
- **Memory (pass 59):** measure cost per completed task with notes on vs off across real long chats, not only the p59 fixture;
  let a person pin a message so it is never condensed.
- **Pictures (pass 63):** try them with a real Juice-1 key, a real MagicPath sign-in and a real Claude-plan artifact; all three were
  tested against stand-ins only.
- **Themes (pass 71):** a user's own CSS is mirrored for the other mode by rewriting its fills; gradients with named colours are not.
- **Sculta (pass 59):** Sculta's own MCP server through the bridge (`npx -y -p sculta-3d sculta-mcp`) for sessions and checkpoints;
  STEP and 3MF export buttons.
- **Mobile:** run Games and Replay in iOS Safari itself (pass 53 covered them in WebKit only); test PWA install end to end.
- **Hygiene:**
  - `glassbox.d.ts` covers only part of `window.__gb`; generate it.
  - The `dev/passNN/pw` scripts still assume one flat folder (`tools/devtree.sh` bridges that).
  - The per-pass rules in `AGENTS.md` keep growing; fold the stable ones into this manual.

---

## 12. For harnesses: getting started fast

- **Entry files.**
  - Codex, Hermes, DeepSeek Harness and most agents read `AGENTS.md`.
  - Claude Code reads `CLAUDE.md`.
  - Both point here first.
- **Working style that works here.**
  - Read the door you are touching (section 3) before writing.
  - Make one change, then run `python3 check.py` and the gauntlet.
  - Add one case and one sabotage per feature.
  - Never mark your own work done without the commands in section 8.
- **Small or local models.** Give them one function region at a time with its anchor and ask for a full replacement. Apply it
  with an asserting script. Verify with `check.py` and the one gauntlet case (`--only <id>`). Never let them edit `GlassBox.html`
  wholesale.
- **What to read next, by task.**

| Task | Read |
|---|---|
| A model or provider | `AGENTS.md` passes 45 and 51 (`shape51`, `kl45*`) |
| Tools or MCP | Passes 41 and 42 (`tc41*`, `trust42`) |
| Phone layout | Passes 43, 44 and 47 |
| Linux or the bridge | Passes 46, 47 and 50 |
| Plugins, Flows, Replay or Games | `HANDOFF-2026-12-03-pass53.md` |
