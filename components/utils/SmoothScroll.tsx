"use client";

import { ReactLenis, useLenis } from 'lenis/react';
import { ReactNode, useEffect, useRef } from 'react';
import { useStore } from '@/store/useStore';

/**
 * Syncs Lenis scroll progress → Zustand so the Canvas can read it.
 * Mounted as a child of ReactLenis so the hook has access to the instance.
 */
function ScrollSync() {
  const setScrollProgress = useStore((s) => s.setScrollProgress);

  useLenis(({ progress }) => {
    setScrollProgress(progress);
  });

  return null;
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.08,
        duration: 1.5,
        smoothWheel: true,
      }}
    >
      <ScrollSync />
      {children}
    </ReactLenis>
  );
}