# Assets 3D open-source — threejsassets.com

Ce dossier reçoit les modèles .glb / .gltf téléchargés depuis
[https://threejsassets.com/](https://threejsassets.com/).

## Convention de nommage

Chaque asset est rangé dans son propre sous-dossier portant son slug :

```
public/assets/tjs/
├── rocket/            ← slug "rocket"
│   └── scene.glb      ← fichier chargé
├── evtol/
│   └── scene.glb
└── satellite/
    └── scene.glb
```

Le musée tente de charger ces assets via `loadOptionalTjsAsset(slug)` dans
`src/world/TjsAssetLoader.js`. Si le fichier n'existe pas, un **fallback
procédural** est utilisé automatiquement — aucun crash, aucun log d'erreur.

## Slugs pris en compte

| Slug | Exhibit associé | Fichier attendu |
|------|-----------------|-----------------|
| `rocket` | Mobile, connectivité, spatial réutilisable | `rocket/scene.glb` |
| `evtol` | Mobilité aérienne autonome | `evtol/scene.glb` |

De nouveaux slugs peuvent être ajoutés en adaptant l'exhibit correspondant.

## Licence

Tous les assets déposés ici **doivent** être compatibles open-source
(CC-BY, CC0, MIT, ou équivalent). Mentionnez-les dans `CREDITS.md` §5.
