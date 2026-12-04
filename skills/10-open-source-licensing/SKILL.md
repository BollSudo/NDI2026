# 10 — Licences open-source & `CREDITS.md`

## Objectif
Garantir que **100 %** des dépendances et ressources utilisées sont sous une licence **libre compatible**, et produire un `CREDITS.md` exhaustif.

## Quand l'utiliser
Phase 1 (à chaque `npm install`) et Phase 6 (audit final avant livraison).

## Licences acceptées
| Licence             | Ok ?  | Notes                                                       |
| ------------------- | ----- | ----------------------------------------------------------- |
| **MIT**             | ✅    | Idéal.                                                      |
| **Apache-2.0**      | ✅    | Préserver le fichier `NOTICE` s'il existe.                  |
| **BSD-2 / BSD-3**   | ✅    | Préserver la mention copyright.                             |
| **ISC**             | ✅    | Équivalent MIT.                                             |
| **CC0 / Unlicense** | ✅    | Idéal pour assets.                                          |
| **CC-BY-4.0**       | ✅    | Attribution obligatoire dans `CREDITS.md`.                  |
| **CC-BY-SA-4.0**    | ⚠️    | Copyleft : à n'utiliser que pour contenu textuel, pas le code. |
| **GPL / AGPL**      | ❌    | Contaminerait le projet.                                    |
| **Freeware / propriétaire** | ❌ | Interdit — même gratuit, pas libre.                    |

## Checklist
- [ ] `npm ls --depth=0` : chaque dépendance directe a une licence connue acceptée.
- [ ] `node_modules/*/LICENSE` ou `package.json` field `license` : vérifié pour chaque dépendance directe.
- [ ] `CREDITS.md` liste **chaque** dépendance (code **et** assets) avec : nom, version, licence, auteur, lien upstream.
- [ ] Toutes les polices utilisées sont OFL / Apache-2.0 / MIT (ex. Inter = SIL OFL 1.1).
- [ ] Aucun CDN tiers n'est appelé par `index.html` ou le build (vérifier `grep -r "https://" dist/`).

## Gabarit `CREDITS.md`
```markdown
# CREDITS — Musée 3D des Réussites de l'Humanité

Le projet est **100 % open-source**. Toutes les dépendances et ressources sont
listées ci-dessous avec leur licence.

## Dépendances logicielles

| Nom      | Version | Licence     | Auteur(s)                         | Source                          |
| -------- | ------- | ----------- | --------------------------------- | ------------------------------- |
| Three.js | 0.160.x | MIT         | mrdoob & contributors             | https://github.com/mrdoob/three.js |
| Vite     | 5.x     | MIT         | Evan You & contributors           | https://github.com/vitejs/vite  |

## Polices

| Famille | Licence  | Source                                            |
| ------- | -------- | ------------------------------------------------- |
| Inter   | OFL-1.1  | https://rsms.me/inter/                            |

## Contenu éditorial

Les textes des 12 salles s'appuient sur des sources encyclopédiques libres,
principalement Wikipédia (CC-BY-SA). Références détaillées par salle :
…

## Infrastructure

- Apache HTTP Server 2.4-alpine (Apache-2.0)
- Node.js 20-alpine (MIT + divers — build only)
```

## Références
- [`references/allowed-licenses-checklist.md`](./references/allowed-licenses-checklist.md)
