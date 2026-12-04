/**
 * PenguinMascot — Cosmo, Démiurge Cosmique.
 *
 * Mascotte officielle du musée (itération v2) : un pingouin gardien du temps
 * et des innovations, posé dans la galerie. Au survol : halo renforcé +
 * curseur pointeur. Au clic : ouvre le mini-jeu du défi KPS.
 *
 * Construction 100 % géométrique (sphères + cônes + box). Zéro asset externe.
 *
 * Une étiquette flottante "Cosmo · Démiurge Cosmique · click to play" suit
 * la caméra ; son opacité monte quand on s'approche.
 */

import * as THREE from 'three';

const NAME_LINE = 'Cosmo Pingu';
const ROLE_LINE = 'Démiurge Cosmique · clic pour jouer';

function makeNameplateTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  // Fond semi-opaque arrondi pour contraste.
  ctx.fillStyle = 'rgba(8, 12, 24, 0.72)';
  const r = 24;
  const w = canvas.width;
  const h = canvas.height;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.arcTo(w, 0, w, h, r);
  ctx.arcTo(w, h, 0, h, r);
  ctx.arcTo(0, h, 0, 0, r);
  ctx.arcTo(0, 0, w, 0, r);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffd784';
  ctx.font = '700 64px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(NAME_LINE, w / 2, 56);

  ctx.fillStyle = '#dbe4ee';
  ctx.font = '400 26px "Inter", system-ui, sans-serif';
  ctx.fillText(ROLE_LINE, w / 2, 118);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

