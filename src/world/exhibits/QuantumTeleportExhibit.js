/**
 * QuantumTeleportExhibit — Téléportation quantique (expériences mondiales
 * en cours de montée en échelle vers 2030+).
 *
 * Deux sphères intriquées (lobes bleu & orange) reliées par un faisceau
 * de particules intriquées. Visualisation du phénomène sans prétendre à
 * l'exactitude — c'est un symbole poétique.
 */
import * as THREE from 'three';

export function createQuantumTeleportExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // --- 2 sphères intriquées ---
  const node1Mat = new THREE.MeshStandardMaterial({
    color: 0x9fc5ff, emissive: 0x3a7ac5, emissiveIntensity: 1.2,
    roughness: 0.25, metalness: 0.2, transparent: true, opacity: 0.9,
  });
  const node2Mat = new THREE.MeshStandardMaterial({
    color: 0xffb84d, emissive: 0xff7a1a, emissiveIntensity: 1.2,
    roughness: 0.25, metalness: 0.2, transparent: true, opacity: 0.9,
  });
  disposables.push(node1Mat, node2Mat);

  const nodeGeo = new THREE.IcosahedronGeometry(0.28, 2);
  disposables.push(nodeGeo);

  const node1 = new THREE.Mesh(nodeGeo, node1Mat);
  node1.position.set(-0.9, 1.6, 0);
  group.add(node1);
  const node2 = new THREE.Mesh(nodeGeo, node2Mat);
  node2.position.set(0.9, 1.6, 0);
  group.add(node2);

  // Wireframes extérieurs
  const wireGeo = new THREE.IcosahedronGeometry(0.42, 1);
  const wire1Mat = new THREE.MeshBasicMaterial({
    color: 0x9fc5ff, wireframe: true, transparent: true, opacity: 0.5, fog: false,
  });
  const wire2Mat = new THREE.MeshBasicMaterial({
    color: 0xffb84d, wireframe: true, transparent: true, opacity: 0.5, fog: false,
  });
  disposables.push(wireGeo, wire1Mat, wire2Mat);
  const wire1 = new THREE.Mesh(wireGeo, wire1Mat);
  wire1.position.copy(node1.position);
  group.add(wire1);
  const wire2 = new THREE.Mesh(wireGeo, wire2Mat);
  wire2.position.copy(node2.position);
  group.add(wire2);

  // Faisceau de particules intriquées (ligne entre les 2 nodes)
  const linkCount = 60;
  const linkGeo = new THREE.BufferGeometry();
  const lPos = new Float32Array(linkCount * 3);
  const lColor = new Float32Array(linkCount * 3);
  for (let i = 0; i < linkCount; i++) {
    const t = i / (linkCount - 1);
    // Position linéaire + sinus pour effet "intrication"
    lPos[i * 3] = -0.9 + t * 1.8;
    lPos[i * 3 + 1] = 1.6 + Math.sin(t * Math.PI * 4) * 0.15;
    lPos[i * 3 + 2] = Math.cos(t * Math.PI * 4) * 0.15;
    // Dégradé bleu→orange
    lColor[i * 3] = 0.3 + t * 0.7;
    lColor[i * 3 + 1] = 0.5 + t * 0.2;
    lColor[i * 3 + 2] = 1.0 - t * 0.7;
  }
  linkGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3));
  linkGeo.setAttribute('color', new THREE.BufferAttribute(lColor, 3));
  const linkMat = new THREE.PointsMaterial({
    size: 0.05, vertexColors: true, transparent: true, opacity: 0.85,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const link = new THREE.Points(linkGeo, linkMat);
  group.add(link);
  disposables.push(linkGeo, linkMat);

  // Quelques glyphes quantiques (symboles ψ et φ flottants)
  const glyphCanvas = document.createElement('canvas');
  glyphCanvas.width = glyphCanvas.height = 128;
  const gctx = glyphCanvas.getContext('2d');
  gctx.fillStyle = 'rgba(0,0,0,0)';
  gctx.fillRect(0, 0, 128, 128);
  gctx.fillStyle = '#aab8e8';
  gctx.font = 'bold 90px serif';
  gctx.textAlign = 'center';
  gctx.textBaseline = 'middle';
  gctx.shadowColor = '#5a8fe8';
  gctx.shadowBlur = 20;
  gctx.fillText('ψ', 64, 64);
  const glyphTex = new THREE.CanvasTexture(glyphCanvas);
  glyphTex.minFilter = THREE.LinearFilter;
  glyphTex.generateMipmaps = false;
  const glyphMat = new THREE.SpriteMaterial({
    map: glyphTex, transparent: true, opacity: 0.7,
    depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  });
  const glyph = new THREE.Sprite(glyphMat);
  glyph.scale.set(0.5, 0.5, 1);
  glyph.position.set(-0.9, 2.4, 0.3);
  group.add(glyph);
  disposables.push(glyphTex, glyphMat);

  // Light bleu + light orange pour ambiance intriquée
  const l1 = new THREE.PointLight(0x9fc5ff, 1.1, 4, 2);
  l1.position.set(-0.9, 1.6, 0);
  group.add(l1);
  const l2 = new THREE.PointLight(0xffb84d, 1.1, 4, 2);
  l2.position.set(0.9, 1.6, 0);
  group.add(l2);

  function update(elapsedTime, dt) {
    wire1.rotation.y = elapsedTime * 0.4;
    wire1.rotation.x = elapsedTime * 0.25;
    wire2.rotation.y = -elapsedTime * 0.4;
    wire2.rotation.z = elapsedTime * 0.3;
    node1.rotation.y = elapsedTime * 0.2;
    node2.rotation.y = -elapsedTime * 0.2;
    glyph.position.y = 2.4 + Math.sin(elapsedTime * 1.2) * 0.1;

    // Faisceau qui vibre
    const attr = linkGeo.attributes.position;
    for (let i = 0; i < linkCount; i++) {
      const t = i / (linkCount - 1);
      attr.array[i * 3 + 1] = 1.6 + Math.sin(t * Math.PI * 4 + elapsedTime * 2) * 0.15;
      attr.array[i * 3 + 2] = Math.cos(t * Math.PI * 4 + elapsedTime * 2) * 0.15;
    }
    attr.needsUpdate = true;

    // Pulses synchrones (intrication : les 2 lights pulsent en opposition)
    const pulse = Math.sin(elapsedTime * 2.5);
    l1.intensity = 1.0 + pulse * 0.3;
    l2.intensity = 1.0 - pulse * 0.3;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
