'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Environment, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

/**
 * The hero glass lens — a torus knot with photorealistic transmission material.
 * Combines slow auto-rotation with smooth mouse-tracking parallax.
 */
export function GlassLens() {
  const meshRef = useRef<THREE.Mesh>(null);
  const target = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Slow cinematic auto-rotation
    meshRef.current.rotation.z += delta * 0.08;

    // Mouse parallax layered on top
    target.current.x = state.pointer.y * 0.2;
    target.current.y = state.pointer.x * 0.3;

    meshRef.current.rotation.x = THREE.MathUtils.lerp(
      meshRef.current.rotation.x,
      target.current.x,
      0.04,
    );
    meshRef.current.rotation.y = THREE.MathUtils.lerp(
      meshRef.current.rotation.y,
      target.current.y,
      0.04,
    );
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]} scale={1}>
      <torusKnotGeometry args={[1.5, 0.5, 128, 64]} />
      <MeshTransmissionMaterial
        backside={false}
        samples={4}
        thickness={2.5}
        chromaticAberration={0.15}
        ior={1.5}
        roughness={0.03}
        transmission={1}
        clearcoat={1}
        clearcoatRoughness={0.1}
        anisotropy={0.3}
        distortion={0.2}
        distortionScale={0.2}
        temporalDistortion={0.1}
      />
    </mesh>
  );
}

/**
 * Two lines of massive bold typography placed behind the glass (z: –3).
 * meshBasicMaterial keeps it unlit — the glass refraction IS the effect.
 */
export function HeroText() {
  return (
    <group position={[0, 0, -3]}>
      <Text
        font="https://fonts.gstatic.com/s/inter/v18/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1JL7W0Q5nw.woff2"
        position={[0, 0.6, 0]}
        fontSize={2.8}
        letterSpacing={-0.04}
        maxWidth={20}
        textAlign="center"
      >
        TASTEFULLY.
        <meshBasicMaterial color="#ffffff" />
      </Text>
      <Text
        font="https://fonts.gstatic.com/s/inter/v18/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1JL7W0Q5nw.woff2"
        position={[0, -1.8, 0]}
        fontSize={2.8}
        letterSpacing={-0.04}
        maxWidth={20}
        textAlign="center"
      >
        CO.
        <meshBasicMaterial color="#ffffff" />
      </Text>
    </group>
  );
}

/**
 * Full home-page 3D scene — environment, typography, and glass lens.
 */
export default function HomeScene() {
  return (
    <>
      <Environment files="/hdri/wooden_studio_13_2k.hdr" background={false} />
      <HeroText />
      <GlassLens />
    </>
  );
}
