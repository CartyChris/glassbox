# Pass 50 — gate run (1 Dec 2026)

Local, on the shipped build, served by `glassbox-serve.py` (127.0.0.1:8840, /linux isolated) and python's server (8839).

## G1–G5: this pass's features
- uk50 L1 PASS:
  - /linux is isolated; 4 cores, `nproc` 4; four busy loops 1.46 s against 1.66 s for one;
  - `glassbox` works (via nc): status says "4 cores", piped ask, chat turns=1 then turns=2, put with a tab and quotes,
    exit 2 for an unknown command, exit 22 for a 404;
  - the Studio mount, the internet and the terminal (TERM-42) all work;
  - a second tab: shared disk, "will not be kept";
  - after power-off, a 1-core boot finds `/root/p50.txt`, with the hosts line removed and the page answering;
  - the desktop frame is credentialless, `cpus=4`, `crossOriginIsolated` true.
- uk50 L2 PASS: 1 core, the "Open Linux on 4 cores ↗" button pointing at /linux#pop=unkernel, the desktop frame not credentialless.
- uk50 L3 (WebKit) PASS: /linux not isolated, "cannot isolate", 1 core, `glassbox tabs` answers.
- Debian, 2 cores (exp50f.mjs, localhost): via perl, `nproc` 2, `glassbox status` "2 cores", two requests at once answered.
- uk50 S1 PASS:
  - Locked down: trust ask, private-data check block, the model's `ls` refused after one dialog;
  - Full trust: `ls` ran with no dialog;
  - back to Balanced; a hand-changed switch reads "Custom — like Balanced, except tool approvals".
- uk50 H1 PASS (fresh bridge):
  - `status`;
  - `tabs`, one per line;
  - `ask` streamed in 8 chunks over 0.8 s with the piped text;
  - `open no-such-tab` → "glassbox: no such section: no-such-tab", exit 1;
  - `put` from a pipe;
  - `help` with the alias tip.

## G6: snappier
- `stream50` (6,000 tokens, 4× CPU):
  - pass 49: 65 long tasks (4,271 ms);
  - this build: 1 long task (64 ms), heartbeat p95 7 ms, heads 1 / tails 226, 32 mid-stream comparisons with 0 mismatches,
    final equal.
- `stream50` rich (headings, code, tables, nested lists, quotes): 1 long task, 15 comparisons, 0 mismatches.
- `pick50` PASS on Chromium and WebKit: click, filter + Enter, and keyboard Enter all pick.
- `perf50` at 6× CPU, back to back (`perf50-before6b.json` → `perf50-after6b.json`):
  - first visits 4,773 → 3,930 ms; second visits 4,157 → 3,354 ms;
  - median 56 → 41 ms; second visits over 50 ms 36 → 18; first visits over 100 ms 12 → 8;
  - Model hub 359 → 289 ms; Local 192 → 149 ms.

## G7: everything earlier
- **gates42:**
  - gauntlet 543/543 at Chromium 375/420/768/1440 and WebKit 390/1024;
  - sabotage 395/395 caught;
  - layout TOTAL 0 on both engines, emoji LEFT 0;
  - tabbar, iosbar, ui, agent, platforms, trust, upgrade, core: all PASS.
- **Other checks, all PASS:**
  - steady44;
  - hscroll47 at Chromium/WebKit × 375/390 (0 of 64);
  - dev47 on both engines;
  - gb48 g1–g4, g6, g8–g13;
  - p49 d1 + u1;
  - menu49 at Chromium/WebKit × 1280/390.
- **Earlier failures, fixed and re-run:**
  - **uk46 and uk47 (both engines): PASS on re-run.** Their checks expected `glassbox tabs` to print JSON; it now prints one
    per line (`--json` still gives JSON), so both tests now accept either.
  - **uk50 H1: PASS on re-run.** It failed in the batch because the bridge had been running past its 10-minute pairing
    window.
- **Tried and reverted during this run:** `content-visibility:hidden` for inactive sections. steady44 caught a probe
  polling in the background, and layout counted emoji in hidden sections.

## Live (https://glassbox-jet.vercel.app, after the push of 4d149f9)
- The live `/` and `/linux` equal the repo's index.html byte for byte (sha256 b5ceea1f…); `APP_BUILD` 4d90c4656674dbe6.
- `/linux` sends `cross-origin-opener-policy: same-origin` and `cross-origin-embedder-policy: credentialless`.
- uk50 L1 PASS live (GB48_LNA=1):
  - 4 cores, `nproc` 4, via nc; four loops 1.45 s against 1.51 s for one;
  - status, tabs, piped ask, chat, put, error exits, the Studio mount, the internet through the open relay, the terminal;
  - the disk kept across power-off, and the second tab unsaved;
  - the desktop frame credentialless, isolated, `cpus=4`.
- uk50 L2 PASS, S1 PASS and H1 PASS live (H1 with a fresh bridge on this Mac, through the live page); L3 PASS live on WebKit.
- menu49 PASS live (Chromium 1280).
- stream50 live (6,000 tokens, 4× CPU): 1 long task (58 ms), p95 7 ms, 32 checks with 0 mismatches, final equal.
- Test fixes made for the live run:
  - uk50 opens `/` on the live origin, which serves `/GlassBox.html` as a download;
  - stream50 and perf50 can grant local network access (GB48_LNA);
  - WebKit has no such permission, so L3 runs without it.
