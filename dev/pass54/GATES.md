# Pass 54 — gates

`node pw/p54.mjs <url-dir> chromium|webkit` writes broken54.html (a planted bug that turns one gauntlet case red) and
index.html next to the build, prints PASS per gate, then PASS p54.

- [x] spill: 400 chats and 150 runs are saved; localStorage keeps the newest prefix (under 49 KB each) and IndexedDB keeps
  everything; store-no-bulk-in-localstorage passes; nothing is lost after a reload. EXPECT: PASS spill, PASS spillReload
- [x] dialog: the failing case is listed; "Any model, here" is the first route; the bridge panel shows the macOS/Linux,
  Windows and repo commands built from the page's own origin; Fix is disabled until a diagnosis exists. EXPECT: PASS dialog
- [x] warn: a 4B Ollama model, Chrome's on-device model, a :free model and a gguf are flagged, and Fix is refused until
  "Try it anyway" is ticked. EXPECT: PASS warn
- [x] guided: the first candidate weakens the test (sabotage not caught) and is refused; the second is a real fix and is
  accepted; the harness, not the model, says so. EXPECT: PASS guided
- [x] save: the fix is saved in this browser, and a GitHub pull request is opened through the Git Data API (blob, tree,
  commit, ref, pull). EXPECT: PASS saveAlt, PASS github
- [x] saved build: after a reload the saved build runs, verifies itself (572/572) and shows its bar; when the official build
  changes, the patches are offered on top of it, and a fixed official build retires the saved one. EXPECT: PASS altRuns, PASS carry
- [x] agent: SEARCH → VIEW → PATCH → CHECK → DONE ends with a fix the harness accepts. EXPECT: PASS agent
- [x] strobe: while a Generative UI answer streams, no app frame is created (placeholder only); one frame at the end; a
  burst of 20 updates to a preview frame loads at most twice and ends on the newest. EXPECT: PASS strobe
- [x] loader safety: a saved build whose HTML is missing is switched off with the reason shown, and the official build
  starts. EXPECT: PASS loaderSafety
- [x] no page errors. EXPECT: PASS errors
