# Handoff — pass 42 (16 Nov 2026): faster everywhere, Home, approvals per call, Nod, Meta Muse, self-upgrade, a Rust kernel

| | |
|---|---|
| Build | APP_BUILD is stamped in `GlassBox.html` (base f93b49cb173f2f33); `index.html` is the same bytes |
| Gauntlet | 479 cases at Chromium 375/420/768/1440 and WebKit 390/1024; every sabotage caught; overlap 0; emoji 0 |
| Speed (old vs new, back to back, 4× CPU throttle, medians of 3) | boot long tasks 1650 → 775 ms · tab switch p50 102 → 55, p95 260 → 126 ms · streaming render 1277 → 472 ms · 200-message re-render 369 → 53 ms · idle 271 → 84 ms per 5 s · DOM at boot 27,338 → 15,091 nodes |
| E2E (real bridge, real terminal host, test doubles that enforce the real contracts) | `dev/pass42/pw`: nod42, plat42, agent42, up42, core42, term42, ui42, stream42, nat42 — one runner: `gates42.mjs <gate>` |
| Live (no scripted model) | free `ovh/gpt-oss-20b`: a theme and a panel proposed, gated, installed, undone; one edit to the app's own source accepted on a tested copy. Local `spark` (4B, Ollama): a panel proposed in 11 s under additions-only |

## What changed

**Performance — every cost found was DOM and layout, not compute.**
- Tab switches no longer rewrite the sidebar (memo keyed on what the bar shows); emoji→icon scan runs per view on first
  visit instead of over the whole page at boot; hidden 3D and graph canvases stop drawing.
- Streaming updates the message **in place** (`streamPatch42`): only the Markdown after the last safe cut and the live
  footer change; the node is kept, so an opened panel stays open. Every frame is checked identical to a fresh render
  (`stream42.mjs`). Finished threads are keyed (`thread42`): unchanged messages keep their nodes.
- Models tab draws 80 rows and adds the rest on scroll (was 720 rows / 9,826 nodes): 347 → 74 ms.
- The help-text "More" clamp measured one paragraph at a time (25 forced layouts on Settings); now one measurement.
- Screen-reader naming did a whole-document search per control; now one search per pass.
- Long card pages (Settings, Local, Model Hub, Customise, Library) skip layout of off-screen cards.

**Native code — measured first, shipped only where it won** (`native/LEDGER.md`).
- Shipped: `native/rust/simjoin` (Rust → WebAssembly, 59 KB): exact near-duplicate / train-eval leak join for Datasets.
  Identical output to the JavaScript; 8× at 300 rows, 74× at 1,000, 148× at 2,000 (3.3 s → 22 ms). JS fallback kept.
- Not shipped: a C + SIMD byte scanner for Reverse. Identical output but 0.4–2.7×, so it was deleted.
- `bash native/build.sh --verify` proves the bytes in the page came from the source in the repo.

**Agents.**
- Approvals per call (`trust42`, in the one tool gate): reads run, changes wait for a yes; or ask every time; or never.
  New installs default to "ask for changes". A server's own "read only" label does not outrank a name that says delete.
- Agent mode: old tool outputs are masked (41% fewer characters sent on a 15-step run with file-sized outputs, 22% on 11
  short steps, same answer); a repeated action is refused and ends the run as "stuck" after two; the harness labels an
  answer checked / unverified from what actually ran; a run that hits its step limit offers Continue.
- App control (off until switched on): `app_tabs`, `app_open`, `app_read`, `app_act`, `app_send`, `app_upgrade` let one
  agent work across tabs. Secret fields, file pickers and destructive controls are refused in every mode.

**Nod (n8n-io/nod, Apache-2.0).** The Nod tab connects to a Nod you run (through the bridge — Nod refuses browsers on
purpose), sends errands, shows replies and answers its approvals. Any model can hand it work with the `nod_errand` tool.
"Run it here instead" does the errand with Agent mode and approvals when there is no Nod.

