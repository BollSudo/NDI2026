import * as THREE from 'three';

export function createBiotechExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Double hélice ADN avec un segment "coupé" (CRISPR)
  const strandMat = new THREE.MeshStandardMaterial({
    color: 0xaad8b0,
    emissive: 0x2a8a56,
    emissiveIntensity: 0.9,
    metalness: 0.3,
    roughness: 0.4,
  });
  disposables.push(strandMat);
  const cutMat = new THREE.MeshStandardMaterial({
    color: 0xffb84d,
    emissive: 0xff7a1a,
    emissiveIntensity: 1.2,
    metalness: 0.4,
    roughness: 0.4,
  });
  disposables.push(cutMat);

  const beadGeo = new THREE.SphereGeometry(0.06, 10, 10);
  const strandCount = 40;
  const strandA = new THREE.Group();
  const strandB = new THREE.Group();
  for (let i = 0; i < strandCount; i++) {
    const t = i / (strandCount - 1);
    const y = 0.4 + t * 2.6;
    const a = t * Math.PI * 4;
    const highlight = i >= 18 && i <= 21;
    const mat = highlight ? cutMat : strandMat;
    const ballA = new THREE.Mesh(beadGeo, mat);
    ballA.position.set(Math.cos(a) * 0.4, y, Math.sin(a) * 0.4);
    strandA.add(ballA);
    const ballB = new THREE.Mesh(beadGeo, mat);
    ballB.position.set(Math.cos(a + Math.PI) * 0.4, y, Math.sin(a + Math.PI) * 0.4);
    strandB.add(ballB);
  }
  disposables.push(beadGeo);
  group.add(strandA);
  group.add(strandB);

  // Ciseaux CRISPR stylisés = 2 triangles orange
  const scissorGeo = new THREE.ConeGeometry(0.08, 0.24, 6);
  for (const side of [-1, 1]) {
    const blade = new THREE.Mesh(scissorGeo, cutMat);
    blade.position.set(0.7 * side, 2.0, 0);
    blade.rotation.z = -side * 1.1;
    group.add(blade);
  }
  disposables.push(scissorGeo);

  // Vial d'ARNm (cylindre bleu lumineux)
  const vialGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.6, 20);
  const vialMat = new THREE.MeshStandardMaterial({
    color: 0x9fc5ff,
    emissive: 0x3a7ac5,
    emissiveIntensity: 1.1,
    roughness: 0.3,
    metalness: 0.2,
    transparent: true,
    opacity: 0.85,
  });
  const vial = new THREE.Mesh(vialGeo, vialMat);
  vial.position.set(1.4, 0.7, 0);
  group.add(vial);
  disposables.push(vialGeo, vialMat);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.1, 20),
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.4, roughness: 0.4 }),
  );
  cap.position.set(1.4, 1.05, 0);
  group.add(cap);
  disposables.push(cap.geometry, cap.material);

  const light = new THREE.PointLight(0xaad8b0, 0.9, 5, 2);
  light.position.set(0, 1.5, 0);
  group.add(light);

  function update(elapsedTime) {
    strandA.rotation.y = elapsedTime * 0.3;
    strandB.rotation.y = elapsedTime * 0.3;
    vialMat.emissiveIntensity = 0.9 + Math.sin(elapsedTime * 2) * 0.3;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
