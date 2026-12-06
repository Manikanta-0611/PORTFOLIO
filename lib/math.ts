export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0→1 progress of v inside the window [a, b]. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
/** Frame-rate independent version of "lerp by k every frame at 60fps". */
export const damp = (k: number, delta: number) => 1 - Math.pow(1 - k, delta * 60);
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeInOut = (t: number) => t * t * (3 - 2 * t);
/** Height (1 → 0) of a ball dropped at t=0 that loses energy on each of its bounces. */
export function bounceHeight(t: number) {
  const n = 7.5625, d = 2.75; // classic "bounce out" constants: four parabolic arcs
  if (t < 1 / d) return 1 - n * t * t;
  if (t < 2 / d) return 1 - (n * (t -= 1.5 / d) * t + 0.75);
  if (t < 2.5 / d) return 1 - (n * (t -= 2.25 / d) * t + 0.9375);
  return t >= 1 ? 0 : 1 - (n * (t -= 2.625 / d) * t + 0.984375);
}
