'use client';
import { useCallback, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { pointer } from '@/lib/frame';

/**
 * The world canvas sits behind the HTML, so it never receives DOM events.
 * We cast rays ourselves from the shared pointer.
 */
export function useRaycast() {
  const camera = useThree((s) => s.camera);
  const tools = useMemo(() => ({ ray: new THREE.Raycaster(), ndc: new THREE.Vector2(), plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0) }), []);
  const aim = useCallback(() => {
    tools.ray.setFromCamera(tools.ndc.set(pointer.ndcX, pointer.ndcY), camera);
  }, [camera, tools]);
  /** First intersection with any of the objects, or undefined. */
  const hit = useCallback((objects: THREE.Object3D[]) => { aim(); return tools.ray.intersectObjects(objects, false)[0]; }, [aim, tools]);
  /** Where the pointer ray crosses the z=0 plane, in world units. */
  const onPlane = useCallback((out: THREE.Vector3) => { aim(); tools.ray.ray.intersectPlane(tools.plane, out); return out; }, [aim, tools]);
  return useMemo(() => ({ hit, onPlane }), [hit, onPlane]);
}
