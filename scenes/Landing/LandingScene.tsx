'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import fontJson from 'three/examples/fonts/helvetiker_bold.typeface.json';
import { chapters, pointer } from '@/lib/frame';
import { handballAssets } from '@/lib/handball';
import { clamp, damp, easeInOut, easeOutExpo, lerp, range } from '@/lib/math';
import { theme } from '@/lib/theme';
import { useRaycast } from '@/hooks/useRaycast';
import { useUI } from '@/store/useUI';
import { createGlassMaterials } from './glassMaterials';

const WORD = 'PORTFOLIO';
const SIZE = 1.45;
const GAP = 0.08;
const MAX_TILT = THREE.MathUtils.degToRad(15);

/** Builds one geometry per unique glyph (both O's share) and lays the word out. */
function buildWord() {
  const font = new FontLoader().parse(fontJson as never);
  const glyphs = (fontJson as unknown as { glyphs: Record<string, { ha: number }>; resolution: number });
  const cache = new Map<string, TextGeometry>();
  let cursor = 0;
  const letters = [...WORD].map((ch, i) => {
    let geometry = cache.get(ch);
    if (!geometry) {
      geometry = new TextGeometry(ch, { font, size: SIZE, depth: 0.34, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.035, bevelSegments: 6 });
      geometry.center(); // rotate each letter about its own middle
      cache.set(ch, geometry);
    }
    // Advance width: font units → scene units.
    const width = (glyphs.glyphs[ch].ha / glyphs.resolution) * SIZE;
    const x = cursor + width / 2;
    cursor += width + GAP;
    // Fixed pseudo-random explosion direction per letter (golden-angle spread).
    const a = i * 2.39996;
    return { ch, i, geometry, x, burst: new THREE.Vector3(Math.cos(a) * 4, Math.sin(a) * 2.8, ((i % 3) - 1) * 2.2) };
  });
  const total = cursor - GAP;
  letters.forEach((l) => { l.x -= total / 2; });
  return { letters, total, geometries: [...cache.values()] };
}

