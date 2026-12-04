# NDI 2026 — Musée 3D des Réussites de l'Humanité

Application web One-Page pour la **20ᵉ édition de la Nuit de l'Info** (3 → 4 décembre 2026).
Un musée 3D temps réel qui retrace les grandes ruptures scientifiques de l'Humanité et
ouvre un pont vers l'horizon 2046.

---

## 1. Stack

| Couche        | Technologie                                           |
| ------------- | ----------------------------------------------------- |
| Build         | **Vite**                                              |
| Langage       | **JavaScript Vanilla** (ES Modules, HTML5, CSS3)      |
| 3D            | **Three.js** (`three`)                                |
| Audio         | **Web Audio API** (procédural, aucun fichier externe) |
| Accessibilité | ARIA + clavier complet + `prefers-reduced-motion`     |

> Aucun framework UI autorisé (React, Vue, Svelte, Angular interdits).
> 100 % open-source / libre de droits (MIT, Apache-2.0, CC0).

---

## 2. Démarrage rapide

```bash
npm install
npm run dev       # dev server Vite (musée WebGL)
npm run build     # build de production
npm run preview   # preview du build
```

---

## 3. Arborescence (cible)

```
/
├── index.html                  # Point d'entrée (canvas + HUD + fallback accessible)
├── package.json                # vite, three
├── vite.config.js
├── CREDITS.md                  # Licences
├── public/assets/              # Assets locaux (polices CC0, etc.)
└── src/
    ├── main.js                 # Bootstrap, détection WebGL, bindings
    ├── styles/
    │   ├── main.css
    │   ├── hud.css
    │   └── accessibility.css
    ├── data/
    │   └── exhibits.js         # Contenu éditorial des 12 étapes
    ├── core/
    │   ├── SceneManager.js
    │   ├── StateStore.js
    │   ├── CameraRig.js
    │   └── InteractionManager.js
    ├── world/
    │   ├── MuseumGallery.js
    │   ├── EnvironmentFX.js
    │   └── exhibits/           # Un module ES par œuvre (voir TASK.md §3)
    ├── shaders/                # fire, spacetime, memory-fade
    ├── audio/
    │   └── AmbienceSynth.js
    ├── ui/
    │   ├── TimelineUI.js
    │   ├── ExhibitPanelUI.js
    │   ├── ControlsUI.js
    │   └── FutureWallUI.js
    └── challenges/
        └── [nom_du_defis]/     # Un dossier par défi secondaire (voir defis/)
            └── index.js        # export init(appContext) / dispose()
```

---

## 4. Documentation du projet

| Fichier                   | Rôle                                                                       |
| ------------------------- | -------------------------------------------------------------------------- |
| [`TASK.md`](./TASK.md)     | Cahier des charges complet (vision, contraintes, parcours, DoD).           |
| [`AGENTS.md`](./AGENTS.md) | Instructions à destination de l'agent IA : règles, workflow, skills.       |
| [`defis/`](./defis/)       | Un fichier `.md` par défi (sujet principal + défis partenaires).           |
| `CREDITS.md`              | Licences de toutes les bibliothèques et ressources (à générer en phase 6). |

---

## 5. Guide de test (jury)

### 5.1. Lancement

```bash
npm install
npm run build
npm run preview        # app musée WebGL, http://localhost:4173
```

### 5.2. Parcours principal (navigateur)

1. Ouvrir l'URL de `preview` dans un navigateur récent.
2. **Clavier seul** : `Tab`, `Enter`, `←`, `→`, `Esc`, `Home`, `End`.
3. **Frise chronologique** (en bas) : saut direct à chaque salle 0 → 11.
4. **Raccourcis** : `I` inspection, `G` visite guidée, `M` audio, `H` masquer
   le panneau, `R` mode lecture.
5. **Mode Lecture** (bouton `¶` ou `R`) : parcours complet sans WebGL, imprimable.
6. Vérifier 60 FPS stable et **zéro erreur console**.

### 5.3. Défi *Mascotte Lumen* (CESI Arras)

1. Au premier chargement, **Lumen** apparaît en bas à gauche (flamme animée).
2. Elle parle **automatiquement** dans 5 situations :
   - À l'ouverture (bienvenue + raccourcis).
   - 30 s d'inactivité sur une salle.
   - Arrivée sur la salle 6 (remarque éthique).
   - Arrivée sur la salle 11 (bouton **Ouvrir le mur des vœux**).
   - Passage en mode lecture.
