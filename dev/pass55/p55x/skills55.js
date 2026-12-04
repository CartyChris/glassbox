/* ═══ PASS 55 — skills that load themselves when a request needs them ═══
   App UI/UX craft, 3D asset sources, headless 3D pipelines and Next.RS. Seeded ON, but held back from every prompt
   (SK55_AUTO) and attached only when the request matches the skill's trigger (sk55Auto), so they cost nothing on
   unrelated work. Switch one off in Plugins → Skills and it is never attached. Next.RS is stricter: it is attached in
   full only when the person names it (or picks the Next.RS target); when a request only asks for something Next.RS is
   good at, the model is told it exists and may OFFER it, never switch to it. */
const SEED_SKILLS_7=[
{name:'app-ui-ux-craft',cat:'design',desc:'Ship app and website UI that looks and behaves like top-tier products: layout grid, type scale, spacing, colour tokens with dark mode, every state (empty, loading, error, offline), motion that respects reduced-motion, 44-pt touch targets, safe areas, keyboard and screen-reader access. Use when building or polishing any app screen, website, dashboard, game menu or HUD.',
body:`# App UI/UX craft

Good UI is mostly the absence of small mistakes. Work through this list on every screen you build.

## Structure first
- One primary action per screen, visually dominant; secondary actions are quieter (ghost/outline), destructive ones are separated and confirm or undo.
- Use a layout grid: 4-pt base, spacing from the scale 4·8·12·16·24·32·48·64. Never arbitrary gaps.
- Content width 60–75 characters for reading; cards and lists align to the same left edge.
- Group by proximity before borders; borders before boxes; boxes before colour.

## Type
- One family (system UI stack or one well-made sans) plus a mono for code/numbers. Scale ~1.2: 12·14·16·20·24·32·40.
- Body 16 px on phones (iOS zooms inputs under 16 px). Line height 1.4–1.6 body, 1.1–1.25 headings.
- Weight and colour make hierarchy; size is the last resort. Numbers that change use tabular figures.

## Colour and theme
- Define tokens (--bg, --panel, --ink, --ink2, --line, --accent, --good, --warn, --bad) and redefine them for dark mode; never hard-code a colour in a component.
- Text contrast ≥ 4.5:1 (3:1 for large text and UI icons). Do not signal with colour alone: add an icon or word.
- One accent. Saturated colour is for what you want tapped.

## Every state, not just the happy one
- Empty (what this is + the one action that fills it), loading (skeleton matching the final layout, not a spinner in a void), error (what happened, what to do, a retry), offline, partial, too much content (long names, 10 000 rows), permission denied.
- Forms: label above field, inline validation after blur, keep what was typed on error, primary button names the outcome ("Create project", not "Submit").

## Touch, phones and safe areas
- Targets ≥ 44×44 pt with ≥ 8 pt between. Thumb zone: primary actions low on phones.
- Respect env(safe-area-inset-*) and viewport-fit=cover; use 100dvh not 100vh; no horizontal page scroll at 320 px.
- Bottom sheets and tab bars on phones; side panels and split views on wide screens.

## Motion
- 150–250 ms, ease-out entering, ease-in leaving; animate opacity and transform only.
- prefers-reduced-motion: remove movement and keep the state change. Never flash: no more than 3 flashes a second (WCAG 2.3.1); fade, do not strobe.

## Access
- Real buttons and links; visible focus ring; logical tab order; Escape closes; aria-label on icon-only buttons; live regions for async results.

## References worth matching
Apple Human Interface Guidelines, Material Design 3, the Radix and shadcn/ui component behaviours, WAI-ARIA Authoring Practices for widgets. Copy their behaviour and spacing logic, never their branding.

## Before you call it done
Check at 320, 390, 768 and 1440 px wide, light and dark, keyboard only, with the longest real content, and with the network off.`},
{name:'3d-asset-sources',cat:'3d',desc:'Where to get real, legally reusable 3D models, textures and HDRIs for games and 3D apps, and how to make them web-ready: CC0 libraries, licence checks, glTF/GLB with meshopt or Draco, KTX2 textures, LODs. Use when a request needs 3D models, props, characters, environments, materials or skies rather than primitive shapes.',
body:`# 3D asset sources and the web-ready pipeline

Prefer a real asset over a box with a colour. Use these, in this order, and record each asset's source and licence in the project (ASSETS.md or a credits screen).

## CC0 (no attribution required)
- Poly Haven: models, PBR textures, HDRIs (polyhaven.com; API at api.polyhaven.com).
- ambientCG: PBR materials and HDRIs (ambientcg.com).
- Kenney: game-ready low-poly kits, UI, audio (kenney.nl).
- Quaternius: stylised characters (often rigged and animated), animals, props (quaternius.com).
- Smithsonian Open Access 3D: scanned objects marked CC0 (3d.si.edu). Check each item's CC0 flag.

## Reference and test models
- KhronosGroup/glTF-Sample-Assets on GitHub: canonical glTF test models (each has its own licence file).

## Attribution licences (allowed if you credit)
- Sketchfab downloadable models filtered by CC BY / CC0. CC BY needs the author's name and a link in the credits. Never use "Editorial" or NC (non-commercial) assets in something that may be sold.

## Generated assets
- Image-to-3D and text-to-3D services (Tripo, Meshy, Rodin and others) need the person's key; say so rather than inventing a model. Treat output as a draft: check scale, pivot, normals and polycount.

## Making it web-ready
1. Units: metres, Y-up, pivot at the base, facing +Z (three.js convention); apply transforms.
2. Export GLB. Optimise with glTF-Transform: \`npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress ktx2\` (or Draco). Load meshopt/KTX2/Draco decoders in three.js (MeshoptDecoder, KTX2Loader, DRACOLoader).
3. Budgets for phones: ≤ 100k triangles on screen, textures 1024–2048 px, ≤ 100 draw calls; instancing for repeats; LODs for anything seen from afar.
4. PBR: base colour in sRGB, everything else linear; an HDRI (PMREM) for lighting; ACES or AgX tone mapping.

## Never
Embed a model you have not checked the licence of, hot-link third-party CDNs for assets in a shipped build, or claim an asset is CC0 without seeing it marked so.`},
{name:'headless-3d-pipelines',cat:'3d',desc:'Drive 3D tools without a screen or through MCP: Blender (blender -b -P, MCP servers), Unity (-batchmode -nographics, MCP for Unity), Unreal (Python remote execution, commandlets, MCP), Godot (--headless, MCP), three.js under Playwright, and Rust/Zig/Python/Go 3D engines (Bevy, wgpu, three-d, Fyrox, Mach, raylib, Panda3D, Ursina, ModernGL, G3N). Use when a request asks to generate, convert, render or test 3D content from code, a CI job or an agent.',
body:`# Headless 3D pipelines

Two ways to drive a 3D tool from an agent: run it headless from the command line (repeatable, CI-friendly), or talk to a running editor through an MCP server (interactive). Use headless when the result is a file; use MCP when a person is watching the editor.

## Blender
- Headless: \`blender -b -P script.py -- args\` (bpy). Render: \`blender -b scene.blend -E CYCLES -o //out_#### -f 1\`. Export: \`bpy.ops.export_scene.gltf(filepath=..., export_format='GLB')\`.
- MCP (editor open, add-on listening): \`uvx mcp-for-blender\` (github.com/ahujasid/blender-mcp, formerly \`uvx blender-mcp\`). Headless MCP servers that start \`blender -b\` themselves exist (for example github.com/djeada/blender-mcp-server); check the README for its flags.
## Unity
- Headless: \`Unity -batchmode -nographics -projectPath P -executeMethod Build.Run -quit -logFile -\`.
- MCP: package from github.com/CoplayDev/unity-mcp in the project, server \`uvx --from mcpforunityserver mcp-for-unity --transport stdio\`; the Editor must be open.
## Unreal Engine 5
- Headless: \`UnrealEditor-Cmd Project.uproject -run=pythonscript -script=do.py\` or \`-ExecutePythonScript=\`; \`-RenderOffscreen\` for rendering without a window.
- MCP: \`npx -y @runreal/unreal-mcp\` (enable Python Editor Script Plugin and Python Remote Execution; keep it bound to 127.0.0.1). Plugin-based alternative: github.com/flopperam/unreal-engine-mcp.
## Godot 4
- Headless: \`godot --headless --path P --script tool.gd\`, export with \`--export-release "Web" build/index.html\`.
- MCP: \`npx @coding-solo/godot-mcp\` (set GODOT_PATH if it cannot find Godot).
## three.js and the web
- Test and screenshot with Playwright (Chromium uses SwiftShader without a GPU; WebGPU needs a real adapter). Wait for the first rendered frame before measuring.
- Live scene inspection from an agent: threejs-devtools-mcp (a browser bridge; needs the dev server and a tab open).
## Native engines by language
- Rust: Bevy (ECS, wgpu; headless with MinimalPlugins + ScheduleRunnerPlugin), wgpu (offscreen render to a texture and copy to a buffer), three-d (WebGL2/WebGPU, compiles to wasm), Fyrox (editor + engine), macroquad (simple, wasm-friendly).
- Zig: Mach engine (hexops/mach), raylib via raylib-zig, the zig-gamedev libraries.
- Python: Panda3D (offscreen buffers, \`window-type offscreen\`), Ursina (on Panda3D), ModernGL (standalone headless contexts), pyrender/Open3D for offline rendering.
- Go: G3N (g3n/engine), raylib-go, Ebitengine for 2D.
## Rules
Pin tool versions in the script. Write outputs to a known folder and check the files exist and are non-empty. Never claim a render or export worked without opening the result (file size, a screenshot, or a re-import).`},
{name:'nextrs-forge',cat:'framework',desc:'Build apps with Next.RS (the forge CLI): Rust-native React with app/ routing, loaders, API routes, WebSockets, forge:ai/game/store/file/realtime modules, and server, static or single self-contained HTML builds; forge pack turns any page or component into one offline file. Use ONLY when the person asks for Next.RS / forge, or after they accept it as an option.',
body:`# Next.RS (forge)

Next.RS is a Rust-native React framework. The CLI is \`forge\`. Install: \`cargo install --git https://github.com/CartyChris/Next.RS\`. Start: \`forge new my-app --template react\` (templates: react, jsx, vanilla, three, ai, pixel, arena), then \`npm install && forge dev\`.

## Layout
app/ (routes), public/ (served as-is), forge.config.json (optional; unknown keys are an error), package.json (npm deps), .env (only names listed in server.env are exposed).

## Routing (directories under app/)
page.(tsx|jsx|ts|js) is the page; layout.* wraps pages below; loader.* is server-only data; route.* is an API endpoint (not in the same directory as a page); not-found.* in app/ only. [slug] one segment, [...path] catch-all, (group) organises without changing the URL, _private is ignored. TS is preferred when several extensions exist.

## Pages
React: default export component, optional \`export const meta = {title, description, ...}\`, \`ssr = false\` for client-only (WebGL/three.js at module scope), \`revalidate = seconds\`, \`Loading\`, \`ErrorBoundary\`.
Vanilla: \`export const render = ({data, params}) => html\` (SSR/prerender) and/or \`export function mount(el, ctx) { ...; return cleanup }\`. Canvas games use mount.

## Data and APIs
loader({params, url, searchParams, request, env, signal}) returns JSON; read it with useData() or ctx.data. \`export const staticParams\` lists params to prerender for static/single-html. route.ts exports GET/POST/...; plain values become JSON; pass ctx.signal on to fetch. \`export const socket = {open, message, close}\` for WebSockets; publish/subscribe via forge:realtime.

## Modules
forge:navigation (Link, navigate, useParams...), forge:data, forge:cache, forge:store (usePersistentState), forge:ai (chat, runAgent over openai/anthropic/gemini/ollama/mock), forge:realtime, forge:file (openFile, saveFile, useDrop, useDocument, saveSelf for self-saving single files), forge:game (loop, input, fit).

## Builds
\`forge build\` (server, run with forge start), \`--target static\` (dist/, any static host), \`--target single-html\` (dist/index.html: one file, works from file:// offline, hash routing, assets inlined, compressed automatically). \`forge dev --target single-html\` develops against the real single file. No dynamic import() of app code in single-html; import assets from code (public/ is not included).
\`forge pack page.html\` or \`forge pack Component.tsx\` makes any page or one component into one offline file (CDN URLs become verified npm packages).

## Security defaults
CSP on, eval off; server fetches only to hosts in server.allowFetch; keys only from env names in server.env, never in client code.

## Writing for it here
Return files as ===FILE: path=== blocks: package.json, forge.config.json if needed, app/layout.tsx, app/page.tsx, app/**/loader.ts and route.ts, and a README with the exact forge commands. For a game, use a vanilla page with mount() and forge:game, or a React page with ssr = false and three.js.`}];
/* Held back from every prompt; attached by sk55Auto when the request matches. */
const SK55_AUTO=new Set(SEED_SKILLS_7.map(k=>k.name));
if(!store.get('skillsSeeded7',false)){
  const have=new Set(SKILLS.map(s=>s.name));
  SEED_SKILLS_7.forEach(k=>{
    if(have.has(k.name))return;
    SKILLS.push({id:uid(),name:k.name,desc:k.desc,body:k.body,tags:['seed','pass55','auto',k.cat],on:true,chars:k.body.length});
  });
  saveSkills();store.set('skillsSeeded7',true);
}
