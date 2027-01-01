<div align="center">

# GlassBox

**A reasoning and relay studio that runs entirely in your browser.**

One HTML file. No build step. No account. No server holding your keys.

[Open it →](https://glassbox-jet.vercel.app) · [Download for macOS](desktop/GlassBox-macOS.dmg) · [Download for Windows](desktop/GlassBox-Windows.zip)

<br>

![The WebOS desktop: a real website next to Claude Code, both running on the Linux inside the tab](docs/img/webos-desktop.jpg)

<sub>One browser tab: GitHub open in the WebOS Browser, and Claude Code running on the Linux inside the page.</sub>

</div>

**Free, with no account:** open **OpenCode** on the WebOS desktop to use DeepSeek V4.1 Flash and OpenCode's other free models. The real OpenCode runs in the tab's Linux (Chrome or Edge 137+, Firefox 153+, Safari or iOS 27+).

## Answers that finish

If a model stops on a tool call, says nothing, or only says "let me…", GlassBox asks it again with tools turned off and tells you so under the reply. After a web search it reads result pages and checks what is still missing. You can set Research passes from 0 to 4 (the default is 2).

A reply that gets cut off continues by itself. With Auto-continue off, you get a Continue button instead.

For looped-architecture models, the "Model loops" setting chooses how many loops each request uses. NVIDIA Dory on vLLM takes it. GLM-5.4 and Grok 4.8 have not published a setting yet.

Limits: research and the Continue button are in the Assistant. Other tabs only ask again and continue automatically.

## S1 models

The S1 Harness needs quick, short answers, so it has its own list of fast models. A decision goes to your S1 model first, then down the list, then (if you leave it on) to fast free and local models. A model that answers with nothing, or in the wrong format, is skipped and named. **Test speed** shows how long each one takes, and a line under the list says which one answered.

## 3D Printer

Make an object (from a template, your own files, or by asking the models you choose), place it on a plate the size of your
printer, and send it to print. Changing anything yourself pauses the AI, and Resume tells it exactly what you changed. A
chat message starts a print only if the message asked for one, with a ten-second Cancel. Slicing and printing need the
GlassBox bridge and a slicer such as OrcaSlicer on your computer; without them you can still export 3MF or STL. A Bambu
printer needs LAN Only and Developer Mode, which disconnects it from Bambu Cloud. Printer connections are new and have not
yet been tried on real hardware.

## What it looks like

**On a laptop or desktop.** Seventy sections, any of which can be pinned, hidden or rearranged, in dark, light and your own themes.

| Dark | Light (Paper) |
|---|---|
| ![Home in the dark theme](docs/img/home-dark.jpg) | ![Home in the Paper theme](docs/img/home-light.jpg) |

**On a phone.** Add it to your Home Screen and it opens full screen, like an app.

<img src="docs/img/phones.png" alt="Home, Assistant, WebOS and Design Studio on a phone" width="100%">

**A few things to try**

| Watch a run back | Give the app your colors |
|---|---|
| ![Agent Replay: four agents as pixel pets on one timeline](docs/img/agent-replay.jpg) | ![Design Studio: a full palette from one color](docs/img/design-studio.jpg) |
| **Replay** turns a run by an agent or a whole team into a scene on one clock, exportable as a video. | **Design** builds a full, readable palette from one color, and GlassBox can wear it. |

---

## Your keys never leave your machine

This is the part worth reading before anything else.

GlassBox has **no backend**. There is no account system, no database, no telemetry, and no
server that ever sees your API keys, your prompts, or your outputs.

- **API keys** are stored in your browser's `localStorage`, on your device, and are sent
  **only** to the provider you configured them for — straight from your browser to
  Anthropic, OpenAI, or whoever, with nothing in between.
- **Prompts, responses, traces, notes and files** are stored the same way. Nothing is
  uploaded anywhere.
- **The hosted copy is static.** Vercel serves one HTML file and never sees a request after
  that. It cannot read your `localStorage` — no server can.
- **The downloaded copy runs from your own RAM.** Nothing is hosted at all; the page is
  served by a local process on `127.0.0.1` that only your machine can reach.

Because there is no cloud sync, there is also no safety net: **clear your browser data and
it is gone.** Settings → *Export Full Backup* writes a JSON file you own. Take one.

---

## The three things worth opening first

### 🏢 Virtual Office

Your agents, as a room you can watch. This is not decoration — every character, walk,
speech bubble and alert is driven by real state. A character typing at a desk means that
bot really holds that task. Two characters talking means that message really was sent. A
red mark over someone's head means something destructive is genuinely waiting for your
approval. **When the swarm is idle, the room is idle** — that honesty is the feature.

![The Virtual Office](docs/img/virtual-office.jpg)

Six office themes that change the layout, not just the palette — a startup loft with bean
bags and a slide, a game studio with pods and an arcade, a trading floor with dense rows
and a live ticker, cubicles, an agency, a lab. One dial takes the team from strictly
factual to full banter, and it rewrites the prompt rather than filtering the output.

### 🧊 3D Editor

A real three.js editor, built to the same shape as the official one: menubar, outliner,
properties inspector, transform gizmos, and a command stack where **every change is
undoable**. 16 primitives, 5 light types, 2 camera types, drag-and-drop placement that
lands where you point, drag-to-reparent in the outliner, and glTF / JSON / standalone-HTML
export. Drop a `.glb` onto the viewport and it loads.

The scene runs in a sandboxed iframe, so a shader that fails to compile cannot take the
rest of the app down with it.

### 🌳 Reasoning traces

Every model call becomes a span with a parent, so a run reads as a **tree rather than a
flat log** — and the shape is the diagnostic. A healthy run is broad and shallow; a run
that has gone wrong is one branch descending forever, or the same node repeating.

On top of that sit local heuristics that cost nothing to run: circular reasoning (a later
step restating an earlier one), steps that spent tokens and returned nothing, a model that
thought itself out of an answer, sudden context loss, runaway depth, error cascades. Each
one reports *why*, because an unexplained warning is noise.

---

## Developing GlassBox Jet

Start with [`MANUAL.md`](MANUAL.md), written for people and AI agents alike: what is load-bearing, where new features plug
in, how to prove nothing broke, and how to ship. Per-pass rules are in [`AGENTS.md`](AGENTS.md); Claude Code also reads
[`CLAUDE.md`](CLAUDE.md).

## What the latest passes added

**Nothing you make gets lost, and every main area does more (pass 73).** Answers, drafts, paintings, relays and agent jobs survive a
lost connection, a locked phone or a reload, and can be continued. Studio has a version history and a real editor. The Brain says
which notes it used. Word, Excel and PowerPoint files are real ones. Every WebOS theme can be read, and games work by touch. The
3D Editor can be used with a finger, undoes everything and exports GLB and STL. Backups hold everything you made and no keys.

**Pictures everywhere, and themes that stay whole (passes 71 and 72).** Pictures reach every model that can look, chats on this
device stay on it, and the light and dark switch changes the whole theme. Light, Dark and Auto are in Customise.

**Send to 3D Printer, and a 3D scene that stays (passes 67 to 69).** Models you make or keep can go straight to the
printer's plate: from the 3D Editor's File menu, Foundry, Image → 3D, PlayCanvas, Sculta, Artifacts, the media library and
your project files. The 3D Editor now saves its scene in your browser and brings it back, and the Assistant can list,
build and change that scene (it cannot delete from it). A deleted creation can be undone, pages in Creations can be run,
and unsaved Studio work is kept before a creation or a new game replaces it.

**A 3D Printer tab (pass 66).** Design, check, arrange, slice and print, by hand or with the models you pick. The Assistant
and Home prompts can create objects too, and can hand work to other tabs. Download links for free slicers and CAD tools are
inside the tab.

**Claude Code and Codex on the WebOS desktop, and an iPhone app that stays put (pass 62).** The WebOS desktop has real
terminals on the Linux that runs inside the tab: Claude Code (on your own account, or answered by GlassBox's models),
Codex, and a plain shell. Drag on the desktop to select icons with a box, and right-click (or hold a finger) for a menu on
the desktop, an icon, a selection, a window or the dock. The Home Screen app no longer pinches out of size (Settings can
turn zoom back on), long pages have an "On this page" list under their title, and long lists start short with a filter.
Every tab was checked at iPhone size, one by one ([what was found and changed](dev/pass62/AUDIT-62.md)).

The **WebOS Browser** opens sites that refuse to be shown inside another page: the Linux in the tab fetches them, so
cross-origin rules do not apply. Links, forms, back and forward, cookies, search and a server running in that Linux all
work; a right-click or a held finger gives a menu on any link. Pages are shown in a sealed frame and their scripts do not
run, so script-built sites fall back to a reader, a real tab, or the full browser on the Linux desktop. Sites that block
automated visitors (Reddit, the New York Times) still refuse. Linux needs Chrome or Edge 137+, Firefox 153+, or
Safari and iOS 27+; elsewhere the Browser uses the reader.

**Attach a Mac app or a whole folder (pass 61).** The + menu takes Mac apps (and iPhone .ipa files): GlassBox reads
what the app is (name, version, which chips and macOS it needs, what it is built with, the permissions it asks for, the
files it opens) and never runs it; even a 500 MB app is read in a moment. "A whole folder" attaches a project folder,
and folders or apps can be dropped straight from Finder. Local thinking models are no longer given small caps they
would spend thinking, and one that starts repeating itself while thinking is stopped instead of running on.

**Readable in every theme, and local models that are not cut off (pass 60).** Every text colour is checked against its
own theme where colours are applied, and only lightened or darkened when it falls short, so Paper, Sepia and custom
themes stay readable, and so does the Generative UI code pane. The Living background now follows light themes. Local models
(Ollama, MLX, llama.cpp, LM Studio, vLLM) run with no output cap and no time limit unless you set one in Local, keep their
own sampling settings, stay loaded between messages, and say "Loading the model into memory" while a large model loads.
The Assistant keeps the start of the prompt the same from turn to turn, so a local model reuses what it has already read
(85–88% of each later turn, against a full re-read before). When Ollama refuses this site, the message says so and
names the one-command fix.

**Memory that condenses itself, smarter routing, live design and a Rust 3D modeller (pass 59).** Long chats send older turns
as notes written by a cheap helper model in the background (a chat on this device stays on this device unless you allow a cloud
helper), keeping your standing rules, figures and links word for word. Auto · smart picks the model by how hard the message is
and moves on once if an answer comes back empty. Flows run independent steps side by side, retry, switch to a backup model and
resume where they stopped. Attach pictures, videos, songs, documents and app bundles from Home, Chat, Agent and Research.
S1 Harness → Live design lets you watch a model build a screen as it writes it, or have Juice-1 (MagicPath's design model, your
own key) design it; sign in to MagicPath to give models its tools. 3D Editor → Sculta builds watertight models from a short
script (or a description) and opens them in the editor. On phones: Tab bar ↔ Classic both ways, press and hold for the menu,
drag to Favorites scrolls the list, no more one-letter-wide text, and the Writer keeps the screen with the keyboard up.

**Favorites, pixel pets, and replays that tell a story (pass 58).** A Favorites section sits above the others: drag any tab
onto it, or right-click (press and hold on a phone) → Add to Favorites; drag to reorder, drag out to remove. Twelve pixel pets
(cat, fox, bunny, bear, axolotl, dragon, owl, frog, slime, ghost, robot, penguin) think, type, use tools, sweat at errors,
celebrate and nap — make your own in Replay → Pets (or describe one and a model designs it), and show one on screen, where it
reacts to what your agents are doing. Agent Replay has ten looks plus any look you describe, a scene override, story mode
(chapters, narration and letterbox, saved into the video too), and agents drawn as the robot, any pet, or a different pet per
agent. Boot does less work: the accessibility pass, model lists and price parsing were the measured hotspots.

**Resizable previews, tabs you can carry, updates that land (pass 57).** In Generative UI and Studio, drag the bar between the
code and the preview to resize them (to either edge to hide one; double-click to reset), drag the preview's bottom edge or
corner to make it taller, and use ⛶ for full screen or ↗ to open it in a new tab; sizes are remembered. Dragging a tab in the
sidebar now carries it under your pointer and drops it exactly where you let go, within its section. "Update to latest"
replaces the banner that could keep coming back: it reloads, clears the app's cache if that did not land, and otherwise tells
you why instead of asking again. The health-check fixer now tests an untouched copy first: cases that only fail in your
browser (two of which were the self-test's own false alarms, now fixed) are reported as "nothing to fix in the code" without
spending anything, and its Agent mode knows how many turns it has left.

**A new WebOS, games that capture the mouse, Ultracode, and GlassBox inside Claude (passes 55–56).** WebOS has Liquid Glass
themes (dark, light, clear) with options — clear, tinted or frosted glass, strength, a magnifying dock, icons as glass tiles,
glass on every theme — plus Windows XP Luna and GNOME next to every earlier skin, a widget column, optional screensavers per
theme, an App Store (seven starter apps, Linux programs that install into your Linux session, and GlassBox add-ons) and an
Activity Monitor. The dock shows apps you keep (right-click to keep or remove) and running ones; its icons were invisible
before. Opening or closing a window no longer restarts every other app or game. Every app and game preview can capture the
mouse when you click into it, with raw mouse movement where the browser has it, and an app popped out into its own window
gets its own process (the desktop copy pauses), which fixes choppy mouse-look. Ultracode works a request with a small team
— plan, parallel workers, a skeptic for each, synthesis and a completeness check — with any model, in the Assistant, Studio
and the health-check fixer, within limits you set. A Claude Artifact build runs GlassBox inside Claude with Opus, Sonnet,
Haiku and Fable on your own Claude plan (effort low, medium or high; fast mode where the platform allows it). Design, 3D asset
and headless-3D skills attach themselves when a request needs them; the 3D connectors (Blender, Unity, Unreal, Godot, headless
Blender, three.js) use their projects' current commands; Studio can target Bevy, wgpu, three-d, Fyrox, Mach, raylib, Panda3D,
Ursina, ModernGL, G3N, Ebitengine, Unreal and Blender scripts; Next.RS is used only when you ask for it.

**Fix the health check with any model, and previews that never flash (pass 54).** When the health check finds a failing case,
Fix can now repair GlassBox right in the tab with any model you have — a cloud API, Ollama or another local server, a free
model, or one on the device — with no bridge or CLI. Guided mode tries a few candidate edits; Agent mode searches, reads, edits
and runs the checks itself. GlassBox's own self-test, run on a sandboxed copy with sabotage checks, decides whether a fix worked,
and a fix that weakens a test is refused. Small or free models get a warning first. Save the fix in this browser (a saved
build that starts instead of the official one, checks itself, and is carried over or retired when GlassBox updates;
`?official` always opens the official one), to the GlassBox.html file on your computer, as a GitHub pull request or commit,
to the bridge's folder, or as a download. The dialog also shows how to connect the bridge, with the commands. Chat and run
history now overflow into IndexedDB instead of filling localStorage. Live previews no longer strobe: an app being written
shows a placeholder until it is complete, and preview frames reload at most once every 0.7 s and fade in.

**Plugins, Flows & Boards, Agent Replay, Games in five tiers, and a Rust kernel (pass 53).**
- *Plugins tab — everything is a plugin.* A behaviour plugin hooks prompts, model calls and tool calls with
  `on(event, matcher, hook)` and `next`; it can add /commands, tools agents can call, and Flows nodes. Creator mode: describe
  one and a model writes it after inspecting what exists. "Make anything into a plugin": a skill, a prompt, a flow, a Studio
  page, an MCP server or a plugin file. Every plugin runs alone in a sandbox, sees only what you grant, and is audited before
  it runs (static rules, a test run and an optional AI review). Plugins, skills and flows can all be made, changed and audited
  by AI. Panel-tab plugins keep working.
- *Flows & Boards tab.* Node charts in n8n's format: import and export n8n workflows, draw one by describing it, or map any
  agent area (Relay, a swarm, Council, Studio, Games …) into a chart that lights up live as it works, then branch off a copy
  to run yourself. Kanban boards fill themselves from runs, or a model plans a project into cards. Per area you choose what is
  monitored, replayed and put on the board, and the same record feeds Mission Control and Graphs.
- *Replay tab.* A recap and an animation of what an agent, or a whole swarm, did. Each agent gets its own lane on one clock,
  and the scene fits the work (a construction site, a constellation, a river of decisions, an orbit). Save it as a video. Agents
  can read recaps when you allow it.
- *Games tab.* Five tiers, from a basic prototype to an AAA game looped like Ashfall. The higher tiers build one feature per
  round, and the harness, which actually runs the game (errors, frame rate, draw calls, touch, a screenshot), decides when a
  feature passes. Rounds send patches rather than whole files, and a spending limit is checked before every call.
- *Skills.* Fable Mode, Ponytail (Unlazy was already in), the Ashfall 3D game pack and the harness skills, switched on per
  pack in Plugins.
- *Faster similarity.* The response cache and the repeat detectors use a 5 KB Rust/WebAssembly kernel, measured in the
  browser on the build: 3.7–8.1× faster in Chromium and 5–6× in WebKit than before, with identical results and an identical JS
  fallback (see `native/LEDGER.md`).

**Studio in any language, references, small models that work, the S1 Harness and Decision Lab, settings that survive updates (pass 52).**
- *Install as app from anything you paste.* A file counts as a web page by what is in it, not only by a name ending in
  .html, and the app takes the page's title.
- *Build or convert in any language.* 60 languages and stacks, or type your own. Convert files you have (GlassBox as a
  re-compiler) or build something new, one file per request, with a spending limit that stops it before it goes over.
- *References.* Add a GitHub repo (its README, file list and main source files), a web page or notes. Build, Convert and
  Upgrade with AI all use them.
- *Small models that get work done.* Gemini Nano and other small models get a compact Agent prompt (909 characters instead
  of 23,085). Chrome's built-in model is held to a JSON format, so its tool calls are always well formed.
- *S1 Harness tab.* S1 Harness Mobile, whole, inside GlassBox. Any GlassBox model can be its builder or its S1: GlassBox
  gives the model the S1 instructions and holds its answers to your options.
- *Decision Lab tab.* Golden traces for S1 decisions. Star the right ones, then test any model against them for
  agreement, calibration, speed and cost, compared with the last run.
- *Your settings survive every update.* A fresh snapshot is kept. A new version puts back anything it dropped, then runs
  the health check, and offers to undo the update's effect on your settings if something fails.

**Every provider's request shape, reasoning you can see, output settings beside every model (pass 51).**
- *GPT models work again.* OpenAI's newer models refuse `max_tokens`; GlassBox now sends `max_completion_tokens` to OpenAI
  and leaves out the temperature its reasoning models refuse. For every other provider, a refusal that names a parameter is
  fixed and sent again, and the fix is remembered for that model. A short rate-limit wait is retried on its own.
- *Reasoning you can see.* Reason Lab's Provider Summary and Encrypted trace now fill for OpenAI models, through OpenAI's
  Responses API. The Raw Chain-of-Thought pane says plainly that OpenAI never releases raw reasoning, and every empty pane
  says why.
- *Output settings beside every model:* most output tokens, reasoning effort, **fast mode** (OpenAI priority processing, or
  OpenRouter's fastest provider), temperature and the per-request cost warning, for one section or all of them. You'll find
  them in every model menu, behind the ⚙ next to each section's model, and in the Assistant's composer bar.
- *Effort reaches every provider* that takes it, not only OpenRouter.
- *The Assistant's typing box sits at the bottom of the window.*

**Linux on several cores, a Linux disk that keeps, safety levels, a better `glassbox` command (pass 50).**
- *Linux on several cores.* Browsers let a page use several cores only when it is isolated from other sites, so the same
  GlassBox is also served at **`/linux`**, isolated. The Unkernel tab offers it ("Open Linux on 4 cores ↗") and has a **CPU
  cores** setting (Auto = half your threads, at most 4). Measured: four busy loops on 4 cores take about as long as one. In
  that tab the unkernel.dev desktop gets several cores too. Safari cannot isolate a page this way, so it stays on one.
- *"Keep changes" now keeps them.* Linux's saved disk had never actually been attached, so installed CLIs and their
  sign-ins were lost on reload. It now persists across power-offs, and only one tab writes to it at a time; a second tab
  gets an unsaved copy and says so.
- *Safety level* in Settings: **Locked down** (asks before every tool call and shell command, refuses to send data out
  after reading private and untrusted content, no internet for Linux), **Balanced** (asks before changes; the default) or
  **Full trust** (runs without asking). Changing a switch by hand shows **Custom**.
- *The `glassbox` command:* answers stream as they are written; you can pipe text in (`cat notes.md | glassbox ask
  "summarise"`); `glassbox chat` keeps a conversation; `glassbox status` shows the model, safety level and cores; lists are
  one per line; errors exit non-zero with the reason. The same commands now work in a terminal on your computer through
  the bridge: `node glassbox-bridge.mjs ask "…"` (`node glassbox-bridge.mjs help`).
- *`glassbox-serve.py`* answers byte ranges, so Linux starts from a GlassBox served on 127.0.0.1.
- *Snappier.* Measured on a CPU slowed to roughly a phone's speed:
  - long streaming answers no longer rebuild themselves every frame (a 6,000-token answer: stalls cut from 4.3 s to 0.13 s);
  - section switches are about a fifth faster, and the slow ones are half as many (median 56 → 41 ms);
  - the model menu opens about twice as fast;
  - the work after each render (folding long text, emoji icons, screen-reader names) no longer forces a layout per paragraph,
    and moves off the frame you are waiting for.

**Slow models finish, Upgrade picks its model (pass 49).**
- *No more "never replied" for models that were replying.* The limit on every model call now counts silence, not total
  time, so a model still writing a long answer (an upgrade, a big build) is allowed to finish. When a call really is cut
  off, the message says whether the model never answered or stopped partway, and what arrived is kept. Auto · free moves
  on to another free model when one never answers.
- *Upgrade with AI picks its model.* It uses the top-right model unless you choose another. **Several at once** asks
  each of your mixture members for a full candidate, and you choose one. It shows progress while it writes, and it can be
  stopped.
- *The ⋯ menu always opens with its controls*, including after running the health check-up from it.

**Long work on any model, Linux everywhere, a health check one click away (pass 48).**
- *Nothing a model writes is lost.* Every character a model writes or reasons is saved as it arrives. An answer cut off by
  a stall, an error, a reload or a closed tab is kept under Local → Interrupted work, and **Continue** picks it up from that
  exact point. Local and on-device models also get help automatically:
  - a conversation longer than their real window is compacted before it is sent (instructions and the newest request are
    always kept);
  - a model that goes quiet mid-answer is re-prompted with its own words and the task restated, and the rest is joined on.
- *Ollama, measured honestly.* The truncation probe gives thinking models room to answer. It reports a server that refuses
  an over-long prompt as a refusal, not a silent loss. Results from the old probe are marked for re-measuring. A model
  that really does cut silently gets **Give it a bigger window** (an Ollama variant with a bigger `num_ctx`, made in a
  second) and written instructions for doing it by hand.
- *A bigger window, set in one place.* Local → **Context window for local models** (default 32k, 8k–128k). Ollama runs a
  model with the window its Modelfile sets, or 4k by default on most computers, so GlassBox makes that number real: a model
  whose window is smaller gets a `name:ctx32k` variant (no copy of the weights) that is used in its place.
- *Free web for every model, no key.* `web_search` (DuckDuckGo, then Bing, then Wikipedia), `read_web_page` that reads a
  long page in parts, and `find_in_page` that greps it. Local models' tool calls are read in the XML forms small models
  write (`<function name=…><param name=…>`, `<invoke>`, `<function=…>`), so a call like the one minicpm5 wrote now runs.
- *Your own 3D models load.* Models chosen from disk failed on the live site ("Failed to fetch", "Network error") because
  its security policy blocked the browser's own `blob:`/`data:` addresses. They now load in the 3D editor (many at once,
  side by side, .glb/.gltf/.obj/.fbx/.stl, with Draco and Meshopt) and in PlayCanvas. Metallic models (as Kimi makes
  them) are lit by a studio environment instead of rendering black.
- *Linux as a place work happens.* **Linux (Unkernel)** is now a choice under "Where it acts": a model drives a shell in this
  tab's Linux, one command at a time, and anything risky waits for your approval. WebOS's Terminal runs in that Linux when no
  bridge is connected, and Linux and the Linux desktop are icons on the WebOS desktop.
- *The full unkernel.dev desktop.* The **Linux desktop** tab opens unkernel.dev exactly as its authors ship it (also in a
  WebOS window, or its own window for several CPUs). With the bridge running on your computer, the bridge becomes its
  network relay: inside it, `http://glassbox` is GlassBox — models, tools, MCP, files — and your computer and local network
  stay out of reach unless you allow them.
- *Interface.* ⋯ → **Run the gauntlet** (tooltip: System health check-up). Each suggestion in the bar has its own ✕, and
  "↺ N dismissed" brings them back; a toast can be clicked away. The gauntlet no longer goes red on a profile that only
  uses free models.

**Models on your device, the bridge on your phone, sign-in to subscriptions (pass 47).**
- *Your own .gguf.* Local → On this device → **Add a .gguf file** (or every part of a split one). It is kept in the
  browser's private storage, so it is still there after a reload, and runs with llama.cpp in the page
  ([wllama](https://github.com/ngxson/wllama), MIT): WebGPU where the browser has it, the CPU otherwise. It becomes a model in
  every list, nothing is uploaded, and it works in Safari on iPhone and iPad. GlassBox works around an iOS 27 Safari quirk
  that made wllama choose a build Safari cannot run. The page says how well a file will fit this device. On a phone,
  1–4B models at Q4_K_M are comfortable. Mixture-of-experts models (Granite 4.0 Tiny, LFM2 8B-A1B) answer fast for their size.
  A 9B at Q4 needs about 6 GB and fits only on 8–12 GB devices.
- *Chrome's built-in model.* Gemini Nano (the Prompt API) is a model in every list where Chrome has it: desktop Chrome
  148+ on Windows, macOS, Linux and Chromebook Plus. Google has not shipped it in Chrome for Android or iOS, and Safari and
  Firefox do not have it. The page says which case you are in. With no key and no network, the free router falls back
  to whichever on-device model is ready.
- *The bridge, inside Unkernel's Linux.* Unkernel → **Start the bridge in Linux** runs `glassbox-bridge.mjs` in the
  browser's own Linux. Everything that needs a bridge then works on a phone or tablet: MCP servers over stdio (`npx` and
  `uvx` servers), the proxy for providers that refuse browsers, and files. The first start fetches Node into Linux
  (about a minute; kept if "keep changes" is on). Connectors that drive an app on a computer (Unreal, Blender, Godot) still
  need that computer, because Linux reaches the internet, not your local network.
- *Sign in with a subscription.* Each CLI in Unkernel (Claude Code, Codex, Gemini, Kimi, OpenCode, Qwen, and now Grok
  Build) has a **Sign in** button. It runs that CLI's own login: a device code for Codex and Grok, its `/login` for the
  others. The links and codes it prints appear as buttons. GlassBox never sees or keeps the account.
- *Linux keeps starting.* unkernel's download mirror now serves only unkernel.dev and localhost pages, so GlassBox serves
  the Alpine image itself (checked against the release). Debian is still only on the mirror, so on this site choose Alpine.
- *Nothing scrolls off the screen.* On a phone or tablet no page can be slid sideways and no text is pushed past its edge;
  wide things (code, tables, chip rows) scroll inside their own box.

**Unkernel — a real Linux in a tab, wired into the rest of GlassBox (pass 46).** The 🖥 Unkernel tab boots Linux 7
compiled to WebAssembly ([unkernel](https://unkernel.dev), MIT) on your own device in about two seconds: Alpine or Debian, a real
package manager, the internet (through unkernel's public Wisp relay, your own, or off), a disk that keeps your changes, and
terminals. Inside it `http://glassbox/` is the app itself: a `glassbox` command (`glassbox tabs`, `glassbox open lab`,
`glassbox ask "…"`), an OpenAI- and Anthropic-compatible endpoint for every GlassBox model, an MCP server with GlassBox's tools,
and your Studio files at `/mnt/glassbox/studio` both ways. So Claude Code, Codex, Kimi, Gemini, OpenCode or Qwen Code installed
there (one tap each) can work the rest of GlassBox — and anything that changes something still waits for your approval. Each CLI
also becomes a model (*Claude Code · in Linux*) in every model list. A terminal on your computer — Ghostty, Warp, Terminal —
can open a shell in that Linux: start the bridge, then `node glassbox-bridge.mjs attach`. Needs a browser with JSPI
(Chrome/Edge 137+, Firefox 153+, Safari 27+); the tab says so when it is missing.

**Agent Skills (pass 46).** Skills follow the [Agent Skills](https://agentskills.io/specification) format: a folder with a
`SKILL.md` (name, description, optional licence, compatibility, metadata, allowed-tools) plus scripts, references and assets.
Import a folder, `SKILL.md` files, or a GitHub repo; each is checked against the spec; export them all as a zip. Models see a
catalog, load a skill's body when it is relevant, and read its other files only when they need them. The same folders appear
inside Unkernel at `~/.agents/skills` and `~/.claude/skills`, so the CLIs there use them too.

**Adaption (pass 46).** [Adaption](https://adaptionlabs.ai)'s hosted MCP server is a connector (datasets, synthetic data,
AutoScientist fine-tuning; training launches wait for approval), its skill pack is in the Stack, and the models you train
appear as a provider once you paste your Adaption key.

**Auto · free — every feature works with no key, and keeps working (pass 45).** With no key, the app answers with
*Auto · free*: it picks the best free model for the kind of task — code, reasoning, a quick question, a long document — from
lists each free provider publishes, read live at start and every six hours (no more hard-coded lists that go stale: the one
that named OVH's removed Mistral-Nemo is gone). If the model in use is removed, rate-limited, refuses, goes silent or stops
half-way, the work passes to the next free model and the text already written is continued, not restarted. Free sources:
Kilo's free routes (NVIDIA Nemotron-3-Ultra 550B and eight more, through the hosted gateway or the bridge), OVHcloud (18 models),
LLM7, Pollinations, a small model on your machine — and, if you switch them on, the Vexa community gateway and AI Horde
volunteers. Settings → Free models shows each model's live record. Any model can still be pinned.

**A tab bar that behaves like a native one, arranged your way (pass 43).** On a phone the app has a floating tab bar.
As a Home Screen app on iPhone it no longer bounces with the page, flashes grey on a tap or rebuilds itself as you move
around, it gives way to the keyboard the way a native tab bar does, and it keeps clear of the notch in landscape. Tap
**All → Edit tab bar** to arrange it: two to five tabs (plus All), each holding one page or a group of pages; any of 120
icons (searchable); any name; drag tabs and pages to reorder them; labels always, only under the selected tab, or off;
and whether a tab reopens where you left it or at its first page. *Start again from* rebuilds it from your setup
answers or from the section groups. Whatever you do, every section that is switched on stays in exactly one tab.


**Home.** The app opens on one page: a box to type into (Chat, Agent or Research), starts picked from your setup
answers, your recent chats, and a plain list of what is ready and what is not — with the one button that fixes each.
The sidebar has a filter, pins and recents. Every earlier look, theme and layout is still in Customise, plus two new
ones (Jet: flat and fast; High contrast).

**Approvals per call.** Tools that only look run. Tools that change something wait for your yes, on a card that shows
exactly what will be sent. You can also make everything ask, or nothing. A tool you always allow is not asked about again.

**Upgrade — the app improves itself, with any model.** Describe what you want. A model you choose (OpenRouter, any
provider, or a local one) proposes a new panel, a theme, a skill or a rule for the agent; the app checks it; nothing is
installed until you press Apply; everything can be undone. Local models are held to *additions only*. **Change the app
itself** goes further: the model edits a copy of the app's own source, and you only get that copy if it starts and passes
all of the app's own checks, next to an untouched copy, in a sandbox that cannot see your data.

**Nod.** [Nod](https://github.com/n8n-io/nod) is n8n's personal agent with its own computer and browser. The Nod tab
sends errands to a Nod you run, shows what it says and answers its approval requests. Any model here can hand work to it.
Nod refuses web pages on purpose, so this goes through the bridge.

**More platforms, and sign-in.** Meta Muse Spark, OpenAI, Anthropic, Together, Fireworks and Perplexity are one switch
and a key away (Models → Providers). "Sign in with OpenRouter" gets a key without copying one.

**A terminal anywhere.** `bash cloud/start-terminal.sh` prints one connect code; paste it in Terminal → Your own host.
A Codespace on this repo prints it for you and comes with Claude Code, Codex, Gemini CLI, OpenCode and Kimi Code.
"Shared session" lets Ghostty, Warp or any terminal app join the same shell (`tmux attach -t glassbox`).

**Faster (pass 42).** Old build against new, measured back to back with the CPU slowed four times to stand in for a phone:

| | Before | After |
|---|---|---|
| Work blocking the page at start | 1,400 ms | 510 ms |
| Switching tabs (typical / slow) | 81 / 209 ms | 41 / 95 ms |
| Drawing a streamed answer (300 updates) | 781 ms | 203 ms |
| Re-drawing a 200-message chat | 319 ms | 37 ms |
| Background work while idle (per 5 s) | 122 ms | 21 ms |
| Finding near-duplicates in 2,000 dataset rows | 3,318 ms | 22 ms |

The last row (measured at full speed) is the one piece of native code: a Rust set-similarity join compiled to WebAssembly
([native/](native/), 59 KB, identical results to the JavaScript it replaced, which stays as the fallback). Everything
else that was slow was the page doing the same drawing twice, and was fixed there. A C scanner was also built, measured
at under 3× and deleted — [native/LEDGER.md](native/LEDGER.md) has the numbers.

---

## Everything else

**Models and providers** — any model id on any OpenAI-compatible provider, live `/models`
sync, and a hand-typed escape hatch that survives every refresh · Ollama, LM Studio and
Unsloth Desktop · cross-provider reasoning-trace capture and transplant · Ultrathink for
models that expose a large thinking budget · fallback routing when a local model dies
mid-thought.

**Agents** — a bot roster that collaborates by *messaging each other*, with every handoff
recorded · a task board with artifact locks, so two bots can never overwrite each other's
work · a destructive-action gate that holds `rm -rf`, force-pushes and anything touching
money or real people until you approve it · a reasoning-model manager that plans and
delegates but never builds · Slack-style calls with browser text-to-speech.

**Documents and knowledge** — on-device OCR (PaddleOCR or Tesseract) that reads scanned
PDFs with no upload and no per-page cost · a brain that imports from Granular, Obsidian,
Logseq, Notion or any folder of markdown · real `.docx` / `.xlsx` / `.pptx` generation in
the browser · GitHub repo reverse-engineering.

**Measurement** — cost per *completed* task, not per token · prompt-cache-stable message
ordering · semantic response caching · golden traces you can regress against · A/B harness
experiments · a device lab that sweeps the UI at real viewport sizes.

**And** — MCP connectors over HTTP and stdio · OpenBot integration · web search with
domain filters · a long-horizon mode where only the harness may mark work done · office
document generation · scheduled monitors that tell you what *meaningfully* changed on a
page.

---

## Running it

### In the browser

Open **[glassbox-jet.vercel.app](https://glassbox-jet.vercel.app)**. Add a provider key in Settings
and you are working. Nothing installs.

### On your machine

| | |
|---|---|
| **macOS** | [`GlassBox-macOS.dmg`](desktop/GlassBox-macOS.dmg) — drag `GlassBox.app` to Applications. |
| **Windows** | [`GlassBox-Windows.zip`](desktop/GlassBox-Windows.zip) — unzip, run `GlassBox-Launch.bat`. |
| **Anything** | Download [`GlassBox.html`](GlassBox.html) and open it. One file. |

> **macOS first launch:** the app is not code-signed, so Gatekeeper will refuse it once.
> Right-click `GlassBox.app` → **Open** → **Open**. You only do this one time.

> **Windows** needs Python 3 on PATH (tick *Add python.exe to PATH* in the installer). The
> launcher only uses it to serve the folder locally.

**Rebuilding the desktop downloads.** Run `desktop/build-desktop.sh`. It assembles the `.app`
from the sources in this repo, builds the disk image and the Windows archive, and then verifies
each one: that the launchers' health token is present in the page and inside the first 4000 bytes
they actually read, that the assembled app serves and passes its own probe, and that the page
inside the image and the archive matches this repo byte-for-byte.

That verification is not ceremony. Both downloads had gone stale without anyone noticing: the
image carried a page five months behind, and both the macOS and PowerShell launchers probed for a
window title that had since been renamed — so the app would start its server, fail its own health
check and quit. Nothing in the web app could have detected either. Build the downloads with the
script, never by hand.

### Why a local server instead of just opening the file

Opened directly, the page's origin is `null`, and **Ollama and LM Studio both refuse a null
origin**, so local models never connect. Both launchers serve the folder on `127.0.0.1` and
walk to the next port if one is busy — they check that a port is actually serving GlassBox
before reusing it, rather than assuming.

---

## Local models

### Ollama

```bash
ollama serve
ollama pull qwen3.8:27b
```

Then press **Connect Ollama** in Settings. GlassBox probes `127.0.0.1`, `localhost` and
`[::1]` together and keeps whichever answers — macOS often runs two Ollama servers at once
(the desktop app on IPv6, a terminal `ollama serve` on IPv4), and `localhost` resolves to
IPv6 first, so a terminal-set `OLLAMA_ORIGINS` is frequently never reached.

If you opened the HTML directly rather than through a launcher:

```bash
OLLAMA_ORIGINS='*' ollama serve
```

### LM Studio

Start its local server (default `http://localhost:1234`), then add it in Settings as an
OpenAI-compatible provider. Its `/v1/models` endpoint populates the model list.

### Unsloth Desktop

Serves models behind an authenticated local API and speaks **two dialects on one port** —
OpenAI's `/v1/chat/completions` and Anthropic's `/v1/messages`. Create a key in Unsloth
(avatar → Settings → API), paste it into the **Local** tab, and press Probe. It walks
`:8000 :8888 :1234 :11435 :8080` and reports which one answered.

### The bridge — optional

```bash
node glassbox-bridge.mjs
```

A single-file Node companion, no dependencies. You only need it for things a browser
genuinely cannot do:

- run **local MCP servers** — a browser cannot spawn a process, ever
- drive installed CLI agents (Claude Code, Codex, and others it detects)
- fetch URLs that refuse cross-origin requests
- write handoff files to a folder you choose

It generates a random token at startup, hands it to the first tab that asks, and the token
dies with the process. Nothing persists. It answers only when addressed as `127.0.0.1` or
`localhost` — a web page that re-points its own name at your machine (DNS rebinding) is refused.
If you serve it under another name, list it in `GLASSBOX_HOSTS`. No computer to run it on? Start it
inside the browser's own Linux instead: Unkernel → **Start the bridge in Linux**.

---

## Building on it

`glassbox.d.ts` types the automation surface. The app exposes ~1,100 functions and state
values on `window.__gb`, which is how its own test suite drives it:

```js
/// <reference path="./glassbox.d.ts" />
const span = window.__gb.spanStart('my-call', 'llm', { model: 'x' });
window.__gb.spanEnd(span, acc);
console.log(window.__gb.checkReasoning().flags);
```

The WebAssembly inside the page is built from [native/rust/simjoin](native/rust/simjoin). To rebuild it, or to prove the
bytes in `GlassBox.html` came from that source (needs Rust with the `wasm32-unknown-unknown` target):

```bash
bash native/build.sh --verify
```

---

## Licence

MIT. See [LICENSE](LICENSE).