export default function LandingScene() {
  const small = useUI((s) => s.small);
  const word = useMemo(buildWord, []);
  const glass = useMemo(() => createGlassMaterials(word.letters.length, small), [word, small]);
  const ballAssets = useMemo(() => handballAssets(), []);
  const target = useMemo(() => new THREE.Object3D(), []);
  const ray = useRaycast();

  const root = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);
  const letters = useRef<THREE.Group[]>([]);
  const bases = useRef<THREE.Mesh[]>([]);
  const ball = useRef<THREE.Mesh>(null);
  const spot = useRef<THREE.SpotLight>(null);
  const start = useRef<number | null>(null);
  const section = useRef<HTMLElement | null>(null);
  const tmp = useMemo(() => ({ mouse: new THREE.Vector3(), local: new THREE.Vector3() }), []);

  useEffect(() => () => word.geometries.forEach((g) => g.dispose()), [word]);
  useEffect(() => () => glass.dispose(), [glass]);

  useFrame(({ clock, viewport, size }, dt) => {
    section.current ??= document.getElementById('landing');
    if (!section.current || !root.current || !orbit.current) return;
    const rect = section.current.getBoundingClientRect();
    const away = -rect.top / size.height;           // 0 while pinned, grows as the section leaves
    const onStage = away < 1.2;
    root.current.visible = onStage;
    if (ball.current) ball.current.visible = onStage;
    if (!onStage) return;

    start.current ??= clock.elapsedTime;
    const t = clock.elapsedTime - start.current;
    const p = chapters.landing;
    const explode = easeInOut(range(p, 0.3, 0.6));
    const gather = easeInOut(range(p, 0.58, 0.78));
    const fit = Math.min(1, (viewport.width * 0.9) / word.total);

    root.current.position.y = Math.max(0, away) * viewport.height; // scroll away with the HTML
    orbit.current.scale.setScalar(fit);

    // Drag orbit: horizontal drag turns the word; it eases home after release.
    if (!pointer.down) pointer.dragX = lerp(pointer.dragX, 0, damp(0.04, dt));
    const yaw = clamp(pointer.dragX * 0.004, -0.7, 0.7) + pointer.ndcX * 0.08;
    orbit.current.rotation.y = lerp(orbit.current.rotation.y, yaw, damp(0.1, dt));
    orbit.current.rotation.x = lerp(orbit.current.rotation.x, -pointer.ndcY * 0.06, damp(0.1, dt));

    const hit = explode < 0.05 ? ray.hit(bases.current) : undefined;
    const hovered = hit ? (hit.object.userData.i as number) : -1;
    ray.onPlane(tmp.mouse);

    word.letters.forEach((l) => {
      const g = letters.current[l.i];
      if (!g) return;
      const age = t - l.i * 0.08;                     // 80ms stagger
      const arrive = easeOutExpo(clamp(age / 1.5));
      const glitch = 1 - range(age, 0.4, 1.4);
      // home → exploded → pulled into the centre
      g.position.set(
        lerp(l.x + l.burst.x * explode, 0, gather),
        lerp(l.burst.y * explode, 0, gather),
        lerp(-20 * (1 - arrive) + l.burst.z * explode, 0, gather),
      );
      g.scale.setScalar(Math.max(0.0001, 1 - gather));
      g.visible = age > 0 && gather < 0.99;

      let tiltX = 0, tiltY = 0;
      if (hovered === l.i && hit) {
        tmp.local.copy(hit.point);
        g.worldToLocal(tmp.local);                    // hit position relative to the letter centre
        tiltX = clamp(-tmp.local.y / (SIZE / 2), -1, 1) * MAX_TILT;
        tiltY = clamp(tmp.local.x / (SIZE / 2), -1, 1) * MAX_TILT;
      }
      const k = damp(0.14, dt), spin = explode * (1 - gather);
      g.rotation.x = lerp(g.rotation.x, tiltX + spin * l.burst.y, k);
      g.rotation.y = lerp(g.rotation.y, tiltY + spin * l.burst.x * 0.6, k);

      const u = glass.overlay[l.i].uniforms;
      u.uTime.value = clock.elapsedTime;
      u.uGlitch.value = glitch;
      u.uReveal.value = arrive * (1 - gather);
      u.uMouse.value.copy(tmp.mouse);
      if (bases.current[l.i]) bases.current[l.i].visible = glitch < 0.4; // morph: signal → solid glass
    });

    if (spot.current) {
      const on = hovered >= 0;
      if (on && hit) {
        spot.current.position.set(hit.point.x, hit.point.y + 1.2, 3);
        target.position.copy(hit.point);
      }
      spot.current.intensity = lerp(spot.current.intensity, on ? 40 : 0, damp(0.12, dt));
    }

    // The reassembled handball: grows out of the letters, drops, bounces, then
    // hops right toward the intro card as the section releases.
    if (ball.current) {
      const born = easeInOut(range(p, 0.64, 0.82));
      const fall = range(p, 0.82, 1);
      const out = clamp(away);
      const floor = -viewport.height * 0.33;
      const dropY = fall < 0.65 ? lerp(0, floor, (fall / 0.65) ** 2) : floor + Math.sin(range(fall, 0.65, 1) * Math.PI) * 0.9;
      ball.current.position.set(out * viewport.width * 0.22, dropY + Math.sin(out * Math.PI) * 1.8, 0.4);
      ball.current.scale.setScalar(born * 0.78 * (1 - range(out, 0.6, 1)));
      ball.current.rotation.set(p * 9 + out * 6, clock.elapsedTime * 0.4, -out * 5);
    }
  });

  return (
    <>
      <group ref={root}>
        <group ref={orbit}>
          {word.letters.map((l) => (
            <group key={l.i} ref={(g) => { if (g) letters.current[l.i] = g; }}>
              <mesh ref={(m) => { if (m) bases.current[l.i] = m; }} userData={{ i: l.i }} geometry={l.geometry} material={glass.base} />
              <mesh geometry={l.geometry} material={glass.overlay[l.i]} renderOrder={2} />
            </group>
          ))}
        </group>
      </group>
      <mesh ref={ball} geometry={ballAssets.geometry} material={ballAssets.material} scale={0} />
      <primitive object={target} />
      <spotLight ref={spot} target={target} intensity={0} angle={0.35} penumbra={0.9} distance={8} color={theme.chrome} />
    </>
  );
}
