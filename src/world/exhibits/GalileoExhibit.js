import * as THREE from 'three';

export function createGalileoExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Soleil émissif
  const sunGeo = new THREE.SphereGeometry(0.42, 32, 32);
  const sunMat = new THREE.MeshStandardMaterial({
    color: 0xffe3a3,
    emissive: 0xffc466,
    emissiveIntensity: 2.5,
  });
  const sun = new THREE.Mesh(sunGeo, sunMat);
  sun.position.y = 2;
  group.add(sun);
  disposables.push(sunGeo, sunMat);

  const sunLight = new THREE.PointLight(0xffe3a3, 2.0, 8, 2);
  sunLight.position.set(0, 2, 0);
  group.add(sunLight);

  // Orbites + planètes
  const orbits = [
    { r: 0.8, speed: 0.9, color: 0x9fc5ff, size: 0.09, tilt: 0.1 },
    { r: 1.2, speed: 0.6, color: 0xff9966, size: 0.14, tilt: -0.2 },
    { r: 1.7, speed: 0.4, color: 0xaad8b0, size: 0.16, tilt: 0.15 },
    { r: 2.1, speed: 0.25, color: 0xf8e0b0, size: 0.12, tilt: -0.1 },
  ];
  const planets = [];

  for (const o of orbits) {
    const ringGeo = new THREE.TorusGeometry(o.r, 0.005, 6, 80);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x6a7fa6,
      transparent: true,
      opacity: 0.35,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2 + o.tilt;
    ring.position.y = 2;
    group.add(ring);
    disposables.push(ringGeo, ringMat);

    const pGeo = new THREE.SphereGeometry(o.size, 16, 16);
    const pMat = new THREE.MeshStandardMaterial({
      color: o.color,
      emissive: o.color,
      emissiveIntensity: 0.4,
      roughness: 0.6,
    });
    const planet = new THREE.Mesh(pGeo, pMat);
    planet.position.y = 2;
    group.add(planet);
    disposables.push(pGeo, pMat);

    planets.push({ mesh: planet, ...o, phase: Math.random() * Math.PI * 2 });
  }

  function update(elapsedTime) {
    sun.rotation.y = elapsedTime * 0.3;
    for (const p of planets) {
      const a = p.phase + elapsedTime * p.speed;
      p.mesh.position.set(Math.cos(a) * p.r, 2 + Math.sin(a) * Math.sin(p.tilt) * p.r, Math.sin(a) * p.r);
    }
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
