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

### 5.3. Défi CESI — Mascotte

**Concept.** *Cosmo Pingu*, Démiurge Cosmique, est un manchot empereur venu
du futur qui guide le visiteur à travers les 12 salles du musée. Il incarne
le fil narratif entre les ruptures scientifiques de l'Humanité et l'horizon
2046 : un compagnon de visite curieux, un peu bavard, qui commente, taquine
et ponctue le parcours sans jamais bloquer l'interaction principale.

**3+ situations déclenchantes à reproduire rapidement :**

1. **Accueil au démarrage** — Charger le site : Cosmo
   apparaît en bas à droite avec une bulle de bienvenue (« *Salut ! Je
   m'appelle Cosmo Pingu…* »).
2. **Inactivité (30 s)** — Ne rien toucher pendant 30 secondes : Cosmo
   relance le visiteur avec un message d'invitation aléatoire (+ son discret
   si l'audio est activé).
3. **Changement d'ère** — Cliquer sur n'importe quelle vignette de la frise
   chronologique (ou `←` / `→`) : Cosmo prononce un commentaire contextuel
   propre à la nouvelle salle.
4. **Fin de la quête cachée (bonus)** — Trouver et cliquer les 16 petits
   Cosmo Pingu disséminés dans les salles (compteur `n/16` du HUD) :
   Cosmo félicite le joueur et débloque le mini-jeu *Snake Pingouin*.
   *Astuce test rapide :* en console, exécuter
   `localStorage.setItem('ndi2026.quest.found', '16'); location.reload()`.

**Régler / couper l'intrusion :**

- **Bouton réglages Cosmo** (icône ⚙︎ en bas à droite de la bulle) :
  - **Son on/off** — coupe les petits sons de bulle.
  - **Niveau d'intrusion** — *Minimale* (uniquement l'accueil et la fin de
    quête), *Normale* (défaut : + changements d'ère), *Maximale* (+
    relances d'inactivité et **dérive lente de Cosmo vers le centre de
    l'écran** pour attirer l'attention).
  - **Masquer Cosmo** — case *Désactiver la mascotte* : coupe complètement
    l'intrusion (plus aucune bulle, plus aucun son).
- Les préférences sont persistées en `localStorage` (clé
  `ndi2026.mascotte.prefs`) et survivent au rechargement.
- Le média `prefers-reduced-motion: reduce` force automatiquement le niveau
  *Minimale* et désactive la dérive, même si l'utilisateur avait choisi
  *Maximale*.

**Activer le bonus (mini-jeu Snake Pingouin) :** finir la quête 16/16
(voir §5.4) ou utiliser l'astuce `localStorage` ci-dessus, puis cliquer
sur *Jouer au Snake Pingouin* dans le bandeau de félicitations (également
accessible ensuite via le bouton **Défis** en haut à droite).

### 5.4. Défi *Le pingouin prend la page !* (KPS / ESIEA)

Chasse au trésor **Cosmo Pingu** + mini-jeu **Snake Pingouin — Nuit polaire**.

1. À chaque ère (sauf l'intro et la finale), un petit **Cosmo Pingu** est
   caché dans la scène 3D. Le repérer et cliquer dessus le fait disparaître
   et incrémente le compteur **n/16** du HUD (quête persistée en `localStorage`).
2. **16/16** → un bandeau félicite le joueur et débloque le bouton *Jouer au
   Snake Pingouin*. Le jeu est aussi accessible depuis le bouton **Défis**
   (en haut à droite) une fois la quête complétée.
3. Le mini-jeu détourne **vraiment** les balises HTML du musée : les
   obstacles sont de vrais `<p>`, `<aside>`, `<blockquote>`, `<h3>`,
   `<section>` qui portent des **faits scientifiques vérifiés** sur les
   manchots (évolution, « tortue » thermique, relais parental, apnée…).
   Les entrer, c'est perdre la partie.
4. Mécanique **Snake** : le manchot empereur avance, recueille d'autres
   manchots pour allonger sa file et marquer des points. Vitesse qui
   accélère progressivement, meilleur score persisté en `localStorage`.
5. Commandes : flèches ou `ZQSD` déplacement, `Espace` pause, `R`
   recommencer (nouvelle disposition d'obstacles à chaque reset), `Échap`
   quitter.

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
