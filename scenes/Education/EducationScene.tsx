'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import Glass from '@/components/world/Glass';
import { useAnchor } from '@/hooks/useAnchor';
import { chapters } from '@/lib/frame';
import { education, type Tone } from '@/lib/content';
import { damp, lerp } from '@/lib/math';
import { theme } from '@/lib/theme';
import { thresholds } from './timing';

/** A glowing tube that follows the slab outline (unit square, rebuilt per size). */
function rimGeometry(w: number, h: number) {
  const r = 0.12, x = w / 2, y = h / 2;
  const path = new THREE.CurvePath<THREE.Vector3>();
  const v = (a: number, b: number) => new THREE.Vector3(a, b, 0);
  const line = (a: THREE.Vector3, b: THREE.Vector3) => path.add(new THREE.LineCurve3(a, b));
  const corner = (a: THREE.Vector3, c: THREE.Vector3, b: THREE.Vector3) => path.add(new THREE.QuadraticBezierCurve3(a, c, b));
  line(v(-x + r, y), v(x - r, y)); corner(v(x - r, y), v(x, y), v(x, y - r));
  line(v(x, y - r), v(x, -y + r)); corner(v(x, -y + r), v(x, -y), v(x - r, -y));
  line(v(x - r, -y), v(-x + r, -y)); corner(v(-x + r, -y), v(-x, -y), v(-x, -y + r));
  line(v(-x, -y + r), v(-x, y - r)); corner(v(-x, y - r), v(-x, y), v(-x + r, y));
  return new THREE.TubeGeometry(path, 200, 0.014, 6, true);
}

const BURST = 140;

function Slab({ id, tone, index }: { id: string; tone: Tone; index: number }) {
  const colour = theme[tone];
  const body = useRef<THREE.Group>(null);
  const rim = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const points = useRef<THREE.Points>(null);
  const light = useRef<THREE.PointLight>(null);
  const state = useRef({ w: 0, h: 0, glow: 0, burstAt: -10, wasLit: false });

  const rimMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: colour, transparent: true, toneMapped: false }), [colour]);
  const burst = useMemo(() => {
    const dir = new Float32Array(BURST * 3);
    for (let i = 0; i < BURST; i++) {
      const a = Math.random() * Math.PI * 2, s = 0.5 + Math.random() * 1.8;
      dir.set([Math.cos(a) * s * 1.4, Math.sin(a) * s, (Math.random() - 0.3) * 1.5], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BURST * 3), 3));
    return { dir, geometry };
  }, []);

  const anchor = useAnchor(id, (w, h) => {
    const s = state.current;
    if (!body.current || !rim.current) return;
    body.current.scale.set(w, h, 1);
    if (Math.abs(s.w - w) > 0.05 || Math.abs(s.h - h) > 0.05) { // rebuild the rim only on real resizes
      s.w = w; s.h = h;
      rim.current.geometry.dispose();
      rim.current.geometry = rimGeometry(w, h);
    }
  });

  useEffect(() => {
    const mesh = rim.current;
    return () => { mesh?.geometry.dispose(); rimMaterial.dispose(); burst.geometry.dispose(); };
  }, [rimMaterial, burst]);

  useFrame(({ clock }, dt) => {
    if (!anchor.current?.visible) return;
    const s = state.current;
    const lit = chapters.education >= thresholds[index];
    if (lit && !s.wasLit) s.burstAt = clock.elapsedTime;
    s.wasLit = lit;
    s.glow = lerp(s.glow, lit ? 1 : 0.06, damp(0.07, dt));
    rimMaterial.opacity = s.glow;
    if (light.current) light.current.intensity = s.glow * 5;

    if (points.current) {
      const age = clock.elapsedTime - s.burstAt;
      points.current.visible = age < 1.8;
      if (points.current.visible) {
        const pos = burst.geometry.attributes.position as THREE.BufferAttribute;
        const travel = 1 - Math.exp(-age * 2.5); // shoots out fast, drag slows it
        for (let i = 0; i < BURST; i++) pos.setXYZ(i, burst.dir[i * 3] * travel, burst.dir[i * 3 + 1] * travel - age * age * 0.25, burst.dir[i * 3 + 2] * travel);
        pos.needsUpdate = true;
        (points.current.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - age / 1.8);
      }
    }
    if (ring.current) {
      const beat = (clock.elapsedTime % 1.8) / 1.8; // 0→1 live pulse
      ring.current.position.set(s.w / 2 - 0.15, s.h / 2 - 0.15, 0.3);
      ring.current.scale.setScalar(0.5 + beat * 1.8);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - beat) * s.glow;
    }
  });

  return (
    <group ref={anchor}>
      <group ref={body}>
        <RoundedBox args={[1, 1, 0.3]} radius={0.04} position-z={-0.3}><Glass color={colour} /></RoundedBox>
      </group>
      <mesh ref={rim} material={rimMaterial} />
      <pointLight ref={light} color={colour} position={[0, 0, 0.8]} distance={4} />
      {tone === 'gold' && (
        <points ref={points} geometry={burst.geometry} position-z={0.4} frustumCulled={false}>
          <pointsMaterial color={colour} size={0.05} transparent depthWrite={false} toneMapped={false} />
        </points>
      )}
      {tone === 'emerald' && (
        <mesh ref={ring}>
          <ringGeometry args={[0.13, 0.16, 48]} />
          <meshBasicMaterial color={colour} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

export default function EducationScene() {
  return <>{education.map((e, i) => <Slab key={e.id} id={e.id} tone={e.tone} index={i} />)}</>;
}
