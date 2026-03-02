"use client";

import { Canvas } from '@react-three/fiber';
import { Preload, Environment, MeshTransmissionMaterial, Text } from '@react-three/drei';
import { Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import CameraRig from './CameraRig';
import ScatterModels from './ScatterModels';
import * as THREE from 'three';

/**
 * Minimal glass lens — proves transmission material + HDRI work.
 * Once confirmed visible, we re-extract into HomeScene.
 */
function GlassLens() {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z += delta * 0.1;
    ref.current.rotation.x = THREE.MathUtils.lerp(
      ref.current.rotation.x,
      state.pointer.y * 0.2,
      0.04,
    );
    ref.current.rotation.y = THREE.MathUtils.lerp(
      ref.current.rotation.y,
      state.pointer.x * 0.3,
      0.04,
    );
  });

  return (
    <mesh ref={ref}>
      <torusKnotGeometry args={[1, 0.3, 128, 64]} />
      <MeshTransmissionMaterial
        samples={6}
        thickness={0.5}
        chromaticAberration={0.2}
        ior={1.45}
        transmission={1}
        roughness={0}
        envMapIntensity={1}
      />
    </mesh>
  );
}

export default function GlobalCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1 }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={['#111']} />

      <Suspense fallback={null}>
        <CameraRig />

        {/* HDRI for reflections + refraction */}
        <Environment files="/hdri/wooden_studio_09_1k.hdr" />

        {/* 3D Text behind the glass */}
        <Text
          position={[0, 0, -2]}
          fontSize={2.2}
          letterSpacing={-0.05}
          color="white"
        >
          TASTEFULLY.
        </Text>

        {/* Glass lens */}
        <GlassLens />

        {/* Physics‑driven model scatter at bottom of viewport */}
        <ScatterModels />

        <Preload all />
      </Suspense>
    </Canvas>
  );
}