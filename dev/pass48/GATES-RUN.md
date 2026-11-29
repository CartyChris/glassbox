# Pass 48 — gate run log (29 Nov 2026)

Batch A (`dev/pass48/pw/run48a.sh`), then the reruns noted below.

```
gates42 gauntlet: FAIL chromium 375: 530/531, 64 tabs; chromium 420: 530/531, 64 tabs; chromium 768: 530/531, 64 tabs; chromium 1440: 530/531, 64 tabs; webkit 390: 530/531, 64 tabs; webkit 1024: 530/531, 64 tabs; no overflow, no page errors
gates42 sabotage: FAIL 386/386 sabotages caught, suite green again afterwards, 123 s, longest pause 1867 ms; uncaught: []
gates42 layout: PASS WebKit 440: TOTAL 0 views 65; Chromium 375: TOTAL 0 views 65; emoji drawn in the interface: LEFT 0
gates42 tabbar: PASS PASS bar (webkit): own-page tab, full at 5, rename, icon sea | PASS bar (chromium): own-page tab, full at 5, rename, icon s — own-page tab, full at 5, rename, icon search, drag reorder, open-first, move page, remove tab, labels off/selected, open first/last, survives reload, group and setup p
gates42 iosbar: PASS new build: PASS ios bar: no page bounce, touch-clean, never rebuilt while moving, no writes on resize, hides for the keyboard, content clears it | pass-42 build: FAIL ios bar: overscrollOk, touchOk, rebuildOk, resizeOk, keyboardOk
gates42 ui: PASS ui: Home is the landing page and starts work; sidebar filter and pins (persisting); 10 effects, 5 tab positions, 8 themes all apply; phone tab bar and Classic still switch
gates42 agent: PASS agent: masking saved 41% of characters sent on a 15-step run with file-sized outputs (22% on 11 short steps), same answer; repeat guard ends a loop in 3 calls; Continue carries the trajectory
gates42 platforms: PASS platforms: Meta-shaped provider syncs and answers; PKCE vector, sign-in round trip and planted-code refusal
gates42 trust: PASS trust: reads run, changes wait, decline blocks, approve runs, always-allow sticks, auto asks nothing
gates42 upgrade: PASS Chromium and WebKit: upgrade: panel becomes a sandboxed tab, theme applies and restores, accepted upgrades guide the next model, local models are additions-only, hostile replies refused, undo works
gates42 core: PASS Chromium and WebKit: core upgrade: good change accepted on a tested copy; 8 bad ones refused
steady44: PASS steady: no viewport feedback, text holds its height on every page, no redundant writes, nothing moves, zooms, draws or polls by itself
hscroll47 chromium 375: PASS sideways (chromium 375): 0 of 64 pages can scroll or spill sideways
hscroll47 chromium 390: PASS sideways (chromium 390): 0 of 64 pages can scroll or spill sideways
hscroll47 webkit 375: PASS sideways (webkit 375): 0 of 64 pages can scroll or spill sideways
hscroll47 webkit 390: PASS sideways (webkit 390): 0 of 64 pages can scroll or spill sideways
dev47 chromium: PASS on this device (chromium): a .gguf is kept, runs, answers and survives a reload (CPU); Chrome's model path lists, answers, says when to download, and is the router's last resort
uk47 chromium: PASS bridge in Linux (chromium, as a phone, from the live origin): starts and pairs, an MCP server over stdio answers, the proxy works, internet through the open relay, sign-in links and codes become buttons, the glassbox command works offline; npx MCP server: 17 tools · {"result":{"tools":[{"name"
dev47 webkit: PASS on this device (webkit): a .gguf is kept, runs, answers and survives a reload (CPU); Chrome's model path lists, answers, says when to download, and is the router's last resort
uk47 webkit: PASS bridge in Linux (webkit, as a phone, from the live origin): starts and pairs, an MCP server over stdio answers, the proxy works, internet through the open relay, sign-in links and codes become buttons, the glassbox command works offline; npx MCP server: 17 tools · {"result":{"tools":[{"name":"
gb48 g1: FAIL g1
gb48 g2: PASS g2
gb48 g3: PASS g3
gb48 g4: PASS g4
gb48 g6: PASS g6
gb48 g8: PASS g8
gb48 g9: PASS g9
gb48 g10: PASS g10
gb48 g11: PASS g11
gb48 g12: Node.js v24.19.0
gb48 g13: PASS g13
DONE
```

Reruns after fixing the reader case (it now expects source web48) and isolating g12's real-Ollama check:
```
gates42 gauntlet: PASS 531/531 at chromium 375/420/768/1440, webkit 390/1024
gates42 sabotage: PASS 386/386 caught, suite green again afterwards
gb48 g1: PASS; gb48 g12: PASS x3
bridge restarted: gb48 g5 FAIL once, then PASS; uk46 chromium PASS; uk46 webkit PASS (GB_REPO set); kl45 PASS
```

Live, after the push (commit 5a8ec05; the live file equals the repo's index.html byte for byte; live CSP
`connect-src * wss: https: blob: data:`):
```
gb48 g13 https://glassbox-jet.vercel.app/: PASS — 6/6 Kimi models, 536 colours, PlayCanvas ready (9400 tris), no CSP lines
gb48 g10 https://glassbox-jet.vercel.app/: FAIL headless (0 chats: Chrome holds a public page's requests to 127.0.0.1 until
  the person allows local network access); with GB48_LNA=1 (permission granted, as a person does once): PASS
```
