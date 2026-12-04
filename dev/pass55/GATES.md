# Pass 55 — gates

`node pw/p55.mjs <url> chromium|webkit` prints PASS per gate, then PASS p55. A stand-in server on 127.0.0.1:8897 plays the
Ultracode team; a fake `window.claude` plays the Claude Artifact runtime.

- [x] ultracode: with Ultracode on for the Assistant, one message is planned into 2 parts, worked by 2 workers, checked by 2
  skeptics (one finds a problem, so one repair), combined, and checked by the critic: exactly
  plan, worker, worker, skeptic, skeptic, repair, synthesis, critic. The answer is the synthesis. Studio is unaffected.
  The Assistant has an Ultracode chip. EXPECT: PASS ultracode
- [x] ultra settings: the section's output settings show the Ultracode switch with workers, most calls, the dollar limit,
  skeptics and the completeness critic. EXPECT: PASS ultraSettings
- [x] skills: the UI/UX skill attaches to "build a dashboard app with dark mode" and not to "which AI model is best"; no
  held-back skill attaches to a prompt with no query; Next.RS attaches in full only when named, and is only offered for
  "one html file that works offline"; a skill switched off never attaches. EXPECT: PASS skills
- [x] catalog: Blender `uvx mcp-for-blender`, Unity `uvx --from mcpforunityserver mcp-for-unity --transport stdio`, Unreal
  `npx -y @runreal/unreal-mcp`, Godot `npx -y @coding-solo/godot-mcp`, plus headless Blender and the three.js inspector;
  Studio targets include Bevy, wgpu, Mach, Panda3D, G3N, bpy and Next.RS. EXPECT: PASS catalog
- [x] outside an artifact, a `claudeai/*` model says where it works instead of failing silently. EXPECT: PASS outsideSaysWhere
- [x] Claude on your plan: four models listed and runnable only where the runtime exists; Opus is sent by its id with the
  complex tier; effort xhigh is sent as high; fast off is sent as false; caching off; instructions first as a standing user
  turn; the conversation ends on a user turn; the answer streams. EXPECT: PASS claudePlan
- [x] no page errors. EXPECT: PASS errors
