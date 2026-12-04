import * as THREE from 'three';
import vertexShader from './memory.vert?raw';
import fragmentShader from './memory.frag?raw';

export function createMemoryGlitchMaterial({
  reducedMotion = false,
  stabilize = 0,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uStabilize: { value: stabilize },
      uReducedMotion: { value: reducedMotion ? 1 : 0 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}
