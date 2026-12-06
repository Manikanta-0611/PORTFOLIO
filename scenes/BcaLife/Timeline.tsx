'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bcaSection } from '@/lib/content';
import { useUI } from '@/store/useUI';

gsap.registerPlugin(ScrollTrigger);

/** Vertical timeline. The line fills with scroll; each node lights as the line reaches it. */
export default function Timeline() {
  const list = useRef<HTMLOListElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const mode = useUI((s) => s.mode);
  const items = bcaSection.timeline;

  useEffect(() => {
    const el = list.current;
    if (!el || mode === 'pending') return;
    const nodes = Array.from(el.querySelectorAll<HTMLElement>('li'));
    const set = (p: number) => {
      if (fill.current) fill.current.style.transform = `scaleY(${p})`; // transform only: no layout work
      nodes.forEach((n, i) => n.classList.toggle('is-lit', p >= 0.05 + (i / (nodes.length - 1)) * 0.8));
    };
    if (mode === 'lite') { set(1); return; } // reduced motion: everything simply shown
    const st = ScrollTrigger.create({ trigger: el, start: 'top 75%', end: 'bottom 60%', onUpdate: (s) => set(s.progress), onRefresh: (s) => set(s.progress) });
    return () => st.kill();
  }, [mode]);

  return (
    <ol ref={list} className="bca-timeline" aria-label="BCA timeline">
      <div aria-hidden className="bca-line"><div ref={fill} className="bca-line-fill" /></div>
      {items.map((t) => (
        <li key={t.title} className={`bca-node tone-${t.tone}`}>
          <span aria-hidden className="bca-dot">{t.tone === 'emerald' && <i className="bca-pulse" />}</span>
          <p className="bca-date">{t.date}</p>
          <h3>{t.title}</h3>
          <p className="bca-text">{t.text}</p>
        </li>
      ))}
    </ol>
  );
}
