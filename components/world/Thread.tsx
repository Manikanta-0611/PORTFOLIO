'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import source from '@/shaders/thread.glsl';
import { stages } from '@/lib/shader';
import { scroll } from '@/lib/frame';
import { damp, lerp } from '@/lib/math';
import { theme } from '@/lib/theme';

const LENGTH = 44; // world units from the first chapter to the last

export default function Thread() {
  const mesh = useRef<THREE.Mesh>(null);
  const { geometry, material } = useMemo(() => {
    const points = Array.from({ length: 15 }, (_, i) => {
      const t = i / 14;
      // Weave left and right while descending; depth varies so it feels spatial.
      return new THREE.Vector3(Math.sin(i * 1.7) * 4.6, 1 - t * LENGTH, -3.2 + Math.cos(i * 1.1) * 1.2);
    });
    const geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 600, 0.022, 8, false);
    const material = new THREE.ShaderMaterial({
      ...stages(source), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uProgress: { value: 0 }, uColor: { value: new THREE.Color(theme.ice) }, uHot: { value: new THREE.Color(theme.arena) } },
    });
    return { geometry, material };
  }, []);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  useFrame(({ clock, viewport }, dt) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uProgress.value = scroll.progress;
    // Slide the whole curve up as the page scrolls so the lit head stays on screen.
    if (mesh.current) mesh.current.position.y = lerp(mesh.current.position.y, scroll.progress * (LENGTH - viewport.height * 0.5), damp(0.1, dt));
  });
  return <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} />;
}
