'use client';
import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapters } from '@/lib/frame';
import { useUI } from '@/store/useUI';

gsap.registerPlugin(ScrollTrigger);

/**
 * Pins a chapter for 1.5 viewport heights and reports progress 0→1.
 * Small or short screens do not pin (content could be clipped); progress then
 * follows the section as it crosses the viewport. Lite mode reports 1 at once.
 */
export function useScrollProgress(ref: RefObject<HTMLElement>, key: string, onProgress?: (p: number) => void) {
  const mode = useUI((s) => s.mode);
  const cb = useRef(onProgress);
  cb.current = onProgress;
  useEffect(() => {
    const el = ref.current;
    if (!el || mode === 'pending') return;
    const report = (p: number) => { chapters[key] = p; cb.current?.(p); };
    if (mode === 'lite') {
      report(1);
      const fade = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'both' });
      fade.pause();
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fade.play(); io.disconnect(); } }, { threshold: 0.1 });
      io.observe(el);
      return () => { io.disconnect(); fade.cancel(); };
    }
    const mm = gsap.matchMedia();
    mm.add({ pin: '(min-width: 900px) and (min-height: 640px)', flow: '(max-width: 899px), (max-height: 639px)' }, (ctx) => {
      const pin = !!ctx.conditions?.pin;
      const isLanding = key === 'landing';
      ScrollTrigger.create({
        trigger: el,
        start: pin || isLanding ? 'top top' : 'top 75%',
        end: pin ? '+=150%' : isLanding ? 'bottom top' : 'bottom 60%',
        pin,
        anticipatePin: pin ? 1 : 0,
        onUpdate: (st) => report(st.progress),
        onRefresh: (st) => report(st.progress),
      });
    });
    return () => mm.revert();
  }, [ref, key, mode]);
}
