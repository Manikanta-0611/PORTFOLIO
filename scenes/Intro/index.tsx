'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { introLines } from '@/lib/content';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useUI } from '@/store/useUI';

export default function Intro() {
  const section = useRef<HTMLElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const mode = useUI((s) => s.mode);

  useEffect(() => {
    if (mode !== 'full') return;
    const ctx = gsap.context(() => {
      timeline.current = gsap.timeline({ paused: true })
        // Word reveal: rises out of a mask while a clip wipe opens. The vertical stretch
        // plus blur reads as vertical motion blur (CSS blur has no single-axis form).
        .fromTo('.word', { yPercent: 105, scaleY: 1.6, filter: 'blur(14px)', clipPath: 'inset(0 100% 0 0)' },
          { yPercent: 0, scaleY: 1, filter: 'blur(0px)', clipPath: 'inset(0 0% 0 0)', stagger: 0.25, duration: 1, ease: 'expo.out' })
        .fromTo('.line', { y: 28, opacity: 0, filter: 'blur(8px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', stagger: 0.45, duration: 0.8, ease: 'power3.out' }, '-=0.4');
    }, section);
    return () => { ctx.revert(); timeline.current = null; };
  }, [mode]);

  // Scroll scrubs the timeline; it finishes at 75% so there is a beat to read.
  useScrollProgress(section, 'intro', (p) => timeline.current?.progress(Math.min(1, 0.2 + p / 0.75)));

  return (
    <section ref={section} id="intro" tabIndex={-1} aria-labelledby="intro-title" className="chapter grid items-center gap-8 px-6 py-24 md:grid-cols-[1.3fr_1fr] md:px-14">
      <div>
        <p className="eyebrow">Chapter 01 · Intro</p>
        <h2 id="intro-title" className="text-6xl font-bold leading-[1.02] tracking-tight md:text-8xl">
          {["I'm", 'Manikanta'].map((w) => (
            <span key={w} className="mr-5 inline-block overflow-hidden pb-2 align-bottom"><span className="word inline-block">{w}</span></span>
          ))}
        </h2>
        <div className="mt-8 space-y-3 text-xl text-chrome/85 md:text-2xl">
          {introLines.map((l, i) => (
            <p key={l} className="line">
              {i === introLines.length - 1 ? <span className="shine mt-4 inline-block text-2xl font-semibold md:text-4xl">{l}</span> : l}
            </p>
          ))}
        </div>
      </div>
      {/* A still photograph: plain HTML, no WebGL, no motion. */}
      <figure id="intro-card" className="relative mx-auto aspect-[3/4] w-full max-w-[380px] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#1b2a47] to-[#070a12]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/me/portrait.webp" alt="Portrait of Manikanta in a navy blazer and white shirt" className="absolute inset-0 h-full w-full object-contain object-bottom" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/6 bg-gradient-to-t from-[#070a12] to-transparent" />
      </figure>
    </section>
  );
}
