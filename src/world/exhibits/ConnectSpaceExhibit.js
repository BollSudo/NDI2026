import * as THREE from 'three';
import { loadOptionalTjsAsset, cloneTjsAsset, normalizeForPedestal } from '../TjsAssetLoader.js';

export function createConnectSpaceExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Tentative : remplacer la fusée procédurale par un GLB threejsassets.com
  // (slug "rocket" — déposé sous public/assets/tjs/rocket/scene.glb).
  // Si absent, on garde la fusée procédurale ci-dessous.
  let gltfRocket = null;
  loadOptionalTjsAsset('rocket').then((proto) => {
    if (!proto || !group.parent) return;    // disposé entre temps
    gltfRocket = cloneTjsAsset(proto);
    if (!gltfRocket) return;
    normalizeForPedestal(gltfRocket, { height: 1.4, pedestalY: 0.7 });
    gltfRocket.position.x = 1.2;
    group.add(gltfRocket);
    // On masque la version procédurale (rocket) si elle existe déjà.
    if (procRocket) procRocket.visible = false;
  });

  // Terre stylisée (sphère translucide + continents procéduraux)
  const earthGeo = new THREE.SphereGeometry(0.6, 32, 24);
  const earthMat = new THREE.MeshStandardMaterial({
    color: 0x3a6ea8,
    emissive: 0x0d2447,
    emissiveIntensity: 0.4,
    roughness: 0.6,
    metalness: 0.15,
  });
  const earth = new THREE.Mesh(earthGeo, earthMat);
  earth.position.set(-1.0, 1.4, 0);
  group.add(earth);
  disposables.push(earthGeo, earthMat);

  // Satellites LEO (anneau d'instancesphere en orbite)
  const satCount = 24;
  const satGeo = new THREE.SphereGeometry(0.035, 8, 8);
  const satMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x9fc5ff,
    emissiveIntensity: 1.2,
  });
  const sats = new THREE.InstancedMesh(satGeo, satMat, satCount);
  const _tmp = new THREE.Object3D();
  for (let i = 0; i < satCount; i++) {
    const a = (i / satCount) * Math.PI * 2;
    const r = 0.85;
    _tmp.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    _tmp.updateMatrix();
    sats.setMatrixAt(i, _tmp.matrix);
  }
  sats.instanceMatrix.needsUpdate = true;
  sats.position.set(-1.0, 1.4, 0);
  sats.rotation.x = 0.3;
  group.add(sats);
  disposables.push(satGeo, satMat);

  // Fusée stylisée (3 étages + petit flame cone) — fallback procédural.
  const procRocket = new THREE.Group();
  const rocket = procRocket;
  const rocketBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 1.1, 12),
    new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: 0.3, metalness: 0.7 }),
  );
  rocket.add(rocketBody);
  disposables.push(rocketBody.geometry, rocketBody.material);
  const rocketNose = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.28, 12),
    rocketBody.material,
  );
  rocketNose.position.y = 0.69;
  rocket.add(rocketNose);
  disposables.push(rocketNose.geometry);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.3, 10),
    new THREE.MeshStandardMaterial({
      color: 0xffb84d,
      emissive: 0xff7a1a,
      emissiveIntensity: 1.8,
      transparent: true,
      opacity: 0.85,
    }),
  );
  flame.position.y = -0.7;
  flame.rotation.x = Math.PI;
  rocket.add(flame);
  disposables.push(flame.geometry, flame.material);
  rocket.position.set(1.2, 1.4, 0);
  rocket.rotation.z = -0.1;
  group.add(rocket);

  // Smartphone stylisé
  const phoneGeo = new THREE.BoxGeometry(0.4, 0.75, 0.04);
  const phoneMat = new THREE.MeshStandardMaterial({
    color: 0x0a1324,
    roughness: 0.3,
    metalness: 0.5,
    emissive: 0x7ec8ff,
    emissiveIntensity: 0.2,
  });
  const phone = new THREE.Mesh(phoneGeo, phoneMat);
  phone.position.set(0.3, 0.5, 0.5);
  phone.rotation.set(-0.3, 0.2, 0);
  group.add(phone);
  disposables.push(phoneGeo, phoneMat);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.68),
    new THREE.MeshBasicMaterial({ color: 0x7ec8ff, transparent: true, opacity: 0.8 }),
  );
  screen.position.set(0.3, 0.5, 0.525);
  screen.rotation.copy(phone.rotation);
  group.add(screen);
  disposables.push(screen.geometry, screen.material);

  const light = new THREE.PointLight(0x7ec8ff, 1.0, 5, 2);
  light.position.set(0, 2, 0);
  group.add(light);

  function update(elapsedTime) {
    earth.rotation.y = elapsedTime * 0.15;
    sats.rotation.y = elapsedTime * 0.8;
    rocket.position.y = 1.4 + Math.sin(elapsedTime * 0.5) * 0.08;
    flame.material.emissiveIntensity = 1.5 + Math.sin(elapsedTime * 12) * 0.5;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
