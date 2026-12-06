'use client';
import { useRef } from 'react';
import Magnetic from '@/components/ui/Magnetic';
import { profile } from '@/lib/content';
import { useScrollProgress } from '@/hooks/useScrollProgress';

export default function Outro() {
  const section = useRef<HTMLElement>(null);
  useScrollProgress(section, 'outro');
  return (
    <section ref={section} id="outro" tabIndex={-1} aria-labelledby="outro-title" className="chapter flex flex-col items-center px-6 pt-14 text-center">
      <p className="eyebrow">Chapter 05 · Your turn</p>
      <h2 id="outro-title" className="max-w-4xl text-4xl font-bold leading-tight md:text-6xl">Let&apos;s build something worth bouncing off the walls.</h2>
      <div id="outro-stage" aria-hidden className="h-[32vh] min-h-[220px] w-full max-w-3xl" />
      <div className="p-5">
        <Magnetic href={`mailto:${profile.email}`} className="inline-block rounded-full bg-arena px-9 py-4 text-lg font-semibold text-black">Contact me</Magnetic>
      </div>
      <a href={`mailto:${profile.email}`} className="break-all text-chrome underline underline-offset-4">{profile.email}</a>
      <ul className="mt-5 flex gap-8">
        {profile.socials.filter((s) => s.href).map((s) => (
          <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="text-lg hover:text-arena">{s.label} ↗</a></li>
        ))}
      </ul>
      <footer className="mt-auto py-6 text-sm text-chrome/60">© {new Date().getFullYear()} {profile.name} · made with ☕ and 60fps</footer>
    </section>
  );
}
