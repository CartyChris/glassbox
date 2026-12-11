# Handoff — pass 59 (2026-12-11)

Source: `dev/pass59/apply59.py` on the pass-58 build (`p59x/` holds the modules). Research and the decisions it led to:
`dev/pass59/RESEARCH.md`. Gates and results: `dev/pass59/GATES.md`, `dev/pass59/GATES-RUN.md`.

## What changed — first half: memory, routing, Flows
- **Conversation memory** (`cx59*`, store key `cx59`): older turns go to the model as notes instead of being dropped. A
  background helper model writes the notes after a turn (auto: the cheapest capable model; or one you choose; or off), with a
  plain-extraction fallback so a dead helper never blocks a turn. Standing instructions, figures and links are pulled out
  verbatim (`cx59Rules`, `cx59Anchors`) and re-added if the helper dropped them (`cx59Check`). The kept prefix stays
  byte-identical turn to turn so provider prompt caches keep hitting. A chat with a model on this device never goes to a cloud
  helper unless "cloud may help local" is switched on; a message bigger than a local model's window is read in parts on the device.
- **Auto · smart** (`sr59*`): scores every usable model by quality, price and speed weighted by how hard the message looks,
  says why, and escalates once on an empty or refused answer. Short small talk counts as easy.
- **Flows** (`flow59*`): independent nodes run side by side (bounded), a node can retry, fall back to a backup model, or carry
  on with its error, and a stopped run resumes from the first unfinished node.

## What changed — second half: phones, attachments, live design, Sculta
- **Tab bar ↔ Classic both ways** (`layout59*`): ⋯ has a two-way switch, Classic keeps a back button in the header, Favorites
  fold and open in Classic, landscape phones get an icon rail.
- **Press and hold = right click** (`hold59*`, `HOLD59`, `menu59`): 0.75 s still on a tab, dock button or favourite opens its
  menu before iOS can select text; moving first starts a drag or a scroll instead. The tab menu leads with Open / Add to Favorites.
- **Drag to Favorites** (`edge59`, `edge59Scroll`): dragging near the top or bottom edge scrolls the list (sticky Favorites and
  filter are not counted as the edge), so a tab can always reach Favorites.
- **One-letter columns** (`col59*`): after each render, any box squeezed to a letter per line is found and its row allowed to
  wrap; `pw/col59.mjs` audits all 70 tabs at 320, 390, 844×390 and 956×440 in both layouts (0 problems).
- **Writer with the keyboard up** (`kb59`): the page keeps the screen; banners and the sub-nav step aside while typing.
- **Attachments on Home, Chat, Agent and Research** (`att59*`, `ATT59`, IndexedDB `att59:<id>`): + button, paste and drop. Pictures go as image parts to models that can see and as a
  description (vision model or OCR) to models that cannot; songs to audio models or a transcript; video as frames; zip/app
  bundles as a file list plus readable files; PDFs, sheets, docs and slides as text. Chats store ids and small thumbnails only.
- **Live design** (S1 Harness, `ld59*`): any model streams its page into an opaque sandboxed frame that redraws as it writes;
  phone/tablet/desktop sizes, versions, change-this-page, Save and Send to. **Juice-1** (`juice59`) with the person's own key,
  through the site gateway (`api.tryjuice.ai` added to `api/proxy.mjs`) or the bridge: real progress, then a replay labelled as one.
- **MagicPath** (`mp59*`, `MP59`): OAuth sign-in (dynamic registration, PKCE, own sessionStorage key `mp59` and `state`, issuer
  checked) adds the MCP connector with its token; also a Connectors preset. Tokens expire: sign in again when it says so.
- **Sculta** (3D Editor → Sculta, `sc59*`, tool `sculta_build`): Rust/WebAssembly modeller loaded at runtime from jsDelivr at
  0.4.6, checked against pinned SHA-256 sums, run in an opaque frame (GPL, so not bundled). Build, "Model it" (a model writes the
  script; one repair round with Sculta's error), Open in the 3D editor, Download .glb.

## Traps
- `[data-sub39]` also matches `<html data-sub39>`: select `button[data-sub39]`.
- Chrome/Android fires its own 500 ms `contextmenu` during a hold; `hold59` swallows it while a hold is pending.
- `nav.tabs{scroll-behavior:smooth}` plus scroll anchoring made drag-scroll run backwards; `.tab-reordering` turns both off.
- `send40` used to tag the previous user message (asstSend awaits first); attachments ride on `T40.pend59` now.
- The live-design frame must not be re-created while a page streams into it: `ld59Render(true)` only redraws the controls.
- A `change` handler that replaces its own focused input throws in WebKit/Chromium during blur; defer the redraw.
- Gauntlet cases must be synchronous.

## Next
Juice-1's `reference_ids`/images and MagicPath token refresh are not wired (sign in again on expiry). Attachments in group,
MoA, ultracode and cascade modes go as text plus descriptions, not image parts.
