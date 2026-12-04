# exhibits-blueprints.md — Recette géométrique par salle

Pour chaque salle : silhouette, mouvement principal, lumière signature, piège à éviter.

## 0. Intro — Portail « Mémoire 2046 »
- **Silhouette** : anneau (`TorusGeometry` 1.5, 0.15, 24, 64) vertical.
- **Mouvement** : rotation lente sur Y + shader `memoryGlitchShader` sur un disque interne.
- **Particules** : `Points` 400 particules, descente lente avec jitter sin.
- **Lumière** : `PointLight(#9fc5ff)` au centre de l'anneau, intensité 1.2.

## 1. Feu
- **Silhouette** : couronne de pierres (`DodecahedronGeometry(0.4)` × 6, sur un cercle de rayon 0.8).
- **Mouvement** : shader `fireShader` sur un plan incliné face caméra + particules d'étincelles qui montent.
- **Lumière** : `PointLight(#ff8a3b)` intensité modulée par `sin(t * 6) * 0.15 + 1.0`.
- **Piège** : ne pas utiliser un `Sprite` figé ; le feu doit être animé.

## 2. Pyramides
- **Silhouette** : pyramide à 4 étages, chaque étage = `BoxGeometry` scalé décroissant.
- **Mouvement** : lent lever de voile → ciel étoilé (`Points` 300 étoiles) qui pivote au-dessus.
- **Lumière** : `SpotLight(#f6c66b)` zénithal + rim froid à l'arrière.
- **Piège** : éviter la texture "Toy Story". Appliquer une `CanvasTexture` bruit beige.

## 3. Démocratie
- **Silhouette** : demi-cercle de **7 colonnes doriques** (`CylinderGeometry` cannelée) + balance stylisée au centre.
- **Mouvement** : balance qui oscille doucement (rotation Z `sin(t * 0.8) * 0.2`).
- **Lumière** : `SpotLight` doux au-dessus de la balance.

## 4. Cosmos (Galilée)
- **Silhouette** : soleil émissif + 4 orbites (`TorusGeometry`), 4 planètes `SphereGeometry` tournant à des vitesses différentes.
- **Mouvement** : chaque planète `θ += dt * speed`, paramètres déterministes.
- **Lumière** : `PointLight` central émissif (intensité 2.0), aucune lumière ambiante additionnelle.
- **Piège** : ne pas rendre les orbites plates — incliner chaque anneau d'un petit angle.

## 5. De Vinci — Ingénierie
- **Silhouette** : vis aérienne (hélicoïde) + engrenage secondaire + homme de Vitruve en wireframe.
- **Mouvement** : vis tourne sur Y (0.4 rad/s), engrenage sur Z (–0.3 rad/s), Vitruve pulse en opacité.
- **Lumière** : warm key + léger flicker de bougie (intensité modulée).

## 6. Poudre à canon
- **Silhouette** : sphère émissive (chambre de réaction) + cône (fusée) décalé.
- **Mouvement** : impulsion toutes les 3s → particules dorées éjectées ; la fusée "avance" légèrement à chaque impulsion (reset après 5 pulses).
- **Lumière** : flash court (`PointLight` intensité 3 pendant 0.1s) à chaque impulsion.
- **Piège** : attention épilepsie — flash **jamais** > 3 Hz ; neutraliser avec `prefers-reduced-motion`.

## 7. Atome (Bohr)
- **Silhouette** : noyau `IcosahedronGeometry(0.4)` + 3 orbitales (`TorusGeometry`) orientées différemment.
- **Mouvement** : électrons = petites spheres qui parcourent chaque orbitale (paramétrisation `cos`/`sin`), saut quantique = téléportation entre 2 orbitales toutes les 4s avec flash photon.
- **Lumière** : `PointLight(#7ed8ff)` au noyau.

## 8. Relativité (Einstein)
- **Silhouette** : plan maillé (`PlaneGeometry(6, 6, 64, 64)`) déformé par le shader `spacetimeShader`, puits central occupé par une `SphereGeometry` lourde émissive.
- **Mouvement** : rotation lente du plan + rayons lumineux courbés (segments animés).
- **Lumière** : clé bleue froide + rim rose magenta.

## 9. Turing
- **Silhouette** : long ruban (`PlaneGeometry(6, 0.6)`) horizontal découpé en cases, symboles `0`/`1` affichés via texture canvas mise à jour tous les 0.3s.
- **Mouvement** : tête de lecture (`BoxGeometry` 0.3³) qui glisse le long du ruban.
- **Lumière** : tube vert digital dessous du ruban.

## 10. Internet & Médecine
- **Silhouette** : globe wireframe (`SphereGeometry` wire) + double hélice ADN qui l'enlace.
- **Mouvement** : lignes de connexion `LineSegments` qui s'allument/s'éteignent entre nœuds (buffer attribute `opacity` par vertex, maj dans update).
- **Lumière** : bleu cyan + reflets verts (ADN).

## 11. Horizon 2046
- **Silhouette** : grand arbre stylisé (tronc = `CylinderGeometry` conique, feuillage = `Points` 800 particules).
- **Mouvement** : particules se "fixent" en constellation quand la salle devient active (interpolation vers positions cibles).
- **Interaction** : zone cliquable "Laisser un vœu" → ouvre `FutureWallUI` ; chaque vœu enregistré ajoute une particule dorée persistante.
- **Lumière** : brume dorée + rim vert tendre.
