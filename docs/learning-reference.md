# Tastefully — 3D Component & Prop Reference Guide

> A hands-on learning doc. Every section explains **what** the component does,
> **why** it exists, and **what happens when you change the props**.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Canvas (R3F)](#2-canvas-r3f)
3. [Environment (HDRI Lighting)](#3-environment-hdri-lighting)
4. [MeshTransmissionMaterial (Glass)](#4-meshtransmissionmaterial-glass)
5. [Text (3D Typography)](#5-text-3d-typography)
6. [useFrame (Per-Frame Animation)](#6-useframe-per-frame-animation)
7. [THREE.MathUtils.lerp (Smooth Motion)](#7-threemathutilslerp-smooth-motion)
8. [Geometry (TorusKnot)](#8-geometry-torusknot)
9. [CameraRig (Scroll-Driven Camera)](#9-camerarig-scroll-driven-camera)
10. [PostProcessing (Cinematic Effects)](#10-postprocessing-cinematic-effects)
11. [Zustand Store (State Bridge)](#11-zustand-store-state-bridge)
12. [Lenis (Smooth Scroll)](#12-lenis-smooth-scroll)
13. [Common Pitfalls & Fixes](#13-common-pitfalls--fixes)

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────┐
│  <body>                                     │
│                                             │
│  ┌────────────────────────────────────────┐ │
│  │ <CanvasWrapper>  (position: fixed)     │ │
│  │   └─ <Canvas>                          │ │
│  │        ├─ <Environment>  ← HDRI light  │ │
│  │        ├─ <Text>         ← 3D text     │ │
│  │        ├─ <GlassLens>   ← glass mesh   │ │
│  │        ├─ <CameraRig>   ← scroll cam   │ │
│  │        └─ <PostProcessing> ← effects   │ │
│  └────────────────────────────────────────┘ │
│                                             │
│  ┌────────────────────────────────────────┐ │
│  │ <SmoothScroll> (Lenis)                 │ │
│  │   └─ <main>  (pointer-events: none)    │ │
│  │        └─ <page.tsx> DOM overlays      │ │
│  └────────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
```

**Key rule**: Canvas is FIXED behind everything. DOM scrolls on top.
They communicate via **Zustand store** (scroll progress, hover state, colors).

---

## 2. Canvas (R3F)

```tsx
<Canvas
  camera={{ position: [0, 0, 5], fov: 45 }}
  dpr={[1, 1.5]}
  gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1 }}
  style={{ width: '100%', height: '100%' }}
>
```

| Prop | What it does | Play with it |
|------|-------------|-------------|
| `camera.position` | Where the camera starts `[x, y, z]`. Z=5 means "5 units back" looking at origin | Try `[0, 0, 10]` — everything gets smaller. `[0, 0, 2]` — super zoomed in |
| `camera.fov` | Field of view in degrees. Higher = wider/more fisheye | `25` = telephoto look. `75` = wide angle, more distortion |
| `dpr={[1, 1.5]}` | Device pixel ratio range. **CRITICAL for performance**. Caps retina rendering | `[1, 2]` = sharper but slower. Never remove — Mac 3x retina will kill fps |
| `gl.toneMapping` | How HDR light values map to screen colors | `ACESFilmicToneMapping` = cinematic. `NoToneMapping` = raw, blown out |
| `gl.toneMappingExposure` | Overall brightness multiplier | `0.5` = darker. `2` = brighter. Useful when HDRI is too dim/bright |
| `gl.antialias` | Smooths jagged edges | `false` saves GPU but edges look pixelated |

---

## 3. Environment (HDRI Lighting)

```tsx
<Environment files="/hdri/wooden_studio_09_1k.hdr" />
```

**What it does**: Loads a 360° photo (HDRI) and uses it as the ONLY light source.
Every surface in the scene reflects and is lit by this image. No `<ambientLight>` or
`<directionalLight>` needed — the HDRI IS the light.

| Prop | What it does | Play with it |
|------|-------------|-------------|
| `files` | Path to the `.hdr` file in `/public` | Swap HDRIs from [polyhaven.com](https://polyhaven.com) to change the whole mood |
| `background` | Whether to show the HDRI as the sky | `true` = you see the studio photo. `false` = only reflections, BG stays your `<color>` |
| `preset` | Use a built-in preset instead of a file | `"city"`, `"sunset"`, `"studio"` — quick testing without downloading .hdr files |
| `environmentIntensity` | Brightness of the environment light | `0.5` = moody/dark. `2` = blown out bright |
| `blur` | Blur the background HDRI | `0` = sharp. `1` = fully blurred (soft gradient sky) |

**Why HDRI, not lights?** HDRI provides hundreds of light sources from every angle
simultaneously. A single `<directionalLight>` only lights from one direction = flat/fake looking.
HDRI = instant photorealism.

💡 **Tip**: For glass/transmission materials, HDRI is REQUIRED. The glass refracts
what's in the environment map. No HDRI = nothing to refract = invisible glass.

---

## 4. MeshTransmissionMaterial (Glass)

This is the **star of the show**. It's drei's photorealistic glass shader.

```tsx
<MeshTransmissionMaterial
  samples={6}
  thickness={0.5}
  chromaticAberration={0.2}
  ior={1.45}
  transmission={1}
  roughness={0}
  envMapIntensity={1}
/>
```

| Prop | What it does | Range | Play with it |
|------|-------------|-------|-------------|
| `transmission` | How transparent the material is | 0–1 | `0` = opaque solid. `0.5` = frosted. `1` = fully transparent glass |
| `thickness` | How much the glass distorts/refracts what's behind it | 0–5+ | `0` = flat window. `0.5` = subtle warp. `3` = heavy magnifying glass |
| `ior` | Index of refraction — how much light bends | 1.0–2.5 | `1.0` = air (no bending). `1.45` = glass. `1.52` = real glass. `2.4` = diamond |
| `chromaticAberration` | RGB color splitting at edges (the "Unseen.co" look) | 0–1 | `0` = clean. `0.05` = subtle. `0.3` = heavy rainbow split |
| `roughness` | Surface smoothness | 0–1 | `0` = mirror-smooth crystal. `0.5` = frosted glass. `1` = matte |
| `samples` | Render quality (how many times the refraction is calculated) | 1–16 | `4` = good balance. `8` = high quality. `16` = overkill. Lower = faster |
| `envMapIntensity` | How bright reflections from HDRI are | 0–5 | `0` = no reflections. `1` = natural. `3` = very shiny |
| `clearcoat` | Adds a shiny top layer (like car paint clear coat) | 0–1 | `0` = off. `1` = extra glossy layer on top |
| `backside` | Render the inside faces too | bool | `true` = thicker looking glass. More expensive to render |
| `distortion` | Wobbly organic distortion of the refraction | 0–1 | `0` = clean optics. `0.5` = wavy, organic |
| `temporalDistortion` | Animated wobble over time | 0–1 | `0` = still. `0.3` = gently breathing glass |

⚠️ **Gotcha**: If your glass is INVISIBLE, check:
1. Is there an `<Environment>` / HDRI? (glass needs something to refract)
2. Is `thickness` too high with a dark background? (refracting pure black = invisible)
3. Is `roughness` at 1? (fully matte = can't see through)

---

## 5. Text (3D Typography)

```tsx
<Text position={[0, 0, -2]} fontSize={2.5} letterSpacing={-0.05} color="white">
  PRODUCTION CO.
</Text>
```

**What it does**: Renders text as actual 3D geometry inside WebGL. NOT HTML.
This is what lets the glass material refract it.

| Prop | What it does | Play with it |
|------|-------------|-------------|
| `position` | `[x, y, z]` in 3D space | `z: -2` = 2 units behind origin. More negative = further behind glass |
| `fontSize` | Size in 3D world units (not pixels) | `1` = small. `3` = massive. Depends on camera distance |
| `letterSpacing` | Space between characters | `-0.05` = tight (cinematic). `0.1` = airy |
| `color` | Text color | Any hex/CSS color. White works best for refraction |
| `font` | URL to .woff/.woff2 file | Use a BOLD/BLACK weight — thin fonts barely show through glass |
| `maxWidth` | Text wrapping width | Limits line length. Useful for multi-word strings |
| `textAlign` | Alignment | `"center"`, `"left"`, `"right"` |

💡 **Why `<Text>` and not HTML?** HTML can't be refracted by WebGL materials.
The glass only warps things that exist inside the 3D scene.

---

## 6. useFrame (Per-Frame Animation)

```tsx
useFrame((state, delta) => {
  ref.current.rotation.z += delta * 0.1;
  ref.current.rotation.x = THREE.MathUtils.lerp(
    ref.current.rotation.x,
    state.pointer.y * 0.2,
    0.04,
  );
});
```

**What it does**: Runs your function every single frame (~60 times per second).
This is how you animate anything in R3F.

| Parameter | What it gives you |
|-----------|------------------|
| `state.pointer` | Mouse position from `{x: -1, y: -1}` (bottom-left) to `{x: 1, y: 1}` (top-right) |
| `state.camera` | The active camera object — move/rotate it directly |
| `state.clock` | Elapsed time — useful for sine wave animations |
| `delta` | Time since last frame in seconds (~0.016 at 60fps) |

⚠️ **Rules**:
- NEVER use `useState` inside useFrame — it causes React re-renders 60x/sec = lag
- Use `useRef` for values that change per frame
- Use `useStore.getState()` (not `useStore(selector)`) to read Zustand without subscribing

---

## 7. THREE.MathUtils.lerp (Smooth Motion)

```tsx
THREE.MathUtils.lerp(current, target, factor)
```

**What it does**: "Linear interpolation" — smoothly moves `current` toward `target`
by `factor` amount each frame.

| Factor | Feel |
|--------|------|
| `0.01` | Very heavy, cinematic, slow drift |
| `0.04` | Smooth, slightly laggy (our mouse parallax) |
| `0.1` | Responsive but still smooth (our camera) |
| `0.3` | Snappy, almost instant |
| `1.0` | Instant jump (no smoothing) |

**Example**: If current is `0`, target is `10`, factor is `0.1`:
- Frame 1: 0 → 1.0
- Frame 2: 1.0 → 1.9
- Frame 3: 1.9 → 2.71
- It never quite reaches 10, but gets 99% of the way smoothly

---

## 8. Geometry (TorusKnot)

```tsx
<torusKnotGeometry args={[1, 0.3, 128, 64]} />
```

| Arg | What it does | Play with it |
|-----|-------------|-------------|
| `args[0]` = radius | Overall size of the knot | `0.5` = small. `2` = fills screen |
| `args[1]` = tube | Thickness of the tube | `0.1` = thin wire. `0.5` = chunky |
| `args[2]` = tubularSegments | Detail around the tube path | `64` = visible edges. `128` = smooth. `256` = overkill |
| `args[3]` = radialSegments | Detail around the tube cross-section | `32` = ok. `64` = smooth |

**Why TorusKnot for glass?** Its complex looping curves create tons of overlapping
surfaces → more internal refraction → more visual interest. A simple sphere would be boring.

Other geometries to try:
- `<sphereGeometry args={[1, 64, 64]} />` — simple glass orb
- `<icosahedronGeometry args={[1, 4]} />` — faceted crystal
- `<dodecahedronGeometry args={[1, 0]} />` — diamond-like

---

## 9. CameraRig (Scroll-Driven Camera)

```tsx
useFrame((state) => {
  const progress = useStore.getState().scrollProgress;
  const t = THREE.MathUtils.clamp(progress / 0.3, 0, 1);
  const targetZ = THREE.MathUtils.lerp(5, -5, t);
  state.camera.position.z = THREE.MathUtils.lerp(
    state.camera.position.z, targetZ, 0.1
  );
});
```

**How it works**:
1. Lenis scroll gives `progress` from 0 (top) to 1 (bottom)
2. We only use the first 30% (`progress / 0.3`) for the Home→Projects transition
3. Camera Z goes from `5` (behind us) through `0` (the glass) to `-5` (beyond)
4. When camera passes through the glass at Z=0 → massive refraction warp = "flying through lens"

| Tweak | Effect |
|-------|--------|
| Change `5` to `8` | Camera starts further back, more dramatic push |
| Change `-5` to `-15` | Camera flies much further, longer transition |
| Change `0.3` to `0.5` | Transition uses 50% of scroll instead of 30% (slower) |
| Change lerp factor `0.1` to `0.02` | Camera movement feels very heavy/cinematic |

---

## 10. PostProcessing (Cinematic Effects)

```tsx
<EffectComposer enableNormalPass={false}>
  <Noise opacity={0.04} />
  <Vignette offset={0.1} darkness={1.1} />
  <DepthOfField target={[0,0,0]} focalLength={0.5} bokehScale={2} height={700} />
</EffectComposer>
```

**What each effect does**:

### Noise (Film Grain)
| Prop | Play with it |
|------|-------------|
| `opacity` | `0.02` = barely visible. `0.1` = heavy grain. `0.3` = vintage film |

### Vignette (Dark Edges)
| Prop | Play with it |
|------|-------------|
| `offset` | How far from center the darkening starts. `0.1` = subtle. `0.5` = heavy |
| `darkness` | How dark the edges get. `0.5` = light. `1.5` = heavy shadow |

### DepthOfField (Blur/Bokeh)
| Prop | Play with it |
|------|-------------|
| `focalLength` | Distance that's in focus. `0.5` = mid. `0.01` = extreme shallow |
| `bokehScale` | Size of the blur circles. `2` = subtle. `15` = massive dreamy blur |
| `target` | 3D point that stays in focus `[x, y, z]` |

⚠️ **Gotcha**: `EffectComposer` can conflict with `MeshTransmissionMaterial`.
If glass becomes invisible when you add PostProcessing, the FBO render passes
are clashing. Test without it first, add it back carefully.

---

## 11. Zustand Store (State Bridge)

```tsx
// store/useStore.ts
export const useStore = create((set) => ({
  scrollProgress: 0,         // Lenis scroll 0→1
  setScrollProgress: (p) => set({ scrollProgress: p }),
  activeColor: '#ffffff',    // For About page bokeh color
  hoveredProject: null,      // For Projects hover state
}));
```

**The problem it solves**: R3F `<Canvas>` and React DOM are in **separate React trees**.
Normal React state/context can't cross between them. Zustand is a standalone store
that both trees can read/write.

**Reading from DOM** (reactive, causes re-render):
```tsx
const progress = useStore((s) => s.scrollProgress);
```

**Reading from Canvas/useFrame** (non-reactive, no re-render):
```tsx
const progress = useStore.getState().scrollProgress;
```

⚠️ Always use `getState()` inside `useFrame`. Using the hook form would re-render
the component 60x/sec.

---

## 12. Lenis (Smooth Scroll)

Lenis overrides native browser scrolling with mathematically smooth interpolation.

```tsx
<ReactLenis root options={{ lerp: 0.08, duration: 1.5, smoothWheel: true }}>
```

| Option | What it does |
|--------|-------------|
| `lerp: 0.08` | How quickly scroll catches up. Lower = heavier/smoother |
| `duration: 1.5` | Animation duration for programmatic scrollTo |
| `smoothWheel: true` | Smooth mouse wheel input |

**The scroll sync**: `useLenis(({ progress }) => ...)` fires every frame with a
normalized `progress` value (0 at top, 1 at bottom of page). We push this into Zustand.

---

## 13. Common Pitfalls & Fixes

| Problem | Cause | Fix |
|---------|-------|-----|
| Glass is invisible | No HDRI, or thickness too high with dark BG | Add `<Environment>`, reduce `thickness` |
| Canvas is tiny/top-left | Parent div has no height | Use inline `style={{ width: '100vw', height: '100vh' }}` on wrapper |
| Tailwind classes not working | Tailwind v4 needs `@import "tailwindcss"` not `@tailwind utilities` | Fix globals.css import |
| 60fps drops to 15fps | DPR not clamped on retina screens | Always use `dpr={[1, 1.5]}` |
| Glass invisible with PostProcessing | EffectComposer FBO conflicts with transmission FBO | Test without PostProcessing first |
| Nothing renders | Component inside `<Suspense fallback={null}>` is still loading | Check network tab for failed HDRI/font loads |
| Mouse parallax feels rigid | Lerp factor too high | Use `0.03–0.05` for smooth, cinematic feel |
| Text not visible through glass | Text is HTML, not WebGL | Use drei's `<Text>`, not `<div>` |

---

## Quick Experiment Recipes

### Make the glass look like water
```tsx
<MeshTransmissionMaterial ior={1.33} thickness={1} chromaticAberration={0.02} roughness={0.1} />
```

### Make the glass look like a diamond
```tsx
<MeshTransmissionMaterial ior={2.4} thickness={0.3} chromaticAberration={0.3} roughness={0} />
```

### Make frosted glass
```tsx
<MeshTransmissionMaterial ior={1.5} thickness={0.5} roughness={0.6} transmission={0.9} />
```

### Make the scene feel like a movie
```tsx
<Canvas gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.8 }}>
  <Environment files="/dark-studio.hdr" />
  <EffectComposer>
    <Noise opacity={0.06} />
    <Vignette darkness={1.5} />
  </EffectComposer>
```

### Swap the geometry
Replace `<torusKnotGeometry>` with any of these:
```tsx
<sphereGeometry args={[1.2, 64, 64]} />       // Glass orb
<icosahedronGeometry args={[1.2, 1]} />        // Low-poly crystal
<dodecahedronGeometry args={[1.2, 0]} />       // Gem
<cylinderGeometry args={[1, 1, 2, 64]} />      // Glass cylinder
```
