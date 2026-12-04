import * as THREE from 'three';

/**
 * IntroPortal — Vestibule temporel (iteration v16-quaterdecies).
 *
 * Remplace l'anneau torus par un TESSERACT — projection 3D d'un hypercube 4D
 * (cube extérieur + cube intérieur + 8 arêtes de projection). Rotation lente
 * sur plusieurs axes pour suggérer la dimension supplémentaire.
 */
export function createIntroPortal({ reducedMotion = false } = {}) {
  const group = new THREE.Group();
  const disposables = [];

  // --- Tesseract ---
  // Un hypercube projeté en 3D : un cube extérieur et un cube intérieur
  // partagent 8 arêtes de projection (une par sommet correspondant).
  const INNER = 0.55;
  const OUTER = 1.15;

  // Corners ordonnés : pour chaque sommet, (sx, sy, sz) ∈ {−1, +1}³.
  const cornerSigns = [];
  for (let i = 0; i < 8; i++) {
    cornerSigns.push([
      (i & 1) ? 1 : -1,
      (i & 2) ? 1 : -1,
      (i & 4) ? 1 : -1,
    ]);
  }

  // Les 12 arêtes d'un cube : paires de sommets qui diffèrent par un bit.
  const cubeEdges = [];
  for (let a = 0; a < 8; a++) {
    for (let b = a + 1; b < 8; b++) {
      const diff = a ^ b;
      if (diff === 1 || diff === 2 || diff === 4) {
        cubeEdges.push([a, b]);
      }
    }
  }

  // Construit la géométrie d'un cube wireframe (12 arêtes = 24 vertices).
  function buildCubeEdgeGeometry(scale) {
    const positions = new Float32Array(cubeEdges.length * 2 * 3);
    for (let i = 0; i < cubeEdges.length; i++) {
      const [a, b] = cubeEdges[i];
      const [ax, ay, az] = cornerSigns[a];
      const [bx, by, bz] = cornerSigns[b];
      positions[i * 6 + 0] = ax * scale;
      positions[i * 6 + 1] = ay * scale;
      positions[i * 6 + 2] = az * scale;
      positions[i * 6 + 3] = bx * scale;
      positions[i * 6 + 4] = by * scale;
      positions[i * 6 + 5] = bz * scale;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }

  // Arêtes de projection : chacune relie un sommet du cube extérieur au même
  // sommet du cube intérieur.
  function buildProjectionEdgeGeometry() {
    const positions = new Float32Array(8 * 2 * 3);
    for (let i = 0; i < 8; i++) {
      const [sx, sy, sz] = cornerSigns[i];
      positions[i * 6 + 0] = sx * OUTER;
      positions[i * 6 + 1] = sy * OUTER;
      positions[i * 6 + 2] = sz * OUTER;
      positions[i * 6 + 3] = sx * INNER;
      positions[i * 6 + 4] = sy * INNER;
      positions[i * 6 + 5] = sz * INNER;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }

  // Trois matériaux distincts pour lire la structure (extérieur plus
  // lumineux, intérieur plus chaud, arêtes de projection plus discrètes).
  const outerMat = new THREE.LineBasicMaterial({
    color: 0x9fc5ff,
    transparent: true,
    opacity: 0.95,
    fog: false,
  });
  const innerMat = new THREE.LineBasicMaterial({
    color: 0xcfe0ff,
    transparent: true,
    opacity: 0.85,
    fog: false,
  });
  const projMat = new THREE.LineBasicMaterial({
    color: 0x7aa8ff,
    transparent: true,
    opacity: 0.55,
    fog: false,
  });
  disposables.push(outerMat, innerMat, projMat);

  const outerGeo = buildCubeEdgeGeometry(OUTER);
  const innerGeo = buildCubeEdgeGeometry(INNER);
  const projGeo = buildProjectionEdgeGeometry();
  disposables.push(outerGeo, innerGeo, projGeo);

  const outerCube = new THREE.LineSegments(outerGeo, outerMat);
  const innerCube = new THREE.LineSegments(innerGeo, innerMat);
  const projLines = new THREE.LineSegments(projGeo, projMat);

  // Un pivot central → on fait tourner les 3 ensemble pour cohérence.
  const pivot = new THREE.Group();
  pivot.add(outerCube, innerCube, projLines);
  pivot.position.y = 2;
  group.add(pivot);

  // Petit halo au centre pour l'ancre lumineuse.
  const haloGeo = new THREE.SphereGeometry(0.18, 16, 12);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xcfe0ff,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.position.y = 2;
  group.add(halo);
  disposables.push(haloGeo, haloMat);

  const light = new THREE.PointLight(0x9fc5ff, 1.2, 8, 2);
  light.position.set(0, 2, 0);
  group.add(light);

  const rotSpeedY = reducedMotion ? 0.05 : 0.25;
  const rotSpeedX = reducedMotion ? 0.03 : 0.18;
  const rotSpeedZ = reducedMotion ? 0.02 : 0.11;

  function update(elapsedTime, dt, isActive) {
    void dt; void isActive;
    // Rotations sur 3 axes à vitesses incommensurables → sensation 4D.
    pivot.rotation.y = elapsedTime * rotSpeedY;
    pivot.rotation.x = elapsedTime * rotSpeedX;
    pivot.rotation.z = elapsedTime * rotSpeedZ;
    // Pulse discret du halo (respiration lumineuse)
    haloMat.opacity = 0.5 + 0.2 * Math.sin(elapsedTime * 1.2);
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