**Platforms.** Meta Muse Spark (`https://api.meta.ai/v1`), OpenAI, Anthropic (through the bridge), Together, Fireworks and
Perplexity as presets with no keys inside; "Sign in with OpenRouter" (OAuth PKCE, S256) saves a key on the device.

**Upgrade tab — the app improves itself from inside, with any model.**
- Propose a panel (becomes a sandboxed tab), a theme, a skill or an Agent rule. The harness gates it; a person applies it;
  everything undoes. Accepted upgrades become worked examples for the next model ("golden upgrades").
- Local models are additions-only: nothing replaced or removed, read-only panels, always a person, thinking switched off
  so the reply is an answer (`reasoning_effort:"none"` on Ollama).
- **Change the app itself**: the model reads only the code it names (about 3,000 tokens of a 5.6 MB file), answers with
  find/replace edits, the harness refuses edits to the test suite, the gates, the security policy, keys or new web
  addresses, then starts an untouched copy and the edited copy side by side in a sandbox and runs the 479 checks in both.
  Only a copy that fails nothing the untouched one passes can be downloaded or opened.

**Home and navigation.** Home is the landing page (composer with Chat / Agent / Research, starts from the setup answers,
recent chats, readiness with the one fix for each). The sidebar has a filter, pins and recents. Two more looks: Jet (flat,
no blur) and High contrast. All ten effects, eight themes, five tab positions, the phone tab bar and Classic remain.

**Terminal.** `bash cloud/start-terminal.sh` prints one connect code to paste (address + token); a Codespace starts it
itself. "Shared session (tmux)" lets Ghostty, Warp, iTerm or any terminal app attach to the same shell.
The Kimi preset now installs **Kimi Code** (`@moonshot-ai/kimi-code`): the Python `kimi-cli` it used was archived in
September 2026.

**Also fixed on the way.** The source validator read the wrong script block since plugin templates were added and
refused every valid build (so Self → apply never worked); connector presets never pre-filled their command or address.

## Open-source projects used or wired in (checked 16 Nov 2026 with `gh api`, npm and PyPI)
n8n-io/nod (Apache-2.0) · SWE-agent/mini-swe-agent (MIT, the Agent loop's shape) · MoonshotAI/kimi-code (MIT) ·
cline/cline (Apache-2.0) · upstash/context7 (MIT) · github/github-mcp-server (MIT) · microsoft/playwright-mcp (Apache-2.0) ·
gepa-ai/gepa (MIT, the idea behind judged self-edits) · tmux · ghostty-org/ghostty (MIT). Algorithm: AllPairs prefix
filter (Bayardo et al., 2007). Finding used: observation masking (JetBrains, "The Complexity Trap").

## Not done / honest notes
- Nod itself needs Docker and Postgres; it cannot run inside a browser tab or a Vercel function. The tab drives a Nod you
  host. The fake Nod in the tests enforces Nod's access rules but is not Nod.
- Claude Code, Codex and Kimi Code need a real Linux somewhere (the owner-enabled cloud sandbox, a Codespace, or your own
  machine). A browser tab cannot run them by itself. The tmux preset was not run here (tmux is not on this Mac).
- "Change the app itself" gives you an upgraded file. A page cannot replace the file a server sent it; on the hosted site
  you download the copy or open it. Two checks behave differently inside the sandbox, so the copy is judged against an
  untouched copy in the same sandbox, not against absolute green.
- Meta's model id (`muse-spark-1.1`) came from a search result, not from Meta's own docs; Sync replaces it with what the
  API lists. Tested against a stub that speaks the API's shape, not with a real Meta key.
- Absolute timings move ±30% with machine load; the table above is old vs new measured in the same minutes. On a quiet
  machine the same build measured boot 921 ms, tab p50 41 ms, streaming 125 ms.
- The first full render of a 200-message thread is unchanged (337 → 363 ms, inside the noise).
