'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/useStore';

/**
 * Drives camera Z position and DepthOfField blur based on scroll progress.
 *
 * Home → Projects transition:
 *   scrollProgress 0.0 → 0.3  ⇒  camera.z  5 → –5
 *
 * The returned `dofRef` object exposes animated DOF values
 * that the PostProcessing component reads each frame.
 */
export function useCameraScroll() {
  const dof = useRef({ bokehScale: 2, focalLength: 0.5 });

  useFrame((state) => {
    const progress = useStore.getState().scrollProgress;

    // --- Camera Z ---
    // Map 0→0.3 progress to Z 5 → –5
    const t = THREE.MathUtils.clamp(progress / 0.3, 0, 1);

    state.camera.position.z = THREE.MathUtils.lerp(
      5,
      -5,
      t,
    );

    // --- Rack focus (DOF) ---
    // Peak blur when passing through glass (~t 0.4–0.6)
    const blurPeak = Math.sin(t * Math.PI); // 0→1→0
    dof.current.bokehScale = THREE.MathUtils.lerp(2, 12, blurPeak);
    dof.current.focalLength = THREE.MathUtils.lerp(0.5, 0.02, blurPeak);
  });

  return dof;
}
