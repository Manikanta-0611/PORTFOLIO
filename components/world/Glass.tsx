'use client';
import { MeshTransmissionMaterial } from '@react-three/drei';
import { useUI } from '@/store/useUI';

/** Frosted glass: real refraction on desktop, a cheap look-alike on phones. */
export default function Glass({ color = '#cfe0ff' }: { color?: string }) {
  const small = useUI((s) => s.small);
  return small
    ? <meshPhysicalMaterial color={color} transparent opacity={0.16} roughness={0.15} metalness={0.3} clearcoat={1} />
    : <MeshTransmissionMaterial transmissionSampler color={color} samples={4} resolution={256} thickness={0.35} roughness={0.22} chromaticAberration={0.05} anisotropicBlur={0.2} distortion={0.08} distortionScale={0.4} temporalDistortion={0.05} />;
}
