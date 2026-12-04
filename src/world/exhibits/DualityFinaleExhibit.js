/**
 * DualityFinaleExhibit (iteration v9) — portes finales avec images + halos.
 *
 * Au lieu de modèles 3D complexes derrière chaque porte, on utilise une
 * texture JPG comme "visuel" vu à travers la porte, encadré d'un halo :
 *   - gauche  : image dystopique + halo noir enveloppant,
 *   - droite  : image utopique + halo doré rayonnant.
 *
 * Images servies depuis /assets/finale/ (locales, pas de CDN runtime).
 */
import * as THREE from 'three';

const DOOR_WIDTH = 2.4;
const DOOR_HEIGHT = 3.5;

const loader = new THREE.TextureLoader();

function createDoorFrame({ color, emissive, emissiveIntensity, metalness, roughness }) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color, emissive, emissiveIntensity, roughness, metalness,
  });
  const frameTh = 0.14;
  const top = new THREE.Mesh(new THREE.BoxGeometry(DOOR_WIDTH + 0.4, frameTh, frameTh), mat);
  top.position.y = DOOR_HEIGHT + frameTh / 2;
  const left = new THREE.Mesh(new THREE.BoxGeometry(frameTh, DOOR_HEIGHT + frameTh, frameTh), mat);
  left.position.set(-(DOOR_WIDTH / 2 + frameTh / 2), DOOR_HEIGHT / 2 + frameTh / 2, 0);
  const right = left.clone();
  right.position.x = -left.position.x;
  group.add(top, left, right);
  return { group, mat };
}

function makeHaloSprite({ color, scale, opacity }) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.4, 'rgba(255, 255, 255, 0.6)');
  g.addColorStop(0.8, 'rgba(255, 255, 255, 0.08)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scale, scale, 1);
  return { sprite, mat, tex };
}

