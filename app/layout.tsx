import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import CanvasWrapper from '@/components/canvas/CanvasWrapper';
import { SmoothScroll } from '@/components/utils/SmoothScroll';

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

export const metadata: Metadata = {
  title: "Tastefully — Cinematic 3D Experience",
  description: "Awwwards-quality 3D cinematic lens experience",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
         {/* 3D Canvas — fixed fullscreen, pure inline styles (no Tailwind dependency) */}
         <CanvasWrapper />

         <SmoothScroll>
          {/* Scrollable HTML UI — sits above canvas */}
          <main style={{ position: 'relative', zIndex: 10, width: '100%', pointerEvents: 'none' }}>
            {children}
          </main>
        </SmoothScroll>
      </body>
    </html>
  );
}
