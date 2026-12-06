import { create } from 'zustand';

export type Mode = 'pending' | 'full' | 'lite';

interface UI {
  mode: Mode;                 // lite = reduced motion or no WebGL
  webgl: boolean;
  small: boolean;
  openBook: string | null;
  set: (patch: Partial<Omit<UI, 'set'>>) => void;
}

export const useUI = create<UI>((set) => ({
  mode: 'pending', webgl: true, small: false, openBook: null,
  set: (patch) => set(patch),
}));
