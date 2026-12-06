'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useAnchor } from '@/hooks/useAnchor';
import { books } from '@/lib/content';
import { damp, lerp } from '@/lib/math';
import { useUI } from '@/store/useUI';
import { coverTextures, paperTexture } from './textures';

const W = 1.6, H = 2.3, D = 0.34, T = 0.05; // width, height, page block depth, cover thickness

function Book({ book, index }: { book: (typeof books)[number]; index: number }) {
  const body = useRef<THREE.Group>(null);
  const hinge = useRef<THREE.Group>(null);
  const anchor = useAnchor(book.id, (w, h) => body.current?.scale.setScalar(Math.min(w / (W * 1.5), h / (H * 1.35))));
  const mats = useMemo(() => {
    const { map, finish } = coverTextures(book);
    const paper = paperTexture();
    const board = new THREE.MeshPhysicalMaterial({ color: book.cover, roughness: 0.7 });
    const front = new THREE.MeshPhysicalMaterial({ map, roughnessMap: finish, metalnessMap: finish, roughness: 1, metalness: 1, clearcoat: 0.25 });
    const pages = new THREE.MeshStandardMaterial({ map: paper, roughness: 1 });
    // BoxGeometry face order: +x, -x, +y, -y, +z (front), -z (inside).
    return { board, front, pages, faces: [board, board, board, board, front, pages], textures: [map, finish, paper] };
  }, [book]);
  useEffect(() => () => { [mats.board, mats.front, mats.pages, ...mats.textures].forEach((r) => r.dispose()); }, [mats]);

  useFrame(({ clock }, dt) => {
    if (!anchor.current?.visible || !body.current || !hinge.current) return;
    const open = useUI.getState().openBook === book.id;
    const k = damp(0.09, dt), t = clock.elapsedTime + index * 2;
    hinge.current.rotation.y = lerp(hinge.current.rotation.y, open ? -0.85 : 0, k); // swings about the spine
    body.current.rotation.y = lerp(body.current.rotation.y, open ? 0.12 : Math.sin(t * 0.5) * 0.35, k);
    body.current.position.y = Math.sin(t * 0.9) * 0.08;
  });

  return (
    <group ref={anchor}>
      <group ref={body}>
        <mesh position-z={-(D + T) / 2} material={mats.board}><boxGeometry args={[W, H, T]} /></mesh>
        <mesh position-x={0.01} material={mats.pages}><boxGeometry args={[W - 0.08, H - 0.1, D]} /></mesh>
        <mesh position-x={-W / 2} material={mats.board}><boxGeometry args={[T, H, D + T * 2]} /></mesh>
        <group ref={hinge} position={[-W / 2, 0, (D + T) / 2]}>
          <mesh position-x={W / 2} material={mats.faces}><boxGeometry args={[W, H, T]} /></mesh>
        </group>
      </group>
    </group>
  );
}

function Floor() {
  const plane = useRef<THREE.Mesh>(null);
  const anchor = useAnchor('book-floor', (w) => plane.current?.scale.set(w * 1.2, 5, 1));
  return (
    <group ref={anchor}>
      <mesh ref={plane} rotation-x={-Math.PI / 2 + 0.12} position-z={-0.8}>
        <planeGeometry args={[1, 1]} />
        <MeshReflectorMaterial resolution={512} blur={[300, 80]} mixBlur={1} mixStrength={18} roughness={0.9} depthScale={1} minDepthThreshold={0.4} maxDepthThreshold={1.3} color="#0b0d12" metalness={0.6} mirror={0.6} />
      </mesh>
    </group>
  );
}

export default function BooksScene() {
  const small = useUI((s) => s.small);
  return <>{books.map((b, i) => <Book key={b.id} book={b} index={i} />)}{!small && <Floor />}</>;
}
