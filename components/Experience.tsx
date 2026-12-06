'use client';
import dynamic from 'next/dynamic';
import { Component, useEffect, type ReactNode } from 'react';
import { useCapabilities } from '@/hooks/useCapabilities';
import { useMouse } from '@/hooks/useMouse';
import { useUI } from '@/store/useUI';
import SmoothScroll from './SmoothScroll';
import PointerHalo from './PointerHalo';

const World = dynamic(() => import('./world/World'), { ssr: false });

/** If WebGL dies at runtime, fall back to the static poster instead of a blank page. */
class GLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error(error); useUI.getState().set({ mode: 'lite', webgl: false }); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Global wiring: detection → pointer → scroll → 3D layers, with HTML on top of the world. */
export default function Experience({ children }: { children: ReactNode }) {
  useCapabilities();
  useMouse();
  const mode = useUI((s) => s.mode);
  useEffect(() => { document.documentElement.classList.toggle('lite', mode === 'lite'); }, [mode]);
  return (
    <>
      <SmoothScroll>
        {mode === 'full' && <GLBoundary><World /></GLBoundary>}
        {mode === 'lite' && <div aria-hidden className="static-backdrop" />}
        <div className="relative z-10">{children}</div>
      </SmoothScroll>
      {/* After SmoothScroll on purpose: its effect must create Lenis first. */}
      <PointerHalo />
    </>
  );
}
