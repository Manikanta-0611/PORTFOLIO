import Lenis from 'lenis';

/** Exponential ease-out: fast start, very long soft tail. */
const expoOut = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

let instance: Lenis | null = null;

export function createLenis() {
  instance = new Lenis({ duration: 1.2, easing: expoOut, smoothWheel: true });
  return instance;
}
export const getLenis = () => instance;
export function destroyLenis() {
  instance?.destroy();
  instance = null;
}
