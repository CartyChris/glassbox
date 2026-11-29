# Handoff — pass 46 (29 Nov 2026): Unkernel, Agent Skills, Adaption

The request: add unkernel.dev as a full Linux whose terminal can reach the rest of GlassBox, so Claude Code, Kimi, Codex and
other CLIs run inside it and operate GlassBox; let terminals such as Ghostty use those CLIs; make every CLI selectable in
any model list; add Agent Skills (agentskills.io) and Adaption. Now:

- **🖥 Unkernel tab** (`p46x/unkernel.js`). `uk46Boot` starts unkernel 0.2.0 (Linux 7.3, wasm, JSPI) with Alpine or Debian,
  a persistent disk (`openDataDisk`, optional), internet through a Wisp relay (unkernel's public one, your own, or off) and
  xterm terminals. Measured: boots in 1.1–1.5 s in Chromium and WebKit.
- **GlassBox inside Linux.** The guest's network goes through `uk46Net`: the name `glassbox` resolves to `198.51.100.46`,
  and connections to it are answered in the page by `uk46Conn`, a one-request HTTP/1.1 server (chunked bodies,
  100-continue). `uk46Api` serves `/api/help|tabs|open|ask|tools|tool|files|file|skills|mcp`, `/v1/models`,
  `/v1/chat/completions` (OpenAI shape, streams) and `/v1/messages` (Anthropic shape, streams). `/api/tool` goes through
  `toolInvoke`, so its trust gate applies. Studio files are mounted at `/mnt/glassbox/studio` both ways, and skills at
  `~/.agents/skills` and `~/.claude/skills`. `glassbox` is a shell command (`uk46Script`).
- **CLIs as models.** `UK46_CLIS` (claude, codex, gemini, kimi, opencode, qwen) install with one tap in a terminal (sign-in
  happens there and stays on the disk). `uk46Detect` finds the installed ones; each becomes `unkernel/<cli>` in `CATALOG`, so
  it appears in every model list; `streamChat` sends it to `uk46CliChat`, which runs the CLI non-interactively. unkernel's
  image already ships OpenCode.
- **A terminal on the computer attached to that Linux.** Bridge `/uk/host` (the page holds it and runs the shells) and
  `/uk/open|in|resize|close|out` (the terminal side, checked with `~/.glassbox/attach-key`). `node glassbox-bridge.mjs attach`
  turns Ghostty, Warp or Terminal into a shell there. Fixed during the gates: a second bridge on another port replaced the
  attach key and locked the first bridge's terminals out; every bridge now reuses the existing key.
- **Agent Skills** (`p46x/skills.js`). `as46Parse` (lenient YAML front matter), `as46Validate` (the spec's name, description,
  compatibility, metadata and allowed-tools rules), whole folders from GitHub (`as46FromRepo`), a picked folder or files,
  a zip export. Progressive disclosure: the catalog is in `load_skill`'s description, the body arrives when a skill loads,
  and `read_skill_file` reads its other files.
- **Adaption.** The hosted MCP server is a connector (through the deployment's gateway, which now allows
  `api.prod.adaptionlabs.ai`); `adaptionlabs/adaption-hermes-plugin` is in the Stack's skill packs; an `adaption` provider lists
  the models a user trained once they paste their key.

Checks, all on the shipped build: gauntlet 511/511 (Chromium 375/420/768/1440, WebKit 390/1024), 360/360 sabotages,
layout audit TOTAL 0 (both engines), tab bar, iOS bar, UI, agent, platforms, trust, upgrade, core, steady, the live keyless
check, and `dev/pass46/pw/uk46.mjs` PASS in Chromium and WebKit (boot, `uname`, the `glassbox` command, `/v1/models`, MCP
`tools/list`, a real answer through `glassbox ask`, the internet, a file written in Linux appearing in Studio, 58 skills
mounted, a stand-in CLI answering as `unkernel/claude`, and a terminal attached through the bridge).

Not done: real installs of the vendor CLIs were not run in the tests (they need the user's own sign-in); the stand-in CLI
proves the path. Firefox was not tested (no JSPI in Playwright's Firefox build).
