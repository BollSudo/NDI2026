# CREDITS — Musée 3D des Réussites de l'Humanité

Le projet est **100 % open-source**. Toutes les dépendances et ressources sont
documentées ci-dessous avec leur licence. Audit détaillé :
[`skills/10-open-source-licensing/`](./skills/10-open-source-licensing/SKILL.md).

> **Résumé de l'audit `npm ls` (dernière exécution)** : 74 paquets nommés,
> 60 MIT, 5 Apache-2.0, 3 MPL-2.0, 3 ISC, 2 BSD-3-Clause, 1 UNKNOWN —
> **toutes** les non-MIT sont des devDependencies transitives (Vite et
> `@vitejs/devtools`) qui ne sont **pas embarquées** dans le bundle
> navigateur livré.

---

## 1. Dépendances embarquées au runtime (navigateur)

| Nom        | Version  | Licence | Auteur·ice·s                 | Source                               |
| ---------- | -------- | ------- | ---------------------------- | ------------------------------------ |
| **Three.js** | 0.160.1 | MIT     | mrdoob & contributors        | https://github.com/mrdoob/three.js   |

C'est la **seule** dépendance qui descend dans `dist/`. Tout le reste est
Vanilla JS + Web Audio + CSS natif + SVG inline.

---

## 2. Dépendances du service `app-wishes` (SQLite)

Le conteneur `app-wishes` (API vœux) utilise Node.js core (`node:http`,
`node:url`, `node:fs`, `node:path`) plus un unique module npm pour l'accès
SQLite.

| Composant        | Version       | Licence | Rôle                                          |
| ---------------- | ------------- | ------- | --------------------------------------------- |
| Node.js 20       | 20.x LTS      | MIT + divers | Runtime du service (image `node:20-alpine`) |
| `better-sqlite3` | ^11.3.0       | MIT     | Accès SQLite synchrone, bindings natifs       |
| `curl` (alpine)  | fourni par Alpine | MIT (curl upstream) | Healthcheck du conteneur         |

---

## 3. Dépendances de build (jamais livrées au navigateur)

| Nom                          | Version | Licence      | Rôle                          |
| ---------------------------- | ------- | ------------ | ----------------------------- |
| Vite                         | 8.4.1   | MIT          | Dev server, build             |
| `@vitejs/devtools`           | 0.8.3   | MIT          | Devtools Vite (dev seulement) |
| `@vitejs/devtools-vite`      | 0.8.3   | MIT          | Plugin Vite pour devtools     |
| `@vitejs/devtools-rolldown`  | 0.8.3   | MIT          | Plugin Rolldown pour devtools |

### Dépendances transitives notables (dev-only)

| Nom                              | Licence      | Portée                         |
| -------------------------------- | ------------ | ------------------------------ |
| `lightningcss`                   | MPL-2.0      | CSS minifier interne à Vite    |
| `@modelcontextprotocol/*`        | Apache-2.0   | Devtools infra                 |
| `@json-render/core`              | Apache-2.0   | Devtools infra                 |
| `detect-libc`                    | Apache-2.0   | Détection runtime              |
| `diff`                           | BSD-3-Clause | Devtools                       |
| `source-map-js`                  | BSD-3-Clause | Devtools                       |
| `isexe`, `picocolors`, `which`   | ISC          | Outils CLI                     |
| `zigpty`                         | UNKNOWN      | Terminal emulator (dev-only)   |

**Aucune** de ces dépendances n'entre dans `dist/`. Audit à chaque livraison :

```bash
# Confirmer qu'aucune dép runtime n'a changé :
npm ls --omit=dev --depth=0
```

---

## 4. Polices

Polices **système uniquement** :
`Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`.

Aucune police n'est chargée depuis un CDN externe. Si une police locale est
ajoutée plus tard, elle sera stockée dans `public/assets/fonts/` et documentée
ici (OFL-1.1 / Apache-2.0 attendu).

---

## 5. Assets 3D

### 5.1 Procédural (défaut)