function makeDarkHaloPlane() {
  // "Halo sombre" : plan sombre avec gradient radial depuis le centre → bords
  // transparents, utilisé derrière la porte dystopique pour avaler la lumière.
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
  g.addColorStop(0.5, 'rgba(0, 0, 0, 0.7)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

function buildImageDoor({ group, disposables, x, imageUrl, haloColor, haloVariant, frameOpts }) {
  // Cadre de porte
  const door = createDoorFrame(frameOpts);
  door.group.position.set(x, 0, 0);
  group.add(door.group);
  disposables.push(door.mat);

  // Image du futur : plan texturé dans l'ouverture de la porte
  const bgGeo = new THREE.PlaneGeometry(DOOR_WIDTH, DOOR_HEIGHT);
  const placeholder = new THREE.MeshBasicMaterial({
    color: haloVariant === 'dark' ? 0x080506 : 0xf6efe0,
  });
  const bgMat = placeholder;
  const bg = new THREE.Mesh(bgGeo, bgMat);
  bg.position.set(x, DOOR_HEIGHT / 2, -0.01);
  group.add(bg);
  disposables.push(bgGeo, placeholder);

  // Charge l'image en async et remplace le matériau.
  loader.load(imageUrl, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const texturedMat = new THREE.MeshBasicMaterial({
      map: tex,
      toneMapped: false,
    });
    bg.material = texturedMat;
    placeholder.dispose();
    disposables.push(texturedMat, tex);
  }, undefined, (err) => {
    console.warn('[DualityFinale] Image échouée :', imageUrl, err);
  });

  // Halo — variante clair (utopie) ou sombre (dystopie)
  if (haloVariant === 'bright') {
    // Grand sprite doré additif derrière la porte
    const halo = makeHaloSprite({ color: haloColor, scale: 9, opacity: 0.8 });
    halo.sprite.position.set(x, DOOR_HEIGHT / 2, -0.8);
    group.add(halo.sprite);
    disposables.push(halo.mat, halo.tex);

    // Point light chaud puissant
    const light = new THREE.PointLight(0xfff0c0, 3.8, 9, 2);
    light.position.set(x, DOOR_HEIGHT / 2 + 0.3, 0.6);
    group.add(light);

    return { update: (t) => { halo.mat.opacity = 0.7 + Math.sin(t * 0.9) * 0.12; light.intensity = 3.4 + Math.sin(t * 0.7) * 0.4; } };
  }

  // Variante dark : halo sombre (plan derrière, additif NEGATIVE via blending
  // multiply n'est pas supporté facilement → on utilise un plan noir opaque
  // derrière la porte pour "éteindre" la zone + un sprite rouge ténu devant).
  const darkTex = makeDarkHaloPlane();
  const darkHaloMat = new THREE.MeshBasicMaterial({
    map: darkTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    fog: false,
  });
  const darkHaloGeo = new THREE.PlaneGeometry(6, 5);
  const darkHalo = new THREE.Mesh(darkHaloGeo, darkHaloMat);
  darkHalo.position.set(x, DOOR_HEIGHT / 2, -0.8);
  group.add(darkHalo);
  disposables.push(darkTex, darkHaloMat, darkHaloGeo);

  // Petit halo rouge menaçant en avant
  const rimHalo = makeHaloSprite({ color: 0x8a1a1a, scale: 4.5, opacity: 0.35 });
  rimHalo.sprite.position.set(x, DOOR_HEIGHT / 2, 0.3);
  group.add(rimHalo.sprite);
  disposables.push(rimHalo.mat, rimHalo.tex);

  // Light rouge menaçante (plus discrète qu'avant)
  const light = new THREE.PointLight(0xff3020, 1.4, 5, 2);
  light.position.set(x, DOOR_HEIGHT / 2 + 0.5, 0.4);
  group.add(light);

  return {
    update: (t) => {
      darkHaloMat.opacity = 0.8 + Math.sin(t * 0.6) * 0.08;
      rimHalo.mat.opacity = 0.32 + Math.sin(t * 0.9) * 0.1;
      light.intensity = 1.2 + Math.sin(t * 0.8) * 0.4;
    },
  };
}

export function createDualityFinaleExhibit() {
  const group = new THREE.Group();
  const disposables = [];
  const updaters = [];

  // --- GAUCHE : porte noire + image dystopie + halo sombre ---
  updaters.push(buildImageDoor({
    group,
    disposables,
    x: -2.6,
    imageUrl: '/assets/finale/dystopia.jpg',
    haloColor: 0xff2020,
    haloVariant: 'dark',
    frameOpts: {
      color: 0x030306,
      emissive: 0x100204,
      emissiveIntensity: 0.15,
      metalness: 0.05,
      roughness: 0.95,
    },
  }).update);

  // --- DROITE : porte lumineuse + image utopie + halo doré ---
  updaters.push(buildImageDoor({
    group,
    disposables,
    x: 2.6,
    imageUrl: '/assets/finale/utopia.jpg',
    haloColor: 0xffd784,
    haloVariant: 'bright',
    frameOpts: {
      color: 0xfff8e6,
      emissive: 0xffc870,
      emissiveIntensity: 1.6,
      metalness: 0.3,
      roughness: 0.25,
    },
  }).update);

  // --- Fill général très doux ---
  const fill = new THREE.HemisphereLight(0xaab8d8, 0x030408, 0.3);
  group.add(fill);

  // --- Vignette au sol : point de choix du visiteur ---
  const platformGeo = new THREE.CircleGeometry(0.8, 48);
  platformGeo.rotateX(-Math.PI / 2);
  const platformMat = new THREE.MeshStandardMaterial({
    color: 0x1c2030,
    roughness: 0.35,
    metalness: 0.5,
    emissive: 0x3a4a7a,
    emissiveIntensity: 0.3,
  });
  const platform = new THREE.Mesh(platformGeo, platformMat);
  platform.position.set(0, 0.01, 0.3);
  group.add(platform);
  disposables.push(platformGeo, platformMat);

  function update(elapsedTime) {
    updaters.forEach((fn) => fn(elapsedTime));
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
