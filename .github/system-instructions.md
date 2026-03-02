# Tastefully - 3D Cinematic Website System Instructions

## Project Overview
High-end 3D website with photorealistic glass refraction effects, cinematic post-processing, and scroll-driven camera navigation through 3D space.

## Tech Stack
- **Framework**: Next.js (App Router), React 18
- **3D**: `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`
- **Animation**: `gsap` (ScrollTrigger), `@studio-freight/lenis`
- **State**: Zustand (bridge DOM ↔ Canvas)

## Core Architecture

### Fixed Canvas / Scrolling DOM Pattern
```tsx
<main className="relative w-full h-screen overflow-hidden">
  {/* Z-0: WebGL Background (camera moves, not canvas) */}
  <div className="absolute inset-0 z-0 pointer-events-none">
    <Canvas dpr={[1, 1.5]}> {/* DPR clamped for performance */}
      <Scene />
    </Canvas>
  </div>
  
  {/* Z-10: HTML UI (Lenis-scrolled) */}
  <div className="relative z-10" id="scroll-container">
    {/* Pages = vertical scroll height */}
  </div>
</main>
```

### Camera Navigation
- **Page 1**: `z: +5` (Home)
- **Page 2**: `z: -15 to -40` (Projects Gallery)
- **Page 3**: `z: -40`, `rotation.x: π/2` (About, looking up)

Lenis scroll progress → Zustand state → `useFrame` camera animation.

## Page 1: Home (The Lens)

### Visual Design
Massive 3D text behind photorealistic glass lens. Lens refracts/magnifies text with chromatic aberration. Mouse parallax on lens. Dark cyclorama background.

### Assets (POC Placeholders)
- **Glass**: `<torusKnotGeometry args={[1.5, 0.5, 128, 64]} />`
- **HDRI**: Polyhaven "Studio Small 08" (1K .hdr)
- **Font**: Inter-Black.woff / Syncopate-Bold.woff
- **Final**: `hero-lens.glb`, `studio_lighting.hdr`, `cyclorama_wall.glb`, texture maps

### Implementation
```tsx
// Lighting (NO ambientLight/directionalLight)
<Environment files="/studio_lighting.hdr" background={false} />

// Text (z: -3, behind glass)
<Text font="/fonts/Inter-Black.woff" position={[0, 0, -3]} fontSize={3}>
  PRODUCTION
  <meshBasicMaterial color="#ffffff" />
</Text>

// Glass Lens (z: 0, between camera and text)
<mesh ref={glassRef} position={[0, 0, 0]}>
  <torusKnotGeometry args={[1.5, 0.5, 128, 64]} />
  <MeshTransmissionMaterial 
    transmission={1}
    thickness={2.5}
    ior={1.52}
    chromaticAberration={0.1}
    roughness={0.05}
    clearcoat={1}
    samples={4}
  />
</mesh>

// Post-Processing
<EffectComposer enableNormalPass={false}>
  <Noise opacity={0.05} />
  <Vignette offset={0.1} darkness={1.1} />
  <DepthOfField target={[0,0,0]} focalLength={0.5} bokehScale={2} height={700} />
</EffectComposer>
```

### Interactions
- **Mouse Parallax**: `useFrame` + `state.pointer` → `THREE.MathUtils.lerp` glass rotation
- **Scroll Transition**: GSAP animates `camera.position.z: 5 → -15` + `DepthOfField` blur increase (rack focus effect)

## Page 2: Projects (Prism Gallery)

### Visual Design
User navigates Z-axis through floating dark metal mounts with frosted glass video screens. Hover clears frost, centers mount, plays video. Atmospheric dust particles.

### Assets
- `project_mount.glb` (with baked AO)
- `ambient_dust.glb`
- Project video files

### Implementation
```tsx
// Video Material (Frosted Glass Trick)
const videoTexture = useVideoTexture(project.videoUrl)

<mesh onPointerOver={handleHover} onPointerOut={handleOut}>
  <planeGeometry args={[16, 9]} />
  <meshPhysicalMaterial 
    map={videoTexture}
    roughness={isHovered ? 0.0 : 0.5} // 0.5 = frosted
    transmission={isHovered ? 0.0 : 0.8}
  />
</mesh>

// Project positions: alternating [-3,1,-20], [3,-1,-30], etc.

// Atmosphere: 500 instances of dust via <InstancedMesh>
```

