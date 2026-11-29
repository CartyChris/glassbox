# Pass 47 gates

## Final run, shipped build
build const APP_BUILD='3b5ff2d8e4f0b31a'
[uk46 chromium] PASS unkernel (chromium): Linux boots in the page; glassbox command, OpenAI endpoint, MCP and models answer from inside; internet; files both ways; a CLI is a model; a Mac terminal attaches
[uk46 webkit] PASS unkernel (webkit): Linux boots in the page; glassbox command, OpenAI endpoint, MCP and models answer from inside; internet; files both ways; a CLI is a model; a Mac terminal attaches
[uk47 chromium] PASS bridge in Linux (chromium, as a phone, from the live origin): starts and pairs, an MCP server over stdio answers, the proxy works, internet through the open relay, sign-in links and codes become buttons, the glassbox command works offline; npx MCP server: 17 tools · {"result":{"tools":[{"name":"echo","title":"Echo Tool","d
[uk47 webkit] FAIL bridge in Linux (webkit, as a phone, from the live origin): starts and pairs, an MCP server over stdio answers, the proxy works, internet through the open relay, sign-in links and codes become buttons, the glassbox command works offline; npx MCP server: not run
[dev47 chromium] PASS on this device (chromium): a .gguf is kept, runs, answers and survives a reload (CPU); Chrome's model path lists, answers, says when to download, and is the router's last resort
[gauntlet] PASS chromium 375: 521/521, 63 tabs; chromium 420: 521/521, 63 tabs; chromium 768: 521/521, 63 tabs; chromium 1440: 521/521, 63 tabs; webkit 390: 521/521, 63 tabs; webkit 1024: 521/521, 63 tabs; no overflow, no page errors
[sabotage] PASS 373/373 sabotages caught, suite green again afterwards, 105 s, longest pause 1544 ms; uncaught: []
[layout] PASS WebKit 440: TOTAL 0 views 64; Chromium 375: TOTAL 0 views 64; emoji drawn in the interface: LEFT 0
[hscroll webkit 390] PASS sideways (webkit 390): 0 of 63 pages can scroll or spill sideways

## Same session, build dcbfa7d7c069d9db (one change before the shipped build: Alpine by default where the mirror refuses)
build const APP_BUILD='dcbfa7d7c069d9db'
[gauntlet] PASS chromium 375: 521/521, 63 tabs; chromium 420: 521/521, 63 tabs; chromium 768: 521/521, 63 tabs; chromium 1440: 521/521, 63 tabs; webkit 390: 521/521, 63 tabs; webkit 1024: 521/521, 63 tabs; no overflow, no page errors
[sabotage] PASS 373/373 sabotages caught, suite green again afterwards, 107 s, longest pause 1634 ms; uncaught: []
[layout] PASS WebKit 440: TOTAL 0 views 64; Chromium 375: TOTAL 0 views 64; emoji drawn in the interface: LEFT 0
[steady] PASS steady: no viewport feedback, text holds its height on every page, no redundant writes, nothing moves, zooms, draws or polls by itself

## First full run, build e9a6650de34e4cf2 (before the review fixes; failures there are explained in the handoff)
build const APP_BUILD='e9a6650de34e4cf2'
[gauntlet] FAIL chromium 375: 520/520, 63 tabs; chromium 420: 520/520, 63 tabs; chromium 768: 520/520, 63 tabs; chromium 1440: 520/520, 63 tabs; webkit 390: 520/520, 63 tabs; webkit 1024: 520/520, 63 tabs; no overflow, no page errors
[sabotage] FAIL 371/372 sabotages caught, suite green again afterwards, 115 s, longest pause 1812 ms; uncaught: ["phone-page-slides"]
[layout] PASS WebKit 440: TOTAL 0 views 64; Chromium 375: TOTAL 0 views 64; emoji drawn in the interface: LEFT 0
[tabbar] PASS PASS bar (webkit): own-page tab, full at 5, rename, icon sea | PASS bar (chromium): own-page tab, full at 5, rename, icon s — own-page tab, full at 5, rename, icon search, drag reorder, open-first, move page, remove tab, labels off/s
[iosbar] PASS new build: PASS ios bar: no page bounce, touch-clean, never rebuilt while moving, no writes on resize, hides for the keyboard, content clears it | pass-42 build: FAIL ios bar: overscrollOk, touchOk, rebuildOk, resizeOk, keyboardOk
[ui] PASS ui: Home is the landing page and starts work; sidebar filter and pins (persisting); 10 effects, 5 tab positions, 8 themes all apply; phone tab bar and Classic still switch
[agent] PASS agent: masking saved 41% of characters sent on a 15-step run with file-sized outputs (22% on 11 short steps), same answer; repeat guard ends a loop in 3 calls; Continue carries the trajectory
[platforms] PASS platforms: Meta-shaped provider syncs and answers; PKCE vector, sign-in round trip and planted-code refusal
[trust] PASS trust: reads run, changes wait, decline blocks, approve runs, always-allow sticks, auto asks nothing
[upgrade] PASS Chromium and WebKit: upgrade: panel becomes a sandboxed tab, theme applies and restores, accepted upgrades guide the next model, local models are additions-only, hostile replies refused, undo works
[core] PASS Chromium and WebKit: core upgrade: good change accepted on a tested copy; 8 bad ones refused
[steady] PASS steady: no viewport feedback, text holds its height on every page, no redundant writes, nothing moves, zooms, draws or polls by itself
[kl45] PASS keyless (chromium): live lists, real answers for every kind of task, three failures handed on, half an answer continued, diagrams not run
[uk46 chromium] FAIL unkernel (chromium): Linux boots in the page; glassbox command, OpenAI endpoint, MCP and models answer from inside; internet; files both ways; a CLI is a model; a Mac terminal attaches
[uk46 webkit] FAIL unkernel (webkit): Linux boots in the page; glassbox command, OpenAI endpoint, MCP and models answer from inside; internet; files both ways; a CLI is a model; a Mac terminal attaches
[hscroll webkit 375] PASS sideways (webkit 375): 0 of 63 pages can scroll or spill sideways
[hscroll webkit 390] PASS sideways (webkit 390): 0 of 63 pages can scroll or spill sideways
[hscroll webkit 430] PASS sideways (webkit 430): 0 of 63 pages can scroll or spill sideways
[hscroll chromium 375] PASS sideways (chromium 375): 0 of 63 pages can scroll or spill sideways
[dev47 chromium] PASS on this device (chromium): a .gguf is kept, runs, answers and survives a reload (CPU); Chrome's model path lists, answers, says when to download, and is the router's last resort
[dev47 webkit] PASS on this device (webkit): a .gguf is kept, runs, answers and survives a reload (CPU); Chrome's model path lists, answers, says when to download, and is the router's last resort
[uk47 chromium] Node.js v24.19.0
[uk47 webkit] Node.js v24.19.0
