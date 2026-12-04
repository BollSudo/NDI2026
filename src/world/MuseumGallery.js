/**
 * MuseumGallery (iteration v9) — socle supprimé, halo lumineux autour de l'œuvre active.
 *
 * Plus d'anneau au sol. Chaque œuvre est posée dans le vide spatial et éclairée
 * directement par :
 *   - un spotlight axial depuis l'avant,
 *   - un rim light latéral qui souligne la silhouette,
 *   - un "halo propre" (sprite additif) qui enveloppe l'œuvre.
 */
import * as THREE from 'three';
import { SPACING } from '../data/exhibits.js';

function makeHaloTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  g.addColorStop(0.3, 'rgba(255, 255, 255, 0.55)');
  g.addColorStop(0.7, 'rgba(255, 255, 255, 0.12)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

export function createMuseumGallery({ exhibits }) {
  const group = new THREE.Group();
  const disposables = [];
  const accentLights = [];
  const rimLights = [];

  // --- Halo lumineux (sprite additif, grand) — suit la salle active. ---
  const haloTex = makeHaloTexture();
  const haloMat = new THREE.SpriteMaterial({
    map: haloTex,
    color: 0xffd784,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(9, 9, 1);
  halo.renderOrder = -1;
  group.add(halo);
  disposables.push(haloTex, haloMat);

  // --- Lumières ambiantes très douces ---
  const ambient = new THREE.AmbientLight(0x1a2240, 0.24);
  group.add(ambient);

  const hemisphere = new THREE.HemisphereLight(0x3a4a7a, 0x070a16, 0.22);
  group.add(hemisphere);

  // --- Spot par salle (plus intense qu'en v7, pour compenser la suppression du socle) ---
  for (let i = 0; i < exhibits.length; i++) {
    const exhibit = exhibits[i];
    const color = new THREE.Color(exhibit.color);

    const spot = new THREE.SpotLight(color, 0, 20, Math.PI / 4.5, 0.45, 1.2);
    spot.position.set(0, 6, i * SPACING + 2);
    const target = new THREE.Object3D();
    target.position.set(0, 1.4, i * SPACING);
    spot.target = target;
    group.add(spot);
    group.add(target);
    accentLights.push(spot);

    // Rim light latéral (bleu froid) — souligne la silhouette.
    const rim = new THREE.PointLight(0x7aa8ff, 0, 10, 2);
    rim.position.set(3.5, 2.4, i * SPACING - 1);
    group.add(rim);
    rimLights.push(rim);
  }

  function setActive(index) {
    for (let i = 0; i < accentLights.length; i++) {
      accentLights[i].intensity = i === index ? 2.4 : 0.15;
      rimLights[i].intensity = i === index ? 0.9 : 0.05;
    }
    const exhibit = exhibits[index];
    if (exhibit) {
      const c = new THREE.Color(exhibit.color);
      haloMat.color.copy(c);
      halo.position.set(
        exhibit.cameraAnchor.x,
        1.6,
        exhibit.cameraAnchor.z + 7,
      );
    }
  }

  function update(elapsedTime) {
    // Respiration subtile du halo
    haloMat.opacity = 0.65 + Math.sin(elapsedTime * 0.9) * 0.1;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, setActive, update, dispose };
}