3. **Cliquer** sur Lumen ouvre les réglages :
   - Curseur **intrusion** 0 → 3 (silencieuse / discrète / normale / bavarde).
   - Toggle **mode Clippy** (bonus démo — mascotte insistante).
   - Boutons **Masquer** / **Réinitialiser**.
4. **Recharger la page** → les choix sont conservés (`localStorage`).
5. Rappel : bouton **Défis** → *Réglages Lumen* pour la faire revenir si masquée.
6. Vérification A11Y : utilisable au clavier, bulle en `aria-live=polite`,
   `prefers-reduced-motion` désactive les animations.

### 5.4. Défi *Pingu prend la page* (KPS / ESIEA)

1. Cliquer sur le bouton **Défis** en haut à droite → *Jouer à Pingu*.
2. Le mini-jeu détourne **vraiment** les balises HTML :
   - `<p>`, `<ul>`, `<section>`, `<nav>`, `<footer>` → **plateformes**.
   - `<aside>` → **murs**.
   - `<span>` → **hazards** (dégât).
   - `<button>` → **tokens** à collecter (4 au total).
   - `<h3>` → **objectif final** « ★ HORIZON 2046 ★ ».
3. Commandes : `←` `→` déplacement, `Space` ou `↑` saut, `R` reset, `Esc` quitter.
4. Objectif : 4/4 tokens + atteindre l'Horizon 2046 avec 3 vies.

### 5.5. Accessibilité globale

- `prefers-reduced-motion: reduce` (DevTools → Rendering) : plus de mouvement
  rapide, pas de flash, les 12 œuvres restent reconnaissables.
- WebGL désactivé (DevTools → Rendering → `WebGL: disabled`) : page bascule
  automatiquement en **Mode Lecture** sans erreur.

---

## 6. Défis intégrés

Voir [`defis/README.md`](./defis/README.md) pour la liste complète et le point d'intégration de chaque défi.

Chaque défi listé dans `defis/[nom].md` est implémenté dans `src/challenges/[nom]/index.js`,
testé sans erreur console, et crédité dans `CREDITS.md`.

---

## 7. Déploiement (Docker + Traefik)

L'application est **dockerisée** et prévue pour être servie derrière un
**reverse proxy Traefik** déjà en place sur le VPS (réseau externe
`traefik_external`, cert resolver `cloudflare`).

### 7.1. Fichiers

| Fichier                                  | Rôle                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------- |
| [`docker/app/Dockerfile`](./docker/app/Dockerfile) | Build multi-stage : `node:20-alpine` → `npm run build` → `httpd:2.4-alpine` sert `dist/`. |
| [`docker-compose.yml`](./docker-compose.yml)       | Service `app`, labels Traefik (TLS, HSTS, XSS, nosniff), healthcheck `curl`, limites CPU/RAM. |
| [`.env.example`](./.env.example)         | Variables à copier dans `.env` : `APP_NAME`, `DOMAIN_NAME`.           |

### 7.2. Variables d'environnement

Copier `.env.example` en `.env` à la racine, puis renseigner :

```env
APP_NAME=ndi2026
DOMAIN_NAME=ndi2026.example.com
```

> `.env` est ignoré par git. Chaque VPS a ses propres valeurs.

### 7.3. Pré-requis sur le VPS

- Docker + Docker Compose v2.
- Un conteneur **Traefik** déjà lancé, attaché au réseau Docker externe
  nommé `traefik_external`, avec un cert resolver `cloudflare` configuré.

Créer le réseau s'il n'existe pas encore sur l'hôte :

```bash
docker network create traefik_external
```

### 7.4. Build & run

```bash
# Build + up en détaché
docker compose up -d --build

# Suivre les logs
docker compose logs -f app

# Vérifier l'état (healthcheck inclus)
docker compose ps

# Arrêt / nettoyage
docker compose down
```

Le conteneur se résume à :

- **Apache httpd 2.4 alpine** servant le `dist/` produit par Vite.
- Pas de volume persistant : les données utilisateur (`localStorage` pour le
  mur « 2046 », préférences mascotte, etc.) restent côté client.
- Healthcheck : `curl -f http://localhost:80/` toutes les 10 s.
- Limites par défaut : `0.2 CPU`, `64 Mo` réservés, `128 Mo` plafond.

### 7.5. Service `app-wishes` (SQLite)

Conteneur Node 20 + `better-sqlite3`, labellisé Traefik avec le préfixe
`/api/wishes` (priorité haute), même host que `app`, volume Docker
`wishes_data` monté sur `/data` pour la persistance. Voir
[`iterations/iterationv17.done.md`](./iterations/iterationv17.done.md).
