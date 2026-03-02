// components/canvas/CanvasWrapper.tsx
"use client";

import dynamic from 'next/dynamic';

const GlobalCanvas = dynamic(() => import('./GlobalCanvas'), {
  ssr: false,
});

export default function CanvasWrapper() {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 0 }}>
      <GlobalCanvas />
    </div>
  );
}