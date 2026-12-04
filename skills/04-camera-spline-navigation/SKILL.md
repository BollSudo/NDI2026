# 04 — Caméra sur spline + inspection

## Objectif
La caméra suit une **courbe fluide** (`CatmullRomCurve3`) qui traverse les 12 salles. Deux modes :
1. **Parcours** : interpolation amortie entre deux points de la spline.
2. **Inspection** : `OrbitControls` contraints autour de l'œuvre active, avec retour fluide à la spline.

## Quand l'utiliser
Phases 2 & 3. Fichiers : `src/core/CameraRig.js`, `src/core/InteractionManager.js`.

## Règles non négociables
- **Jamais de téléportation sèche** : chaque changement de salle = interpolation d'au moins 0.9s.
- Easing cohérent : `easeInOutCubic` (`t<0.5 ? 4t³ : 1 - pow(-2t+2, 3)/2`).
- Respecter `prefers-reduced-motion` : réduire la durée à 0.25s **et** supprimer l'easing (lerp linéaire).
- En inspection, `OrbitControls` : `enablePan = false`, `minDistance` et `maxDistance` serrés (ex. 2.5 → 8).
- Désactiver le scroll de page quand le canvas a le focus (`wheel` capturé si inspection active).

## Interface CameraRig
```js
export function createCameraRig({ camera, store }) {
  const curve = new THREE.CatmullRomCurve3(exhibitPositions, false, 'catmullrom', 0.5);
  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();

  let from = 0, to = 0, t = 1, duration = 1.2;

  return {
    goTo(index) { /* lance une interpolation */ },
    update(_, dt) {
      if (t < 1) {
        t = Math.min(1, t + dt / duration);
        const k = easeInOutCubic(t);
        const u = THREE.MathUtils.lerp(from, to, k);
        curve.getPointAt(u, targetPos);
        camera.position.copy(targetPos);
        /* targetLook = position de l'exhibit courant (lerp) */
        camera.lookAt(targetLook);
      }
    },
    enterInspection(exhibit) { /* OrbitControls autour de exhibit.group.position */ },
    exitInspection() { /* retour sur spline */ },
    dispose() { /* controls.dispose() */ },
  };
}
```

## Checklist
- [ ] `curve.getPointAt(u, out)` est appelé **avec un vecteur réutilisé** (pas de `new` chaque frame).
- [ ] `OrbitControls` instanciés **à la demande**, pas au boot : économie DOM listeners.
- [ ] `store.subscribe('activeRoomIndex', (i) => rig.goTo(i))` branché depuis `main.js`.
- [ ] Molette mappée sur `goTo(current ± 1)` avec throttle 400ms.
- [ ] Flèches clavier `←` / `→` idem.
- [ ] `Escape` quitte l'inspection et débranche `OrbitControls`.

## Références
- [`references/camera-transitions.md`](./references/camera-transitions.md)
- [`references/raycasting-hotspots.md`](./references/raycasting-hotspots.md)
