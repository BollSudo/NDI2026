import * as THREE from 'three';
import { createSpacetimeMaterial } from '../../shaders/spacetimeShader.js';

export function createRelativityExhibit({ reducedMotion = false } = {}) {
  const group = new THREE.Group();
  const disposables = [];

  // Grille espace-temps
  const planeGeo = new THREE.PlaneGeometry(4.5, 4.5, 60, 60);
  planeGeo.rotateX(-Math.PI / 2);
  const planeMat = createSpacetimeMaterial({ reducedMotion });
  const plane = new THREE.Mesh(planeGeo, planeMat);
  plane.position.y = 1.4;
  group.add(plane);
  disposables.push(planeGeo, planeMat);

  // Puits central (masse)
  const massGeo = new THREE.SphereGeometry(0.28, 32, 32);
  const massMat = new THREE.MeshStandardMaterial({
    color: 0x6b2b9e,
    emissive: 0x5b1d7a,
    emissiveIntensity: 1.5,
    roughness: 0.4,
  });
  const mass = new THREE.Mesh(massGeo, massMat);
  mass.position.set(0, 0.6, 0);
  group.add(mass);
  disposables.push(massGeo, massMat);

  const massLight = new THREE.PointLight(0xb978ff, 0.8, 4, 2);
  massLight.position.set(0, 0.6, 0);
  group.add(massLight);

  function update(elapsedTime) {
    planeMat.uniforms.uTime.value = elapsedTime;
    mass.rotation.y = elapsedTime * 0.4;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
