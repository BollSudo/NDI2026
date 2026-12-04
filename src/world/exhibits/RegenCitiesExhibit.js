import * as THREE from 'three';

export function createRegenCitiesExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Buildings variés recouverts de "feuillage" (sphères vertes au sommet)
  const bldMat = new THREE.MeshStandardMaterial({
    color: 0xe0e6ed,
    roughness: 0.5,
    metalness: 0.2,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x6cd47a,
    emissive: 0x2a8a3a,
    emissiveIntensity: 0.4,
    roughness: 0.6,
  });
  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x0a1a3a,
    emissive: 0x3a7ac5,
    emissiveIntensity: 0.6,
    metalness: 0.7,
    roughness: 0.3,
  });
  disposables.push(bldMat, leafMat, solarMat);

  const buildings = [
    { x: -1.4, h: 1.6, w: 0.5, d: 0.5 },
    { x: -0.7, h: 2.1, w: 0.42, d: 0.42 },
    { x: 0.0, h: 2.6, w: 0.5, d: 0.5 },
    { x: 0.7, h: 1.9, w: 0.42, d: 0.42 },
    { x: 1.4, h: 1.4, w: 0.5, d: 0.5 },
  ];

  const leafGeoBase = new THREE.SphereGeometry(0.22, 12, 10);
  disposables.push(leafGeoBase);

  for (const b of buildings) {
    const geo = new THREE.BoxGeometry(b.w, b.h, b.d);
    const mesh = new THREE.Mesh(geo, bldMat);
    mesh.position.set(b.x, 0.4 + b.h / 2, 0);
    group.add(mesh);
    disposables.push(geo);

    // Toit végétal (sphère aplatie)
    const leaf = new THREE.Mesh(leafGeoBase, leafMat);
    leaf.scale.set(b.w / 0.4 + 0.1, 0.4, b.d / 0.4 + 0.1);
    leaf.position.set(b.x, 0.4 + b.h + 0.1, 0);
    group.add(leaf);

    // Petit panneau solaire au-dessus
    if (b.h > 1.8) {
      const panelGeo = new THREE.BoxGeometry(b.w * 0.6, 0.05, b.d * 0.6);
      const panel = new THREE.Mesh(panelGeo, solarMat);
      panel.position.set(b.x, 0.4 + b.h + 0.28, 0);
      panel.rotation.x = -0.25;
      group.add(panel);
      disposables.push(panelGeo);
    }
  }

  // Petit "parc" entre les buildings — particules
  const parkCount = 60;
  const parkGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(parkCount * 3);
  for (let i = 0; i < parkCount; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 3.2;
    positions[i * 3 + 1] = 0.5 + Math.random() * 0.2;
    positions[i * 3 + 2] = -0.3 - Math.random() * 0.3;
  }
  parkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const parkMat = new THREE.PointsMaterial({
    color: 0xb7f4a3,
    size: 0.05,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  const park = new THREE.Points(parkGeo, parkMat);
  group.add(park);
  disposables.push(parkGeo, parkMat);

  const light = new THREE.PointLight(0xffe08c, 0.7, 6, 2);
  light.position.set(0, 3.5, 1);
  group.add(light);

  function update(elapsedTime) {
    leafMat.emissiveIntensity = 0.35 + Math.sin(elapsedTime * 0.8) * 0.1;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
