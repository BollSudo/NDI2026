import * as THREE from 'three';
import { createFireMaterial } from '../../shaders/fireShader.js';

export function createFireExhibit({ reducedMotion = false } = {}) {
  const group = new THREE.Group();
  const disposables = [];

  // Couronne de pierres
  const stoneGeo = new THREE.DodecahedronGeometry(0.3, 0);
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x3a2a20,
    roughness: 0.9,
    metalness: 0.05,
  });
  const stones = new THREE.InstancedMesh(stoneGeo, stoneMat, 8);
  const _tmp = new THREE.Object3D();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    _tmp.position.set(Math.cos(a) * 0.9, 0.8, Math.sin(a) * 0.9);
    _tmp.rotation.set(Math.random(), Math.random() * 2, Math.random());
    _tmp.updateMatrix();
    stones.setMatrixAt(i, _tmp.matrix);
  }
  stones.instanceMatrix.needsUpdate = true;
  group.add(stones);
  disposables.push(stoneGeo, stoneMat);

  // Flamme (plan avec shader)
  const flameGeo = new THREE.PlaneGeometry(1.2, 1.8, 1, 1);
  const flameMat = createFireMaterial({ reducedMotion });
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.position.y = 1.5;
  group.add(flame);
  disposables.push(flameGeo, flameMat);

  // Lumière de foyer
  const light = new THREE.PointLight(0xff8a3b, 1.4, 6, 2);
  light.position.set(0, 1.2, 0);
  group.add(light);

  // Particules d'étincelles
  const count = 90;
  const sparkGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const lives = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    resetSpark(positions, lives, i, true);
  }
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: 0xffce73,
    size: 0.05,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  group.add(sparks);
  disposables.push(sparkGeo, sparkMat);

  const posAttr = sparkGeo.attributes.position;

  function resetSpark(pos, life, i, atRandomHeight) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.35;
    pos[i * 3 + 0] = Math.cos(a) * r;
    pos[i * 3 + 1] = atRandomHeight ? Math.random() * 1.5 + 0.8 : 0.8;
    pos[i * 3 + 2] = Math.sin(a) * r;
    life[i] = Math.random() * 1.5 + 0.5;
  }

  function update(elapsedTime, dt, isActive) {
    const pulse = reducedMotion ? 1.0 : 0.9 + Math.sin(elapsedTime * 6) * 0.15;
    light.intensity = 1.1 + pulse * 0.4;
    flameMat.uniforms.uTime.value = elapsedTime;
    flameMat.uniforms.uIntensity.value = isActive ? 1.15 : 0.9;

    for (let i = 0; i < count; i++) {
      posAttr.array[i * 3 + 1] += dt * (0.6 + Math.random() * 0.3);
      lives[i] -= dt;
      if (lives[i] <= 0 || posAttr.array[i * 3 + 1] > 2.6) {
        resetSpark(posAttr.array, lives, i, false);
      }
    }
    posAttr.needsUpdate = true;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
