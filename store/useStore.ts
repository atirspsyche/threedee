import { create } from 'zustand';

interface AppState {
  /** Lenis scroll progress normalized 0 → 1 */
  scrollProgress: number;
  setScrollProgress: (progress: number) => void;

  /** Active accent color (used by About page bokeh) */
  activeColor: string;
  setActiveColor: (color: string) => void;

  /** Currently hovered project id */
  hoveredProject: string | null;
  setHoveredProject: (id: string | null) => void;
}

export const useStore = create<AppState>((set) => ({
  scrollProgress: 0,
  setScrollProgress: (progress) => set({ scrollProgress: progress }),

  activeColor: '#ffffff',
  setActiveColor: (color) => set({ activeColor: color }),

  hoveredProject: null,
  setHoveredProject: (id) => set({ hoveredProject: id }),
}));
