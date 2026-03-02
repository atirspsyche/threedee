'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  EffectComposer,
  Noise,
  Vignette,
  DepthOfField,
} from '@react-three/postprocessing';
import { useStore } from '@/store/useStore';
import * as THREE from 'three';

/**
 * Cinematic post-processing pipeline — film grain, vignette, rack-focus DOF.
 * DOF blur peaks when the camera passes through the glass (~scroll 0.15),
 * creating the "rack focus / lens flare" transition effect.
 */
export default function PostProcessing() {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const dofRef = useRef<any>(null);

  useFrame(() => {
    if (!dofRef.current) return;

    const progress = useStore.getState().scrollProgress;

    // Normalise to the 0→0.3 scroll range (home→projects)
    const t = THREE.MathUtils.clamp(progress / 0.3, 0, 1);

    // Smooth bell curve — peaks at midpoint of the transition
    const blurPeak = Math.sin(t * Math.PI);

    // Ramp bokeh: resting 2 → peak 16 → back to 2
    const targetBokeh = THREE.MathUtils.lerp(2, 16, blurPeak);
    // Ramp focal length: resting 0.5 → peak 0.01 (extremely shallow)
    const targetFocal = THREE.MathUtils.lerp(0.5, 0.01, blurPeak);

    // Exponential smoothing for butter
    dofRef.current.bokehScale = THREE.MathUtils.lerp(
      dofRef.current.bokehScale,
      targetBokeh,
      0.08,
    );

    if (dofRef.current.circleOfConfusionMaterial?.uniforms?.focalLength) {
      dofRef.current.circleOfConfusionMaterial.uniforms.focalLength.value =
        THREE.MathUtils.lerp(
          dofRef.current.circleOfConfusionMaterial.uniforms.focalLength.value,
          targetFocal,
          0.08,
        );
    }
  });

  return (
    <EffectComposer enableNormalPass={false}>
      <Noise opacity={0.04} />
      <Vignette offset={0.1} darkness={1.1} />
      <DepthOfField
        ref={dofRef}
        target={[0, 0, 0]}
        focalLength={0.5}
        bokehScale={2}
        height={700}
      />
    </EffectComposer>
  );
}
