import * as THREE from 'three';

export function createSpaceInfraExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Terre lointaine au fond, en bas
  const earthGeo = new THREE.SphereGeometry(0.7, 28, 20);
  const earthMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a66,
    emissive: 0x0a1a33,
    emissiveIntensity: 0.4,
    roughness: 0.6,
  });
  const earth = new THREE.Mesh(earthGeo, earthMat);
  earth.position.set(0, 0.2, 0);
  group.add(earth);
  disposables.push(earthGeo, earthMat);

  // Data center orbital : grand panneau solaire + bloc serveurs
  const station = new THREE.Group();
  const panelGeo = new THREE.BoxGeometry(1.4, 0.04, 0.35);
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x0a1a3a,
    emissive: 0x3a5aa5,
    emissiveIntensity: 0.5,
    metalness: 0.55,
    roughness: 0.3,
  });
  const panelL = new THREE.Mesh(panelGeo, panelMat);
  panelL.position.x = -0.9;
  station.add(panelL);
  const panelR = new THREE.Mesh(panelGeo, panelMat);
  panelR.position.x = 0.9;
  station.add(panelR);
  disposables.push(panelGeo, panelMat);

  // Détails : "cellules" du panneau (grille émissive)
  const cellsGeo = new THREE.PlaneGeometry(1.4, 0.35, 8, 2);
  const cellsMat = new THREE.MeshBasicMaterial({
    color: 0x7ec8ff,
    wireframe: true,
    transparent: true,
    opacity: 0.4,
  });
  const cellsL = new THREE.Mesh(cellsGeo, cellsMat);
  cellsL.position.set(-0.9, 0.023, 0);
  cellsL.rotation.x = -Math.PI / 2;
  station.add(cellsL);
  const cellsR = new THREE.Mesh(cellsGeo, cellsMat);
  cellsR.position.set(0.9, 0.023, 0);
  cellsR.rotation.x = -Math.PI / 2;
  station.add(cellsR);
  disposables.push(cellsGeo, cellsMat);

  const coreGeo = new THREE.BoxGeometry(0.4, 0.24, 0.35);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xe0e6ed,
    metalness: 0.6,
    roughness: 0.4,
    emissive: 0x2a3a55,
    emissiveIntensity: 0.3,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  station.add(core);
  disposables.push(coreGeo, coreMat);

  // LEDs du data center : petites sphères émissives
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x7affbf });
  const ledGeo = new THREE.SphereGeometry(0.015, 6, 6);
  for (let i = 0; i < 6; i++) {
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(-0.18 + i * 0.08, 0.1, 0.18);
    station.add(led);
  }
  disposables.push(ledMat, ledGeo);

  station.position.set(0, 2.5, 0);
  group.add(station);

  // Miroir solaire plus loin (anneau émissif)
  const mirrorGeo = new THREE.RingGeometry(0.4, 0.55, 32);
  const mirrorMat = new THREE.MeshBasicMaterial({
    color: 0xffe08c,
    transparent: true,
    opacity: 0.4,
    side: THREE.DoubleSide,
  });
  const mirror = new THREE.Mesh(mirrorGeo, mirrorMat);
  mirror.position.set(-1.5, 2.1, 0);
  mirror.rotation.y = -0.6;
  group.add(mirror);
  disposables.push(mirrorGeo, mirrorMat);

  // Light "soleil"
  const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
  sunLight.position.set(5, 3, 2);
  group.add(sunLight);

  function update(elapsedTime) {
    earth.rotation.y = elapsedTime * 0.1;
    station.rotation.y = Math.sin(elapsedTime * 0.2) * 0.15;
    mirror.rotation.z = elapsedTime * 0.05;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
