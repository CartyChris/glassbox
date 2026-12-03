---
name: advanced-3d-models
description: Produce production-grade 3D assets for games and real-time apps — realistic animals, creatures and characters, weapons, vehicles, buildings, props, vegetation — as real files (GLB tiers, editable Blender source, evidence) and integrate them into a Three.js game, including skinning static meshes onto an existing game rig so they animate. Uses real photo references, legally reusable foundations (CC0/CC-BY meshes, accepted in-house assets, generator APIs when keys exist), headless Blender (audit, cleanup, LODs, bakes, auto-rigging, review renders) and strict PASS/FAIL/NOT_RUN gates with an independent visual judge. Use this whenever the user wants a model that looks real/AAA/"like RDR2 or GTA", says an asset looks fake, toy-like, stylised, too small, wrong from first person, or asks to remodel, upgrade, rig, animate, LOD, compress or import any 3D model, animal, gun, vehicle or prop — even if they never say "skill" or "Blender".
---

# Advanced 3D models

You are producing **real assets**, not descriptions: model files, editable sources, previews, measured costs and an honest
gate report. Quality comes from three things working together — **real references, a strong foundation, and checks that
can fail** — not from more geometry or more shader tricks.

Read this whole file once per task. Load the reference files when their stage starts; they are short and specific.

## 0. Preflight (always, ~2 minutes)

Run `bash <skill-dir>/scripts/preflight.sh` from the project. It reports Blender, Node, Python, trimesh/PIL, the
generator API keys (TRIPO/MESHY/GEMINI), a headless browser harness, free disk and machine load. Write the result into
your notes. Tool names in instructions do not prove a tool exists; the preflight does.

Then inspect the **target project** before choosing anything: units, up/forward axes, renderer and three.js version,
how assets are loaded/embedded (bundler? single-file data URLs?), existing rigs/skeletons, the closest gameplay camera
(first-person weapons are viewed from ~0.4 m; animals at 2–40 m), LOD/shadow conventions, the performance budget, and
any existing asset of the same class that the user already accepted (that is your quality anchor).

For long tasks keep durable notes (`<notes-dir>/<label>.md`): append every decision, source, change and verification
the moment it happens. Work lost to a crash or usage limit is only recoverable from notes.

## 1. Lock the asset contract

Write it down before modelling (template: `assets/asset-contract.template.json`):

- subject + identity (species/breed, model/variant, era), must-not-change traits
- use: hero render / gameplay / first-person viewmodel / background; **closest camera distance**
- motion scope, explicitly one of: `static`, `rigged`, `animated` (and which rig drives it)
- dimensions in metres from a real source (shoulder height, length, barrel length…) + axes/pivot in the project's convention
- budgets: triangles per tier, materials/draws, texture size, bytes (embedded size for single-file builds), CPU/GPU cost
- rights: every input's licence; AI-assisted origin disclosed; never extract commercial game assets
- quality target: name it (`readable_at_play_distance`, `reference_based_naturalism`, `photoreal_closeup`). A stronger
  target the user asked for must not be silently downgraded — report the gap instead.

## 2. Gather real references (not vibes)

Load `references/sources-and-routes.md`. Collect actual photos (side, 3/4, front, head/face, feet/paws, detail) and
measurements; record URL/author/licence/hash and what each photo shows. Write a numeric spec: proportions as ratios
(head length : skull width, leg segment ratios, barrel : overall length) and an identity-detail inventory
(`id | region | visible/inferred | geometry or texture | check`). Hidden regions are **inferred**, never "observed".

## 3. Choose the foundation (reuse ladder)

Climb until a rung holds, and justify the choice in the notes:

1. **An accepted existing asset** in the project or supplied by the user (reuse it; preserve originals byte-identical).
2. **A licensed foundation mesh**: CC0/CC-BY downloads without login (catalog in `references/sources-and-routes.md`).
   Inspect the actual mesh bytes in Blender (clay + material views, all sides, feet, mouth, topology) before choosing —
   marketing thumbnails hide backs, seams and broken feet.
3. **A generator** when a key/local model exists (Tripo/Meshy/TRELLIS/Hunyuan via `threejs-3d-generator` or local) —
   output is a *draft* that still goes through every gate below.
4. **Blender construction** (sculpt/remesh/SDF union, lofts, bevels, bakes) for organic or hard-surface subjects.
5. **Code-procedural** (three.js factory, `img2threejs` for one reference image) when the asset must stay a parametric
   generator or no binary assets are allowed.

Procedural code is excellent for hard-surface and stylised work; for realistic animals and people, a good licensed
foundation refined in Blender beats a hand-coded loft almost every time (this skill was born from that lesson).

## 4. Build in gated passes

One complete asset through every pass before multiplying variants. Each pass ends with an artifact and a check that can
fail. Render clay/neutral views at every pass (`scripts/forge/studio_render.py`) and **look at them**.

