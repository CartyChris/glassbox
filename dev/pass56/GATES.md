# Pass 56 — gates

`node pw/p56.mjs <url> chromium|webkit` prints PASS per gate, then PASS p56.

- [x] dock: a new desktop is Liquid Glass Dark, glass on, the first dock item is the App Store, and the dock's icons have a
  real size (they were 0: `.wos-dockb span{display:none}` hid the icon wrapper). EXPECT: PASS dock
- [x] store: a starter app installs from the App Store and runs in a frame with allow-pointer-lock, without
  allow-same-origin, and with the raw-mouse helper in its document. EXPECT: PASS store
- [x] keep: the same frame element survives opening other windows, minimising, maximising and closing one; a minimised
  window is hidden, not destroyed. EXPECT: PASS keep
- [x] pop: ↗ opens a window with no opener (its own process), whose inner frame is sandboxed with pointer lock and without
  same-origin; the desktop copy is replaced by a placeholder; "Run it here again" brings it back. EXPECT: PASS pop, PASS back
- [x] pin: right-clicking an icon keeps it in the dock. EXPECT: PASS pin
- [x] linux: with no Linux session, Linux apps say "Needs Linux" and offer to start it. EXPECT: PASS linux
- [x] monitor: the Activity Monitor measures frames per second. EXPECT: PASS mon
- [x] saver: a screensaver draws and stops on the first input. EXPECT: PASS saver
- [x] glass: "glass everywhere", the style and the strength apply to any theme. EXPECT: PASS glass
- [x] no page errors. EXPECT: PASS errors

Measured separately (`pw/choppy56.mjs`): mouse events reaching a popped-out game while the opener is busy (35 ms of work
every 50 ms), 360 moves sent through the browser's input pipeline.
