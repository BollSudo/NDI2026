/**
 * ApolloMoonExhibit — "Reach for the Moon" (Apollo 11, 1969).
 *
 * Module d'atterrissage stylisé (LM Eagle) posé sur une surface lunaire
 * cratérisée, drapeau blanc + traces d'empreinte. Terre en arrière-plan.
 */
import * as THREE from 'three';

export function createApolloMoonExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // --- Sol lunaire : disque gris pâle avec cratères (sphères aplaties) ---
  const soilGeo = new THREE.CircleGeometry(1.8, 48);
  soilGeo.rotateX(-Math.PI / 2);
  const soilMat = new THREE.MeshStandardMaterial({
    color: 0xc6ccd4,
    roughness: 0.95,
    metalness: 0.0,
    emissive: 0x2a2e36,
    emissiveIntensity: 0.15,
  });
  const soil = new THREE.Mesh(soilGeo, soilMat);
  soil.position.y = 0.3;
  group.add(soil);
  disposables.push(soilGeo, soilMat);

  // Cratères
  const craterGeo = new THREE.TorusGeometry(0.18, 0.02, 6, 16);
  craterGeo.rotateX(Math.PI / 2);
  const craterMat = new THREE.MeshStandardMaterial({ color: 0x8a8f99, roughness: 0.9 });
  disposables.push(craterGeo, craterMat);
  const craterSpecs = [
    [-0.8, 0, 0.6, 1.0], [0.9, 0, -0.5, 1.4], [-0.2, 0, -0.9, 0.8],
    [0.4, 0, 0.9, 0.9], [-1.1, 0, -0.2, 1.1],
  ];
  for (const [x, _y, z, s] of craterSpecs) {
    const c = new THREE.Mesh(craterGeo, craterMat);
    c.position.set(x, 0.31, z);
    c.scale.setScalar(s);
    group.add(c);
  }

  // --- Module lunaire (LM Eagle) ---
  const lm = new THREE.Group();

  // Base octogonale foncée (étage de descente)
  const descentGeo = new THREE.CylinderGeometry(0.4, 0.45, 0.22, 8);
  const descentMat = new THREE.MeshStandardMaterial({
    color: 0xd4c88c, metalness: 0.4, roughness: 0.5,
    emissive: 0x9a8a4a, emissiveIntensity: 0.3,
  });
  const descent = new THREE.Mesh(descentGeo, descentMat);
  descent.position.y = 0.55;
  lm.add(descent);
  disposables.push(descentGeo, descentMat);

  // Étage d'ascension (plus clair)
  const ascentGeo = new THREE.BoxGeometry(0.42, 0.26, 0.42);
  const ascentMat = new THREE.MeshStandardMaterial({
    color: 0xf3f4f6, metalness: 0.5, roughness: 0.35,
    emissive: 0xaab2bc, emissiveIntensity: 0.4,
  });
  const ascent = new THREE.Mesh(ascentGeo, ascentMat);
  ascent.position.y = 0.78;
  lm.add(ascent);
  disposables.push(ascentGeo, ascentMat);

  // Pattes (4 tubes inclinés + plateaux ronds)
  const legMat = new THREE.MeshStandardMaterial({ color: 0x5a6068, metalness: 0.6, roughness: 0.4 });
  const legGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8);
  const padGeo = new THREE.CircleGeometry(0.07, 16);
  padGeo.rotateX(-Math.PI / 2);
  const padMat = new THREE.MeshStandardMaterial({ color: 0x8a8f99, roughness: 0.8 });
  disposables.push(legMat, legGeo, padGeo, padMat);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(Math.cos(a) * 0.32, 0.4, Math.sin(a) * 0.32);
    leg.rotation.x = Math.cos(a) * 0.35;
    leg.rotation.z = -Math.sin(a) * 0.35;
    lm.add(leg);
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(Math.cos(a) * 0.55, 0.32, Math.sin(a) * 0.55);
    lm.add(pad);
  }

  // Antennes
  const antMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.7, roughness: 0.4 });
  const antGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.35, 6);
  disposables.push(antMat, antGeo);
  const ant = new THREE.Mesh(antGeo, antMat);
  ant.position.set(0.18, 1.08, 0.18);
  lm.add(ant);

  lm.position.set(-0.4, 0, 0);
  group.add(lm);

  // --- Drapeau américain stylisé (blanc & bleu étoilé) ---
  const flagPoleGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.9, 8);
  const flagPoleMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.6 });
  const flagPole = new THREE.Mesh(flagPoleGeo, flagPoleMat);
  flagPole.position.set(0.7, 0.75, 0);
  group.add(flagPole);
  disposables.push(flagPoleGeo, flagPoleMat);

  const flagGeo = new THREE.PlaneGeometry(0.42, 0.28);
  const flagMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, side: THREE.DoubleSide,
    emissive: 0xffffff, emissiveIntensity: 0.3,
    roughness: 0.6,
  });
  const flag = new THREE.Mesh(flagGeo, flagMat);
  flag.position.set(0.91, 1.05, 0);
  group.add(flag);
  disposables.push(flagGeo, flagMat);

  // Canton bleu étoilé
  const cantonGeo = new THREE.PlaneGeometry(0.15, 0.14);
  const cantonMat = new THREE.MeshBasicMaterial({ color: 0x3a5aa5, side: THREE.DoubleSide });
  const canton = new THREE.Mesh(cantonGeo, cantonMat);
  canton.position.set(0.81, 1.12, 0.001);
  group.add(canton);
  disposables.push(cantonGeo, cantonMat);

  // --- Terre en arrière-plan (sphère bleu-vert émissive) ---
  const earthGeo = new THREE.SphereGeometry(0.42, 32, 24);
  const earthMat = new THREE.MeshStandardMaterial({
    color: 0x3a7ad8, emissive: 0x1a4a9a, emissiveIntensity: 0.6,
    roughness: 0.5, metalness: 0.1,
  });
  const earth = new THREE.Mesh(earthGeo, earthMat);
  earth.position.set(1.2, 2.2, -0.6);
  group.add(earth);
  disposables.push(earthGeo, earthMat);

  // Spot blanc intense sur le LM
  const light = new THREE.PointLight(0xfff5e0, 1.2, 4, 2);
  light.position.set(0, 2, 0);
  group.add(light);

  function update(elapsedTime) {
    earth.rotation.y = elapsedTime * 0.08;
    // Le drapeau "flotte" légèrement (bien que la Lune n'ait pas d'atmosphère,
    // c'est une évocation stylisée)
    flag.rotation.y = Math.sin(elapsedTime * 1.2) * 0.1;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
