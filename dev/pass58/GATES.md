# Pass 58 — gates

`node pw/p58.mjs <url> chromium|webkit` prints PASS per gate, then PASS p58. A stand-in server on 127.0.0.1:8898 plays the
model for "describe a look" and "describe a pet". `node pw/canary58.mjs <url>` checks the call-path self-check.

- [x] favorites: right-click Council → "☆ Add to Favorites" adds it to a Favorites section above every other section (the
  section count is unchanged); clicking the favourite opens Council and marks it active; dragging Reason Lab onto the section
  lights it and adds Reason Lab there while the original list keeps its order; dragging a favourite out removes it; the
  favourites survive a reload. EXPECT: PASS favorites
- [x] replay: the Neon look recolours the lanes (first colour #ff2bd6), "a different pet per agent" and story mode draw a
  varied frame with at least two chapters; a described look ("cozy lo-fi rainy night") becomes a checked style with the rain
  effect. EXPECT: PASS replay
- [x] pets: a described pet becomes Lavender (dragon, crown), is saved, appears in the gallery and in the replay avatars;
  shown on screen it types while a Studio model call runs ("Writing code…"), thinks while an Assistant call runs, and shows a
  tool when a tool runs. EXPECT: PASS pets
- [x] no page errors. EXPECT: PASS errors
- [x] canary: after boot the call-path check is ok and no run mentions it (the pass-57 build recorded one). EXPECT: PASS canary
