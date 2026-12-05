# Pass 57 — gates

`node pw/p57.mjs <url> chromium|webkit` prints PASS per gate, then PASS p57.

- [x] drag: in the sidebar, a real mouse drag of Council released over the top half of Reason Lab puts it between Assistant
  and Reason Lab (not at the top), a copy is carried while dragging and removed after, the order is saved, and releasing does
  not navigate. EXPECT: PASS drag
- [x] update: the button says "Update to latest"; the first click reloads with a cache-busted address (attempt 1), the second
  clears this app's worker and caches and reloads (attempt 2), the third does not reload and explains why, and that build is
  not offered again; a build that landed clears the record. EXPECT: PASS update
- [x] panes: in Generative UI the splitter narrows the code pane by about the distance dragged; dragged to the edge the
  preview collapses; a double-click restores it; the bottom edge makes the preview taller and the height survives a reload;
  full screen and open-in-a-new-tab are in the preview bar and full screen works; Studio has a splitter. EXPECT: PASS panes
- [x] fixer: a failing case that passes on an untouched copy of the build is reported as "nothing to fix in the code" with no
  model call. EXPECT: PASS fixer
- [x] no page errors. EXPECT: PASS errors

Reproduction of the owner's two "Not fixed" cases: `pw/bulk57.mjs` plants 60 chats (294 KB); before the fix the real
localStorage held 45 KB and the self-test still reported 294 KB (its own leftover).
