import * as THREE from 'three';

export function createAiGenerativeExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Grille de "neurones" en volume
  const layerCount = 4;
  const nodesPerLayer = 6;
  const nodeGeo = new THREE.SphereGeometry(0.06, 10, 10);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0xc89bff,
    emissive: 0x7a4ed9,
    emissiveIntensity: 1.3,
  });
  const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, layerCount * nodesPerLayer);
  const _tmp = new THREE.Object3D();
  const positions = [];
  for (let L = 0; L < layerCount; L++) {
    for (let n = 0; n < nodesPerLayer; n++) {
      const x = (L - (layerCount - 1) / 2) * 0.9;
      const y = 1.3 + (n - (nodesPerLayer - 1) / 2) * 0.32;
      _tmp.position.set(x, y, 0);
      _tmp.updateMatrix();
      nodes.setMatrixAt(L * nodesPerLayer + n, _tmp.matrix);
      positions.push(new THREE.Vector3(x, y, 0));
    }
  }
  nodes.instanceMatrix.needsUpdate = true;
  group.add(nodes);
  disposables.push(nodeGeo, nodeMat);

  // Connexions entre couches successives
  const linkPoints = [];
  for (let L = 0; L < layerCount - 1; L++) {
    for (let a = 0; a < nodesPerLayer; a++) {
      for (let b = 0; b < nodesPerLayer; b++) {
        if (Math.random() > 0.55) continue; // épuration : garder ~45 %
        const pa = positions[L * nodesPerLayer + a];
        const pb = positions[(L + 1) * nodesPerLayer + b];
        linkPoints.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
      }
    }
  }
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute('position', new THREE.Float32BufferAttribute(linkPoints, 3));
  const linkMat = new THREE.LineBasicMaterial({
    color: 0xc89bff,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  const links = new THREE.LineSegments(linkGeo, linkMat);
  group.add(links);
  disposables.push(linkGeo, linkMat);

  // Noyau émissif central — icosaèdre niveau 2 (subdivisé)
  const coreGeo = new THREE.IcosahedronGeometry(0.22, 2);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xb8a3ff,
    emissiveIntensity: 2.4,
    roughness: 0.15,
    metalness: 0.2,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.y = 1.3;
  group.add(core);
  disposables.push(coreGeo, coreMat);

  // Coque wireframe autour du noyau (impression de "sphere of thought")
  const shellGeo = new THREE.IcosahedronGeometry(0.42, 1);
  const shellMat = new THREE.MeshBasicMaterial({
    color: 0xc89bff,
    wireframe: true,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.position.y = 1.3;
  group.add(shell);
  disposables.push(shellGeo, shellMat);

  // Light principale + accent froid pour PBR
  const light = new THREE.PointLight(0xc89bff, 1.6, 6, 2);
  light.position.set(0, 1.3, 0);
  group.add(light);

  const rim = new THREE.PointLight(0x7ec8ff, 0.5, 4, 2);
  rim.position.set(-1.4, 1.6, 0.6);
  group.add(rim);

  function update(elapsedTime) {
    core.rotation.y = elapsedTime * 0.7;
    core.rotation.x = elapsedTime * 0.4;
    shell.rotation.y = -elapsedTime * 0.3;
    shell.rotation.x = elapsedTime * 0.15;
    linkMat.opacity = 0.25 + Math.sin(elapsedTime * 1.6) * 0.15;
    nodeMat.emissiveIntensity = 1.1 + Math.sin(elapsedTime * 2.1) * 0.25;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
