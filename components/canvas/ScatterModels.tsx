'use client';

import * as THREE from 'three';
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  Physics,
  RigidBody,
  BallCollider,
  type RapierRigidBody,
} from '@react-three/rapier';

// ——————————————————————————————————————————————
// CONFIG — tweak these to taste
// ——————————————————————————————————————————————
const MODEL_PATH = '/models/geometrical-shape-test.glb';
const COUNT = 30; // number of model clones
const ATTRACT_STRENGTH = 70; // spring stiffness pulling toward target
const POINTER_RADIUS = 0.5; // invisible collider radius around cursor
const DEAD_ZONE = 0.05; // stop applying force when this close to target

/**
 * Where the cluster lives in world‑space.
 * y ≈ -2.5 puts them at the bottom of the viewport when camera is at z = 5, fov 45.
 * Adjust `TARGET_Y` to move the cluster up / down.
 */
const TARGET_Y = -1;
const TARGET = new THREE.Vector3(-1, TARGET_Y, 0);

// Pre‑generate per‑instance configs
// Visual scale (how big the mesh looks) — independent of physics force
const instances = [...Array(COUNT)].map(() => ({
  scale: [1.6, 1.8, 2.0, 2.1, 2.2][Math.floor(Math.random() * 5)],
}));

// Preload model at module level (starts download immediately)
useGLTF.preload(MODEL_PATH);

// ——————————————————————————————————————————————
// Single physics‑driven model clone
// ——————————————————————————————————————————————
function ModelPiece({
  scale,
  index,
}: {
  scale: number;
  index: number;
}) {
  const { scene } = useGLTF(MODEL_PATH);
  const api = useRef<RapierRigidBody>(null);
  const vec = useMemo(() => new THREE.Vector3(), []);

  // Clone the loaded scene so each instance has its own Object3D hierarchy
  // (geometry + materials are shared under the hood — performant).
  const clone = useMemo(() => {
    const c = scene.clone(true);
    // Ensure meshes are visible & pick up HDRI lighting
    c.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        (child as THREE.Mesh).frustumCulled = false;
      }
    });
    return c;
  }, [scene]);

  // Spawn positions tightly clustered around TARGET so there's less initial chaos
  const spawnPos = useMemo<[number, number, number]>(() => {
    const r = THREE.MathUtils.randFloatSpread;
    return [TARGET.x + r(2), TARGET_Y + r(1.5), TARGET.z + r(1.5)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useFrame((_, delta) => {
    if (!api.current) return;
    delta = Math.min(0.1, delta); // cap so physics doesn't explode on tab‑back

    // Vector from current position → target (NOT normalized — distance = magnitude)
    const pos = api.current.translation();
    vec.set(TARGET.x - pos.x, TARGET.y - pos.y, TARGET.z - pos.z);
    const dist = vec.length();

    // Dead zone: if close enough, don't apply any force → models settle completely
    if (dist < DEAD_ZONE) return;

    // Spring‑like: force proportional to distance (further = stronger pull)
    // No `scale` multiplier — visual size doesn't affect physics
    api.current.applyImpulse(
      {
        x: vec.x * ATTRACT_STRENGTH * delta,
        y: vec.y * ATTRACT_STRENGTH * delta,
        z: vec.z * ATTRACT_STRENGTH * delta,
      },
      true,
    );
  });

  return (
    <RigidBody
      linearDamping={4}
      angularDamping={2}
      friction={0.5}
      position={spawnPos}
      ref={api}
      colliders={false}
    >
      {/* Simple sphere collider sized to the model's scale */}
      <BallCollider args={[scale * 1.2]} />
      <primitive object={clone} scale={scale} />
    </RigidBody>
  );
}

// ——————————————————————————————————————————————
// Invisible kinematic ball that follows the mouse
// ——————————————————————————————————————————————
function Pointer() {
  const ref = useRef<RapierRigidBody>(null);
  const vec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ pointer, viewport }) => {
    // Map normalised pointer (−1…1) to world‑space coords
    const x = (pointer.x * viewport.width) / 2;
    const y = (pointer.y * viewport.height) / 2;
    vec.lerp(new THREE.Vector3(x, y, 0), 0.2);
    ref.current?.setNextKinematicTranslation(vec);
  });

  return (
    <RigidBody
      position={[100, 100, 100]} // start off‑screen
      type="kinematicPosition"
      colliders={false}
      ref={ref}
    >
      <BallCollider args={[POINTER_RADIUS]} />
    </RigidBody>
  );
}

// ——————————————————————————————————————————————
// Public component — drop into <Canvas>
// ——————————————————————————————————————————————
export default function ScatterModels() {
  return (
    <Physics gravity={[0, 0, 0]}>
      <Pointer />
      {instances.map((props, i) => (
        <ModelPiece key={i} index={i} {...props} />
      ))}
    </Physics>
  );
}
