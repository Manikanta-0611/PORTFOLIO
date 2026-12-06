'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import type { Group, Mesh } from 'three';
import { useAnchor } from '@/hooks/useAnchor';
import { handballAssets } from '@/lib/handball';
import { bounceHeight, clamp } from '@/lib/math';
import { theme } from '@/lib/theme';

const R = 0.62, DROP_SECONDS = 2.8;

export default function OutroScene() {
  const stage = useRef<Group>(null);
  const ball = useRef<Mesh>(null);
  const started = useRef<number | null>(null);
  const { geometry, material } = useMemo(() => handballAssets(), []);
  const anchor = useAnchor('outro-stage', (w, h) => stage.current?.scale.setScalar(Math.min(1, w / 6, h / 2.2)));

  useFrame(({ clock, viewport }) => {
    if (!anchor.current || !ball.current || !stage.current) return;
    // Start the drop once the stage is properly on screen; re-arm when it leaves.
    const onScreen = anchor.current.visible && anchor.current.position.y > -viewport.height * 0.45;
    if (!anchor.current.visible) started.current = null;
    else if (onScreen) started.current ??= clock.elapsedTime;
    const t = started.current === null ? 0 : clamp((clock.elapsedTime - started.current) / DROP_SECONDS);
    const height = bounceHeight(t);
    const dropFrom = viewport.height / stage.current.scale.y; // begins above the top of the screen
    ball.current.visible = started.current !== null;
    ball.current.position.set((1 - t) ** 2 * -1.6, -0.6 + R + height * dropFrom, 0);
    ball.current.rotation.z = -(1 - (1 - t) ** 2) * 5; // spin dies out as it settles
    // Flatten slightly while touching the floor, less with each bounce.
    const squash = Math.max(0, 1 - height * 14) * (1 - t) * (t > 0.3 ? 1 : 0);
    ball.current.scale.set(R * (1 + squash * 0.15), R * (1 - squash * 0.2), R);
  });

  return (
    <group ref={anchor}>
      <group ref={stage}>
        <mesh ref={ball} geometry={geometry} material={material} />
        <mesh position-y={-0.68}>
          <cylinderGeometry args={[2.4, 2.5, 0.12, 96]} />
          <meshPhysicalMaterial color="#10131b" roughness={0.35} metalness={0.7} clearcoat={1} />
        </mesh>
        <mesh position-y={-0.615} rotation-x={Math.PI / 2}>
          <torusGeometry args={[2.38, 0.015, 8, 128]} />
          <meshBasicMaterial color={theme.arena} toneMapped={false} />
        </mesh>
        <ContactShadows position={[0, -0.61, 0]} opacity={0.8} scale={5} blur={2} far={4} resolution={256} />
        <spotLight position={[0, 4, 2]} angle={0.5} penumbra={1} intensity={60} distance={12} />
      </group>
    </group>
  );
}
