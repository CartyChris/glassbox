# Pass 51 — gate run (1 Dec 2026)

Local, on the shipped build (APP_BUILD 907b564197a6c80f), served by python's server (8839) and glassbox-serve.py (8840).

## G1–G6: this pass (p51.mjs; Chromium PASS p51, WebKit PASS p51)
- **chat:** `max_completion_tokens: 500`, no `max_tokens`, no temperature; one request, answered.
- **section:** the Assistant's own limit (1234) applied there, and Studio kept the feature's 500.
- **tools:** `ntComplete` sent `max_completion_tokens: 900` and got TOOLS-OK.
- **learned:** a generic provider refused `max_tokens` once (2 requests), then it was right the first time (1 request);
  `quirks51` holds the rename.
- **reasoning:** `/responses` with effort xhigh (from "max"), summary auto, `store: false`, encrypted include and
  `max_output_tokens: 4000`, no temperature. Summary, 1 encrypted block, the answer and 256 reasoning tokens all came back.
- **effort:** gpt-5.6-sol refused xhigh → retried with high and remembered.
- **unverified:** the summary was refused → dropped; the encrypted trace still came back; the Lab pane says to verify the
  organisation.
- **retry429:** waited for Retry-After 1 s and succeeded. **noResponses:** a 404 on /responses → Chat Completions, remembered.
- **fast:** `service_tier: priority` to OpenAI; `provider: {sort: "throughput"}` to OpenRouter.
- **lab:**
  - Provider Summary filled;
  - Encrypted trace showed "[block 0] gAAAA…" (1 block, 317 chars);
  - the raw pane said "OpenAI does not release raw chain-of-thought…";
  - the HUD showed think 256.
- **menu:**
  - effort low and Fast saved for Reason Lab from the model menu row, with the menu still open;
  - the ⚙ popover saved 777 tokens and showed the dot;
  - Reset cleared it.
- **assistant:** the Fast chip toggled "Fast on"; the Output chip opened the popover; the composer sits 42 px from the
  bottom at 2000×1090 (34 px tips strip + 8 px), down from 74.
- **guard:** a /bin/zsh.05 limit for Reason Lab warned ("exceeds your $0.05 per-request warning"); 0 never warns.

## G7: everything earlier
- **gates42:**
  - gauntlet 549/549 at Chromium 375/420/768/1440 and WebKit 390/1024;
  - sabotage 399/399 caught;
  - layout TOTAL 0 on both engines, emoji LEFT 0;
  - tabbar, iosbar, ui, agent, platforms, trust, upgrade, core: all PASS.
- **Other checks, all PASS:**
  - steady44;
  - hscroll47 at Chromium/WebKit × 375/390;
  - dev47 and uk47 on both engines;
  - gb48 g1–g4, g6, g8–g13;
  - p49 d1 + u1;
  - menu49 at Chromium/WebKit × 1280/390;
  - uk50 L1, L2, S1 and L3 (WebKit);
  - pick50 on both engines;
  - stream50 plain and rich: 1 long task each, 0 mismatches.
- **uk50 H1 and uk46 on both engines:** PASS after a fresh bridge. In the batch they ran after the bridge's 10-minute
  pairing window had closed.

## Live (https://glassbox-jet.vercel.app, after the push of ff11117)
- The live `/` equals the repo's index.html byte for byte (sha256 5352d235…); `APP_BUILD` 907b564197a6c80f.
- p51 PASS live in Chromium (GB48_LNA=1), all 16 gates:
  - chat, section, tools, learned;
  - reasoning, effort, unverified;
  - retry429, noResponses, fast;
  - lab, labUnverified, menu, assistant, guard, errors.
- menu49 PASS live (Chromium 1280).
- WebKit cannot run p51 against the live site: from an https page it refuses any request to the test's local stand-in at
  http://127.0.0.1 ("Load failed", checked directly). Real provider calls are https and are not affected; WebKit passed p51
  locally.
