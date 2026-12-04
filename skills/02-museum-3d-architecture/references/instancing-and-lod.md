# instancing-and-lod.md

## Quand utiliser InstancedMesh
≥ 8 instances d'une même géométrie + matériau. Exemples projet :
- **Colonnes** (2 rangées × 12 = 24 instances).
- **Socles** (12 instances).
- **Lampes de plafond** (~20 instances).
- **Particules "souvenirs"** : préférer `THREE.Points` + `BufferAttribute`.

## Recette
```js
const geo = new THREE.CylinderGeometry(0.5, 0.5, 6, 16);
const mat = new THREE.MeshStandardMaterial({ color: 0xcfcfcf, roughness: 0.7 });
const columns = new THREE.InstancedMesh(geo, mat, N);

const tmp = new THREE.Object3D();                 // 1 seul temporaire réutilisé
for (let i = 0; i < N; i++) {
  tmp.position.set(xForIndex(i), 3, zForIndex(i));
  tmp.rotation.y = 0;
  tmp.updateMatrix();
  columns.setMatrixAt(i, tmp.matrix);
}
columns.instanceMatrix.needsUpdate = true;
```

## LOD simple pour exhibits lointains
Lors du parcours, seul l'exhibit actif + les 2 voisins ont besoin d'être animés. Utiliser le flag `isActive` dans `update()` :
```js
update(t, dt, isActive) {
  if (!isActive && distanceToCamera > 25) return;   // skip animation
  // …animation normale
}
```

## Pièges
- `InstancedMesh.count` peut être baissé dynamiquement pour masquer des instances (plus rapide que `visible = false`).
- Un `InstancedMesh` ne reçoit pas d'ombres portées par défaut : activer `receiveShadow = true` **sur l'objet entier**, pas par instance.
