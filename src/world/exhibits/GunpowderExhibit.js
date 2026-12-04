import * as THREE from 'three';

export function createGunpowderExhibit({ reducedMotion = false } = {}) {
  const group = new THREE.Group();
  const disposables = [];

  // Chambre de réaction émissive
  const chamberGeo = new THREE.SphereGeometry(0.35, 32, 32);
  const chamberMat = new THREE.MeshStandardMaterial({
    color: 0xffb04d,
    emissive: 0xff7a1a,
    emissiveIntensity: 1.8,
    roughness: 0.4,
  });
  const chamber = new THREE.Mesh(chamberGeo, chamberMat);
  chamber.position.set(-0.6, 1.2, 0);
  group.add(chamber);
  disposables.push(chamberGeo, chamberMat);

  // Fusée stylisée (cône + corps)
  const rocket = new THREE.Group();
  const bodyGeo = new THREE.CylinderGeometry(0.15, 0.2, 1.0, 16);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xd7dadd,
    roughness: 0.5,
    metalness: 0.7,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  rocket.add(body);
  disposables.push(bodyGeo, bodyMat);

  const noseGeo = new THREE.ConeGeometry(0.15, 0.35, 16);
  const nose = new THREE.Mesh(noseGeo, bodyMat);
  nose.position.y = 0.67;
  rocket.add(nose);
  disposables.push(noseGeo);

  const finGeo = new THREE.BoxGeometry(0.08, 0.3, 0.02);
  const finMat = new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.6 });
  for (let i = 0; i < 3; i++) {
    const fin = new THREE.Mesh(finGeo, finMat);
    const a = (i / 3) * Math.PI * 2;
    fin.position.set(Math.cos(a) * 0.19, -0.42, Math.sin(a) * 0.19);
    fin.rotation.y = a;
    rocket.add(fin);
  }
  disposables.push(finGeo, finMat);

  rocket.position.set(0.7, 1.4, 0);
  rocket.rotation.z = -Math.PI / 12;
  group.add(rocket);

  // Lumière d'explosion
  const flashLight = new THREE.PointLight(0xffb04d, 0.4, 5, 2);
  flashLight.position.set(-0.6, 1.2, 0);
  group.add(flashLight);

  // Particules dorées (onde de choc)
  const count = 80;
  const pGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const lives = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    resetParticle(i, true);
  }

  function resetParticle(i, random = false) {
    positions[i * 3 + 0] = -0.6;
    positions[i * 3 + 1] = 1.2;
    positions[i * 3 + 2] = 0;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;
    const speed = 0.6 + Math.random() * 0.8;
    velocities[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * speed;
    velocities[i * 3 + 1] = Math.cos(phi) * speed;
    velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
    lives[i] = random ? Math.random() * 1.2 : 1.0;
  }

  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xffd066,
    size: 0.06,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);
  disposables.push(pGeo, pMat);

  const posAttr = pGeo.attributes.position;
  let pulseTimer = 2.5;

  function update(elapsedTime, dt, isActive) {
    void elapsedTime;
    // Pulse périodique (mais pas > 3 Hz, respect réduit mouvement)
    const period = reducedMotion ? 6 : 3;
    pulseTimer += dt;
    const triggering = pulseTimer >= period;
    if (triggering) {
      pulseTimer = 0;
      flashLight.intensity = isActive ? 2.6 : 1.4;
    }
    flashLight.intensity = Math.max(0.35, flashLight.intensity - dt * 2.4);
    chamberMat.emissiveIntensity = 1.3 + Math.max(0, 2.0 - pulseTimer * 1.5);

    for (let i = 0; i < count; i++) {
      lives[i] -= dt;
      if (lives[i] <= 0) {
        if (triggering) resetParticle(i);
        else continue;
      }
      posAttr.array[i * 3 + 0] += velocities[i * 3 + 0] * dt;
      posAttr.array[i * 3 + 1] += velocities[i * 3 + 1] * dt;
      posAttr.array[i * 3 + 2] += velocities[i * 3 + 2] * dt;
      velocities[i * 3 + 1] -= dt * 0.3;
    }
    posAttr.needsUpdate = true;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
