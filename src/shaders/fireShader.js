import * as THREE from 'three';
import vertexShader from './fire.vert?raw';
import fragmentShader from './fire.frag?raw';

export function createFireMaterial({ reducedMotion = false } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uReducedMotion: { value: reducedMotion ? 1 : 0 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}
