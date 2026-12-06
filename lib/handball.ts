import * as THREE from 'three';
import { theme } from './theme';

/** Deterministic value noise on a 3D lattice, so the leather has no UV seam. */
function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const s = (t: number) => t * t * (3 - 2 * t); // smoothstep fade
  const u = s(x - xi), v = s(y - yi), w = s(z - zi);
  const m = (a: number, b: number, t: number) => a + (b - a) * t;
  const h = (i: number, j: number, k: number) => hash(xi + i, yi + j, zi + k);
  return m(m(m(h(0, 0, 0), h(1, 0, 0), u), m(h(0, 1, 0), h(1, 1, 0), u), v),
           m(m(h(0, 0, 1), h(1, 0, 1), u), m(h(0, 1, 1), h(1, 1, 1), u), v), w);
}

/** 32 panel centres: 12 icosahedron vertices + 20 face directions (dodecahedron vertices). */
function panelCentres() {
  const p = (1 + Math.sqrt(5)) / 2, q = 1 / p; // golden ratio and its inverse
  const list: [THREE.Vector3, number][] = [];
  const add = (x: number, y: number, z: number, kind: number) => list.push([new THREE.Vector3(x, y, z).normalize(), kind]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    add(0, a, b * p, 0); add(a, b * p, 0, 0); add(b * p, 0, a, 0);
    add(0, a * q, b * p, 1); add(a * q, b * p, 0, 1); add(b * p, 0, a * q, 1);
    for (const c of [-1, 1]) add(a, b, c, 1);
  }
  return list;
}

function toTexture(data: ImageData, srgb: boolean) {
  const c = document.createElement('canvas');
  c.width = data.width; c.height = data.height;
  c.getContext('2d')!.putImageData(data, 0, 0);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

let cache: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null = null;

/** Panel colours + pebbled leather bump, generated once in the browser. */
export function handballTextures() {
  if (cache) return cache;
  const W = 512, H = 256;
  const map = new ImageData(W, H), bump = new ImageData(W, H);
  const centres = panelCentres();
  const colours = [new THREE.Color(theme.arena), new THREE.Color(theme.ballDark), new THREE.Color(theme.ballLight)]
    .map((c) => c.clone().convertLinearToSRGB());
  const d = new THREE.Vector3();
  for (let y = 0; y < H; y++) {
    const phi = (0.5 - y / H) * Math.PI;          // canvas row → latitude (matches three's flipY)
    for (let x = 0; x < W; x++) {
      const th = (x / W - 0.5) * Math.PI * 2;     // canvas column → longitude
      d.set(-Math.cos(th) * Math.cos(phi), -Math.sin(phi), Math.sin(th) * Math.cos(phi));
      let best = -2, second = -2, idx = 0;        // largest dot product = nearest panel centre
      centres.forEach(([c], i) => {
        const s = d.dot(c);
        if (s > best) { second = best; best = s; idx = i; } else if (s > second) second = s;
      });
      const seam = best - second < 0.008;         // near a Voronoi border → stitched groove
      const kind = centres[idx][1] === 0 ? 0 : idx % 3 === 0 ? 1 : 2;
      const grain = noise(d.x * 60, d.y * 60, d.z * 60);
      const shade = seam ? 0.18 : 0.9 + grain * 0.18;
      const o = (y * W + x) * 4;
      const col = colours[kind];
      map.data.set([col.r * 255 * shade, col.g * 255 * shade, col.b * 255 * shade, 255], o);
      const h = seam ? 20 : 120 + grain * 135;
      bump.data.set([h, h, h, 255], o);
    }
  }
  cache = { map: toTexture(map, true), bump: toTexture(bump, false) };
  return cache;
}

let geo: THREE.IcosahedronGeometry | null = null;
let mat: THREE.MeshPhysicalMaterial | null = null;

/** Shared unit-radius geometry + material. Scale the mesh to size it. */
export function handballAssets() {
  if (!geo) geo = new THREE.IcosahedronGeometry(1, 24);
  if (!mat) {
    const t = handballTextures();
    mat = new THREE.MeshPhysicalMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 2.2, roughness: 0.48, clearcoat: 1, clearcoatRoughness: 0.18 });
  }
  return { geometry: geo, material: mat };
}
