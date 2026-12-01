# Handoff — pass 50 (1 Dec 2026): Linux on several cores, a disk that keeps, safety levels, the glassbox command, snappier

The requests:
- more upgrades everywhere, with secure practice and everything connected;
- let people take more risk when it helps, or run more sandboxed when they choose;
- make the CLIs nicer to use in a Linux/Unix terminal and on the desktop;
- use more than one core in the unkernel window;
- then: make GlassBox extremely snappy (switching sections, prompting, clicking anything).

## Several cores
unkernel's SMP kernel runs each CPU in a Web Worker on one shared memory. Browsers allow that only in a cross-origin isolated
page. GlassBox's usual tab cannot be isolated: it embeds other sites, which isolation blocks.
- The same app is served at **`/linux`** with `COOP: same-origin` and `COEP: credentialless`:
  - `vercel.json` does this with a rewrite to `index.html` plus headers;
  - `glassbox-serve.py` does it for a local copy.
- In that page, `uk46Boot` (now in `p50x/linux50.js`) boots with `worker: true, cpus: N`. `uk50Cores` sets N:
  - Auto: half the device's threads, at most 4 (2 on phones);
  - a chosen number: capped at the device's threads and at 8;
  - always 1 where the page is not isolated.
- Worker mode accepts only specs for the disks and the network, so the in-page network object that answered `glassbox` cannot
  cross. On several cores, the guest's busybox `nc -lk -s 127.0.0.1 -p 80 -e gb-http` (Alpine) or a perl-base listener
  (Debian, whose `node` is only an installer shim) hands each connection to the host command `gb-http`. `uk50Http` answers it
  with the same `uk46Conn` server as before.
- `/etc/hosts` maps `glassbox` to 127.0.0.1 on several cores. A 1-core boot removes that line again, because the page answers
  `glassbox` itself there.
- The Unkernel tab:
  - has a **CPU cores** select;
  - shows the core count in its status line;
  - in a normal tab, offers "Open Linux on N cores ↗" (`/linux#pop=unkernel`);
  - in a browser without credentialless COEP (Safari), says why `/linux` stays on 1 core.
- The unkernel.dev desktop:
  - gets `?cpus=N` when a number is chosen;
  - inside `/linux` its frame is `credentialless`, and a credentialless frame of a COEP page is itself isolated. Measured: its
    `crossOriginIsolated` is true. Without the attribute, the frame is blocked outright.
- Measured on this Mac (12 threads): 4 cores, `nproc` 4. Four busy loops take 1.46 s; one alone takes 1.66 s.

## The disk
"Keep changes" was broken from pass 46 to pass 49:
- it called `openDataDisk({name})` without the required `template`, which throws;
- the error was caught, so Linux ran without a disk and CLIs and sign-ins vanished on reload.

Now:
- The disk is the spec `{kind:'data', template:'bundled', name:'glassbox-unkernel'}`. It works in both modes, and both modes
  share it.
- It is held under the Web Lock `glassbox-unkernel-disk`. A second tab gets mode `snapshot` (not saved) and says so.

## Safety levels (Settings, top)
`SAFE50_LEVELS` presets set switches that already exist:
- tool approvals (`trust42`);
- the private-data + untrusted + send-out check (`TRI`, warn or block);
- bot-network and self-improvement approvals;
- clicks that commit (`S1CFG.allowConsequential`);
- app control (`APP42`);
- Linux's internet;
- one new switch, shell approvals for a model's commands in Linux (`SAFE50S.shell`: all, risky or none).

The levels:
- **Locked down:** asks for everything, blocks the send-out combination, turns Linux's internet off (and remembers what it was).
- **Balanced:** the default.
- **Full trust:** runs everything without asking, and still warns and logs.
- Any hand-changed switch shows **Custom**, with what differs.
- At every level: the computer and LAN stay out of Linux's reach until that box is ticked, keys go only to their provider,
  and every action is logged.

## The glassbox command
- **Inside Linux** (`p50x/glassbox.sh`, embedded as `uk46Script`):
  - `ask` streams, takes piped text, and sends the prompt as a raw `text/plain` body (no shell-built JSON);
  - `chat` keeps a session (`uk50Keep`: 20 sessions, 40 turns each);
  - also `status`, line-per-item lists (`--json` for JSON), `put` from a pipe, usage lines, and non-zero exits.
