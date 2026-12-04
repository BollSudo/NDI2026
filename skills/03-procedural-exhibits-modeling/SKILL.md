# 03 — Modélisation procédurale des 12 installations

## Objectif
Construire chaque œuvre **par code**, dans un module ES isolé, avec une **interface uniforme**. Zéro asset externe.

## Interface obligatoire
Chaque module de `src/world/exhibits/*.js` exporte **une factory** :

```js
import * as THREE from 'three';

export function createExhibit(context) {
  const group = new THREE.Group();
  // … construction procédurale (géométries, matériaux, lumières attachées au groupe)

  const disposables = [];   // géométries, matériaux, textures à libérer

  return {
    group,
    update(elapsedTime, deltaTime, isActive) {
      // Animation. Pas d'allocation. Guard `isActive` pour les effets coûteux.
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
      group.clear();
    },
  };
}
```

`context` fournit au besoin : `{ store, scene, assets }` (utilisé pour s'inscrire aux événements d'état, pas pour ajouter au scene graph — c'est le rôle du caller).

## Règles non négociables
- **Aucune allocation** dans `update()`.
- **Toujours** pousser les géométries/matériaux/textures custom dans `disposables`.
- Positionner l'œuvre **centrée sur l'origine** du `group` ; c'est `MuseumGallery` qui place le groupe à la coordonnée `z` de la salle.
- L'œuvre doit tenir dans un cube d'environ `4 × 4 × 4` unités au-dessus du socle.
- **Silhouette forte** : l'œuvre doit être reconnaissable même à faible luminosité.
- Animation **continue mais sobre** : rotation lente, pulse léger, mouvement de particules ; pas de flash agressif (respect `prefers-reduced-motion` si fourni par le `store`).

## Checklist par exhibit
- [ ] Factory exportée en `createXxxExhibit` (nom explicite).
- [ ] Positionnement centré, hauteur ancrée sur `y = 0` (socle).
- [ ] Au moins **un mouvement animé** dans `update()`.
- [ ] Textures procédurales via `CanvasTexture` si nécessaire (voir refs).
- [ ] `dispose()` testé : rechargement de la salle ne fuit pas de mémoire.
- [ ] Vérifier le rendu en lumière basse : silhouette toujours visible.

## Références
- [`references/exhibits-blueprints.md`](./references/exhibits-blueprints.md) — recette géométrique par salle.
- [`references/procedural-textures.md`](./references/procedural-textures.md) — recettes de textures canvas.
