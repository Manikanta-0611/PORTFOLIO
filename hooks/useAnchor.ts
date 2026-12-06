'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

/**
 * Glues a 3D group to a DOM element: layout is decided once, in HTML/CSS, and
 * the 3D follows it (including while GSAP moves the element).
 * onBox receives the element's size in world units.
 */
export function useAnchor(id: string, onBox?: (w: number, h: number) => void) {
  const ref = useRef<THREE.Group>(null);
  const el = useRef<HTMLElement | null>(null);
  useFrame(({ viewport, size }) => {
    const g = ref.current;
    if (!g) return;
    if (!el.current?.isConnected) el.current = document.getElementById(id);
    if (!el.current) { g.visible = false; return; }
    const r = el.current.getBoundingClientRect();
    g.visible = r.bottom > -size.height * 0.3 && r.top < size.height * 1.3; // cull far off-screen
    if (!g.visible) return;
    const unit = viewport.width / size.width;                      // world units per CSS pixel at z=0
    g.position.x = (r.left + r.width / 2 - size.width / 2) * unit; // centre, measured from screen centre
    g.position.y = -(r.top + r.height / 2 - size.height / 2) * unit;
    onBox?.(r.width * unit, r.height * unit);
  });
  return ref;
}