### Hover Behavior (GSAP)
1. Animate mount to `[camera.x, camera.y, camera.z - 5]`
2. Animate `roughness: 0.5 → 0` (clear frost)
3. Play video

## Page 3: About (Light Table)

### Visual Design
Camera tilts 90° up. Full-screen frosted glass HTML overlay with text. Background: massive soft bokeh lights (out-of-focus spheres). Hovering team names changes bokeh colors to match photos.

### Implementation
```tsx
// Camera Transition (scroll 0.8-1.0)
camera.rotation.x = Math.PI / 2

// HTML Layer (z-20)
<div className="absolute inset-0 z-20 flex items-center justify-center">
  <div className="w-[80vw] h-[80vh] backdrop-blur-xl bg-white/10 rounded-3xl p-12">
    <p onMouseEnter={() => useStore.setState({ activeColor: '#ff5500' })}>
      Team Member
    </p>
  </div>
</div>

// Bokeh Background (high Y-axis, soft spheres)
{Array.from({length: 15}).map((_, i) => (
  <mesh position={[rand(-10,10), 20, rand(-10,10)]}>
    <sphereGeometry args={[2, 32, 32]} />
    <meshBasicMaterial color={activeColor} />
  </mesh>
))}

// DepthOfField keeps focus close → distant spheres blur into bokeh
```

### DOM ↔ WebGL Bridge
HTML `onMouseEnter` → Zustand state → Canvas reads state → GSAP color tween on sphere materials.

## Performance Requirements (Non-Negotiable)

1. **DPR Clamping**: `<Canvas dpr={[1, 1.5]}>` (prevent 3x retina death)
2. **Geometry Detail**: Balance refraction quality with poly count (128/64 segments for torus knot)
3. **No Shadows**: Realism from HDRI + refraction math only
4. **Transmission Samples**: Start at 4, increase only if needed
5. **InstancedMesh**: For dust particles (500 instances)
6. **Video Optimization**: Compress videos, lazy load textures

## State Management Pattern

```tsx
// store.ts
import { create } from 'zustand'

export const useStore = create((set) => ({
  scrollProgress: 0,
  activeColor: '#ffffff',
  hoveredProject: null,
  setScrollProgress: (progress) => set({ scrollProgress: progress }),
  setActiveColor: (color) => set({ activeColor: color }),
}))

// Usage in Canvas
const scrollProgress = useStore(state => state.scrollProgress)
useFrame(() => {
  camera.position.z = THREE.MathUtils.lerp(5, -15, scrollProgress * 3.33)
})
```

## Scroll System

```tsx
// Lenis Setup (global)
useEffect(() => {
  const lenis = new Lenis()
  lenis.on('scroll', ({ progress }) => {
    useStore.setState({ scrollProgress: progress })
  })
  
  function raf(time) {
    lenis.raf(time)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)
}, [])
```

## POC Development Order

1. **Phase A**: Canvas + Lenis scroll setup
2. **Phase B**: Environment (HDRI) + 3D Text
3. **Phase C**: Glass object + MeshTransmissionMaterial
4. **Phase D**: Post-processing pipeline
5. **Phase E**: Mouse parallax + scroll-camera GSAP transition
6. **Phase F**: Expand to Pages 2 & 3

## Key Libraries & Imports

```tsx
import { Canvas, useFrame } from '@react-three/fiber'
import { Text, Environment, MeshTransmissionMaterial, useGLTF, useTexture, useVideoTexture } from '@react-three/drei'
import { EffectComposer, Noise, Vignette, DepthOfField } from '@react-three/postprocessing'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from '@studio-freight/lenis'
import { create } from 'zustand'
import * as THREE from 'three'
```

## Visual Quality Targets
Match Awwwards winners: Unseen.co, Igloo.inc - photorealistic refraction, cinematic grading, buttery smooth (60fps) scroll-driven 3D navigation.
