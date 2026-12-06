import type { PointerEvent } from 'react';
import { useUI } from '@/store/useUI';

/** Same idea as the Hobbies cards: pointer position → rotateX/Y plus a glare spot. */
export const tilt = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse' || useUI.getState().mode !== 'full') return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--ry', `${(x - 0.5) * 12}deg`);
  el.style.setProperty('--rx', `${(0.5 - y) * 12}deg`);
  el.style.setProperty('--gx', `${x * 100}%`);
  el.style.setProperty('--gy', `${y * 100}%`);
};
export const untilt = (e: PointerEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
};
