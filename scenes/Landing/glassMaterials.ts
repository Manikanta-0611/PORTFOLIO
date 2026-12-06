import * as THREE from 'three';
import source from '@/shaders/glass.glsl';
import { stages } from '@/lib/shader';
import { theme } from '@/lib/theme';

/** Physical glass underneath, custom liquid-glass shader on top (one per letter). */
export function createGlassMaterials(count: number, small: boolean) {
  const base = new THREE.MeshPhysicalMaterial({
    color: '#dcebff',
    // Transmission needs an extra render pass, so small screens use tinted chrome instead.
    transmission: small ? 0 : 0.9,
    metalness: small ? 0.7 : 0,
    roughness: 0.15,
    thickness: 0.8,
    ior: 1.45,
    attenuationColor: new THREE.Color(theme.ice), // subsurface-like tint: thicker = bluer
    attenuationDistance: 1.4,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    iridescence: 1,
    iridescenceIOR: 1.3,
    envMapIntensity: 1.2,
    emissive: new THREE.Color(theme.ballDark),
    emissiveIntensity: 0.35,
  });
  const overlay = Array.from({ length: count }, () => new THREE.ShaderMaterial({
    ...stages(source),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,       // pull a hair toward the camera so it does not z-fight the base
    polygonOffsetFactor: -1,
    uniforms: {
      uTime: { value: 0 }, uGlitch: { value: 1 }, uReveal: { value: 0 },
      uMouse: { value: new THREE.Vector3(99, 99, 0) },
      uTint: { value: new THREE.Color(theme.ice) },
      uWarm: { value: new THREE.Color(theme.arena) },
    },
  }));
  return { base, overlay, dispose: () => { base.dispose(); overlay.forEach((m) => m.dispose()); } };
}
