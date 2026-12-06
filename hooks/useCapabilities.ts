'use client';
import { useEffect } from 'react';
import { useUI } from '@/store/useUI';

function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

/** Detects device abilities once, and again when the user changes a preference. */
export function useCapabilities() {
  const set = useUI((s) => s.set);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const small = matchMedia('(max-width: 899px)');
    const webgl = hasWebGL();
    const update = () => set({ webgl, small: small.matches, mode: !webgl || reduced.matches ? 'lite' : 'full' });
    update();
    const queries = [reduced, small];
    queries.forEach((q) => q.addEventListener('change', update));
    return () => queries.forEach((q) => q.removeEventListener('change', update));
  }, [set]);
}
