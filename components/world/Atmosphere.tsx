'use client';
import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import dust from '@/shaders/dust.glsl';
import fog from '@/shaders/fog.glsl';
import { stages } from '@/lib/shader';
import { scroll } from '@/lib/frame';
import { theme } from '@/lib/theme';
import { useUI } from '@/store/useUI';

const SPAN = 14;

/** One dust layer. `speed` is its parallax factor relative to page scroll. */
function Dust({ count, speed, size, z, depth, colour }: { count: number; speed: number; size: number; z: number; depth: number; colour: string }) {
  const { geometry, material } = useMemo(() => {
    const pos = new Float32Array(count * 3), seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos.set([(Math.random() - 0.5) * 22, (Math.random() - 0.5) * SPAN, z + (Math.random() - 0.5) * depth], i * 3);
      seed[i] = Math.random();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const material = new THREE.ShaderMaterial({
      ...stages(dust), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uScroll: { value: 0 }, uSpan: { value: SPAN }, uSize: { value: size }, uColor: { value: new THREE.Color(colour) } },
    });
    return { geometry, material };
  }, [count, size, z, depth, colour]);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  useFrame(({ clock, viewport, size: px }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uScroll.value = scroll.y * (viewport.height / px.height) * speed;
  });
  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

export default function Atmosphere() {
  const small = useUI((s) => s.small);
  const haze = useMemo(() => new THREE.ShaderMaterial({
    ...stages(fog), transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(theme.ice).multiplyScalar(0.25) } },
  }), []);
  useEffect(() => () => haze.dispose(), [haze]);
  useFrame(({ clock }) => { haze.uniforms.uTime.value = clock.elapsedTime; });
  return (
    <>
      <mesh position={[0, 0, -8]} material={haze} renderOrder={-1}><planeGeometry args={[34, 20]} /></mesh>
      {/* Background layer 0.2x, foreground motes 1.5x. HTML and models move at 1x. */}
      <Dust count={small ? 400 : 1000} speed={0.2} size={3.2} z={-3} depth={7} colour={theme.chrome} />
      <Dust count={small ? 12 : 36} speed={1.5} size={9} z={3} depth={2} colour={theme.arena} />
    </>
  );
}
