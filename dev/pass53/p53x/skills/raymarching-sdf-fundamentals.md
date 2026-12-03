---
name: raymarching-sdf-fundamentals
description: Core raymarching + signed-distance-field (SDF) technique used in most 3D Shadertoy-style shaders — sphere tracing, primitive distance functions, normals, and basic lighting.
---

# Raymarching & Signed Distance Fields (SDF)

Raymarching renders a scene by marching a ray step-by-step through space, using a
**distance field** to know how far you can safely step without passing through
geometry (sphere tracing). No mesh, no vertices — the whole scene is math.

## 1. The core loop

```glsl
// Distance from point p to the nearest surface in the scene.
// Every primitive/combination lives inside this one function.
float map(vec3 p) {
    float sphere = length(p - vec3(0.0, 1.0, 0.0)) - 1.0;
    float floorPlane = p.y; // signed distance to the y=0 plane
    return min(sphere, floorPlane);
}

// March a ray from `ro` in direction `rd`, return the hit distance (or -1).
float raymarch(vec3 ro, vec3 rd) {
    float t = 0.0;
    for (int i = 0; i < 100; i++) {
        vec3 p = ro + rd * t;
        float d = map(p);
        if (d < 0.001) return t;      // close enough — treat as a hit
        if (t > 100.0) break;         // ray escaped the scene
        t += d;                        // step exactly as far as it's safe to
    }
    return -1.0;
}
```

The key idea: `map()` never lies — it always returns a distance that's safe to
step by, so you never overshoot through thin geometry as long as every distance
function in your scene is a true (or lower-bound) SDF.

## 2. Common primitive distance functions

```glsl
float sdSphere(vec3 p, float r) {
    return length(p) - r;
}

float sdBox(vec3 p, vec3 b) {
    vec3 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float sdPlane(vec3 p, vec3 n, float h) {
    // n must be normalized
    return dot(p, n) + h;
}

float sdTorus(vec3 p, vec2 t) {
    vec2 q = vec2(length(p.xz) - t.x, p.y);
    return length(q) - t.y;
}

float sdCylinder(vec3 p, float r, float h) {
    vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
    return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}
```

## 3. Combining shapes

```glsl
float opUnion(float a, float b)      { return min(a, b); }
float opSubtract(float a, float b)   { return max(-a, b); }
float opIntersect(float a, float b)  { return max(a, b); }

// Smooth union — blends two shapes together instead of a hard min().
// k controls the blend radius (try 0.1–1.0).
float opSmoothUnion(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
}
```

Domain repetition (infinite copies of a shape for free):

```glsl
vec3 opRepeat(vec3 p, vec3 period) {
    return mod(p + 0.5 * period, period) - 0.5 * period;
}
```

## 4. Surface normals from the distance field

The gradient of the distance field at the surface IS the normal — no stored
per-vertex normals needed:

```glsl
vec3 calcNormal(vec3 p) {
    const float eps = 0.0005;
    const vec2 h = vec2(eps, 0.0);
    return normalize(vec3(
        map(p + h.xyy) - map(p - h.xyy),
        map(p + h.yxy) - map(p - h.yxy),
        map(p + h.yyx) - map(p - h.yyx)
    ));
}
```

## 5. Basic lighting

```glsl
vec3 shade(vec3 p, vec3 rd) {
    vec3 n = calcNormal(p);
    vec3 lightDir = normalize(vec3(0.6, 0.7, -0.5));

    float diffuse = max(dot(n, lightDir), 0.0);
    vec3 reflectDir = reflect(rd, n);
    float spec = pow(max(dot(reflectDir, -lightDir), 0.0), 32.0);

    vec3 albedo = vec3(0.8, 0.3, 0.2);
    vec3 ambient = albedo * 0.15;

    return ambient + albedo * diffuse + vec3(spec);
}
```

## 6. Full `mainImage` skeleton (Shadertoy-style entry point)

```glsl
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;

    // Camera
    vec3 ro = vec3(0.0, 1.5, 4.0);              // ray origin (eye)
    vec3 rd = normalize(vec3(uv, -1.5));         // ray direction (FOV via the -1.5)

    float t = raymarch(ro, rd);
    vec3 col;

    if (t > 0.0) {
        vec3 p = ro + rd * t;
        col = shade(p, rd);
    } else {
        col = mix(vec3(0.6, 0.7, 0.9), vec3(0.1), uv.y + 0.5); // sky gradient
    }

    col = pow(col, vec3(0.4545)); // gamma correction
    fragColor = vec4(col, 1.0);
}
```

## Gotchas

- **Step count vs. quality**: too few iterations = geometry cut off in the
  distance; too many = slow. 64–128 is a typical range.
- **Epsilon too tight** causes banding/noise on surfaces; too loose causes
  visible "faceting". `0.001 * t` (scale by distance) often works better than
  a fixed epsilon for scenes with real depth.
- **Non-Euclidean distortions** (twist, bend) break the true-distance
  guarantee — reduce your step size (e.g. multiply by 0.5–0.8) when using them
  or you'll get overshoot artifacts.
- **Shadows**: reuse `raymarch` from the hit point toward the light; offset
  the start point along the normal (`p + n * 0.01`) to avoid immediate
  self-intersection.
