/**
 * IntergalacticVoyageExhibit — Voyage intergalactique (prospective lointaine).
 *
 * Vaisseau à voile solaire de large envergure traversant un ruban de galaxies.
 * Trainée de particules étirées derrière la coque ; spirale lointaine en fond.
 */
import * as THREE from 'three';

export function createIntergalacticVoyageExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // --- Vaisseau : coque allongée + voile solaire disque ---
  const hullGeo = new THREE.CapsuleGeometry(0.1, 0.8, 8, 16);
  hullGeo.rotateZ(Math.PI / 2);
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xd0d8e4, metalness: 0.85, roughness: 0.2,
    emissive: 0x4a5a7a, emissiveIntensity: 0.3,
  });
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.position.y = 1.6;
  group.add(hull);
  disposables.push(hullGeo, hullMat);

  // Cockpit cristal avant
  const cockpitGeo = new THREE.SphereGeometry(0.12, 20, 16);
  const cockpitMat = new THREE.MeshStandardMaterial({
    color: 0x9fc5ff, transparent: true, opacity: 0.6,
    emissive: 0x3a7ac5, emissiveIntensity: 0.5,
    metalness: 0.4, roughness: 0.2,
  });
  const cockpit = new THREE.Mesh(cockpitGeo, cockpitMat);
  cockpit.scale.set(1.1, 0.8, 0.9);
  cockpit.position.set(0.35, 1.6, 0);
  group.add(cockpit);
  disposables.push(cockpitGeo, cockpitMat);

  // Voile solaire — grand disque fin arrière
  const sailGeo = new THREE.CircleGeometry(0.75, 48);
  const sailMat = new THREE.MeshStandardMaterial({
    color: 0xfff5e0, side: THREE.DoubleSide,
    emissive: 0xffd784, emissiveIntensity: 0.55,
    roughness: 0.3, metalness: 0.4,
    transparent: true, opacity: 0.85,
  });
  const sail = new THREE.Mesh(sailGeo, sailMat);
  sail.position.set(-0.55, 1.6, 0);
  sail.rotation.y = Math.PI / 2;
  group.add(sail);
  disposables.push(sailGeo, sailMat);

  // Mâts de la voile
  const mastMat = new THREE.MeshStandardMaterial({ color: 0x8a94a8, metalness: 0.7, roughness: 0.3 });
  const mastGeo = new THREE.CylinderGeometry(0.008, 0.008, 1.0, 6);
  disposables.push(mastMat, mastGeo);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const m = new THREE.Mesh(mastGeo, mastMat);
    m.position.set(-0.4, 1.6, 0);
    m.rotation.z = Math.PI / 2;
    m.rotation.x = a;
    group.add(m);
  }

  // Trainée de particules étirées derrière le vaisseau
  const trailCount = 100;
  const trailGeo = new THREE.BufferGeometry();
  const tPos = new Float32Array(trailCount * 3);
  const tAlpha = new Float32Array(trailCount);
  for (let i = 0; i < trailCount; i++) {
    const t = i / trailCount;
    tPos[i * 3] = -0.7 - t * 3.5 + (Math.random() - 0.5) * 0.08;
    tPos[i * 3 + 1] = 1.6 + (Math.random() - 0.5) * 0.15;
    tPos[i * 3 + 2] = (Math.random() - 0.5) * 0.15;
    tAlpha[i] = 1 - t;
  }
  trailGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
  trailGeo.setAttribute('aAlpha', new THREE.BufferAttribute(tAlpha, 1));
  const trailMat = new THREE.PointsMaterial({
    color: 0x9fc5ff, size: 0.04, transparent: true, opacity: 0.7,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const trail = new THREE.Points(trailGeo, trailMat);
  group.add(trail);
  disposables.push(trailGeo, trailMat);

  // Spirale galactique lointaine (décor)
  const galaxyGeo = new THREE.RingGeometry(0.6, 1.4, 64, 8);
  const galaxyMat = new THREE.MeshBasicMaterial({
    color: 0xc89bff, transparent: true, opacity: 0.35,
    side: THREE.DoubleSide, depthWrite: false,
    blending: THREE.AdditiveBlending, fog: false,
  });
  const galaxy = new THREE.Mesh(galaxyGeo, galaxyMat);
  galaxy.position.set(1.8, 2.6, -1.5);
  galaxy.rotation.x = -Math.PI / 3;
  galaxy.rotation.z = 0.3;
  group.add(galaxy);
  disposables.push(galaxyGeo, galaxyMat);

  // Noyau galactique brillant
  const coreGeo = new THREE.SphereGeometry(0.15, 20, 14);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xfff2d0, transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, fog: false,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.position.copy(galaxy.position);
  group.add(coreMesh);
  disposables.push(coreGeo, coreMat);

  const light = new THREE.PointLight(0xaab8e8, 1.2, 5, 2);
  light.position.set(0, 2, 0.5);
  group.add(light);

  function update(elapsedTime, dt) {
    sail.rotation.z = Math.sin(elapsedTime * 0.4) * 0.08;
    galaxy.rotation.y = elapsedTime * 0.08;
    // Trainée qui défile
    const attr = trailGeo.attributes.position;
    for (let i = 0; i < trailCount; i++) {
      attr.array[i * 3] -= dt * 0.3;
      if (attr.array[i * 3] < -4.5) {
        attr.array[i * 3] = -0.6;
        attr.array[i * 3 + 1] = 1.6 + (Math.random() - 0.5) * 0.15;
        attr.array[i * 3 + 2] = (Math.random() - 0.5) * 0.15;
      }
    }
    attr.needsUpdate = true;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
