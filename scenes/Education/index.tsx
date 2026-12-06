'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { education } from '@/lib/content';
import { range } from '@/lib/math';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useUI } from '@/store/useUI';
import { thresholds } from './timing';

/** Staircase positions on pinned layouts: bottom-left, middle, top-right. */
const STEPS = ['stair:left-[4%] stair:bottom-[8%]', 'stair:left-[32%] stair:bottom-[39%]', 'stair:left-[60%] stair:bottom-[70%]'];
const TONE = { gold: 'text-gold', silver: 'text-silver', emerald: 'text-emerald' } as const;

export default function Education() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const numbers = useRef<(HTMLSpanElement | null)[]>([]);
  const [path, setPath] = useState('');
  const mode = useUI((s) => s.mode);

  // The connector is measured from the real card positions, in pixels.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const centres = Array.from(el.querySelectorAll<HTMLElement>('li'), (li) => [li.offsetLeft + li.offsetWidth / 2, li.offsetTop + li.offsetHeight / 2]);
      setPath(centres.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' '));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Each number counts up as soon as its own card is on screen.
  useEffect(() => {
    if (mode !== 'full') return;
    const spans = numbers.current.slice();
    const tweens: gsap.core.Tween[] = [];
    const io = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      io.unobserve(target); // count once
      const value = education[spans.indexOf(target as HTMLSpanElement)].value;
      const counter = { v: 0 };
      tweens.push(gsap.to(counter, { v: value, duration: 0.8, ease: 'power3.out', onUpdate: () => { target.textContent = counter.v.toFixed(2); } }));
    }), { threshold: 0.1 });
    spans.forEach((n) => { if (n) { n.textContent = '0.00'; io.observe(n); } });
    return () => {
      io.disconnect();
      tweens.forEach((t) => t.kill());
      spans.forEach((n, i) => { if (n) n.textContent = education[i].value.toFixed(2); });
    };
  }, [mode]);

  const onProgress = useCallback((p: number) => {
    const full = useUI.getState().mode === 'full';
    // stroke-dashoffset 1 → 0 draws the line (pathLength is normalised to 1).
    if (line.current) line.current.style.strokeDashoffset = String(1 - range(p, thresholds[0], thresholds[2]));
    // Camera pans up the staircase = the staircase slides down past us.
    if (stage.current) stage.current.style.setProperty('--pan', full ? String(range(p, 0.1, 0.8)) : '0');
  }, []);

  useScrollProgress(section, 'education', onProgress);

  return (
    <section ref={section} id="education" tabIndex={-1} aria-labelledby="education-title" className="chapter overflow-hidden">
      <header className="pointer-events-none absolute left-6 top-8 z-10 md:left-14 md:top-14">
        <p className="eyebrow">Chapter 02 · Education</p>
        <h2 id="education-title" className="text-4xl font-semibold md:text-6xl">Journey of marks</h2>
        <p className="mt-3 text-lg text-chrome/80">Consistency is the real flex.</p>
      </header>
      <div ref={stage} className="stage relative w-full px-6 pb-16 pt-48 stair:absolute stair:inset-x-0 stair:bottom-0 stair:h-[150vh] stair:p-0">
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
          <path ref={line} d={path} pathLength={1} fill="none" stroke="url(#thread)" strokeWidth="2" strokeDasharray="1" strokeDashoffset="1" />
          <defs>
            <linearGradient id="thread" x1="0" y1="1" x2="1" y2="0" gradientUnits="objectBoundingBox">
              <stop offset="0" stopColor="#f5c451" /><stop offset="0.5" stopColor="#c9d3e0" /><stop offset="1" stopColor="#34e3a0" />
            </linearGradient>
          </defs>
        </svg>
        <ol className="flex flex-col gap-10 stair:block">
          {education.map((e, i) => (
            <li key={e.id} id={e.id} className={`relative rounded-2xl border border-white/10 bg-black/35 p-7 stair:absolute stair:w-[36%] ${STEPS[i]}`}>
              <p className="eyebrow">{e.level}</p>
              <h3 className="text-xl font-medium">{e.school}</h3>
              <p className={`numeral ${TONE[e.tone]}`} aria-label={`${e.label}: ${e.value}${e.suffix}`}>
                <span aria-hidden ref={(n) => { numbers.current[i] = n; }}>{e.value.toFixed(2)}</span>
                {e.suffix && <span aria-hidden className="text-4xl">{e.suffix}</span>}
              </p>
              <p className="text-sm text-chrome/70">{e.label}{e.tone === 'emerald' && ' · in progress'}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
