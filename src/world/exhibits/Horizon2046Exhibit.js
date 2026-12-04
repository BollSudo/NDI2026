import * as THREE from 'three';
import { createMemoryGlitchMaterial } from '../../shaders/memoryGlitchShader.js';

export function createHorizon2046Exhibit({ reducedMotion = false, store } = {}) {
  const group = new THREE.Group();
  const disposables = [];

  // Arbre stylisé — tronc
  const trunkGeo = new THREE.CylinderGeometry(0.1, 0.22, 1.4, 10);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x6b4a2e,
    roughness: 0.8,
    metalness: 0.0,
  });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 1.4;
  group.add(trunk);
  disposables.push(trunkGeo, trunkMat);

  // Feuillage / constellation en particules
  const leafCount = 400;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(leafCount * 3);
  const targets = new Float32Array(leafCount * 3);
  const phases = new Float32Array(leafCount);

  for (let i = 0; i < leafCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 0.8 + Math.random() * 0.4;
    targets[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * r;
    targets[i * 3 + 1] = 2.5 + Math.cos(phi) * r;
    targets[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r * 0.9;
    positions[i * 3 + 0] = targets[i * 3 + 0] + (Math.random() - 0.5) * 2;
    positions[i * 3 + 1] = targets[i * 3 + 1] + (Math.random() - 0.5) * 2;
    positions[i * 3 + 2] = targets[i * 3 + 2] + (Math.random() - 0.5) * 2;
    phases[i] = Math.random() * Math.PI * 2;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xb7f4a3,
    size: 0.045,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const leaves = new THREE.Points(geo, mat);
  group.add(leaves);
  disposables.push(geo, mat);

  // Disque mémoire au sol (shader stabilize)
  const diskGeo = new THREE.CircleGeometry(1.1, 48);
  diskGeo.rotateX(-Math.PI / 2);
  const diskMat = createMemoryGlitchMaterial({ reducedMotion, stabilize: 0 });
  const disk = new THREE.Mesh(diskGeo, diskMat);
  disk.position.y = 0.71;
  group.add(disk);
  disposables.push(diskGeo, diskMat);

  const light = new THREE.PointLight(0xffe08c, 0.8, 5, 2);
  light.position.set(0, 2.5, 0);
  group.add(light);

  const posAttr = geo.attributes.position;
  let stabilize = 0;

  // Boost léger de stabilisation à chaque nouveau vœu.
  let lastWishCount = 0;
  let unsubWishes = () => {};
  if (store) {
    lastWishCount = (store.get('wishes') || []).length;
    unsubWishes = store.subscribe('wishes', (wishes) => {
      const n = (wishes || []).length;
      if (n > lastWishCount) {
        stabilize = Math.min(1, stabilize + 0.06);
      }
      lastWishCount = n;
    });
  }

  function update(elapsedTime, dt, isActive) {
    if (isActive) stabilize = Math.min(1, stabilize + dt * 0.25);
    else stabilize = Math.max(0.1, stabilize - dt * 0.15);
    diskMat.uniforms.uStabilize.value = stabilize;
    diskMat.uniforms.uTime.value = elapsedTime;

    const breathing = reducedMotion ? 0 : Math.sin(elapsedTime * 0.5) * 0.04;
    for (let i = 0; i < leafCount; i++) {
      const lerp = 0.02 + stabilize * 0.08;
      const idx = i * 3;
      posAttr.array[idx + 0] += (targets[idx + 0] - posAttr.array[idx + 0]) * lerp;
      posAttr.array[idx + 1] += (targets[idx + 1] + breathing - posAttr.array[idx + 1]) * lerp;
      posAttr.array[idx + 2] += (targets[idx + 2] - posAttr.array[idx + 2]) * lerp;
    }
    posAttr.needsUpdate = true;
  }

  function dispose() {
    unsubWishes();
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
