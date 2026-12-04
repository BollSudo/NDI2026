import * as THREE from 'three';

export function createDemocracyExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xf1ead9,
    roughness: 0.4,
    metalness: 0.05,
  });
  disposables.push(marbleMat);

  // 7 colonnes en demi-cercle
  const colGeo = new THREE.CylinderGeometry(0.14, 0.14, 2.6, 16);
  const columns = new THREE.InstancedMesh(colGeo, marbleMat, 7);
  const _tmp = new THREE.Object3D();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    _tmp.position.set(Math.cos(a) * 1.4, 2.0, Math.sin(a) * 1.4);
    _tmp.updateMatrix();
    columns.setMatrixAt(i, _tmp.matrix);
  }
  columns.instanceMatrix.needsUpdate = true;
  group.add(columns);
  disposables.push(colGeo);

  // Base et chapiteaux
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    const baseGeo = new THREE.BoxGeometry(0.4, 0.14, 0.4);
    const base = new THREE.Mesh(baseGeo, marbleMat);
    base.position.set(Math.cos(a) * 1.4, 0.77, Math.sin(a) * 1.4);
    const capGeo = new THREE.BoxGeometry(0.4, 0.14, 0.4);
    const cap = new THREE.Mesh(capGeo, marbleMat);
    cap.position.set(Math.cos(a) * 1.4, 3.3, Math.sin(a) * 1.4);
    group.add(base);
    group.add(cap);
    disposables.push(baseGeo, capGeo);
  }

  // Balance stylisée
  const pillarGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.4, 12);
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0xd4b06a,
    roughness: 0.4,
    metalness: 0.9,
  });
  const pillar = new THREE.Mesh(pillarGeo, pillarMat);
  pillar.position.y = 1.5;
  group.add(pillar);
  disposables.push(pillarGeo, pillarMat);

  const beamGeo = new THREE.BoxGeometry(1.4, 0.05, 0.08);
  const beam = new THREE.Mesh(beamGeo, pillarMat);
  beam.position.y = 2.2;
  group.add(beam);
  disposables.push(beamGeo);

  const panGeoL = new THREE.CircleGeometry(0.22, 24);
  panGeoL.rotateX(-Math.PI / 2);
  const panL = new THREE.Mesh(panGeoL, pillarMat);
  const panR = new THREE.Mesh(panGeoL, pillarMat);
  panL.position.set(-0.65, 1.85, 0);
  panR.position.set(0.65, 1.85, 0);
  group.add(panL);
  group.add(panR);
  disposables.push(panGeoL);

  function update(elapsedTime) {
    const sway = Math.sin(elapsedTime * 0.8) * 0.12;
    beam.rotation.z = sway;
    panL.position.y = 1.85 + sway * 0.65;
    panR.position.y = 1.85 - sway * 0.65;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
