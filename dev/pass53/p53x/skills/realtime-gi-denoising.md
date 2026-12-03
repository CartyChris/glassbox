---
name: realtime-gi-denoising
description: Denoising stochastic screen-space GI/AO/shadows in a rasterized three.js engine — temporal accumulation (TAA-style), animated low-discrepancy noise, bilateral upsampling, packing pitfalls, and brightness floors. Use when lighting shows grain, stipple, crawl, ghosting, or crushed-black surfaces in any real-time GI/AO pipeline.
---

# Real-time GI/AO Denoising (screen-space, three.js-compatible)

Distilled from the standard literature and the technique stacks of
gkjohnson/three-gpu-pathtracer, erichlof/THREE.js-PathTracing-Renderer, and
0beqz (enhance-shader-lighting / realism-effects). Those libraries need module
builds + BVH and can't be dropped into a single-file r128 engine — but their
*convergence recipe* ports directly. It is always the same three stages:

**jittered sampling → temporal accumulation → edge-aware spatial filter.**

## The core law

One ray per pixel is ALWAYS noisy. You cannot fix it with a stronger blur:
- **Animated noise + no accumulation** = crawling grain (shimmers every frame).
- **Frozen noise + spatial blur only** = fixed stipple pattern burned into the
  lighting (blur can't remove structure it can see). Both ship as "grainy".
- **Animated noise + temporal accumulation** = converges to the true value in
  ~1/(1-blend) frames. This is the only correct fix.

## Stage 1 — jittered sampling (the noise)

Interleaved Gradient Noise (IGN) is the right per-pixel base:
`fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715))))`.
Animate it with a **golden-ratio 2D sequence**, not `time`:
`offset = fract(frame * vec2(0.75487767, 0.56984029)) * K` (K ≈ few hundred),
added to `gl_FragCoord.xy` before IGN. Golden-ratio steps give maximally
uniform coverage of the noise domain → fastest convergence, no visible cycling.
Pass `frame` as a float uniform, increment each render, wrap at ~4096.

## Stage 2 — temporal accumulation (the actual denoiser)

Ping-pong two render targets at the GI buffer's resolution:
`out = mix(current, history, blend)` with `blend ≈ 0.85–0.92`.

Non-negotiable details:
- **Neighborhood clamp against ghosting**: clamp `history` to the min/max of
  the current frame's 3×3 (or 5-tap cross) neighborhood, with a small slack
  (±0.05–0.1). Without it, moving characters smear dark AO trails.
- **Motion-aware blend**: compute camera translation + rotation delta per frame
  on the CPU; drop blend toward ~0.3–0.5 while the camera moves fast. Cheaper
  than reprojection and good enough for third/first-person games. Full
  reprojection (prev-frame view-proj + depth reject) is the upgrade path.
- **Quantization kills accumulation**: EMA increments smaller than one storage
  step vanish. 4-bit packed channels (e.g. `floor(a*15)*16+floor(b*15)`)
  CANNOT be accumulated — history stalls and bands. Give every accumulated
  quantity ≥8 bits: store an occlusion *product* in one 8-bit channel instead
  of two packed 4-bit values, or use extra targets.
- Interpolating a packed value bilinearly is also invalid — set the GI target
  to Nearest if you keep nibble-packing, or (better) un-pack the layout.

## Stage 3 — edge-aware spatial filter (cleanup only)

A depth-weighted bilateral (5-tap cross is fine) runs at composite time to
mop up residual variance and hide the low-res buffer:
- **Step size must be one GI-buffer texel** (`ssptDiv / fullRes`), not a
  guess. Undersampled steps skip texels on 1/3-res buffers (stair-step jaggies);
  oversized steps blur across walls.
- Weight = `exp(-(dz²)/(2σ²))` with σ scaled by view depth; reject sky.
- Do NOT rely on this pass to fix noise — that is Stage 2's job.

## Brightness floors (crushed-black surfaces)

Occlusion terms multiply: `floor_ao × floor_shadow` (e.g. 0.68 × 0.68 ≈ 0.46)
is what an all-dark pixel actually renders at — audit the PRODUCT, not each
floor. Keep the worst case ≥ ~0.55, and remember faces pointing away from the
key light already lost their diffuse term; hemisphere/ambient light is what
keeps them readable, the GI floor only decides how much darker AO can push.

## Verification (headless-friendly)

- Freeze the camera, step N frames manually (`animate()` in eval works even in
  hidden tabs), screenshot: stipple should visibly converge away within ~15
  frames at blend 0.88.
- Rotate the camera while stepping and screenshot mid-motion: no dark smears
  behind moving NPCs (clamp working), noise returns slightly (expected).
- Toggle every graphics preset; the SSPT-off path must be untouched.
- Measure fps before/after: accumulation adds one low-res fullscreen pass
  (~free); if fps dropped more than ~2, something re-allocates per frame.

See also: single-file-game-dev (a typical layout: scene render target → screen-space GI at ½–⅓
resolution → accumulation pass → composite).
