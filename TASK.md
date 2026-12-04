# TASK.md — Cahier des charges : Musée 3D des Réussites de l'Humanité

> Source de vérité fonctionnelle du projet.
> Pour les règles d'exécution côté agent IA, voir [`AGENTS.md`](./AGENTS.md).

---

## 1. Contexte & vision

- **Événement** : La Nuit de l'Info 2026 — 20ᵉ édition (3 au 4 décembre 2026).
- **Trame narrative** : À la suite d'un prompt saisi au hasard dans une IA, le
  visiteur a été projeté en 2046. Malgré des crises majeures, l'Humanité a su
  évoluer intelligemment. De retour en 2026, alors que les souvenirs du futur
  s'effacent déjà, le musée a pour mission de **préserver cette flamme**, de
  retracer les grandes avancées scientifiques et de donner envie de bâtir l'avenir.
- **Objectif émotionnel** : inspirer la foi en l'Humanité et l'envie de construire
  demain, en reliant les ruptures scientifiques historiques à l'horizon 2006–2046.
- **Cible & accessibilité** : application ouverte à toutes et tous (navigation
  clavier complète, ARIA, mode mouvement réduit, textes lisibles et contrastés).

---

## 2. Contraintes techniques strictes

- **Stack obligatoire** : Vite + **JavaScript Vanilla** (HTML5, CSS3, ES Modules).
  **Aucun framework UI** (pas de React, Vue, Svelte, Angular).
- **Moteur 3D** : **Three.js** (`three`) pour une expérience 3D temps réel plein écran.
- **Architecture** : **One-Page Application**. Le canvas WebGL occupe `100vw × 100vh`.
  Les contenus pédagogiques s'affichent dans des `<div>` / `<section>` superposés
  en HUD, synchronisés avec la salle 3D active.
- **Licences & assets** : 100 % **open-source libre de droits** (MIT, Apache-2.0, CC0).
  - **Priorité absolue au procédural** : géométries Three.js, shaders GLSL,
    particules et textures générées via `CanvasTexture` → zéro lien mort, zéro
    violation de licence, bundle léger.
  - Tout asset externe éventuel (police, `.glb` CC0, icône) est stocké localement
    dans `public/assets/` et documenté dans `CREDITS.md` avec sa licence exacte.

---

## 3. Architecture muséale & parcours chronologique

Le musée est une **galerie monumentale / nef chronologique en 3D** parcourue
le long d'une trajectoire fluide (`CatmullRomCurve3`). Chaque station dispose :

1. D'une **installation 3D interactive** (animée, cliquable/inspectable, éclairage dédié).
2. D'une **section HTML explicative** (titre, période, explication scientifique
   vulgarisée, impact sur l'Humanité, anecdote ou fait marquant).

### 3.1. Étape 0 — Introduction « Mémoire de 2046 »

