# 02 — Architecture 3D du musée

## Objectif
Construire la **galerie monumentale** qui accueille les 12 installations : sol, piliers, plafond lumineux, éclairage scénographique, brouillard atmosphérique, et socles alignés le long d'une nef chronologique.

## Quand l'utiliser
Phase 2. Fichier cible : `src/world/MuseumGallery.js`.

## Règles non négociables
- **Zéro asset externe** : géométries de base (`BoxGeometry`, `PlaneGeometry`, `CylinderGeometry`) suffisent.
- Sol **non brillant à l'excès** : réflexion subtile (Lambert ou MeshStandardMaterial roughness ≥ 0.6) pour ne pas voler la vedette aux œuvres.
- Lumière ambiante **basse** (`0x101420`, intensité ≤ 0.3). La mise en scène vient des `PointLight` / `SpotLight` par socle.
- Utiliser `InstancedMesh` pour toute géométrie répétée ≥ 8 fois (colonnes, socles, lampes).
- Nef orientée le long de l'axe `+Z`, chaque socle placé à `z = index * SPACING` avec `SPACING ≈ 18`.
- `scene.fog = new THREE.Fog(…)` pour dissimuler la limite du monde et donner de la profondeur.

## Structure cible
```
MuseumGallery
├── floor            (PlaneGeometry 400×400, reçoit ombres)
├── ceiling          (PlaneGeometry inversée, auto-émissif léger)
├── columns          (InstancedMesh de CylinderGeometry, 2 rangées)
├── pedestals        (InstancedMesh de BoxGeometry, 1 par exhibit)
├── wallsBack/Front  (BoxGeometry, dissimule le bout de la nef)
└── accentLights     (SpotLight ciblés sur chaque socle)
```

## Checklist
- [ ] Le canvas occupe 100 vw × 100 vh (vérifié depuis `index.html`).
- [ ] `scene.background = new THREE.Color(…)` + `scene.fog` cohérents (même teinte).
- [ ] Au moins **3 sources de lumière** par œuvre active : key light (spot), fill (ambient), rim (back light directionnel).
- [ ] Les coordonnées `z` de chaque exhibit (dans `data/exhibits.js`) sont alignées avec le `SPACING` des socles.
- [ ] `dispose()` libère géométries + matériaux + `InstancedMesh.instanceMatrix`.
- [ ] Appeler `pedestals.setMatrixAt(i, matrix)` puis `pedestals.instanceMatrix.needsUpdate = true`.

## Références
- [`references/lighting-moods.md`](./references/lighting-moods.md)
- [`references/instancing-and-lod.md`](./references/instancing-and-lod.md)
