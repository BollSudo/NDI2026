/**
 * IdeaLamp — ampoule « idée » cliquable.
 *
 * Posée à l'opposé de Cosmo (côté droit). Clic → onActivate() (ouvre la
 * bulle d'info). Elle suit la caméra comme Cosmo pour rester toujours
 * accessible.
 */

import * as THREE from 'three';

export function createIdeaLamp({ onActivate } = {}) {
  const group = new THREE.Group();
  const disposables = [];

  // Culot / vis métallique
  const baseGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.1, 10);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x9aa0a8,
    metalness: 0.8,
    roughness: 0.35,
  });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = 1.3;
  group.add(base);
  disposables.push(baseGeo, baseMat);

  // Ampoule (sphère allongée émissive)
  const bulbGeo = new THREE.SphereGeometry(0.16, 20, 16);
  bulbGeo.scale(1, 1.3, 1);
  // Iteration v16-octies : verre nettement plus translucide (opacity 0.35 vs
  // 0.95 avant) et intensité émissive réduite → les filaments internes sont
  // visibles à l'œil nu au travers du bulbe.
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffe08c,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    metalness: 0.0,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  const bulb = new THREE.Mesh(bulbGeo, bulbMat);
  bulb.position.y = 1.52;
  group.add(bulb);
  disposables.push(bulbGeo, bulbMat);

  // Filaments (iteration v16-octies) — hélice de 5 spires dans l'ampoule,
  // plus larges et plus lumineuses pour ressembler à un vrai filament de
  // tungstène incandescent. Matériau additif → traverse visuellement le
  // bulbe translucide comme une vraie source émissive.
  const filMat = new THREE.MeshBasicMaterial({
    color: 0xffeab0,
    transparent: true,
    opacity: 1.0,
    depthWrite: false,
    depthTest: false,          // garantit l'affichage au-dessus du bulbe
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  // Iteration v16-terdecies : anneau central tournant RETIRÉ (de nouveau).
  // Il ne reste que l'hélice statique du filament.
  disposables.push(filMat);

  // 5 spires empilées en hélice le long de l'axe Y
  const SPIRE_RADII = [0.082, 0.095, 0.080, 0.070, 0.055];
  const SPIRE_YS    = [1.44,  1.48,  1.52,  1.56,  1.60];
  const extraGeos = [];
  for (let i = 0; i < SPIRE_RADII.length; i++) {
    const cg = new THREE.TorusGeometry(SPIRE_RADII[i], 0.010, 8, 20);
    const coil = new THREE.Mesh(cg, filMat);
    coil.rotation.x = Math.PI / 2;
    coil.position.y = SPIRE_YS[i];
    coil.renderOrder = 10;
    group.add(coil);
    disposables.push(cg);
    extraGeos.push(cg);
  }

  // Petits segments verticaux pour matérialiser les "pattes" de tungstène
  // qui relient les spires — fin détail qui ancre le filament au culot.
  const stemGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6);
  for (const side of [-1, 1]) {
    const stem = new THREE.Mesh(stemGeo, filMat);
    stem.position.set(side * 0.03, 1.35, 0);
    stem.renderOrder = 10;
    group.add(stem);
  }
  disposables.push(stemGeo);

  // Aura additive
  const auraGeo = new THREE.SphereGeometry(0.32, 20, 14);
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xffd784,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const aura = new THREE.Mesh(auraGeo, auraMat);
  aura.position.y = 1.52;
  group.add(aura);
  disposables.push(auraGeo, auraMat);

  // Iteration v8 : plus de pulse. L'incitation au clic passe par une bulle
  // DOM (InteractionBubbleUI) ancrée à ce group — bien plus sobre.

  // Light
  const light = new THREE.PointLight(0xffd784, 0.8, 3, 2);
  light.position.set(0, 1.5, 0);
  group.add(light);

  // Collider généreux pour clic
  const colliderGeo = new THREE.SphereGeometry(0.4, 10, 8);
  const colliderMat = new THREE.MeshBasicMaterial({ visible: false });
  const collider = new THREE.Mesh(colliderGeo, colliderMat);
  collider.position.y = 1.5;
  collider.userData = { kind: 'idea-lamp', isPickable: true, onActivate };
  group.add(collider);
  disposables.push(colliderGeo, colliderMat);

  let hovered = false;
  function setHovered(value) {
    hovered = !!value;
    bulbMat.emissiveIntensity = hovered ? 4.0 : 2.4;
    auraMat.opacity = hovered ? 0.5 : 0.22;
    light.intensity = hovered ? 1.8 : 0.8;
  }

  group.position.set(2.0, 0.08, 0);

  // Iteration v16-ter : même logique que les orbes de téléportation — position
  // RECALCULÉE chaque frame en repère caméra (fwd × distance + latéral), pas
  // de lerp doux. L'ampoule reste donc parfaitement collée à gauche du
  // visiteur, indépendamment des mouvements de caméra et des transitions.
  //
  // Convention du musée : la caméra regarde vers +Z (anchor.z + 9), donc le
  // côté GAUCHE du visiteur correspond à world +X ("+2.0" ci-dessous).
  // Le décalage vertical « -1.92 » place l'ampoule à la même hauteur relative
  // que le cœur des orbes de téléportation (camera.y - 0.4 avec bulb à y=1.52).
  const _lampFwd = new THREE.Vector3();

  function update(elapsedTime, dt, camera) {
    if (camera) {
      camera.getWorldDirection(_lampFwd);
      group.position.set(
        camera.position.x + _lampFwd.x * 3.0 + 2.0,   // 3 m devant, 2 m à gauche
        camera.position.y - 1.92,                      // ampoule à hauteur œil - 0.4
        camera.position.z + _lampFwd.z * 3.0,
      );
    }
    // Pulse léger sur l'ampoule — respiration "allumée" discrète
    const puls = 1 + Math.sin(elapsedTime * 1.5) * 0.06;
    bulb.scale.set(puls, puls * 1.03, puls);
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  // Ancrage virtuel (position relative) utilisé par InteractionBubbleUI.
  // Placé nettement au-dessus de l'ampoule pour que la bulle "Cliquer pour
  // plus de détails" soit visiblement au-dessus de l'élément 3D.
  const anchor = new THREE.Object3D();
  anchor.position.set(0, 2.6, 0);
  group.add(anchor);

  return { group, pickable: collider, anchor, update, setHovered, dispose };
}
