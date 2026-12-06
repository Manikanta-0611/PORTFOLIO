'use client';
import { useRef } from 'react';
import Magnetic from '@/components/ui/Magnetic';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useUI } from '@/store/useUI';

export default function Landing() {
  const section = useRef<HTMLElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const mode = useUI((s) => s.mode);
  useScrollProgress(section, 'landing', (p) => { if (hint.current) hint.current.style.opacity = String(Math.max(0, 1 - p * 5)); });
  return (
    <section ref={section} id="landing" tabIndex={-1} aria-labelledby="landing-title" className="chapter flex select-none items-center justify-center">
      {/* The real heading stays in the DOM; it is only painted when there is no 3D word. */}
      <h1 id="landing-title" className={mode === 'lite' ? 'poster' : 'sr-only'}>
        PORTFOLIO <span className="sr-only">of Manikanta</span>
      </h1>
      <div ref={hint} className="absolute bottom-10 flex flex-col items-center gap-3 text-center">
        <p className="eyebrow">Manikanta · student &amp; web developer</p>
        <Magnetic href="#intro" className="inline-block rounded-full border border-white/25 px-5 py-2 text-sm hover:border-arena">Scroll to start the journey ↓</Magnetic>
      </div>
    </section>
  );
}