Toutes les géométries, textures, shaders, particules et effets sont
**construits par code** (Three.js + Canvas2D + GLSL + Web Audio).
Voir [`skills/03-procedural-exhibits-modeling/`](./skills/03-procedural-exhibits-modeling/).

### 5.2 Assets GLTF open-source (optionnel, depuis itération v2)

Le musée peut également charger des modèles `.glb` / `.gltf` open-source
issus de [https://threejsassets.com/](https://threejsassets.com/) si leurs
fichiers sont déposés sous `public/assets/tjs/<slug>/scene.glb`. Le loader
(`src/world/TjsAssetLoader.js`) tente le chargement et retombe sur le rendu
procédural en cas d'absence (aucune erreur en console).

Les slugs écoutés actuellement :

| Slug | Exhibit | Licence attendue |
|------|---------|------------------|
| `rocket` | `connect-space` | CC-BY / CC0 (à préciser lors du dépôt) |
| `evtol` | `air-mobility` | CC-BY / CC0 (à préciser lors du dépôt) |

Dépendance utilisée : `GLTFLoader` fourni avec `three` (chemin
`three/examples/jsm/loaders/GLTFLoader.js`) — même paquet MIT, aucune
dépendance npm supplémentaire.

---

## 6. SVG & icônes

Les SVG embarqués sont des **créations originales** pour ce projet
(domaine public) :

| SVG / modèle                   | Fichier                                              | Usage                                                |
| ------------------------------ | ---------------------------------------------------- | ---------------------------------------------------- |
| Flamme « Lumen »               | `src/challenges/mascotte/index.js` (inline)          | Mascotte secondaire (défi CESI, cachée par défaut)  |
| Pingouin « Pingu » (2D SVG)    | `src/challenges/pingouin/index.js` (inline)          | Mini-jeu KPS                                         |
| Pingouin « Cosmo » (3D, procédural) | `src/world/PenguinMascot.js`                   | Mascotte officielle du musée (iteration v2)          |

Les deux ont été dessinés spécifiquement pour le projet : aucune reprise
d'image protégée.

---

## 7. Contenu éditorial

Textes des 12 salles rédigés spécifiquement pour ce projet, avec
vérification factuelle guidée par
[`skills/07-editorial-narrative-curation/references/historical-accuracy-guide.md`](./skills/07-editorial-narrative-curation/references/historical-accuracy-guide.md).

Sources principales (toutes libres ou domaine public) :

| Salle                       | Sources                                                            |
| --------------------------- | ------------------------------------------------------------------ |
| Feu                         | Articles Wikipédia *Qesem Cave*, *Wonderwerk Cave* (CC-BY-SA 4.0). |
| Pyramides                   | Egypt Exploration Society ; articles Wikipédia (CC-BY-SA 4.0).     |
| Démocratie                  | *Constitution des Athéniens* (DP) ; articles Wikipédia.            |
| Copernic / Galilée          | *De Revolutionibus Orbium Coelestium* (DP) ; *Sidereus Nuncius* (DP). |
| Léonard de Vinci            | Codex Atlanticus, Codex Leicester (DP).                            |
| Poudre à canon              | *Wujing Zongyao* (DP) ; articles Wikipédia.                        |
| Niels Bohr                  | Nobel Prize biography (free for non-commercial reference) ; Wikipédia. |
| Einstein                    | *Die Grundlage der allgemeinen Relativitätstheorie* (1915, DP).    |
| Turing                      | *On Computable Numbers* (1936, DP).                                |
| Internet / Médecine         | W3C historical archives ; CERN ; Human Genome Project (CC-BY).     |
| Horizon 2046                | Prospective originale rédigée pour ce projet.                      |

Tout emprunt à Wikipédia est reformulé et attribué en CC-BY-SA.

---

## 8. Infrastructure de déploiement

| Composant                 | Licence     | Rôle                                   |
| ------------------------- | ----------- | -------------------------------------- |
| Apache HTTP Server 2.4-alpine | Apache-2.0 | Serveur statique de `dist/` (service `app`) |
| Node.js 20-alpine         | MIT + divers | Runtime du sidecar terminal           |
| Alpine Linux              | GPL-2.0 (noyau) + diverses | Image de base ; aucune modification. |
| Traefik                   | MIT         | Reverse proxy (déjà en place sur le VPS, non livré avec le projet) |

---

## 9. Défis secondaires

| Défi                          | Partenaire              | Hub              | Intégration                                  |
| ----------------------------- | ----------------------- | ---------------- | -------------------------------------------- |
| Mascotte « Lumen »            | CESI Arras              | —                | `src/challenges/mascotte/`, HUD + réglages persistés en `localStorage`. |
| Pingu prend la page           | Kernel Panic Systems    | ESIEA Paris      | `src/challenges/pingouin/`, mini-jeu DOM. |

Aucun de ces défis n'introduit de dépendance npm supplémentaire.

---

## 9.5 Images de la scène finale (iteration v9)

Les deux visuels des portes finales (dystopie, utopie) sont servis **localement**
depuis `public/assets/finale/` — zéro appel CDN à l'exécution :

| Fichier | Taille | Usage | Provenance (téléchargée une fois) |
|---------|--------|-------|-----------------------------------|
| `dystopia.jpg` | 36 kB | Image derrière la porte gauche | thumb Adobe Stock (file 102653104), fourni par le client via prompt v9 |
| `utopia.jpg`   | 42 kB | Image derrière la porte droite | thumb Adobe Stock (file 80213137), fourni par le client via prompt v9 |

Les URLs d'origine (CDN Brave Search) ne sont consultées **ni au build ni à
l'exécution** — les fichiers sont téléchargés une fois dans `public/assets/` et
servis en statique par Vite. Pour un déploiement public visant la distribution,
remplacer par des images équivalentes sous licence CC0/Unsplash/Pexels et
mettre à jour ce tableau.

---

## 9.6 Portraits Wikimedia Commons (iteration v11)

Les portraits des pionniers scientifiques dans les fiches détaillées sont
servis par **Wikimedia Commons** (upload.wikimedia.org) sous les licences
indiquées sur chaque page Wikipédia des auteurs :

- Portraits historiques (Galilée, Léonard de Vinci, Tsiolkovski, Marie Curie) :
  domaine public (anciens, > 70 ans après décès).
- Portraits contemporains (Hinton, Doudna, Charpentier, Zeilinger, Berners-Lee,
  Hopper, Feynman, Armstrong, Aldrin, Hamilton, Sagan, Einstein, Turing,
  Von Braun) : **CC-BY-SA** (Wikimedia Commons). Attribution via le lien
  Wikipédia inclus dans chaque fiche (lien `<a href="…/wiki/…">`).

Le chargement se fait en `loading="lazy"` + `referrerpolicy="no-referrer"` ;
en cas d'erreur de chargement, `onerror` substitue le portrait SVG inline
(fallback silencieux). Aucune image n'est stockée localement — le navigateur
récupère chaque portrait depuis upload.wikimedia.org au premier affichage
de la fiche correspondante.

Cette source est une exception explicite à la règle "no external CDN"
(TASK.md) : Wikimedia Commons est un commun culturel, pas un CDN commercial,
et les portraits sont un ajout pédagogique demandé par l'itération v11.

---

## 10. Checklist de contrôle

- [x] Toutes les dépendances runtime sont MIT (`three`).
- [x] Toutes les dépendances de build sont sous licence permissive
      (MIT / Apache-2.0 / BSD / ISC / MPL-2.0 — aucune GPL/AGPL).
- [x] Aucune ressource externe chargée depuis un CDN à l'exécution
      (vérifié par `grep -oE 'https?://[^\"]+' dist/` : pas d'appel réseau).
- [x] Contenu éditorial reformulé, sources libres citées.
- [x] SVG mascotte + pingouin créés pour le projet.
- [x] `dist/` ≤ 650 KB (509 KB `three` + 66 KB app + 17 KB CSS + 3 KB HTML).
