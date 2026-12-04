# camera-transitions.md

## Easing
```js
export const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
```

## Positions des points de spline
Calculées depuis `data/exhibits.js` : chaque exhibit possède un champ `cameraAnchor` (Vector3-like). La spline passe **légèrement en recul** de l'œuvre (ex. `{ x: pos.x, y: 1.6, z: pos.z - 4 }`), orientée vers `exhibit.group.position`.

## Pattern d'interpolation sans allocation
```js
const _from = new THREE.Vector3();
const _to = new THREE.Vector3();
const _lookFrom = new THREE.Vector3();
const _lookTo = new THREE.Vector3();

function startTransition(fromIndex, toIndex) {
  _from.copy(positions[fromIndex]);
  _to.copy(positions[toIndex]);
  _lookFrom.copy(targets[fromIndex]);
  _lookTo.copy(targets[toIndex]);
  t = 0;
}

function tick(dt) {
  if (t >= 1) return;
  t = Math.min(1, t + dt / duration);
  const k = easeInOutCubic(t);
  camera.position.lerpVectors(_from, _to, k);
  tmpLook.lerpVectors(_lookFrom, _lookTo, k);
  camera.lookAt(tmpLook);
}
```

## Mode Visite Guidée
Bouton Play/Pause qui lance `goTo(current + 1)` toutes les 9s (durée transition 1.5s + pause 7.5s). Interrompu par toute interaction utilisateur (clavier, souris, inspection).

## Reduced motion
```js
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
duration = prefersReducedMotion ? 0.25 : 1.2;
const ease = prefersReducedMotion ? (t) => t : easeInOutCubic;
```
