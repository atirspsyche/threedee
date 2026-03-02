'use client';

import dynamic from 'next/dynamic';

// Dynamic imports — these reference browser APIs / Zustand
const HeroOverlay = dynamic(() => import('@/components/dom/HeroOverlay'), { ssr: false });
const TransitionSection = dynamic(() => import('@/components/dom/TransitionSection'), { ssr: false });
const LoadingScreen = dynamic(() => import('@/components/dom/LoadingScreen'), { ssr: false });

export default function Home() {
  return (
    <>
      {/* Loading overlay — fades out after 3D scene initializes */}
      <LoadingScreen />

      {/* Cinematic DOM overlays (fixed, scroll-driven opacity) */}
      <HeroOverlay />
      <TransitionSection />

      {/* Scroll spacer — 300vh gives enough range for the camera fly-through */}
      <div className="w-full h-[300vh]" />
    </>
  );
}