'use client';
import { useRef } from 'react';
import { books } from '@/lib/content';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useUI } from '@/store/useUI';

export default function Books() {
  const section = useRef<HTMLElement>(null);
  const open = useUI((s) => s.openBook);
  const mode = useUI((s) => s.mode);
  const set = useUI((s) => s.set);
  useScrollProgress(section, 'books');
  const close = (id: string) => { if (useUI.getState().openBook === id) set({ openBook: null }); };
  return (
    <section ref={section} id="books" tabIndex={-1} aria-labelledby="books-title" className="chapter flex flex-col justify-center px-6 py-12 md:px-14">
      <p className="eyebrow">Chapter 03 · Books</p>
      <h2 id="books-title" className="text-4xl font-semibold md:text-6xl">Pages that shaped the game</h2>
      <ul className="mt-6 grid gap-8 md:grid-cols-2">
        {books.map((b) => (
          <li key={b.id}>
            <button type="button" className="w-full rounded-2xl text-center" aria-describedby={`${b.id}-take`}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') set({ openBook: b.id }); }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') close(b.id); }}
              onFocus={() => set({ openBook: b.id })} onBlur={() => close(b.id)} onClick={() => set({ openBook: b.id })}>
              <span id={b.id} className="mx-auto flex h-[38vh] min-h-[260px] w-full items-center justify-center">
                {mode === 'lite' && (
                  <span className="flex aspect-[7/10] h-full flex-col justify-between rounded-r-lg p-6 font-serif" style={{ background: b.cover, color: b.ink }}>
                    <span className="text-2xl font-bold uppercase">{b.title}</span><span className="text-sm">{b.author}</span>
                  </span>
                )}
              </span>
              <span className="mt-4 block text-lg font-medium">{b.title} <span className="text-chrome/70">· {b.author}</span></span>
            </button>
            <p id={`${b.id}-take`} className={`mx-auto mt-2 min-h-[3.5rem] max-w-md text-center text-gold transition duration-500 ${open === b.id || mode === 'lite' ? 'opacity-100' : 'translate-y-2 opacity-0'}`}>
              “{b.takeaway}”
            </p>
          </li>
        ))}
      </ul>
      <div id="book-floor" aria-hidden className="h-4 w-full" />
    </section>
  );
}
