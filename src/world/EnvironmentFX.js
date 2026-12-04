/**
 * EnvironmentFX — Particules ambiantes diffuses le long de la nef.
 */
import * as THREE from 'three';
import { SPACING } from '../data/exhibits.js';

export function createEnvironmentFX({ roomsCount }) {
  const group = new THREE.Group();
  const disposables = [];

  const count = 300;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const length = roomsCount * SPACING + 20;

  for (let i = 0; i < count; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 24;
    positions[i * 3 + 1] = Math.random() * 6 + 0.2;
    positions[i * 3 + 2] = Math.random() * length - 10;
    speeds[i] = 0.05 + Math.random() * 0.12;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: 0xaac4ff,
    size: 0.06,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  group.add(points);
  disposables.push(geo, mat);

  const posAttr = geo.attributes.position;

  function update(_, dt) {
    for (let i = 0; i < count; i++) {
      let y = posAttr.array[i * 3 + 1];
      y += speeds[i] * dt * 0.3;
      if (y > 6.5) y = 0.1;
      posAttr.array[i * 3 + 1] = y;
    }
    posAttr.needsUpdate = true;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
