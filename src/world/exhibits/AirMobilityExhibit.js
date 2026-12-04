import * as THREE from 'three';
import { loadOptionalTjsAsset, cloneTjsAsset, normalizeForPedestal } from '../TjsAssetLoader.js';

export function createAirMobilityExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Tentative asset threejsassets.com (slug "evtol") — fallback sur la
  // version procédurale ci-dessous si absent.
  let gltfVehicle = null;
  loadOptionalTjsAsset('evtol').then((proto) => {
    if (!proto || !group.parent) return;
    gltfVehicle = cloneTjsAsset(proto);
    if (!gltfVehicle) return;
    normalizeForPedestal(gltfVehicle, { height: 1.2, pedestalY: 1.2 });
    group.add(gltfVehicle);
    evtol.visible = false;
  });

  // eVTOL stylisé : fuselage allongé + 4 rotors (fallback procédural).
  const evtol = new THREE.Group();
  const bodyGeo = new THREE.CapsuleGeometry(0.2, 0.9, 4, 12);
  bodyGeo.rotateZ(Math.PI / 2);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xe0e6ed,
    roughness: 0.35,
    metalness: 0.6,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  evtol.add(body);
  disposables.push(bodyGeo, bodyMat);

  // 4 bras avec rotor
  const armMat = new THREE.MeshStandardMaterial({
    color: 0x5c6878,
    roughness: 0.5,
    metalness: 0.5,
  });
  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0xffb84d,
    emissive: 0xffb84d,
    emissiveIntensity: 0.3,
    roughness: 0.4,
  });
  disposables.push(armMat, rotorMat);

  const rotorBladeGeo = new THREE.BoxGeometry(0.42, 0.012, 0.04);
  const rotorHubGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10);
  const armGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.42, 10);
  disposables.push(rotorBladeGeo, rotorHubGeo, armGeo);
  const rotors = [];
  const rotorOffsets = [
    [0.45, 0, 0.3], [-0.45, 0, 0.3], [0.45, 0, -0.3], [-0.45, 0, -0.3],
  ];
  for (const [x, _y, z] of rotorOffsets) {
    const arm = new THREE.Mesh(armGeo, armMat);
    arm.position.set(x, 0, z);
    arm.rotation.x = Math.PI / 2;
    arm.scale.y = Math.abs(z) / 0.21;
    evtol.add(arm);

    const hub = new THREE.Mesh(rotorHubGeo, rotorMat);
    hub.position.set(x, 0.1, z);
    evtol.add(hub);

    const rotor = new THREE.Group();
    const blade1 = new THREE.Mesh(rotorBladeGeo, rotorMat);
    const blade2 = new THREE.Mesh(rotorBladeGeo, rotorMat);
    blade2.rotation.y = Math.PI / 2;
    rotor.add(blade1);
    rotor.add(blade2);
    rotor.position.set(x, 0.13, z);
    evtol.add(rotor);
    rotors.push(rotor);
  }

  // Cockpit = sphère plate à l'avant
  const cockpit = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 20, 16),
    new THREE.MeshStandardMaterial({
      color: 0x9fc5ff,
      transparent: true,
      opacity: 0.75,
      metalness: 0.4,
      roughness: 0.2,
      emissive: 0x3a7ac5,
      emissiveIntensity: 0.4,
    }),
  );
  cockpit.scale.set(1.2, 0.8, 0.9);
  cockpit.position.set(0.3, 0.02, 0);
  evtol.add(cockpit);
  disposables.push(cockpit.geometry, cockpit.material);

  evtol.position.set(0, 1.8, 0);
  group.add(evtol);

  // Trajet lumineux (pointillés verticaux)
  const trailCount = 20;
  const trailGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(trailCount * 3);
  for (let i = 0; i < trailCount; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 0.3;
    positions[i * 3 + 1] = Math.random() * 1.5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
  }
  trailGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const trailMat = new THREE.PointsMaterial({
    color: 0xffb84d,
    size: 0.05,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const trail = new THREE.Points(trailGeo, trailMat);
  group.add(trail);
  disposables.push(trailGeo, trailMat);

  const light = new THREE.PointLight(0xffd784, 0.9, 5, 2);
  light.position.set(0, 2.5, 0);
  group.add(light);

  const trailAttr = trailGeo.attributes.position;

  function update(elapsedTime, dt) {
    evtol.position.y = 1.8 + Math.sin(elapsedTime * 1.5) * 0.08;
    evtol.rotation.y = Math.sin(elapsedTime * 0.3) * 0.4;
    for (const r of rotors) r.rotation.y += dt * 24;
    for (let i = 0; i < trailCount; i++) {
      let y = trailAttr.array[i * 3 + 1];
      y -= dt * 0.8;
      if (y < 0) y = 1.5;
      trailAttr.array[i * 3 + 1] = y;
    }
    trailAttr.needsUpdate = true;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
