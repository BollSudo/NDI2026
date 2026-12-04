/**
 * FirstMarsExhibit — Premier pas sur Mars (~2033-2040).
 *
 * Mars en toile de fond, capsule habitée posée, astronaute silhouette
 * plantant un drapeau rouge/blanc. Sol martien ocre + poussière rouge.
 */
import * as THREE from 'three';

export function createFirstMarsExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Sol martien
  const soilGeo = new THREE.CircleGeometry(1.8, 48);
  soilGeo.rotateX(-Math.PI / 2);
  const soilMat = new THREE.MeshStandardMaterial({
    color: 0xc06a3a, roughness: 0.95,
    emissive: 0x4a1a0a, emissiveIntensity: 0.25,
  });
  const soil = new THREE.Mesh(soilGeo, soilMat);
  soil.position.y = 0.3;
  group.add(soil);
  disposables.push(soilGeo, soilMat);

  // Rochers martiens
  const rockGeo = new THREE.DodecahedronGeometry(0.1, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8a3a1a, roughness: 0.9 });
  disposables.push(rockGeo, rockMat);
  const rockSpecs = [[-0.9, 0.45, 1.2], [1.1, 0.65, 0.8], [-0.4, 0.4, -1.1], [0.6, 0.55, -0.6]];
  for (const [x, s, z] of rockSpecs) {
    const r = new THREE.Mesh(rockGeo, rockMat);
    r.position.set(x, 0.33, z);
    r.scale.setScalar(s);
    r.rotation.set(Math.random(), Math.random(), Math.random());
    group.add(r);
  }

  // Habitat gonflable : dôme blanc + cylindre annexe
  const domeGeo = new THREE.SphereGeometry(0.4, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const domeMat = new THREE.MeshStandardMaterial({
    color: 0xf7f8fb, roughness: 0.4, metalness: 0.2,
    emissive: 0xbbc2cc, emissiveIntensity: 0.3,
  });
  const dome = new THREE.Mesh(domeGeo, domeMat);
  dome.position.set(-0.55, 0.31, 0);
  group.add(dome);
  disposables.push(domeGeo, domeMat);

  // Tunnel d'accès
  const tunGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.4, 16);
  tunGeo.rotateZ(Math.PI / 2);
  const tunMat = new THREE.MeshStandardMaterial({ color: 0xe0e4ea, roughness: 0.5 });
  const tun = new THREE.Mesh(tunGeo, tunMat);
  tun.position.set(-0.25, 0.42, 0);
  group.add(tun);
  disposables.push(tunGeo, tunMat);

  // Capsule d'atterrissage (Starship-like simplifié)
  const capBodyGeo = new THREE.CylinderGeometry(0.22, 0.26, 0.9, 16);
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xd8dde2, metalness: 0.7, roughness: 0.3,
    emissive: 0x5a6878, emissiveIntensity: 0.3,
  });
  const capBody = new THREE.Mesh(capBodyGeo, capMat);
  capBody.position.set(0.7, 0.77, 0);
  group.add(capBody);
  disposables.push(capBodyGeo, capMat);
  const capNoseGeo = new THREE.ConeGeometry(0.22, 0.4, 16);
  const capNose = new THREE.Mesh(capNoseGeo, capMat);
  capNose.position.set(0.7, 1.42, 0);
  group.add(capNose);
  disposables.push(capNoseGeo);

  // Astronaute silhouette (très stylisée)
  const astroMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  disposables.push(astroMat);
  const astroBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.18, 4, 8), astroMat);
  astroBody.position.set(0.1, 0.5, 0.6);
  group.add(astroBody);
  disposables.push(astroBody.geometry);
  const astroHead = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffd784, metalness: 0.8, roughness: 0.15 }));
  astroHead.position.set(0.1, 0.72, 0.6);
  group.add(astroHead);
  disposables.push(astroHead.geometry, astroHead.material);

  // Drapeau "mission" planté à côté
  const poleGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.9, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.6 });
  const pole = new THREE.Mesh(poleGeo, poleMat);
  pole.position.set(0.3, 0.75, 0.6);
  group.add(pole);
  disposables.push(poleGeo, poleMat);
  const flagGeo = new THREE.PlaneGeometry(0.36, 0.22);
  const flagMat = new THREE.MeshStandardMaterial({
    color: 0xff5a3a, side: THREE.DoubleSide,
    emissive: 0xaa2a1a, emissiveIntensity: 0.4,
  });
  const flag = new THREE.Mesh(flagGeo, flagMat);
  flag.position.set(0.48, 1.05, 0.6);
  group.add(flag);
  disposables.push(flagGeo, flagMat);

  // Mars en arrière-plan (horizon lointain)
  const marsGeo = new THREE.SphereGeometry(0.75, 32, 24);
  const marsMat = new THREE.MeshStandardMaterial({
    color: 0xd2704a, emissive: 0x7a2a1a, emissiveIntensity: 0.55,
    roughness: 0.8,
  });
  const mars = new THREE.Mesh(marsGeo, marsMat);
  mars.position.set(1.4, 2.8, -1.2);
  group.add(mars);
  disposables.push(marsGeo, marsMat);

  // Poussière rouge
  const dustCount = 80;
  const dustGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const r = 0.3 + Math.random() * 1.5;
    const a = Math.random() * Math.PI * 2;
    dPos[i * 3] = Math.cos(a) * r;
    dPos[i * 3 + 1] = 0.3 + Math.random() * 1;
    dPos[i * 3 + 2] = Math.sin(a) * r;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xff7a4a, size: 0.025, transparent: true, opacity: 0.6,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  group.add(dust);
  disposables.push(dustGeo, dustMat);

  const light = new THREE.PointLight(0xffb87a, 1.0, 5, 2);
  light.position.set(0.5, 2.2, 0.5);
  group.add(light);

  function update(elapsedTime, dt) {
    mars.rotation.y = elapsedTime * 0.06;
    dust.rotation.y = elapsedTime * 0.05;
    flag.rotation.y = Math.sin(elapsedTime * 1.4) * 0.12;
    // Particules de poussière qui montent-descendent lentement
    const attr = dustGeo.attributes.position;
    for (let i = 0; i < dustCount; i++) {
      attr.array[i * 3 + 1] += Math.sin(elapsedTime + i) * dt * 0.05;
    }
    attr.needsUpdate = true;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
