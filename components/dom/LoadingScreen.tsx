'use client';

import { useEffect, useState } from 'react';

/**
 * Full-screen loading overlay with cinematic fade-out.
 * Shown until the 3D scene is ready (we use a simple timeout + mount signal).
 */
export default function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Give the 3D scene time to compile shaders / load HDRI
    const timer = setTimeout(() => {
      setFading(true);
      // Remove from DOM after fade animation
      setTimeout(() => setVisible(false), 1200);
    }, 2400);

    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] transition-opacity duration-[1200ms] ease-out ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-6">
        <h1 className="text-xl md:text-2xl font-black uppercase tracking-[0.3em] text-white/80">
          Tastefully
        </h1>
        <div className="w-12 h-px bg-white/20 loading-bar overflow-hidden">
          <div className="h-full bg-white/60 animate-loading-progress" />
        </div>
        <p className="text-[10px] uppercase tracking-[0.4em] text-white/30">
          Loading Experience
        </p>
      </div>
    </div>
  );
}
