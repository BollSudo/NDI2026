import * as THREE from 'three';

export function createPyramidExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  const material = new THREE.MeshStandardMaterial({
    color: 0xc9a874,
    roughness: 0.85,
    metalness: 0.05,
  });
  disposables.push(material);

  const steps = 5;
  const baseSize = 2.6;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const size = baseSize * (1 - t * 0.75);
    const h = 0.35;
    const geo = new THREE.BoxGeometry(size, h, size);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.y = 0.85 + i * h;
    group.add(mesh);
    disposables.push(geo);
  }

  // Ciel étoilé au-dessus
  const starCount = 180;
  const starGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 1.5 + Math.random() * 2.2;
    positions[i * 3 + 0] = Math.cos(a) * r;
    positions[i * 3 + 1] = 3.5 + Math.random() * 1.4;
    positions[i * 3 + 2] = Math.sin(a) * r * 0.8;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xffe3a3,
    size: 0.04,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);
  disposables.push(starGeo, starMat);

  // Faisceau vertical
  const beamGeo = new THREE.CylinderGeometry(0.02, 0.4, 3.5, 12, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe3a3,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.y = 3.6;
  group.add(beam);
  disposables.push(beamGeo, beamMat);

  function update(elapsedTime) {
    stars.rotation.y = elapsedTime * 0.04;
    beam.material.opacity = 0.14 + Math.sin(elapsedTime * 0.8) * 0.06;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
