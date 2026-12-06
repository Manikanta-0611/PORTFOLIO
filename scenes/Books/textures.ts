import * as THREE from 'three';
import { books } from '@/lib/content';

type Book = (typeof books)[number];

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')!] as const;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/**
 * An original typographic cover. `colour` is what you see; `finish` is read as
 * both roughness (green) and metalness (blue), making only the title a glossy foil.
 */
export function coverTextures(book: Book) {
  const [c, ctx] = canvas(512, 740);
  const [f, fx] = canvas(512, 740);
  ctx.fillStyle = book.cover; ctx.fillRect(0, 0, 512, 740);
  fx.fillStyle = 'rgb(0,225,0)'; fx.fillRect(0, 0, 512, 740);         // matte, non-metal
  const draw = (text: string, y: number, size: number, foil: boolean) => {
    for (const g of [ctx, fx]) { g.font = `700 ${size}px Georgia, serif`; g.textAlign = 'center'; }
    const lines = wrap(ctx, text, 420);
    lines.forEach((line, i) => {
      const ly = y + i * size * 1.1;
      ctx.fillStyle = foil ? book.foil : book.ink; ctx.fillText(line, 256, ly);
      if (foil) { fx.fillStyle = 'rgb(0,55,230)'; fx.fillText(line, 256, ly); } // smooth metal
    });
  };
  draw(book.title.toUpperCase(), 210, 74, true);
  draw(book.author, 610, 30, false);
  const map = new THREE.CanvasTexture(c), finish = new THREE.CanvasTexture(f);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return { map, finish };
}

/** Matte paper: off-white with fibre speckle and faint page edges. */
export function paperTexture() {
  const [c, ctx] = canvas(256, 256);
  ctx.fillStyle = '#efe8d8'; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { ctx.fillStyle = `rgba(110,95,70,${Math.random() * 0.12})`; ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1); }
  ctx.fillStyle = 'rgba(100,85,60,0.18)';
  for (let x = 0; x < 256; x += 5) ctx.fillRect(x, 0, 1, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
