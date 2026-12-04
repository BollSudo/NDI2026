import * as THREE from 'three';

export function createQuantumComputingExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Cryostat stylisé : disques superposés en cuivre, cylindre froid.
  const stackGroup = new THREE.Group();
  const diskGeos = [];
  const diskMat = new THREE.MeshStandardMaterial({
    color: 0xd4a85c,
    metalness: 0.85,
    roughness: 0.3,
    emissive: 0x3a2a10,
    emissiveIntensity: 0.3,
  });
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const r = 0.75 - t * 0.2;
    const geo = new THREE.CylinderGeometry(r, r, 0.06, 32);
    const disk = new THREE.Mesh(geo, diskMat);
    disk.position.y = 2.3 - i * 0.35;
    stackGroup.add(disk);
    diskGeos.push(geo);
  }
  const rodGeo = new THREE.CylinderGeometry(0.03, 0.03, 2, 10);
  const rodMat = new THREE.MeshStandardMaterial({ color: 0x8a6c3c, metalness: 0.7, roughness: 0.4 });
  for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    const rod = new THREE.Mesh(rodGeo, rodMat);
    rod.position.set(Math.cos(angle) * 0.6, 1.5, Math.sin(angle) * 0.6);
    stackGroup.add(rod);
  }
  group.add(stackGroup);
  disposables.push(...diskGeos, diskMat, rodGeo, rodMat);

  // Qubit : sphère de Bloch simplifiée (sphère wireframe + vecteur rotatif)
  const qubit = new THREE.Group();
  const sphereGeo = new THREE.SphereGeometry(0.55, 18, 14);
  const sphereMat = new THREE.MeshBasicMaterial({
    color: 0x9fc5ff,
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  });
  const sphere = new THREE.Mesh(sphereGeo, sphereMat);
  qubit.add(sphere);
  disposables.push(sphereGeo, sphereMat);

  const arrowShaftGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.55, 8);
  const arrowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffe08c,
    emissiveIntensity: 1.2,
  });
  const arrow = new THREE.Mesh(arrowShaftGeo, arrowMat);
  arrow.position.y = 0.27;
  qubit.add(arrow);
  disposables.push(arrowShaftGeo, arrowMat);

  const tipGeo = new THREE.ConeGeometry(0.05, 0.12, 10);
  const tip = new THREE.Mesh(tipGeo, arrowMat);
  tip.position.y = 0.6;
  qubit.add(tip);
  disposables.push(tipGeo);

  qubit.position.set(0, 1.0, 1.4);
  group.add(qubit);

  // Trois particules émissives flottantes autour (photons / intrication)
  const quantaMat = new THREE.MeshBasicMaterial({
    color: 0xa8d4ff,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const quantaGeo = new THREE.SphereGeometry(0.04, 8, 8);
  const quanta = [];
  for (let i = 0; i < 6; i++) {
    const q = new THREE.Mesh(quantaGeo, quantaMat);
    group.add(q);
    quanta.push(q);
  }
  disposables.push(quantaMat, quantaGeo);

  // Lumière froide au-dessus + rim chaud
  const chill = new THREE.PointLight(0xa8d4ff, 1.2, 6, 2);
  chill.position.set(0, 2.5, 0);
  group.add(chill);
  const warmRim = new THREE.PointLight(0xffa85c, 0.5, 4, 2);
  warmRim.position.set(1.5, 1.4, 0.6);
  group.add(warmRim);

  function update(elapsedTime) {
    qubit.rotation.y = elapsedTime * 0.6;
    qubit.rotation.x = Math.sin(elapsedTime * 0.5) * 0.3;
    // Photons en orbite irrégulière
    for (let i = 0; i < quanta.length; i++) {
      const a = elapsedTime * (0.6 + i * 0.1) + i;
      const r = 1.2 + Math.sin(a * 0.8) * 0.3;
      quanta[i].position.set(
        Math.cos(a) * r,
        1.2 + Math.sin(a * 1.4) * 0.6,
        Math.sin(a) * r,
      );
    }
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
