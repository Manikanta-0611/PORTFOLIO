'use client';
import { useEffect } from 'react';
import { pointer } from '@/lib/frame';

/** Mount once. Feeds the shared pointer object used by the 3D scenes. */
export function useMouse() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (pointer.down) pointer.dragX += e.clientX - pointer.x;
      pointer.x = e.clientX; pointer.y = e.clientY;
      pointer.ndcX = (e.clientX / innerWidth) * 2 - 1;     // screen px → [-1, 1]
      pointer.ndcY = -(e.clientY / innerHeight) * 2 + 1;   // flipped: GL's y points up
    };
    const down = (e: PointerEvent) => { move(e); pointer.down = true; };
    const up = () => { pointer.down = false; };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', down, { passive: true });
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    return () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerdown', down);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
    };
  }, []);
}
