'use client';

import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '@/store/useStore';

/**
 * Drives the default camera position along the Z-axis
 * based on Lenis scroll progress from the Zustand store.
 *
 * Home (progress 0) → camera.z = 5
 * Through the glass (progress ~0.3) → camera.z = –5
 *
 * Lerps every frame for smooth motion.
 */
export default function CameraRig() {
  useFrame((state) => {
    const progress = useStore.getState().scrollProgress;

    // Normalise: full home→projects transition happens in first 30% of scroll
    const t = THREE.MathUtils.clamp(progress / 0.3, 0, 1);

    const targetZ = THREE.MathUtils.lerp(5, -5, t);

    // Smooth camera follow (prevents jitter)
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetZ,
      0.1,
    );
  });

  return null;
}
