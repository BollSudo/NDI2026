# release-checklist.md — Validation finale avant livraison

## 1. Code
- [ ] `npm run build` : 0 erreur, 0 warning bloquant.
- [ ] Aucun `console.log` / `TODO` restant dans `src/`.
- [ ] Taille du bundle `dist/` : vérifier (`du -sh dist/`). Viser < 2 Mo total, chunk `three` compris.
- [ ] `grep -r "http://" dist/` et `grep -r "https://" dist/` : aucun appel externe (hors `font-family` fallback).

## 2. Fonctionnel
- [ ] 12 salles : chaque exhibit a un diorama animé **et** une fiche explicative complète.
- [ ] Frise : saut direct fonctionne pour les 12 salles.
- [ ] Inspection : tourne autour de l'œuvre, retour spline propre.
- [ ] Visite guidée : avance automatiquement, pause / reprise OK.
- [ ] Future Wall (salle 11) : saisie d'un vœu → particule ajoutée + persistance `localStorage`.
- [ ] Défis `defis/*.md` : chacun est accessible et fonctionnel.

## 3. Accessibilité
- [ ] Parcours complet au clavier (sans souris).
- [ ] Lecteur d'écran (NVDA ou VoiceOver) : titre et texte de chaque salle annoncés.
- [ ] `prefers-reduced-motion: reduce` : plus de mouvement > 1 Hz, pas de flash.
- [ ] Mode Lecture : affiche les 12 sections, imprimable.
- [ ] Fallback WebGL : page utilisable sur navigateur sans support WebGL.
- [ ] Lighthouse Accessibility ≥ 95.

## 4. Performance
- [ ] FPS médian sur `preview` desktop : > 55.
- [ ] FPS médian sur `preview` mobile émulé (CPU 4× slowdown) : > 40.
- [ ] Draw calls / frame (`renderer.info.render.calls`) : < 120.
- [ ] Mémoire après navigation complète : + < 5 Mo (DevTools Memory).

## 5. Licences & crédits
- [ ] `CREDITS.md` liste 100 % des dépendances et assets.
- [ ] Aucune licence GPL/AGPL/propriétaire.
- [ ] Polices locales (pas de CDN).

## 6. Docker
- [ ] `docker compose up -d --build` : conteneur `app` **healthy** sous 30s.
- [ ] `docker compose logs app` : aucun warning Apache critique.
- [ ] `curl -I http://localhost:80/` depuis l'hôte : `200 OK`.
- [ ] Taille image finale (`docker image ls`) : < 100 Mo.

## 7. Narratif
- [ ] Aucune date historique fausse (vérifier via [`../../07-editorial-narrative-curation/references/historical-accuracy-guide.md`](../../07-editorial-narrative-curation/references/historical-accuracy-guide.md)).
- [ ] Salle 6 (poudre à canon) nomme l'ambivalence éthique.
- [ ] Salle 11 (Horizon 2046) parle de choix, pas de prédictions.
