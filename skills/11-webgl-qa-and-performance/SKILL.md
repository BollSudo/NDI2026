# 11 — QA WebGL & performance

## Objectif
Valider les **60 FPS**, **l'absence de fuites mémoire**, le **responsive**, et l'**absence d'erreurs console** avant la livraison.

## Quand l'utiliser
Phase 6, avant chaque livraison, et à chaque fois qu'un exhibit ou un shader est ajouté/modifié.

## Règles non négociables
- **60 FPS stable** sur GPU intégré standard (Intel Iris Xe ou équivalent 2021).
- **Zéro erreur** console (Runtime / WebGL / CORS / 404).
- **Pas de fuite mémoire** : ouvrir DevTools → Memory → prendre 2 snapshots après navigation complète (12 salles + retour), la croissance doit être < 5 Mo.
- Chaque exhibit a été testé **isolément** via un mode debug (`?focus=5` pour isoler la salle 5, par exemple).
- Testé sur : **1920×1080**, **1366×768**, **tablette portrait ~ 768×1024**, **mobile ~ 390×844**.

## Audit checklist
- [ ] `npm run build` : aucun warning bloquant.
- [ ] `npm run preview` → ouvrir DevTools → onglet Performance, enregistrer 10s de navigation : > 55 FPS médian.
- [ ] Draw calls : **< 120** par frame (vérifier via `renderer.info.render.calls`).
- [ ] Triangles rendus par frame : **< 300 000**.
- [ ] Mémoire GPU (Chrome Task Manager) : **< 200 Mo** après visite complète.
- [ ] Mobile portrait (DevTools device emulation) : **> 40 FPS**.
- [ ] Clavier seul : parcours complet des 12 salles **sans souris**.
- [ ] `prefers-reduced-motion` forcé : pas de secousse / flash / mouvement rapide.
- [ ] `detectWebGL() === false` (forcer via extension ou `WebGLRenderingContext` null) → Mode Lecture s'affiche sans erreur.
- [ ] Docker : `docker compose up -d --build` → `docker compose ps` affiche `healthy` sous 30s.

## Outils
- **Stats.js** (MIT) en mode `?debug` pour afficher le FPS en direct — à **désactiver** dans le build de prod.
- Lighthouse : viser ≥ 90 en Performance, **≥ 95 en Accessibility**.
- WAVE ou axe DevTools : zéro erreur critique.

## Références
- [`references/release-checklist.md`](./references/release-checklist.md)
