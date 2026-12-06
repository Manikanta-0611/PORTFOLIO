/**
 * Mutable per-frame state. Deliberately NOT React state: these change 60+ times
 * per second and are read inside useFrame / rAF loops without re-rendering.
 */
export const pointer = { x: -100, y: -100, ndcX: 0, ndcY: 0, down: false, dragX: 0 };
export const scroll = { y: 0, velocity: 0, progress: 0 };
/** Pinned progress (0→1) of each chapter, written by ScrollTrigger. */
export const chapters: Record<string, number> = { landing: 0, intro: 0, education: 0, books: 0, hobbies: 0, outro: 0 };
