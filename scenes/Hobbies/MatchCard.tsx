'use client';
import { useState, type PointerEvent } from 'react';
import type { hobbies } from '@/lib/content';
import { useUI } from '@/store/useUI';

/** Column spans that fill both the 2-column and 5-column grids with no holes. */
const SPAN: Record<string, string> = { Handball: 'col-span-2', Sudoku: 'col-span-2 lg:col-span-1', 'Indoor & outdoor games': 'col-span-2 lg:col-span-3' };

export default function MatchCard({ hobby }: { hobby: (typeof hobbies)[number] }) {
  const [missing, setMissing] = useState(false);
  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || useUI.getState().mode !== 'full') return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; // 0..1 inside the card
    el.style.setProperty('--ry', `${(x - 0.5) * 14}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * 14}deg`);
    el.style.setProperty('--gx', `${x * 100}%`); // glare position
    el.style.setProperty('--gy', `${y * 100}%`);
  };
  const reset = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };
  return (
    <li className={`card-wrap ${SPAN[hobby.title] ?? ''}`}>
      <article tabIndex={0} data-cursor="hover" className="match-card group" onPointerMove={tilt} onPointerLeave={reset}>
        {missing ? (
          <div role="img" aria-label={hobby.alt} className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,#1c2e63,#080a12_70%)]" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hobby.img} alt={hobby.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover" ref={(n) => { if (n?.complete && !n.naturalWidth) setMissing(true); }} onError={() => setMissing(true)} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/10" />
        <div className="glare" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
          <h3 className="text-lg font-semibold md:text-2xl">{hobby.title}</h3>
          <p className="text-sm text-chrome">{hobby.line}</p>
          <p className="story mt-2 text-sm text-gold">{hobby.story}</p>
        </div>
      </article>
    </li>
  );
}