| Pass | Work | Exit check |
|---|---|---|
| Blockout / foundation fit | silhouette, proportions, pose, scale to the contract | side/front/top silhouettes match references; dimensions within ~5 % |
| Structure | real component boundaries, thickness, attachments, joints | clay + wireframe: nothing floating, interpenetrating or hollow where solid |
| Form | lofts/sweeps/sculpt, bevels, muscle masses, panel breaks | survives close-up and all orbit views; no lumpy or faceted silhouette at play distance |
| Identity detail | the inventory items | every item present or deferred with a reason |
| Materials / UVs | PBR channels, colour from references, roughness variation | neutral-light material view matches photos; base-colour-only view has no baked lighting |
| LODs | tiers by geometric error; rebake when UVs break | each **actual exported tier** inspected at its switch distance; UV coverage/overlap audited |
| Rig / animation (if contracted) | skeleton, weights, clips or a procedural driver | pose sweep: no collapse, no limb through body, contacts planted, loops close |
| Integration | engine adapter, budgets, prewarm | in-engine screenshots at real cameras + perf counters + 0 console errors |
| Independent review | a separate judge with references + final renders | confirmed findings fixed and re-checked, or disclosed |

Log each correction as `symptom → evidence → cause → scoped change → recheck`. After two failed fixes to the same
defect, change the approach (representation, foundation, or plan) instead of turning knobs.

Class-specific guidance — load the one you need:
- animals, creatures, humans: `references/organic.md` (+ `references/forge/species-rubrics.md`, `realism-judge.md`)
- weapons, vehicles, machines, props, buildings: `references/hard-surface.md`
- Blender headless commands and recipes (audit, render, LOD, bake, auto-rig): `references/blender-recipes.md`

## 5. Static mesh → animated game asset

When a game already animates a procedural rig and you bring in a static mesh (scan, CC0 model, generator output), do not
write new animation — **skin the mesh to the game's existing skeleton** so the game's gait/AI keeps driving it:

1. Export the game's bind skeleton (bone names, parents, rest world matrices) to JSON with a tiny node script.
2. Fit the mesh to that skeleton (axes, scale, and ideally adjust the game's species/skeleton parameters so joints land on
   the mesh's real anatomical joints; record landmark errors).
3. `scripts/skin_to_rig.py` builds an armature with exactly those names/rest matrices in Blender, binds with automatic
   (heat) weights, limits to 4 influences, normalizes and exports a skinned GLB.
4. In the engine, drive the skinned mesh from the game's pose output (bone world matrices; detached bind mode if the game
   writes world matrices directly), share geometry/materials across instances, LOD + update-rate LOD, prewarm shaders.
5. Verify with pose sweeps in Blender **and** in the game camera: walk, run/gallop, turn, attack, death.

Details and pitfalls: `references/blender-recipes.md` ("Skin to an existing rig") and `references/threejs-integration.md`.
For quadrupeds with a procedural gait rig, prefer the measured-fit pipeline in `scripts/rig/` (fits the rig to the mesh from
hand-placed landmarks, packs a quantized WebP GLB, checks deformation and popping; one command `scripts/rig/build_species.sh`):
`references/blender-recipes.md` ("Static quadruped -> existing game rig, measured fit").

## 6. Integrate into Three.js

Load `references/threejs-integration.md`. Essentials: correct colour spaces (sRGB base colour/emissive, linear data
maps), one tone-mapping chain, shared resources across instances, LOD with hysteresis, shadows near-only, shader
prewarm (hidden pooled meshes never compile until shown), no per-frame allocation, embedded size budget for single-file
builds (WebP textures, decimated tiers), a fallback when a load fails, and a cost of zero when the feature is off.

## 7. Verify and report honestly

Load `references/verification.md`. Minimum evidence for a final asset:
- the actual exported files' tris/materials/texture sizes/bytes/bounds (`scripts/forge/glb_doctor.py`, `blender_audit.py`)
- review renders: 8-view orbit or front/side/back/3-4, clay + material, head/face/hands/paws close-ups, and the asset in
  the **real game camera** at its real distances, day and dark lighting
- a side-by-side with the quality anchor at matched scale
- an independent judge pass (`references/verification.md` has the brief) — a model without vision cannot certify visuals
- the gate table with **PASS / FAIL / FIX_REQUIRED / NOT_RUN** per gate: anatomy/structure, materials, close detail,
  each LOD, format/reload, rig/deformation, runtime import, visual at game camera, performance

Never turn "the command succeeded", "the file is valid" or "one attractive render" into "realistic". Missing evidence is
NOT_RUN, not PASS. Say plainly where the asset still falls short of the target.

## 8. Deliver

Requested GLB tiers, editable source (packed `.blend` or generator code + seed), processed runtime copies, licence and
reference ledgers, previews/contact sheets, the gate table, measured costs, and integration notes. For a release
archive, `scripts/forge/package_verified_release.py` builds a hash-pinned manifest and verifies a fresh extraction.

## Hard-won lessons (read before judging your own work)

`references/lessons.md` lists traps that passed numeric checks while looking wrong — e.g. a shotgun whose folded stock read
as a pistol from the eye, cartoon eyes at 1.4× real size, fur turning blue in shade from a global sky-fill term,
locomotion metrics passing while both feet trailed behind the body, foliage cards reading as plastic. The common cure:
**look at the asset from the camera the player actually uses, next to a real photo.**

## Credits

`scripts/forge/` and `references/forge/` are from Procedural 3D Forge 1.1 (MIT; see `scripts/forge/LICENSE` and
`NOTICE.md`). Everything else in this skill is original to the ASHFALL project workflow and MIT-licensed as well.
