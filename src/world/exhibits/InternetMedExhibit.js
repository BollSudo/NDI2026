import * as THREE from 'three';

export function createInternetMedExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Globe wireframe (Internet)
  const globeGeo = new THREE.SphereGeometry(1.0, 20, 14);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x7ec8ff,
    wireframe: true,
    transparent: true,
    opacity: 0.6,
  });
  const globe = new THREE.Mesh(globeGeo, wireMat);
  globe.position.y = 1.8;
  group.add(globe);
  disposables.push(globeGeo, wireMat);

  // Nœuds lumineux sur la surface
  const nodeCount = 48;
  const nodeGeo = new THREE.SphereGeometry(0.035, 8, 8);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0xaad8ff,
    emissive: 0x6ac0ff,
    emissiveIntensity: 1.3,
  });
  const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
  const _tmp = new THREE.Object3D();
  const nodePositions = [];
  for (let i = 0; i < nodeCount; i++) {
    const phi = Math.acos(2 * Math.random() - 1);
    const theta = Math.random() * Math.PI * 2;
    const x = Math.sin(phi) * Math.cos(theta);
    const y = Math.cos(phi);
    const z = Math.sin(phi) * Math.sin(theta);
    _tmp.position.set(x, y, z);
    _tmp.updateMatrix();
    nodes.setMatrixAt(i, _tmp.matrix);
    nodePositions.push(new THREE.Vector3(x, y, z));
  }
  nodes.instanceMatrix.needsUpdate = true;
  nodes.position.y = 1.8;
  group.add(nodes);
  disposables.push(nodeGeo, nodeMat);

  const globeLight = new THREE.PointLight(0x7ec8ff, 0.9, 4, 2);
  globeLight.position.set(0, 1.8, 0);
  group.add(globeLight);

  // Double hélice ADN enlacée
  const helixGroup = new THREE.Group();
  const strandMat = new THREE.MeshStandardMaterial({
    color: 0xaad8b0,
    emissive: 0x2f6a40,
    emissiveIntensity: 0.8,
    metalness: 0.4,
    roughness: 0.4,
  });
  disposables.push(strandMat);

  const strandCount = 24;
  const ballGeo = new THREE.SphereGeometry(0.06, 10, 10);
  const strandA = new THREE.InstancedMesh(ballGeo, strandMat, strandCount);
  const strandB = new THREE.InstancedMesh(ballGeo, strandMat, strandCount);
  for (let i = 0; i < strandCount; i++) {
    const t = i / (strandCount - 1);
    const y = t * 2.6 - 1.3;
    const a = t * Math.PI * 4;
    _tmp.position.set(Math.cos(a) * 0.35, y, Math.sin(a) * 0.35);
    _tmp.updateMatrix();
    strandA.setMatrixAt(i, _tmp.matrix);
    _tmp.position.set(Math.cos(a + Math.PI) * 0.35, y, Math.sin(a + Math.PI) * 0.35);
    _tmp.updateMatrix();
    strandB.setMatrixAt(i, _tmp.matrix);
  }
  strandA.instanceMatrix.needsUpdate = true;
  strandB.instanceMatrix.needsUpdate = true;
  helixGroup.add(strandA);
  helixGroup.add(strandB);
  helixGroup.position.set(1.5, 1.8, 0);
  group.add(helixGroup);
  disposables.push(ballGeo);

  // Connexions lumineuses entre nœuds (lignes qui clignotent)
  const linkCount = 20;
  const linkGeo = new THREE.BufferGeometry();
  const linkPositions = new Float32Array(linkCount * 2 * 3);
  const linkPairs = [];
  for (let i = 0; i < linkCount; i++) {
    const a = Math.floor(Math.random() * nodeCount);
    let b = Math.floor(Math.random() * nodeCount);
    if (b === a) b = (b + 1) % nodeCount;
    linkPairs.push([a, b]);
    const pa = nodePositions[a];
    const pb = nodePositions[b];
    linkPositions[i * 6 + 0] = pa.x;
    linkPositions[i * 6 + 1] = pa.y;
    linkPositions[i * 6 + 2] = pa.z;
    linkPositions[i * 6 + 3] = pb.x;
    linkPositions[i * 6 + 4] = pb.y;
    linkPositions[i * 6 + 5] = pb.z;
  }
  linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPositions, 3));
  const linkMat = new THREE.LineBasicMaterial({
    color: 0xaad8ff,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  });
  const links = new THREE.LineSegments(linkGeo, linkMat);
  links.position.y = 1.8;
  group.add(links);
  disposables.push(linkGeo, linkMat);

  function update(elapsedTime) {
    globe.rotation.y = elapsedTime * 0.12;
    nodes.rotation.y = elapsedTime * 0.12;
    links.rotation.y = elapsedTime * 0.12;
    helixGroup.rotation.y = elapsedTime * 0.5;
    linkMat.opacity = 0.25 + Math.sin(elapsedTime * 2) * 0.2;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
