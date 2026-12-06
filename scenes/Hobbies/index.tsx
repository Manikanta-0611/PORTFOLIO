'use client';
import { useRef } from 'react';
import { hobbies } from '@/lib/content';
import { range, easeOutExpo } from '@/lib/math';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useUI } from '@/store/useUI';
import MatchCard from './MatchCard';

export default function Hobbies() {
  const section = useRef<HTMLElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  useScrollProgress(section, 'hobbies', (p) => {
    const full = useUI.getState().mode === 'full';
    Array.from(grid.current?.children ?? []).forEach((c, i) => {
      const k = full ? easeOutExpo(range(p + 0.15, i * 0.06, i * 0.06 + 0.3)) : 1; // staggered deal-in
      const el = c as HTMLElement;
      el.style.opacity = String(k);
      el.style.transform = `translateY(${(1 - k) * 60}px)`;
    });
  });
  return (
    <section ref={section} id="hobbies" tabIndex={-1} aria-labelledby="hobbies-title" className="chapter flex flex-col justify-center px-6 py-10 md:px-14">
      <p className="eyebrow">Chapter 04 · Hobbies</p>
      <h2 id="hobbies-title" className="text-4xl font-semibold md:text-5xl">Proof, not promises</h2>
      <ul ref={grid} className="mt-6 grid auto-rows-[200px] grid-cols-2 gap-4 lg:grid-cols-5 lg:auto-rows-[28vh]">
        {hobbies.map((h) => <MatchCard key={h.title} hobby={h} />)}
      </ul>
      <p className="mt-6 text-center text-xl font-medium md:text-2xl">I play. I train. I compete. That&apos;s who I am.</p>
    </section>
  );
}
