'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Smoothly rotates a mesh ref toward the pointer position each frame.
 * Uses THREE.MathUtils.lerp for buttery-smooth interpolation.
 *
 * @param meshRef - React ref to the mesh to rotate
 * @param intensity - Max rotation in radians (default 0.15)
 * @param smoothing - Lerp factor 0→1; lower = smoother (default 0.05)
 */
export function useMouseParallax(
  meshRef: React.RefObject<THREE.Mesh | null>,
  intensity = 0.15,
  smoothing = 0.05,
) {
  // Store target values in a ref to avoid allocations per frame
  const target = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    if (!meshRef.current) return;

    // state.pointer is normalised –1 → 1
    target.current.x = state.pointer.y * intensity;
    target.current.y = state.pointer.x * intensity;

    meshRef.current.rotation.x = THREE.MathUtils.lerp(
      meshRef.current.rotation.x,
      target.current.x,
      smoothing,
    );
    meshRef.current.rotation.y = THREE.MathUtils.lerp(
      meshRef.current.rotation.y,
      target.current.y,
      smoothing,
    );
  });
}
