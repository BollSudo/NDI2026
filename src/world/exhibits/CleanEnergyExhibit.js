import * as THREE from 'three';

export function createCleanEnergyExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Tokamak stylisé : tore avec plasma
  const torusGeo = new THREE.TorusGeometry(1.1, 0.26, 12, 32);
  torusGeo.rotateX(Math.PI / 2);
  const torusMat = new THREE.MeshStandardMaterial({
    color: 0x7a7f8a,
    metalness: 0.75,
    roughness: 0.4,
  });
  const torus = new THREE.Mesh(torusGeo, torusMat);
  torus.position.y = 1.5;
  group.add(torus);
  disposables.push(torusGeo, torusMat);

  // Plasma : ring de points émissifs
  const plasmaCount = 60;
  const plasmaGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(plasmaCount * 3);
  for (let i = 0; i < plasmaCount; i++) {
    const a = (i / plasmaCount) * Math.PI * 2;
    positions[i * 3 + 0] = Math.cos(a) * 1.1;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = Math.sin(a) * 1.1;
  }
  plasmaGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const plasmaMat = new THREE.PointsMaterial({
    color: 0xffe08c,
    size: 0.09,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const plasma = new THREE.Points(plasmaGeo, plasmaMat);
  plasma.position.y = 1.5;
  group.add(plasma);
  disposables.push(plasmaGeo, plasmaMat);

  // Lumière de plasma
  const plasmaLight = new THREE.PointLight(0xffb84d, 1.4, 5, 2);
  plasmaLight.position.set(0, 1.5, 0);
  group.add(plasmaLight);

  // Grid intelligent : série de pylônes miniatures autour
  const pylonMat = new THREE.MeshStandardMaterial({
    color: 0xd7e0ed,
    metalness: 0.6,
    roughness: 0.4,
  });
  disposables.push(pylonMat);
  const pylonGeo = new THREE.ConeGeometry(0.06, 0.6, 6);
  const pylonCount = 8;
  for (let i = 0; i < pylonCount; i++) {
    const a = (i / pylonCount) * Math.PI * 2;
    const r = 1.8;
    const pylon = new THREE.Mesh(pylonGeo, pylonMat);
    pylon.position.set(Math.cos(a) * r, 0.65, Math.sin(a) * r);
    group.add(pylon);
  }
  disposables.push(pylonGeo);

  // Lignes de courant entre pylônes
  const linkPoints = [];
  for (let i = 0; i < pylonCount; i++) {
    const a1 = (i / pylonCount) * Math.PI * 2;
    const a2 = ((i + 1) / pylonCount) * Math.PI * 2;
    const r = 1.8;
    linkPoints.push(Math.cos(a1) * r, 0.95, Math.sin(a1) * r);
    linkPoints.push(Math.cos(a2) * r, 0.95, Math.sin(a2) * r);
  }
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute('position', new THREE.Float32BufferAttribute(linkPoints, 3));
  const linkMat = new THREE.LineBasicMaterial({
    color: 0xffe08c,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  const links = new THREE.LineSegments(linkGeo, linkMat);
  group.add(links);
  disposables.push(linkGeo, linkMat);

  function update(elapsedTime) {
    plasma.rotation.y = elapsedTime * 1.4;
    torus.rotation.y = elapsedTime * 0.15;
    plasmaLight.intensity = 1.2 + Math.sin(elapsedTime * 5) * 0.4;
    linkMat.opacity = 0.35 + Math.sin(elapsedTime * 1.2) * 0.2;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
