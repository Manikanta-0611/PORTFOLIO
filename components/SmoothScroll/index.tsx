'use client';
import { useEffect, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createLenis, destroyLenis } from '@/lib/lenis';
import { scroll } from '@/lib/frame';
import { useUI } from '@/store/useUI';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const mode = useUI((s) => s.mode);

  // Native scroll bookkeeping works in every mode.
  useEffect(() => {
    const read = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      scroll.y = scrollY;
      scroll.progress = max > 0 ? scrollY / max : 0;
    };
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, []);

  useEffect(() => {
    if (mode !== 'full') return; // reduced motion keeps the browser's own scrolling
    const lenis = createLenis();
    lenis.on('scroll', ScrollTrigger.update);
    lenis.on('scroll', () => { scroll.velocity = lenis.velocity; });
    // One clock for everything: GSAP's ticker drives Lenis (seconds → ms).
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // In-page links glide instead of jumping.
    const anchor = (e: MouseEvent) => {
      const a = (e.target as Element).closest('a[href^="#"]');
      const target = a && document.querySelector<HTMLElement>(a.getAttribute('href')!);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target);
      target.focus({ preventScroll: true });
    };
    document.addEventListener('click', anchor);

    // Pin positions depend on final layout (web fonts, images).
    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    addEventListener('load', refresh);

    return () => {
      document.removeEventListener('click', anchor);
      removeEventListener('load', refresh);
      gsap.ticker.remove(tick);
      destroyLenis();
      scroll.velocity = 0;
    };
  }, [mode]);

  return <>{children}</>;
}
