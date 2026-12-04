# Défis — NDI 2026

Index des défis à intégrer au projet. Chaque fichier `.md` décrit **un défi
unique** à implémenter de manière isolée dans `src/challenges/[nom_du_defis]/`.

> Règles d'intégration techniques et format attendu des fichiers :
> voir [`TASK.md` §7](../TASK.md#7-défis-secondaires-dossier-defis).

---

## Sujet principal

| Fichier                            | Rôle                                                                            |
| ---------------------------------- | ------------------------------------------------------------------------------- |
| [`principal.md`](./principal.md)    | **Sujet officiel de la NDI 2026** — base narrative du Musée des Réussites. Non implémenté comme un défi isolé : il structure le projet entier. |

---

## Défis partenaires

| Fichier                          | Défi                                            | Partenaire              | Hub          | Thème principal                     | Point d'intégration suggéré          |
| -------------------------------- | ----------------------------------------------- | ----------------------- | ------------ | ----------------------------------- | ------------------------------------ |
| [`mascotte.md`](./mascotte.md)    | **Faire revenir une mascotte d'antan**          | CESI Arras              | —            | Ergonomie web, IHM, design d'interaction | Mascotte globale dans le HUD + préférences `localStorage` |
| [`pingouin.md`](./pingouin.md)    | **Le pingouin prend la page !**                 | Kernel Panic Systems    | ESIEA Paris  | Web, HTML/CSS/JS, game design       | Mini-jeu intégré à la page principale, détournant le DOM |

---

## Conventions

- Un défi = un dossier `src/challenges/[nom_du_defis]/` avec `index.js`
  exposant `init(appContext)` et `dispose()`.
- **Pas de framework** interdit : conserver Vite + Vanilla JS + Three.js.
- **Pas de régression** : ni les 12 salles, ni les 60 FPS, ni la navigation clavier.
- Toute dépendance ou asset ajouté → `CREDITS.md`.
- Chaque défi doit être testable depuis la version déployée (jury à distance).

---

## État des implémentations

| Défi      | Implémenté dans                      | Accès jury                                           |
| --------- | ------------------------------------ | ---------------------------------------------------- |
| mascotte  | [`src/challenges/mascotte/`](../src/challenges/mascotte/) | « Lumen » en bas à gauche + bouton **Défis** du HUD. |
| pingouin  | [`src/challenges/pingouin/`](../src/challenges/pingouin/) | Bouton **Défis** du HUD → *Jouer à Pingu*.           |