- **Scène 3D** : portail lumineux entouré de fragments de données en suspension
  (effet « souvenirs qui s'effacent » via particules / shader).
- **Contenu HTML** : mise en contexte 2026 → 2046, présentation de la mission du
  musée, bouton principal **« Commencer la visite »** avec choix
  *Visite guidée* ou *Exploration libre*.

### 3.2. Les 10 salles chronologiques + pont 2006–2046

| #  | Salle / Thème                                   | Période              | Installation 3D procédurale                                                                                            | Angle éditorial & scientifique                                                                                   |
| -- | ----------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1  | **La Maîtrise du Feu**                          | ~ –400 000 ans       | Foyer de pierres, braises émissives, flamme en shader/particules, éclairage chaud vacillant (`PointLight`).            | Première technologie énergétique : cuisson, protection, vie sociale, chimie primitive.                           |
| 2  | **Les Pyramides**                               | ~ –2 600 av. J.-C.   | Pyramide à degrés / lisse en calcaire procédural, alignement astronomique (étoiles), faisceau géométrique d'élévation. | Génie civil, mathématiques appliquées, astronomie, organisation collective à grande échelle.                     |
| 3  | **La Démocratie en Grèce Antique**              | Ve siècle av. J.-C.  | Agora / hémicycle de colonnes doriques, ostraka flottants, balance symbolique en marbre/lumière.                       | Invention de la délibération collective, de la logique, de la philosophie et de la démarche rationnelle.         |
| 4  | **Copernic, Galilée & le Cosmos**               | XVIe–XVIIe s.        | Système héliocentrique animé (Soleil lumineux, orbites, lune de Jupiter), longue-vue stylisée.                         | Rupture méthodologique : l'observation et les mathématiques remplacent le dogme ; ouverture sur l'espace.        |
| 5  | **Léonard de Vinci & l'Ingénierie**             | Renaissance          | Modèles mécaniques cinétiques (vis aérienne, engrenages imbriqués, homme de Vitruve en wireframe doré).                | Convergence art / science / anatomie / ingénierie : l'imagination comme moteur d'invention.                      |
| 6  | **La Poudre à canon & la Chimie énergétique**   | IXe–XVIIe s.         | Sphère de réaction chimique / propulsion, onde de choc maîtrisée en particules dorées, transition vers la fusée.       | Technologie ambivalente : conflits humains **et** chimie / propulsion menant à l'espace ; responsabilité éthique. |
| 7  | **Niels Bohr & l'Atome**                        | 1913                 | Modèle atomique 3D : noyau vibrant, orbitales concentriques lumineuses, sauts quantiques émettant des photons.         | Infiniment petit : mécanique quantique, fondation de l'électronique moderne.                                     |
| 8  | **Einstein & la Relativité Générale**           | 1915                 | Grille espace-temps en shader déformée par un puits gravitationnel, rayons lumineux courbés (lentille gravitationnelle). | Redéfinition du temps, de l'espace et de la gravité ; indispensable au GPS et à l'astrophysique.                 |
| 9  | **Turing, Von Neumann & les Transistors**       | 1936–1950s           | Ruban de machine de Turing animé (`0`/`1`), architecture logique lumineuse, cristal de transistor stylisé.             | Formalisation du calcul universel, naissance de l'architecture informatique moderne, miniaturisation.            |
| 10 | **Ordinateurs, Réseaux, Internet & Médecine**   | 1970–2026            | Globe connecté de nœuds lumineux entrelacé avec une double hélice d'ADN / imagerie médicale holographique.             | Interconnexion planétaire du savoir, partage open-source, progrès fulgurants en santé et espérance de vie.       |
| 11 | **Épilogue : L'Horizon 2006–2046** *(Pont)*     | 2006–2046            | Salle lumineuse et végétale/solaire, fragments de mémoire qui se stabilisent en constellation ; zone « Laisser un vœu pour 2046 » (`localStorage`). | Synthèse des 20 ans de NDI, vision optimiste de 2046 : sobriété intelligente, IA éthique, collectifs engagés.    |

---

## 4. Expérience utilisateur (UX/UI)

### 4.1. Navigation multi-modes

1. **Frise chronologique interactive** (barre inférieure ou latérale) — saut
   direct à n'importe quelle salle (0 → 11).
2. **Boutons Précédent / Suivant**, **molette de souris**, **flèches clavier** (`←`, `→`).
3. **Mode Inspection** : clic sur l'œuvre 3D ou bouton « Inspecter en 3D ».
   `OrbitControls` contraints + affichage de **hotspots 3D** (points d'intérêt).
4. **Mode Visite Guidée** : défilement automatique commenté avec pause / reprise.

### 4.2. Panneau explicatif synchronisé

- Panneau HTML sobre (`glassmorphism`, contraste WCAG AA ≥ 4.5:1),
  actualisé à chaque étape.
- Bouton pour **masquer / afficher** le texte afin d'admirer la 3D en plein écran.

### 4.3. Ambiance sonore procédurale (optionnelle)

- Synthétisée via **Web Audio API** (aucun MP3).
- **Désactivée par défaut**, bouton Mute / Unmute explicite.

### 4.4. Accessibilité (exigence majeure)

- Support complet du clavier : `Tab`, `Enter`, `Escape`, `ArrowLeft`, `ArrowRight`.
- ARIA : `aria-live="polite"`, `role="region"`, labels explicites.
- Respect de `prefers-reduced-motion` (désactivation des secousses,
  ralentissement ou suppression des animations continues).
- Bouton **« Mode Lecture / Accessible »** : parcours complet sous forme de page
  éditoriale structurée **sans dépendance WebGL** (également activé en fallback
  si WebGL échoue).

---

## 5. Architecture cible du code source

```text
/
├── index.html                  # Point d'entrée (canvas + HUD + fallback accessible)
├── package.json                # vite, three
├── vite.config.js              # base relative, chunks Three.js
├── CREDITS.md                  # Licences de toutes les libs et ressources
├── public/assets/              # Assets locaux CC0 (facultatif)
└── src/
    ├── main.js                 # Bootstrap, détection WebGL, bindings état/UI
    ├── styles/
    │   ├── main.css            # Variables CSS, layout, responsive
    │   ├── hud.css             # Frise, panneau explicatif, contrôles
    │   └── accessibility.css   # Focus visible, mode lecture, reduced-motion
    ├── data/
    │   └── exhibits.js         # Données éditoriales complètes (étapes 0 à 11)
    ├── core/
    │   ├── SceneManager.js     # Renderer, Scene, Camera, Loop, Resize, Dispose
    │   ├── StateStore.js       # État réactif (salle, mode visite, audio, a11y)
    │   ├── CameraRig.js        # Trajectoire spline, transitions, inspection
    │   └── InteractionManager.js # Raycasting, hover, clic sur œuvres et hotspots
    ├── world/
    │   ├── MuseumGallery.js    # Sol, piliers, éclairage global
    │   ├── EnvironmentFX.js    # Particules ambiantes, brouillard, effet 2046
    │   └── exhibits/           # Un module ES par œuvre procédurale
    │       ├── IntroPortal.js
    │       ├── FireExhibit.js
    │       ├── PyramidExhibit.js
    │       ├── DemocracyExhibit.js
    │       ├── GalileoExhibit.js
    │       ├── DaVinciExhibit.js
    │       ├── GunpowderExhibit.js
    │       ├── BohrAtomExhibit.js
    │       ├── RelativityExhibit.js
    │       ├── TuringExhibit.js
    │       ├── InternetMedExhibit.js
    │       └── Horizon2046Exhibit.js
    ├── shaders/
    │   ├── fireShader.js
    │   ├── spacetimeShader.js
    │   └── memoryGlitchShader.js
    ├── audio/
    │   └── AmbienceSynth.js    # Web Audio API procédural par ère
    ├── ui/
    │   ├── TimelineUI.js       # Frise chronologique interactive
    │   ├── ExhibitPanelUI.js   # Panneau explicatif par salle
    │   ├── ControlsUI.js       # Audio, inspection, visite guidée, mode lecture
    │   └── FutureWallUI.js     # Mur interactif « 2046 » (localStorage)
    └── challenges/
        └── [nom_du_defis]/     # Un dossier par défi secondaire
            └── index.js        # export init(appContext) / dispose()
```

---

## 6. Arborescence des skills

Inspirée du dépôt `majidmanzarpour/threejs-game-skills` : un dossier `skills/`
contenant des modules atomiques (`SKILL.md` + `references/`), déployés via
`install.sh` vers `.claude/skills`, `.cursor/skills`, etc.

```text
musee-humanite-skills/
├── AGENTS.md
├── TASK.md
├── install.sh
├── README.md
└── skills/
    ├── 01-vite-vanilla-three-setup/
    │   ├── SKILL.md
    │   └── references/
    │       ├── vite-config-template.md
    │       └── webgl-lifecycle.md
    ├── 02-museum-3d-architecture/
    │   ├── SKILL.md
    │   └── references/
    │       ├── lighting-moods.md
    │       └── instancing-and-lod.md
    ├── 03-procedural-exhibits-modeling/
    │   ├── SKILL.md
    │   └── references/
    │       ├── exhibits-blueprints.md
    │       └── procedural-textures.md
    ├── 04-camera-spline-navigation/
    │   ├── SKILL.md
    │   └── references/
    │       ├── camera-transitions.md
    │       └── raycasting-hotspots.md
    ├── 05-glsl-shaders-vfx/
    │   ├── SKILL.md
    │   └── references/
    │       ├── fire-and-particles.md
    │       ├── spacetime-grid.md
    │       └── memory-fade-effect.md
    ├── 06-museum-hud-and-ui/
    │   ├── SKILL.md
    │   └── references/
    │       ├── ui-state-sync.md
    │       └── glassmorphism-design-system.md
    ├── 07-editorial-narrative-curation/
    │   ├── SKILL.md
    │   └── references/
    │       ├── exhibits-schema.md
    │       └── historical-accuracy-guide.md
    ├── 08-procedural-web-audio/
    │   ├── SKILL.md
    │   └── references/
    │       └── synth-presets.md
    ├── 09-accessibility-and-fallback/
    │   ├── SKILL.md
    │   └── references/
    │       ├── keyboard-and-aria-map.md
    │       └── reading-mode-fallback.md
    ├── 10-open-source-licensing/
    │   ├── SKILL.md
    │   └── references/
    │       └── allowed-licenses-checklist.md
    └── 11-webgl-qa-and-performance/
        ├── SKILL.md
        └── references/
            └── release-checklist.md
```

---

## 7. Défis secondaires (dossier `defis/`)

### 7.1. Découverte automatique

Les défis partenaires / secondaires à intégrer sont répertoriés dans `defis/`,
à raison d'**un fichier Markdown par défi** selon la convention :

- `defis/[nom_du_defis].md` (ex. `defis/mascotte.md`, `defis/curl.md`).

L'IA doit **scanner intégralement** `defis/` avant la phase d'intégration
UI/fonctionnelle, lire chaque fichier `.md` (sauf `README.md` ou `_template.md`)
et implémenter tous les défis listés.

### 7.2. Règles d'intégration technique

- **Isolation modulaire** : code isolé dans `src/challenges/[nom_du_defis]/`
  avec un point d'entrée unique `index.js` exposant `init(appContext)` et `dispose()`.
- **Non-régression absolue** : aucun défi ne doit dégrader la fluidité du musée 3D
  (60 FPS), casser la navigation principale, ni introduire de framework interdit.
- **Licences** : tout asset ou lib requise respecte la contrainte 100 % open-source
  et est ajoutée à `CREDITS.md`.
- **Point d'accès explicite** : sauf consigne contraire (ex. Easter Egg caché),
  chaque défi est accessible par le jury via un menu dédié **« Défis »** dans
  le HUD, ou rattaché à la salle concernée.

### 7.3. Format attendu d'un fichier `defis/[nom_du_defis].md`

```markdown
# Nom du défi

- **Organisateur / Partenaire** : [Nom]
- **Priorité** : [Haute / Moyenne / Bonus]
- **Point d'intégration souhaité** : [HUD global / Salle #X / Route ou modal / Easter egg]

## Objectif & Contraintes
[Description exacte des exigences du défi]

## Comportement attendu
- [Critère fonctionnel 1]
- [Critère fonctionnel 2]

## Critères de validation (Jury)
- [Comment vérifier rapidement que le défi est réussi]
```

---

## 8. Déploiement

L'application est **dockerisée** pour un hébergement sur VPS, derrière un
**reverse proxy Traefik** déjà en place.

### 8.1. Contraintes

- Le conteneur final est **statique** : il sert le résultat de `npm run build`
  (`dist/`) via **Apache httpd 2.4-alpine** sur le port 80.
- Aucune base de données ni volume persistant : les données utilisateur
  (vœux pour 2046, préférences mascotte, scores mini-jeu…) restent **côté
  client** (`localStorage`).
- Le conteneur doit rester **léger** : limites par défaut `0.2 CPU`,
  `64 Mo` réservés, `128 Mo` plafond.
- Le conteneur expose un **healthcheck** (`curl -f http://localhost:80/`).
- **Aucune variable sensible** dans l'image ; `.env` est local au VPS et
  ignoré par git.

### 8.2. Fichiers

```text
/
├── docker/
│   └── app/
│       └── Dockerfile          # Build multi-stage node→httpd:2.4-alpine
├── docker-compose.yml          # Service app + labels Traefik + healthcheck
├── .env.example                # Gabarit : APP_NAME, DOMAIN_NAME
└── .env                        # Local au VPS, ignoré par git
```

### 8.3. Dockerfile — exigences

- **Multi-stage** : étape `node:20-alpine` pour `npm ci && npm run build`,
  puis étape `httpd:2.4-alpine` recevant uniquement `dist/`.
- Installer `curl` dans l'image finale pour le healthcheck.
- Configurer `ServerName` dans `httpd.conf` pour éviter le warning au boot.
- Vider `htdocs/` avant la copie pour ne laisser aucun fichier de démo Apache.

### 8.4. docker-compose — exigences

- Service unique `app`, construit via `docker/app/Dockerfile`.
- Variables `APP_NAME` et `DOMAIN_NAME` injectées depuis `.env`.
- Labels Traefik :
  - Router sur `Host(\`${DOMAIN_NAME}\`)`, entrypoints `web` + `websecure`,
    TLS activé, cert resolver `cloudflare`.
  - Middleware headers : `SSLRedirect`, `STSSeconds=31536000`,
    `browserXSSFilter`, `contentTypeNosniff`.
- Rattaché au réseau Docker externe `traefik_external`.
- `restart: on-failure:5`, healthcheck toutes les 10 s.

### 8.5. Variables d'environnement

| Variable       | Description                                                       |
| -------------- | ----------------------------------------------------------------- |
| `APP_NAME`     | Nom du conteneur **et** clé des routes Traefik. Unique par VPS.   |
| `DOMAIN_NAME`  | Domaine public servi (certificat Cloudflare).                     |

### 8.6. Pré-requis côté VPS

- Docker + Docker Compose v2.
- Traefik déjà lancé, attaché au réseau externe `traefik_external`,
  avec un cert resolver `cloudflare` configuré.

### 8.7. Commandes de livraison

```bash
docker network create traefik_external   # si absent
cp .env.example .env                     # puis renseigner les valeurs
docker compose up -d --build
docker compose ps                        # état + healthcheck
docker compose logs -f app
```

### 8.8. Impact du défi `curl-moi ça`

Le défi [`defis/curl.md`](./defis/curl.md) impose une **content negotiation**
côté serveur (réponse `text/plain; charset=utf-8` quand l'`User-Agent`
contient `curl`). Deux options cohérentes avec cette stack :

1. **Dans la même image httpd** : activer `mod_rewrite` + `mod_headers`,
   servir `terminal.txt` pour les clients curl.
2. **Service compagnon** : ajouter un petit conteneur (ex. Node)
   au `docker-compose.yml`, derrière le même Host Traefik, répondant aux
   routes négociées. L'implémentation réside dans `src/challenges/curl/`.

Choix et conséquences (nouveau conteneur, poids image, routes Traefik)
sont à documenter dans le `README.md` et dans `CREDITS.md` si de nouvelles
dépendances sont introduites.

---

## 9. Critères d'acceptation (Definition of Done)

1. `npm install && npm run build` s'exécute **sans erreur ni warning bloquant**.
2. Les **12 étapes** (Intro + 10 jalons + Horizon 2046) possèdent chacune un
   diorama 3D distinct animé **et** une fiche explicative complète en français.
3. **Fluidité 60 FPS** sur GPU intégré standard (draw calls maîtrisés,
   `pixelRatio` plafonné à `Math.min(window.devicePixelRatio, 2)`).
4. **Zéro erreur console** (Runtime / WebGL / CORS).
5. **Responsive** : Desktop 1920×1080, Laptop 1366×768, Mobile / Tablette.
6. Navigation **100 % faisable au clavier**.
7. **Mode lecture accessible** présent et fonctionnel.
8. `CREDITS.md` à jour : **100 %** des ressources confirmées open-source / libres.
9. Tous les fichiers présents dans `defis/[nom_du_defis].md` sont implémentés
   de manière isolée dans `src/challenges/`, **testés sans erreur console** et
   documentés dans le `README.md`.
10. `docker compose up -d --build` **démarre le conteneur `app` en healthy**,
    servant l'application sur `https://${DOMAIN_NAME}` via Traefik, sans
    modification du proxy existant.

IMPORTANT : ne pas executer de commandes git, laisse l'utilisateur commit et push.