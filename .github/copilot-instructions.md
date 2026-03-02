# GitHub Copilot Instructions – Tastefully

## Project Identity
Awwwards-quality 3D cinematic website. Every suggestion must prioritize visual fidelity, 60fps performance, and smooth scroll-driven UX. Think Unseen.co / Igloo.inc quality bar.

## Tech Stack
- **Next.js** App Router + React 18
- **R3F**: `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`
- **Animation**: `gsap` + `ScrollTrigger`, `@studio-freight/lenis`
- **State**: `zustand` (DOM ↔ Canvas bridge)
- **Styling**: Tailwind CSS
- **Language**: TypeScript strict mode

## Architecture Rules

- **Canvas is fixed, DOM scrolls** — never scroll the canvas element
- **Camera moves** through Z-axis to navigate pages; never swap scenes or routes for page transitions
- All inter-layer state (scroll progress, hover, color) goes through **Zustand store**
- Place `<Canvas dpr={[1, 1.5]}>` — DPR clamping is mandatory, never remove it
- No `<ambientLight>` or `<directionalLight>` — lighting is HDRI-only via `<Environment>`
- No `castShadow` / `receiveShadow` — realism from HDRI + refraction only

## Code Conventions

- **Components**: One responsibility per file; colocate with type definitions
- **Hooks**: Custom `useFrame` logic extracted into dedicated hooks (e.g., `useMouseParallax`, `useCameraScroll`)
- **Refs over state** for per-frame values inside `useFrame`
- **`THREE.MathUtils.lerp`** for all smooth value transitions — never hard-set values in animation loops
- **GSAP** for scroll-triggered transitions; `useFrame` for continuous per-frame animation
- Zustand slices pattern — keep store flat and minimal

## 3D / R3F Specifics

- Glass materials use `<MeshTransmissionMaterial>` from `@react-three/drei` — never `meshPhysicalMaterial` for primary glass
- Start with `samples={4}` for transmission; only increase if quality visibly lacks
- 3D text must be `<Text>` from drei (rendered in WebGL, not HTML) when it needs to be refracted
- HTML overlay text uses DOM + Tailwind `backdrop-blur`
- Dust/particle systems use `<InstancedMesh>` — never individual mesh per particle
- Load GLTF models with `useGLTF`; preload at module level with `useGLTF.preload('/model.glb')`

## Post-Processing

Always wrap in `<EffectComposer enableNormalPass={false}>`. Default pipeline:
```tsx
<Noise opacity={0.05} />
<Vignette offset={0.1} darkness={1.1} />
<DepthOfField focalLength={0.5} bokehScale={2} height={700} />
```
Animate `DepthOfField` props (not remount) for rack focus scroll effect.

## Scroll System

```tsx
// Lenis drives scroll; maps progress to Zustand
lenis.on('scroll', ({ progress }) => useStore.setState({ scrollProgress: progress }))

// Camera reads from Zustand in useFrame
camera.position.z = THREE.MathUtils.lerp(5, -15, scrollProgress * 3.33)
```

## Scene Z-Positions (Spatial Map)
| Layer | Z Position | Notes |
|---|---|---|
| Camera (Home) | +5 | |
| Glass Lens | 0 | Transmissive, refracts text |
| 3D Text | -3 | `meshBasicMaterial`, white |
| Projects Gallery | -15 to -40 | Mount array |
| About (look up) | camera.rotation.x = π/2 | |

## Performance Checklist
- [ ] `dpr={[1, 1.5]}` on Canvas
- [ ] `enableNormalPass={false}` on EffectComposer
- [ ] `InstancedMesh` for repeated geometry
- [ ] No shadows
- [ ] `useGLTF.preload` for all models
- [ ] Lazy load video textures (`useVideoTexture`)
- [ ] Memoize expensive materials with `useMemo`

## Testing
- Unit test custom hooks and store logic (≥80% coverage on new/changed code)
- Mock `useFrame`, `useThree`, and Lenis in tests — no real WebGL in unit tests
- Integration tests for scroll progress → camera position math

## What NOT to Do
- Don't use React Router or Next.js navigation for 3D page transitions
- Don't put scroll listeners directly in components — route through Lenis → Zustand
- Don't use `setState` inside `useFrame` — use refs or Zustand's `getState`
- Don't hardcode colors/positions — drive from Zustand or config arrays
- Don't enable shadows for performance reasons
- Don't render 3D text as HTML when it needs WebGL refraction
