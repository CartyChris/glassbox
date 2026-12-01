# Pass 50 — gates

Requests (1 Dec 2026):
1. more upgrades everywhere, secure practice, everything connected;
2. more risk when it helps, or more sandboxed when chosen;
3. the CLIs nicer in a Linux/Unix terminal and on the desktop;
4. more than one core in the unkernel window;
5. (follow-up) extremely snappy: switching sections, prompting, clicking anything.

- [x] G1 Linux on several cores in the isolated page.
  - Boots on 4 cores (`nproc` 4); parallel work is faster.
  - `glassbox` works there (status, tabs, piped ask, chat with history, put, error exits); so do the Studio mount, the
    internet and the terminal.
  - The saved disk keeps a file across a power-off and a 1-core boot; a second tab gets an unsaved copy and says so.
  - The unkernel.dev desktop is a credentialless, isolated frame with cpus=4.
  CHECK: node pw/uk50.mjs http://127.0.0.1:8840 L1
  EXPECT: PASS L1
- [x] G2 The usual tab: 1 core, the offer to open /linux on N cores, the desktop frame not credentialless. WebKit at /linux:
  1 core, with the reason.
  CHECK: node pw/uk50.mjs http://127.0.0.1:8840 L2 ; node pw/uk50.mjs http://127.0.0.1:8840 L3 webkit
  EXPECT: PASS L2, PASS L3
- [x] G3 Debian on several cores answers `glassbox` (perl listener; its node is an installer shim).
  CHECK: node pw/exp50f.mjs (localhost, Debian, 2 cores)
  EXPECT: via perl, nproc 2, `glassbox status` and two requests at once answered
- [x] G4 Safety levels: Locked down makes a model's shell command wait; Full trust runs it without asking; a hand change
  reads Custom.
  CHECK: node pw/uk50.mjs http://127.0.0.1:8840 S1
  EXPECT: PASS S1
- [x] G5 The glassbox command on the computer through the bridge: status, tabs, ask streams (several chunks over time) with
  a pipe, put, a clean error with exit 1, help with the alias tip.
  CHECK: node pw/uk50.mjs http://127.0.0.1:8840 H1   (bridge on 8791 running this pass's code)
  EXPECT: PASS H1
- [x] G6 Snappier, measured with the CPU at 6× (perf50.mjs before/after), with no loss of correctness:
  - a 6,000-token streamed answer has at most a few long tasks, and the live answer equals a full render mid-stream and at
    the end (plain and rich Markdown);
  - the model menu picks by click, Enter and keyboard (both engines).
  CHECK: node pw/stream50.mjs <url> 6000 ; RICH=1 node pw/stream50.mjs <url> 3000 ; node pw/pick50.mjs chromium|webkit
  EXPECT: mismatch 0, finalEqual true, longTasks ≤ 5; PASS pick
- [x] G7 Every earlier gate passes on the shipped build, it is pushed, and the live file equals the repo; /linux is isolated
  live and Linux boots there on several cores.
  EVIDENCE: see GATES-RUN.md
