# raycasting-hotspots.md

## Raycasting sans allocation
```js
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const _hits = [];

function onPointerMove(e) {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

function pick(scene) {
  raycaster.setFromCamera(mouse, camera);
  _hits.length = 0;
  raycaster.intersectObjects(pickables, true, _hits);  // pickables = array pré-filtrée
  return _hits[0] || null;
}
```

## Pickables
Au lieu de ray-caster toute la scène, maintenir un tableau `pickables` qui contient uniquement :
- Le `group` de chaque exhibit (recursive = `true`).
- Les meshes de hotspots quand une inspection est active.

## Curseur contextuel
```js
canvas.style.cursor = hit ? 'pointer' : 'default';
```

## Hotspots
Un hotspot = petite `SphereGeometry(0.08)` émissive placée sur un sous-ensemble intéressant de l'œuvre (ex. le noyau de l'atome, la clé de voûte de la pyramide). Chaque hotspot porte en `userData` :
```js
sphere.userData = { kind: 'hotspot', exhibitId, title, body };
```
Un clic sur le hotspot déclenche un `store.setDetailPopover({ title, body })`.

## Mobile tap
Convertir `touchstart` → `pointerdown` avec `e.touches[0]`, désactiver `preventDefault` sauf pour les gestes de scroll sur le HUD.
