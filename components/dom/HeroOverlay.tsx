'use client';

import { useEffect, useRef } from 'react';
import { useStore } from '@/store/useStore';

/**
 * Cinematic HTML overlay for Home page.
 * Displays brand typography + scroll CTA that fades out as camera pushes through glass.
 * All DOM – lets the 3D canvas show through transparent areas.
 */
export default function HeroOverlay() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf: number;

    function tick() {
      const progress = useStore.getState().scrollProgress;
      if (containerRef.current) {
        // Fade out entire overlay as scroll begins (0 → 0.15 maps to 1 → 0 opacity)
        const opacity = Math.max(0, 1 - progress / 0.15);
        containerRef.current.style.opacity = String(opacity);

        // Subtle parallax push — overlay drifts up as user scrolls
        const translateY = progress * -120;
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
      className="fixed inset-0 z-20 flex flex-col items-center justify-between pointer-events-none select-none"
      style={{ willChange: 'opacity, transform' }}
    >
      {/* Top bar — subtle branding */}
      <header className="w-full flex items-center justify-between px-8 pt-8 md:px-12 md:pt-10">
        <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-white/40">
          Tastefully
        </span>
        <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-white/40">
          Studio &mdash; 2026
        </span>
      </header>

      {/* Center — empty space where the 3D glass lens lives */}
      <div className="flex-1" />

      {/* Bottom section — tagline + scroll CTA */}
      <footer className="w-full flex flex-col items-center gap-6 pb-12 md:pb-16">
        <p className="text-[13px] md:text-sm font-light tracking-[0.18em] text-white/50 uppercase">
          Cinematic Visual Experiences
        </p>

        {/* Scroll indicator with animated line */}
        <div className="flex flex-col items-center gap-3">
          <span className="text-[10px] uppercase tracking-[0.35em] text-white/30">
            Scroll
          </span>
          <div className="w-px h-8 bg-gradient-to-b from-white/40 to-transparent animate-scroll-line" />
        </div>
      </footer>
    </div>
  );
}
