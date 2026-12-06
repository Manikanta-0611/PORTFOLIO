'use client';
import { Suspense, lazy, useState, type ComponentType } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { useUI } from '@/store/useUI';
import { theme } from '@/lib/theme';
import Atmosphere from './Atmosphere';
import Thread from './Thread';
import Effects from './Effects';

const SCENES: { section: string; Scene: ComponentType }[] = [
  { section: 'landing', Scene: lazy(() => import('@/scenes/Landing/LandingScene')) },
  { section: 'intro', Scene: lazy(() => import('@/scenes/Intro/IntroScene')) },
  { section: 'education', Scene: lazy(() => import('@/scenes/Education/EducationScene')) },
  { section: 'books', Scene: lazy(() => import('@/scenes/Books/BooksScene')) },
  { section: 'outro', Scene: lazy(() => import('@/scenes/Outro/OutroScene')) },
];

/** Downloads and mounts a chapter's scene only when its section is close. */
function WhenNear({ section, Scene }: { section: string; Scene: ComponentType }) {
  const [near, setNear] = useState(false);
  useFrame(({ size }) => {
    if (near) return;
    const r = document.getElementById(section)?.getBoundingClientRect();
    if (r && r.top < size.height * 2 && r.bottom > -size.height) setNear(true);
  });
  return near ? <Suspense fallback={null}><Scene /></Suspense> : null;
}

export default function World() {
  const small = useUI((s) => s.small);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 10], fov: 35 }} dpr={small ? 1 : [1, 1.25]} gl={{ antialias: small, powerPreference: 'high-performance' }}>
        <color attach="background" args={[theme.void]} />
        <fog attach="fog" args={[theme.void, 11, 24]} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[-4, 5, 6]} intensity={1.6} />
        <directionalLight position={[5, -2, 3]} intensity={0.8} color={theme.ice} />
        {/* Studio lighting built from light cards: no network fetch for an HDR. */}
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={4} position={[0, 4, 3]} scale={[8, 1.2, 1]} />
          <Lightformer form="rect" intensity={2} color={theme.ice} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[5, 2, 1]} />
          <Lightformer form="rect" intensity={2} color={theme.arena} position={[6, -1, 1]} rotation-y={-Math.PI / 2} scale={[4, 1, 1]} />
          <Lightformer form="ring" intensity={1.5} position={[2, 1, 8]} scale={2} />
        </Environment>
        <Atmosphere />
        <Thread />
        {SCENES.map((s) => <WhenNear key={s.section} {...s} />)}
        {!small && <Effects />}
      </Canvas>
    </div>
  );
}
