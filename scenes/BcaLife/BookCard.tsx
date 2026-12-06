'use client';
import { useState } from 'react';
import { bcaSection } from '@/lib/content';
import { getLenis } from '@/lib/lenis';

const kinds = ['Languages', 'Data'] as const;

/** A closed book that flips open (CSS only). The inside lists the languages and data tools. */
export default function BookCard() {
  const [open, setOpen] = useState(false);
  const { title, items } = bcaSection.book;

  const goToStack = () => {
    const target = document.getElementById('stack');
    if (!target) return;
    const lenis = getLenis(); // exists only when smooth scrolling is on
    if (lenis) lenis.scrollTo(target, { offset: -40 });
    else target.scrollIntoView({ behavior: 'auto', block: 'start' });
    target.focus({ preventScroll: true });
  };

  return (
    <div className="book" data-open={open}>
      <div className="book-inside" id="book-inside">
        <p className="book-kicker">Inside</p>
        {kinds.map((k) => (
          <div key={k}>
            <h3 className="book-group">{k}</h3>
            <ul className="book-chips">
              {items.filter((i) => i.kind === k).map((i) => (
                <li key={i.name}><span aria-hidden style={{ background: i.dot }} />{i.name}</li>
              ))}
            </ul>
          </div>
        ))}
        <div className="book-actions">
          <button type="button" className="bca-btn" onClick={goToStack} tabIndex={open ? 0 : -1}>See the stack →</button>
          <button type="button" className="bca-btn ghost" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>Close</button>
        </div>
      </div>
      <div className="book-cover">
        <button type="button" className="book-front" aria-expanded={open} aria-controls="book-inside" onClick={() => setOpen(true)} data-cursor="hover">
          <span className="book-spine" aria-hidden />
          <span className="foil">{title}</span>
          <span className="book-sub">Tap to open</span>
        </button>
        <div aria-hidden className="book-back" />
      </div>
    </div>
  );
}