- **On the computer:** `node glassbox-bridge.mjs help|status|ask|chat|models|tabs|tools|files|skills|open|tool|get|put`.
  - The bridge's `/gb/http` takes the attach key, hands the request to the paired page as one `glassbox` connection, and
    writes the page's raw reply back to the socket.
  - `whoami` advertises `gbhttp`, so an old bridge is reported as too old.
- **`glassbox-serve.py`** now answers single byte ranges. unkernel reads its disk image by range, so before this, Linux could
  not start from GlassBox served on 127.0.0.1.

## Snappier (measured, then fixed)
`dev/pass50/pw/perf50.mjs` times every section switch until the next painted frame (first and second visit), real tab-bar
clicks (Event Timing, i.e. what INP reports), a prompt from Send to the request and to the first words, and boot.
`stream50.mjs` measures a long answer streaming (heartbeat lateness, long tasks) and checks that the live answer equals a full
render. `prof50.mjs`, `bootprof50.mjs` and `menuprof50.mjs` profile with the CPU slowed 6× (roughly a phone).

What the profiles found, and the fix for each:
- **Streaming answers rebuilt themselves every frame.** The tail patch (`mdTail42`) required the safe cut not to have moved, but
  the cut moves whenever a paragraph or list item finishes, which is nearly every frame. So each frame replaced the whole
  message, and the scroll-to-bottom laid all of it out again.
  - Now the nodes already on screen are kept, and the new head is counted from the short tail (`_md42.tailHtml`). The boundary
    check also tolerates the emoji/clamp passes' marks.
  - A 6,000-token answer at 4× CPU: long tasks 32 → 2 (1.87 s → 0.13 s), render time 3.8 s → 1.1 s, heartbeat p95 60 → 12 ms.
  - Correct throughout: 30 mid-stream comparisons with a full render and the final one match, for plain text and for headings,
    code, tables, nested lists and quotes.
- **Layout thrash after every render.** `clamp36` read `clientHeight` and wrote a class for each long paragraph in turn: one
  forced layout per paragraph, from a MutationObserver after every render. Now all the reads happen first, then all the
  writes. Below 700 px it measures nothing, and `checkVisibility()` replaces the layout read.
- **The model menu** built all 761 options as separate elements, each parsed and wired on its own, on opening and on every
  keystroke. Now it builds one string with one delegated handler; the first 150 options come at once and the rest a task later
  (dropped if another keystroke came first). Opening at 6× CPU: 248 → 88–168 ms.
- **Other fixes:**
  - The emoji pass skips content with no emoji (one text test instead of a walk with a selector test per node).
  - Naming controls for screen readers runs in idle time (still within 250 ms) and scans a node inside another queued node once.
  - The tab bar scrolls the active tab into view in the next frame instead of forcing a layout inside `go()`.
  - The Model hub's 761-option datalist is rebuilt only when the catalogue changes.

Pass 49 as shipped against this build, measured back to back with the CPU slowed 6× (`perf50-before6b.json`,
`perf50-after6b.json`):
- all 64 sections, first visits 4.77 → 3.93 s, second visits 4.16 → 3.35 s;
- median second visit 56 → 41 ms; second visits over 50 ms 36 → 18; first visits over 100 ms 12 → 8;
- Model hub (first visit) 359 → 289 ms; Local 192 → 149 ms;
- a 6,000-token streamed answer at 4×: 65 long tasks (4.3 s) → 2 (0.13 s).

On this Mac without throttling, a switch was already about one frame (median 21 ms) and still is (20 ms). Boot and Send were
already quick (6×: the request leaves ~20 ms after Send) and are unchanged.

Looked at and not shipped:
- `content-visibility:hidden` for inactive sections kept their layout (10% faster second visits), but `getClientRects()` and
  `offsetParent` then report hidden sections as visible. Code relies on that: a local-server probe started polling in the
  background on phones (steady44 caught it). Reverted.
- `content-visibility:auto` on cards was faster on Settings, but its paint containment clips the dropdown menus that open
  inside cards.
- Deferring every section's render until after the first paint: too many callers read what `go()` renders straight away.

## Checks
`dev/pass50/GATES.md` and `dev/pass50/GATES-RUN.md`. New test: `dev/pass50/pw/uk50.mjs` (L1 several cores end to end, L2 the
usual tab, L3 WebKit, S1 safety levels, H1 the host CLI through a real bridge).

## Not done
- No settings screen for how many CPUs the *embedded* desktop uses outside `/linux`: browsers do not allow more than one there.
- Changes made in the `/linux` tab reach the usual tab only when it reloads. They share storage but not memory.
