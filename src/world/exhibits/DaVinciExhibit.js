import * as THREE from 'three';

export function createDaVinciExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a85c,
    roughness: 0.3,
    metalness: 0.85,
    emissive: 0x2b1d0a,
    emissiveIntensity: 0.3,
  });
  disposables.push(brassMat);

  // Vis aérienne (hélicoïde stylisée)
  const screw = new THREE.Group();
  const mastGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.4, 10);
  const mast = new THREE.Mesh(mastGeo, brassMat);
  mast.position.y = 0.7;
  screw.add(mast);
  disposables.push(mastGeo);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.quadraticCurveTo(0.5, 0.25, 1.0, 0);
  bladeShape.lineTo(1.0, 0.04);
  bladeShape.quadraticCurveTo(0.5, 0.29, 0, 0.04);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.01, bevelEnabled: false });
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(bladeGeo, brassMat);
    blade.position.y = 1.2 + i * 0.1;
    blade.rotation.y = (i * Math.PI * 2) / 3;
    blade.rotation.z = -0.2;
    screw.add(blade);
  }
  disposables.push(bladeGeo);

  screw.position.set(-0.9, 0.6, 0);
  group.add(screw);

  // Engrenage secondaire
  const gear = new THREE.Group();
  const diskGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.12, 24);
  const disk = new THREE.Mesh(diskGeo, brassMat);
  gear.add(disk);
  disposables.push(diskGeo);

  const toothGeo = new THREE.BoxGeometry(0.1, 0.12, 0.18);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tooth = new THREE.Mesh(toothGeo, brassMat);
    tooth.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55);
    tooth.rotation.y = a;
    gear.add(tooth);
  }
  disposables.push(toothGeo);

  gear.position.set(0.8, 1.2, 0);
  gear.rotation.x = Math.PI / 2;
  group.add(gear);

  // Homme de Vitruve (silhouette wireframe simplifiée dans un cercle+carré)
  const ringGeo = new THREE.TorusGeometry(0.7, 0.012, 6, 60);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xd4a85c,
    emissive: 0xffd784,
    emissiveIntensity: 0.6,
    metalness: 0.8,
    roughness: 0.3,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.set(-0.9, 2.3, 0);
  group.add(ring);
  disposables.push(ringGeo, ringMat);

  const squareGeo = new THREE.BoxGeometry(1.2, 1.2, 0.01);
  const squareEdges = new THREE.EdgesGeometry(squareGeo);
  const squareMat = new THREE.LineBasicMaterial({ color: 0xffd784, transparent: true, opacity: 0.8 });
  const square = new THREE.LineSegments(squareEdges, squareMat);
  square.position.set(-0.9, 2.3, 0);
  group.add(square);
  disposables.push(squareGeo, squareEdges, squareMat);

  function update(elapsedTime) {
    screw.rotation.y = elapsedTime * 0.4;
    gear.rotation.z = -elapsedTime * 0.3;
    ring.material.emissiveIntensity = 0.55 + Math.sin(elapsedTime * 1.2) * 0.1;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