export function createPenguinMascot({ anchorZ = 0, onActivate } = {}) {
  const group = new THREE.Group();
  const disposables = [];

  // Corps noir arrondi — teinté émissif bleu pour ressortir dans l'espace
  const bodyGeo = new THREE.SphereGeometry(0.4, 24, 20);
  bodyGeo.scale(1, 1.3, 0.85);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x0f1a2e,
    emissive: 0x2a5aa5,
    emissiveIntensity: 0.4,
    roughness: 0.4,
    metalness: 0.25,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.55;
  group.add(body);
  disposables.push(bodyGeo, bodyMat);

  // Ventre blanc — légèrement émissif
  const bellyGeo = new THREE.SphereGeometry(0.28, 20, 16);
  bellyGeo.scale(1, 1.25, 0.6);
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xf7f8fb,
    emissive: 0xfff2e0,
    emissiveIntensity: 0.5,
    roughness: 0.5,
  });
  const belly = new THREE.Mesh(bellyGeo, bellyMat);
  belly.position.set(0, 0.5, 0.18);
  group.add(belly);
  disposables.push(bellyGeo, bellyMat);

  // Tête (iteration v9 : plus claire et plus lumineuse — le gris ardoise se
  // lit nettement mieux que l'ex-ultramarine quasi-noir)
  const headGeo = new THREE.SphereGeometry(0.28, 20, 18);
  const headMat = new THREE.MeshStandardMaterial({
    color: 0x3a4766,
    emissive: 0x2a3860,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.15,
  });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.15;
  group.add(head);
  disposables.push(headGeo, headMat);

  // Light ponctuelle sur la tête, follow-spot interne qui éclaire les yeux et le bec.
  const headLight = new THREE.PointLight(0xaab8e8, 0.8, 2, 2);
  headLight.position.set(0, 1.5, 0.35);
  group.add(headLight);

  // Yeux (v7 : plus gros, cartoonesques, avec highlight brillant)
  const eyeGeo = new THREE.SphereGeometry(0.07, 14, 14);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15, metalness: 0.0 });
  const pupilGeo = new THREE.SphereGeometry(0.035, 12, 12);
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x080b14, roughness: 0.4 });
  const highlightGeo = new THREE.SphereGeometry(0.012, 8, 8);
  const highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(0.11 * side, 1.22, 0.22);
    group.add(eye);
    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.position.set(0.11 * side, 1.22, 0.265);
    group.add(pupil);
    // Highlight blanc dans la pupille (effet mignon)
    const hi = new THREE.Mesh(highlightGeo, highlightMat);
    hi.position.set(0.11 * side + 0.012, 1.235, 0.293);
    group.add(hi);
  }
  disposables.push(eyeGeo, eyeMat, pupilGeo, pupilMat, highlightGeo, highlightMat);

  // Joues rosées (petites sphères roses translucides sur les côtés du bec)
  const cheekGeo = new THREE.SphereGeometry(0.045, 12, 12);
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xff8aa8,
    emissive: 0xff5577,
    emissiveIntensity: 0.4,
    roughness: 0.6,
    transparent: true,
    opacity: 0.55,
  });
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(cheekGeo, cheekMat);
    cheek.position.set(0.17 * side, 1.09, 0.22);
    group.add(cheek);
  }
  disposables.push(cheekGeo, cheekMat);

  // Sourcils (petites capsules sombres au-dessus des yeux, inclinés)
  const browGeo = new THREE.BoxGeometry(0.08, 0.012, 0.015);
  const browMat = new THREE.MeshStandardMaterial({ color: 0x050812, roughness: 0.8 });
  for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(browGeo, browMat);
    brow.position.set(0.11 * side, 1.29, 0.265);
    brow.rotation.z = side * 0.15;
    group.add(brow);
  }
  disposables.push(browGeo, browMat);

  // Bec orange
  const beakGeo = new THREE.ConeGeometry(0.07, 0.13, 10);
  beakGeo.rotateX(Math.PI / 2);
  const beakMat = new THREE.MeshStandardMaterial({
    color: 0xffb84d,
    emissive: 0xffb84d,
    emissiveIntensity: 0.3,
    roughness: 0.4,
  });
  const beak = new THREE.Mesh(beakGeo, beakMat);
  beak.position.set(0, 1.08, 0.3);
  group.add(beak);
  disposables.push(beakGeo, beakMat);

  // Ailes (ellipsoïdes aplaties)
  const wingGeo = new THREE.SphereGeometry(0.12, 12, 12);
  wingGeo.scale(0.9, 1.8, 0.4);
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(wingGeo, bodyMat);
    wing.position.set(0.38 * side, 0.65, 0);
    wing.rotation.z = side * -0.25;
    group.add(wing);
  }
  disposables.push(wingGeo);

  // Pieds
  const footGeo = new THREE.SphereGeometry(0.1, 10, 10);
  footGeo.scale(1.3, 0.4, 1.6);
  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(footGeo, beakMat);
    foot.position.set(0.12 * side, 0.08, 0.05);
    group.add(foot);
  }
  disposables.push(footGeo);

  // Halo au sol (cercle émissif discret → s'allume au hover)
  const haloGeo = new THREE.RingGeometry(0.45, 0.65, 32);
  haloGeo.rotateX(-Math.PI / 2);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffb84d,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.position.y = 0.02;
  group.add(halo);
  disposables.push(haloGeo, haloMat);

  // Halo sphérique additif enveloppant Cosmo (aura visible dans l'espace)
  const auraGeo = new THREE.SphereGeometry(0.85, 24, 16);
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xffc98a,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const aura = new THREE.Mesh(auraGeo, auraMat);
  aura.position.y = 0.75;
  group.add(aura);
  disposables.push(auraGeo, auraMat);

  // Point light Cosmo : halo chaud plus fort qu'avant
  const cosmoLight = new THREE.PointLight(0xffb84d, 1.0, 5, 2);
  cosmoLight.position.set(0, 0.9, 0);
  group.add(cosmoLight);

  // Nameplate flottante au-dessus de Cosmo
  const plateTex = makeNameplateTexture();
  const plateMat = new THREE.MeshBasicMaterial({
    map: plateTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.0,
  });
  const plateGeo = new THREE.PlaneGeometry(1.6, 0.5);
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.y = 1.9;
  group.add(plate);
  disposables.push(plateTex, plateMat, plateGeo);

  // Positionnement initial hors axe central (sur le côté de la nef).
  // Cosmo suit ensuite la caméra en douceur : offset latéral + Z constants,
  // afin d'apparaître à côté du visiteur à chaque salle.
  group.position.set(-3.4, 0.0, anchorZ);
  group.rotation.y = 0.4;
  group.userData = { kind: 'penguin', isPickable: true, onActivate };

  // Iteration v16-sexies : "mini-Cosmo" — plus difficile à repérer derrière
  // les œuvres. L'InteractionManager ne raycasté que les pickables → le
  // collider reste cliquable même si l'œuvre masque visuellement le pingouin.
  group.scale.setScalar(0.6);

  // Collider invisible (BoxGeometry plus large que le visuel ×0.6 pour un pick
  // confortable malgré la petite taille). 2.0 × 2.4 × 1.6 local × scale 0.6 →
  // 1.2 × 1.44 × 0.96 world, ~même volume que l'ancien collider.
  const colliderGeo = new THREE.BoxGeometry(2.0, 2.4, 1.6);
  const colliderMat = new THREE.MeshBasicMaterial({ visible: false });
  const collider = new THREE.Mesh(colliderGeo, colliderMat);
  collider.position.y = 0.8;
  collider.userData = { kind: 'penguin', isPickable: true, onActivate };
  group.add(collider);
  disposables.push(colliderGeo, colliderMat);

  let hovered = false;
  const _camPos = new THREE.Vector3();
  const _myPos = new THREE.Vector3();

  function setHovered(value) {
    hovered = !!value;
    haloMat.opacity = hovered ? 0.7 : 0.2;
    beakMat.emissiveIntensity = hovered ? 1.1 : 0.3;
    cosmoLight.intensity = hovered ? 1.2 : 0.6;
  }

  function update(elapsedTime, dt, camera) {
    // Iteration v10 : Cosmo est maintenant posé fixe (teleport par exhibit via
    // setHidingSpot). Il ne suit plus la caméra. On continue toutefois à
    // orienter son visage vers la caméra pour qu'il reste accueillant.
    //
    // Iteration v13 : si `centerMigration.active`, Cosmo avance lentement vers
    // l'avant de la caméra (au centre du champ de vision) pour forcer la
    // perception.
    if (camera && centerMigration.active) {
      // Cible : point devant la caméra dans son axe de vue, à ~2.5 m, posé au sol.
      const _fwd = new THREE.Vector3();
      camera.getWorldDirection(_fwd);
      _targetCenter.set(
        camera.position.x + _fwd.x * 2.5,
        _origin.y,
        camera.position.z + _fwd.z * 2.5,
      );
      // Rapprochement progressif (vitesse constante, cap sur speed·dt).
      const dx = _targetCenter.x - group.position.x;
      const dz = _targetCenter.z - group.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist > 0.05) {
        const step = Math.min(centerMigration.speed * dt, dist);
        group.position.x += (dx / dist) * step;
        group.position.z += (dz / dist) * step;
      }
    } else if (returningToOrigin) {
      // Iteration v14 : retour lent et fluide vers le point d'origine de l'ère.
      const dx = _origin.x - group.position.x;
      const dy = _origin.y - group.position.y;
      const dz = _origin.z - group.position.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist < 0.02) {
        group.position.set(_origin.x, _origin.y, _origin.z);
        group.rotation.y = _origin.ry;
        returningToOrigin = false;
      } else {
        // Lerp exponentiel : rapidité modérée, atterrissage très doux.
        const k = Math.min(1, dt * 1.4);
        group.position.x += dx * k;
        group.position.y += dy * k;
        group.position.z += dz * k;
      }
    }
    if (camera) {
      const lookAngle = Math.atan2(
        camera.position.x - group.position.x,
        camera.position.z - group.position.z,
      );
      let delta = lookAngle - group.rotation.y;
      while (delta > Math.PI) delta -= 2 * Math.PI;
      while (delta < -Math.PI) delta += 2 * Math.PI;
      group.rotation.y += delta * Math.min(1, dt * 2.0);
    }

    const bob = Math.sin(elapsedTime * 1.4) * 0.03;
    body.position.y = 0.55 + bob;
    belly.position.y = 0.5 + bob;
    head.position.y = 1.15 + bob;
    beak.position.y = 1.08 + bob;
    const idle = Math.sin(elapsedTime * 0.5) * 0.08;
    head.rotation.y = idle;
    halo.rotation.y = elapsedTime * 0.4;
    cosmoLight.intensity = (hovered ? 1.6 : 1.0) + Math.sin(elapsedTime * 1.8) * 0.12;
    auraMat.opacity = (hovered ? 0.32 : 0.18) + Math.sin(elapsedTime * 1.2) * 0.04;

    // Nameplate : billboard + fade par distance caméra (fort si proche, discret sinon)
    if (camera) {
      _camPos.copy(camera.position);
      _myPos.setFromMatrixPosition(group.matrixWorld);
      const dist = _camPos.distanceTo(_myPos);
      // opacité : 1 quand dist<5, 0.1 quand dist>25
      const target = Math.max(0.1, Math.min(1, 1 - (dist - 5) / 20));
      plateMat.opacity += (target - plateMat.opacity) * 0.08;
      plate.quaternion.copy(camera.quaternion);
    }
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  // Iteration v10 : téléportation par exhibit + état "trouvé".
  // Iteration v13 : on mémorise le point d'origine pour pouvoir revenir dessus
  // quand on quitte le niveau d'intrusion "Maximale".
  // Iteration v14 : baisser le niveau déclenche un **retour lent et fluide**
  // vers l'origine via interpolation (plus de snap instantané).
  const _origin = { x: 0, y: 0, z: 0, ry: 0 };
  function setHidingSpot(worldPos, rotationY = 0) {
    _origin.x = worldPos.x; _origin.y = worldPos.y; _origin.z = worldPos.z; _origin.ry = rotationY;
    if (!centerMigration.active && !returningToOrigin) {
      group.position.set(worldPos.x, worldPos.y, worldPos.z);
      group.rotation.y = rotationY;
    } else {
      // Changement d'ère pendant une migration / retour : on repart de la
      // position d'origine de la nouvelle ère ; update() continuera à migrer
      // vers le centre OU à lerper vers l'origine selon l'état courant.
      group.position.set(worldPos.x, worldPos.y, worldPos.z);
      group.rotation.y = rotationY;
      centerMigration.startTime = 0;
    }
  }

  const centerMigration = {
    active: false,
    startTime: 0,
    speed: 0.25,                      // m/s — très lent
  };
  const _targetCenter = new THREE.Vector3();
  let returningToOrigin = false;

  function setCenterMigrationActive(active) {
    const wasActive = centerMigration.active;
    centerMigration.active = !!active;
    centerMigration.startTime = 0;
    if (!active && wasActive) {
      // Iteration v14 : retour lent à l'origine (lerp dans update()).
      returningToOrigin = true;
    } else if (active) {
      // Si on réactive la migration pendant un retour, on annule le retour.
      returningToOrigin = false;
    }
  }

  let foundPulse = 0;
  function setFound(isFoundNow) {
    // Petit feedback : scale + halo plus brillant un instant
    if (isFoundNow) {
      foundPulse = 1;
      haloMat.opacity = 1.0;
      auraMat.opacity = 0.6;
    }
  }

  // Mixin l'update pour animer le pulse
  const _origUpdate = update;
  function updateWithPulse(elapsedTime, dt, camera) {
    _origUpdate(elapsedTime, dt, camera);
    if (foundPulse > 0) {
      foundPulse = Math.max(0, foundPulse - dt * 0.8);
      const s = 1 + foundPulse * 0.25;
      group.scale.setScalar(s);
    } else {
      group.scale.setScalar(1);
    }
  }

  return {
    group,
    pickable: collider,
    update: updateWithPulse,
    setHovered,
    setHidingSpot,
    setFound,
    setCenterMigrationActive,
    dispose,
  };
}
