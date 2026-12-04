import * as THREE from 'three';

export function createBohrAtomExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Noyau
  const nucleusGeo = new THREE.IcosahedronGeometry(0.3, 0);
  const nucleusMat = new THREE.MeshStandardMaterial({
    color: 0x7ed8ff,
    emissive: 0x3a8ab5,
    emissiveIntensity: 1.4,
    metalness: 0.5,
    roughness: 0.4,
  });
  const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
  nucleus.position.y = 1.8;
  group.add(nucleus);
  disposables.push(nucleusGeo, nucleusMat);

  const nucleusLight = new THREE.PointLight(0x7ed8ff, 1.3, 5, 2);
  nucleusLight.position.set(0, 1.8, 0);
  group.add(nucleusLight);

  // Orbitales (3)
  const orbitals = [
    { r: 0.7, tilt: [0, 0, 0], speed: 2.4, color: 0x7ed8ff },
    { r: 1.1, tilt: [1.2, 0.8, 0], speed: 1.6, color: 0xc89bff },
    { r: 1.5, tilt: [0.4, 1.4, 0.6], speed: 1.1, color: 0x9fe2ff },
  ];
  const electrons = [];

  for (const o of orbitals) {
    const ringGeo = new THREE.TorusGeometry(o.r, 0.006, 6, 60);
    const ringMat = new THREE.MeshBasicMaterial({
      color: o.color,
      transparent: true,
      opacity: 0.45,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.set(o.tilt[0], o.tilt[1], o.tilt[2]);
    ring.position.y = 1.8;
    group.add(ring);
    disposables.push(ringGeo, ringMat);

    const eGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const eMat = new THREE.MeshStandardMaterial({
      color: o.color,
      emissive: o.color,
      emissiveIntensity: 1.2,
    });
    const electron = new THREE.Mesh(eGeo, eMat);
    group.add(electron);
    disposables.push(eGeo, eMat);

    electrons.push({
      mesh: electron,
      r: o.r,
      tilt: o.tilt,
      speed: o.speed,
      phase: Math.random() * Math.PI * 2,
    });
  }

  const _vec = new THREE.Vector3();
  const _euler = new THREE.Euler();
  const _mat4 = new THREE.Matrix4();

  function update(elapsedTime, dt) {
    void dt;
    nucleus.rotation.y = elapsedTime * 0.6;
    nucleus.rotation.x = elapsedTime * 0.3;

    for (const e of electrons) {
      const a = e.phase + elapsedTime * e.speed;
      _vec.set(Math.cos(a) * e.r, 0, Math.sin(a) * e.r);
      _euler.set(e.tilt[0], e.tilt[1], e.tilt[2]);
      _mat4.makeRotationFromEuler(_euler);
      _vec.applyMatrix4(_mat4);
      e.mesh.position.set(_vec.x, 1.8 + _vec.y, _vec.z);
    }
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
