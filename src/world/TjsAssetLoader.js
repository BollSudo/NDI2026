/**
 * TjsAssetLoader — intégration (optionnelle) d'assets GLB/GLTF open-source
 * issus de https://threejsassets.com/.
 *
 * Fonctionnement :
 *   1. Les fichiers .glb/.gltf se déposent sous `public/assets/tjs/<slug>/scene.glb`.
 *      Ils ne sont jamais chargés par bundle — toujours servis statiquement par
 *      Vite / httpd / le CDN local.
 *   2. Chaque exhibit qui veut utiliser un asset appelle `loadOptionalTjsAsset(slug)`.
 *      Si le fichier existe : il est chargé une seule fois et le même clone est
 *      réutilisé pour tous les exhibits. Sinon : la promesse résout `null`
 *      et l'exhibit garde son rendu procédural.
 *   3. `GLTFLoader` est importé de `three/examples/jsm` : aucun npm install
 *      supplémentaire, aucune dépendance externe.
 *
 * Voir `CREDITS.md` §5 "Assets 3D" pour la liste des slugs attendus.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const cache = new Map();   // slug → Promise<THREE.Object3D | null>

/**
 * Tente de charger un asset, renvoie null si 404 / absence réseau.
 * Ne log jamais d'erreur pour un 404 : c'est un cas nominal (asset non fourni).
 */
export function loadOptionalTjsAsset(slug, { onProgress } = {}) {
  if (cache.has(slug)) return cache.get(slug);

  const url = `${import.meta.env.BASE_URL || './'}assets/tjs/${slug}/scene.glb`;
  const promise = new Promise((resolve) => {
    // Vérifie d'abord l'existence via HEAD pour éviter les 404 bruyants.
    fetch(url, { method: 'HEAD' })
      .then((res) => {
        if (!res.ok) {
          resolve(null);
          return;
        }
        loader.load(
          url,
          (gltf) => {
            const root = gltf.scene || gltf.scenes?.[0];
            if (!root) {
              resolve(null);
              return;
            }
            // Prépare le prototype : centré, échelle unitaire, matériaux PBR.
            root.traverse((obj) => {
              if (obj.isMesh) {
                obj.castShadow = false;
                obj.receiveShadow = false;
              }
            });
            resolve(root);
          },
          onProgress,
          () => resolve(null),
        );
      })
      .catch(() => resolve(null));
  });

  cache.set(slug, promise);
  return promise;
}

/**
 * Clone sûr d'un asset pour l'insérer dans la scène.
 * Partage les géométries/textures pour garder l'empreinte mémoire au plancher.
 */
export function cloneTjsAsset(prototype) {
  if (!prototype) return null;
  return prototype.clone(true);
}

/**
 * Utilitaire : positionne/scale un asset dans une sphère unitaire centrée
 * en (0, size/2, 0) → pratique pour poser un .glb sur un socle du musée.
 */
export function normalizeForPedestal(root, { height = 2, pedestalY = 0.65 } = {}) {
  if (!root) return;
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = height / maxDim;
  root.scale.setScalar(scale);
  const center = new THREE.Vector3();
  box.getCenter(center);
  root.position.sub(center.multiplyScalar(scale));
  root.position.y += pedestalY + (size.y * scale) / 2;
}
