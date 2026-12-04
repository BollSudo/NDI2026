import * as THREE from 'three';
import vertexShader from './spacetime.vert?raw';
import fragmentShader from './spacetime.frag?raw';

export function createSpacetimeMaterial({ reducedMotion = false } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.8 },
      uReducedMotion: { value: reducedMotion ? 1 : 0 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}
