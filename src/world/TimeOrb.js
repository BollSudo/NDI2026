/**
 * TimeOrb — déclencheur discret de voyage temporel.
 *
 * Petit orbe lumineux flottant (sphère additive + aura + light). Clic →
 * `onActivate()` déclenche la transition wormhole vers l'index visé.
 *
 * Deux instances par salle : "prev" (côté arrière, bleu froid) et "next"
 * (côté avant, couleur chaude).
 */

import * as THREE from 'three';

export function createTimeOrb({ direction = 'next', color = 0xffd784, onActivate } = {}) {
  const group = new THREE.Group();
  const disposables = [];

  // Noyau émissif central
  const coreGeo = new THREE.SphereGeometry(0.14, 16, 12);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: color,
    emissiveIntensity: 2.6,
    roughness: 0.3,
    metalness: 0.0,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);
  disposables.push(coreGeo, coreMat);

  // Aura additive (halo)
  const auraGeo = new THREE.SphereGeometry(0.34, 20, 14);
  const auraMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const aura = new THREE.Mesh(auraGeo, auraMat);
  group.add(aura);
  disposables.push(auraGeo, auraMat);

  // Petit anneau — indique le sens de voyage (horizontal pour next, vertical pour prev)
  const ringGeo = new THREE.TorusGeometry(0.26, 0.012, 8, 24);
  const ringMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    fog: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  if (direction === 'prev') ring.rotation.z = Math.PI / 2;
  group.add(ring);
  disposables.push(ringGeo, ringMat);

  // Light attachée (discrète)
  const light = new THREE.PointLight(color, 0.6, 2.5, 2);
  group.add(light);

  // Collider invisible plus large pour un pick confortable
  const colliderGeo = new THREE.SphereGeometry(0.5, 8, 6);
  const colliderMat = new THREE.MeshBasicMaterial({ visible: false });
  const collider = new THREE.Mesh(colliderGeo, colliderMat);
  collider.userData = { kind: 'time-orb', direction, isPickable: true, onActivate };
  group.add(collider);
  disposables.push(colliderGeo, colliderMat);

  let hovered = false;
  function setHovered(value) {
    hovered = !!value;
    coreMat.emissiveIntensity = hovered ? 4.2 : 2.6;
    auraMat.opacity = hovered ? 0.5 : 0.22;
    light.intensity = hovered ? 1.4 : 0.6;
  }

  function update(elapsedTime) {
    // Flottement doux
    group.position.y += Math.sin(elapsedTime * 1.2) * 0.001;
    ring.rotation.y = elapsedTime * (direction === 'next' ? 0.9 : -0.9);
    auraMat.opacity = (hovered ? 0.45 : 0.2) + Math.sin(elapsedTime * 1.6) * 0.06;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  // Ancrage pour bulle d'indication (InteractionBubbleUI)
  // Au-dessus de l'orbe pour que la bulle soit lisible au-dessus de l'élément 3D.
  const anchor = new THREE.Object3D();
  anchor.position.set(0, 0.9, 0);
  group.add(anchor);

  return { group, pickable: collider, anchor, update, setHovered, dispose };
}
