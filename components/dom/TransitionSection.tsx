'use client';

import { useEffect, useRef } from 'react';
import { useStore } from '@/store/useStore';

/**
 * Second section DOM overlay — appears after camera flies through the glass.
 * Fades in when scroll progress passes ~0.2 and is fully visible at ~0.35.
 */
export default function TransitionSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf: number;

    function tick() {
      const progress = useStore.getState().scrollProgress;
      if (containerRef.current) {
        // Fade in from scroll 0.2→0.4
        const opacity = Math.min(1, Math.max(0, (progress - 0.2) / 0.2));
        containerRef.current.style.opacity = String(opacity);

        // Slide up into view
        const translateY = Math.max(0, (1 - opacity) * 60);
        containerRef.current.style.transform = `translateY(${translateY}px)`;
      }
      raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-20 flex flex-col items-center justify-center pointer-events-none select-none"
      style={{ opacity: 0, willChange: 'opacity, transform' }}
    >
      <div className="text-center max-w-2xl px-8">
        <p className="text-[11px] uppercase tracking-[0.4em] text-white/30 mb-4">
          You just flew through the lens
        </p>
        <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white/90 leading-tight">
          This is where<br />
          <span className="text-white/50">the projects live.</span>
        </h2>
        <p className="mt-6 text-sm text-white/30 tracking-wide">
          The camera transition you just experienced is the core mechanic.
        </p>
      </div>
    </div>
  );
}
