'use client';
import { useEffect, useRef, type AnchorHTMLAttributes } from 'react';
import gsap from 'gsap';

const REACH = 80; // px from the button centre
const MAX = 8;    // px of travel
const limit = (v: number) => Math.max(-MAX, Math.min(MAX, v));

/** A primary call-to-action that leans toward a nearby pointer. */
export default function Magnetic({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const home = useRef<HTMLSpanElement>(null); // never moves, so measuring it cannot jitter
  const button = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const btn = button.current;
    if (!btn) return;
    const allowed = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    let pulled = false;
    const release = () => {
      if (!pulled) return;
      pulled = false;
      gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
    };
    const move = (e: PointerEvent) => {
      if (!allowed.matches || !home.current) return release();
      const r = home.current.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) > REACH) return release();
      pulled = true;
      gsap.to(btn, { x: limit(dx * 0.3), y: limit(dy * 0.3), duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', release);
      gsap.killTweensOf(btn);
      gsap.set(btn, { x: 0, y: 0 });
    };
  }, []);

  return (
    <span ref={home} className="inline-block">
      <a ref={button} {...props}>{children}</a>
    </span>
  );
}
