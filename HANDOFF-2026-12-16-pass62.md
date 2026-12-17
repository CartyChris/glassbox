# Handoff — pass 62 (2026-12-16)

Base: GlassBox61.html (pass 61 as shipped) → `apply62.py` + `p62x/{cli,wos,ui,web}.*` → GlassBox.html (index.html is a byte copy).
Source and tests: `dev/pass62/`. Phone audit of all 70 tabs: `dev/pass62/AUDIT-62.md`.

## 1. Phone (`ui62*`, `zoom62*`)
- 70 tabs at 420×912: 305 → 237 screens of scrolling, 907 → 120 small targets, 6 → 0 boxes that trap scrolling. Nothing is
  wider than the screen at 375 px, and no page at 320 px.
- The installed app does not zoom (viewport locked before first paint; Settings turns zoom back on). A browser tab always zooms.
- Long pages have an "On this page" list under the title. Long lists start at 12 rows with a filter. Provider, skill and prompt cards fold.
- **Search results did not open by tap on iOS, in any earlier pass.** Hovering a row rebuilt the list; iOS sends a hover before
  the tap and drops the tap when the page changes. Never change the DOM from `mouseenter` on something that can be tapped.

## 2. WebOS desktop (`wos62*`)
- Drag draws a selection box; selected icons move, open and are removed together. Right-click or hold gives a menu on the
  desktop, an icon, a selection, a window and the dock. Escape closes only the menu.

## 3. Linux tools as windows (`cli62*`)
- Claude Code, Codex and a plain shell are WebOS windows on this tab's Linux. `cli62Pull` downloads the maker's npm build in the page,
  checks npm's SHA-512, and unpacks it on Linux's disk. The relay a hosted page gets moves about 0.3 MB/s, too slow for 130-160 MB.
- The window says when nothing will be kept (another tab has the disk, or "Keep changes" is off).

## 4. WebOS Browser (`bw62*`)
- Pages are fetched by curl in the tab's Linux, so CORS and frame refusals do not apply. Redirects are followed one at a time, each
  checked by `bw62Allowed`. Shown in an opaque frame with a nonce CSP; a site's own scripts never run.
- Limits: script-built sites need the reader, a real tab or the Linux desktop. Reddit, NYTimes and Stack Overflow refuse automated
  visitors. No CAPTCHA is worked around. Without JSPI (Safari and iOS before 27) the Browser uses the Jina reader.

## Checks
`node dev/pass62/pw/<name>.mjs http://localhost:8839/GlassBox.html`: cli62, wos62, fix62, zoom62, web62 (needs the internet), rev62.
README images: `pw/readme62.mjs`. `gb48 g4` and `p56 pin` changed on purpose: the Linux icon is a terminal, and the dock has a menu.

## 5. OpenCode, free with no account (`oc62*`)
- A WebOS window, a Home row (while no key is connected) and `unkernel/opencode:<model>` entries in every model list. Default: DeepSeek V4.1 Flash.
- OpenCode's docs say its free chat models require OpenCode, and its API sends no CORS headers. So the real client runs in the tab's
  Linux. Do not call those models directly or imitate the client.
- The names come from `https://opencode.ai/inference/v1/models` (readable from a page); the privacy notes in `OC62` come from opencode.ai/docs/zen and need
  checking when models change. Free models are free "for a limited time".
- Sign-in is `opencode auth login opencode`: their page, their code. `cli62Link` turns the printed link into a button, for a short list of hosts.
- Starting takes 45-75 s (emulated CPU). Test: `pw/oc62.mjs` (needs the internet).
