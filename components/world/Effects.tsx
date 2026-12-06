'use client';
import { useMemo } from 'react';
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { Vector2 } from 'three';

export default function Effects() {
  const offset = useMemo(() => new Vector2(0.0006, 0.0006), []);
  return (
    <EffectComposer multisampling={2}>
      <Bloom mipmapBlur intensity={0.65} luminanceThreshold={0.75} luminanceSmoothing={0.2} />
      <ChromaticAberration offset={offset} radialModulation={false} modulationOffset={0} />
      <Noise opacity={0.035} />
      <Vignette offset={0.25} darkness={0.75} />
    </EffectComposer>
  );
}
