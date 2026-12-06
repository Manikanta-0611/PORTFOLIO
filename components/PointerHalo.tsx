'use client';
import { useEffect, useRef } from 'react';
import { getLenis } from '@/lib/lenis';
import { useUI } from '@/store/useUI';

const FOLLOW = 0.12; // 0.08 = softer, 0.18 = tighter
const HOVER = 'a, button, [data-cursor="hover"]';
const TEXT = 'p, h1, h2, h3, input, textarea, [data-cursor="text"]';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Soft glow that trails the (always visible) system cursor. Pure DOM + CSS. */
export default function PointerHalo() {
  const halo = useRef<HTMLDivElement>(null);
  const ripple = useRef<HTMLDivElement>(null);
  const mode = useUI((s) => s.mode); // Lenis exists only once mode is "full"

  useEffect(() => {
    const el = halo.current, ring = ripple.current;
    if (!el || !ring || matchMedia('(pointer: coarse)').matches) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let mx = 0, my = 0, hx = 0, hy = 0, raf = 0, seen = false, timer = 0;

    const place = () => { el.style.transform = `translate3d(${hx - 60}px, ${hy - 60}px, 0)`; };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mx = e.clientX; my = e.clientY;
      // Start under the cursor rather than flying in from the corner.
      if (!seen) { seen = true; hx = mx; hy = my; }
      el.classList.add('is-visible');
    };
    const tick = () => {
      const t = reduced.matches ? 1 : FOLLOW; // reduced motion: no smoothing
      hx = lerp(hx, mx, t);
      hy = lerp(hy, my, t);
      place();
      raf = requestAnimationFrame(tick);
    };
    // Delegated: one listener decides the state from whatever is under the pointer.
    const over = (e: PointerEvent) => {
      const target = e.target as Element;
      const hover = !!target.closest(HOVER);
      el.classList.toggle('halo-hover', hover);
      el.classList.toggle('halo-text', !hover && !!target.closest(TEXT));
    };
    const leave = () => el.classList.remove('is-visible');
    const down = (e: PointerEvent) => {
      if (reduced.matches || e.pointerType === 'touch') return;
      ring.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      ring.classList.remove('is-active');
      void ring.offsetWidth; // forces a reflow so the animation can restart
      ring.classList.add('is-active');
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    tick();

    const off = getLenis()?.on('scroll', () => {
      el.classList.add('is-scrolling');
      clearTimeout(timer);
      timer = window.setTimeout(() => el.classList.remove('is-scrolling'), 120);
    });

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      off?.();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [mode]);

  return (
    <>
      <div ref={halo} className="pointer-halo" aria-hidden="true">
        <div className="halo-squash">
          <div className="halo-glow">
            <i className="halo-gold" />
            <i className="halo-emerald" />
            <i className="halo-chrome" />
          </div>
        </div>
      </div>
      <div ref={ripple} className="pointer-ripple" aria-hidden="true" />
    </>
  );
}
