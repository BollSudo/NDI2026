# 09 — Accessibilité & mode lecture (fallback)

## Objectif
Rendre l'application utilisable **sans souris**, **sans son**, **sans animation**, et **sans WebGL**.

## Quand l'utiliser
Phases 4 & 5. Fichiers : `src/styles/accessibility.css`, `src/ui/ControlsUI.js`, `src/ui/ReadingModeUI.js`, et branchements dans `src/main.js`.

## Règles non négociables
- **Ordre de tabulation logique** : panneau → frise → contrôles → canvas (dernier, car l'info n'est pas accessible aux lecteurs d'écran).
- **Toutes** les actions UI doivent être accessibles au clavier (`Enter` / `Space` sur les boutons, flèches entre items de la frise).
- Chaque bouton toggle porte **`aria-pressed`**, chaque bouton d'action porte **`aria-label`** explicite.
- `#exhibit-panel` a `aria-live="polite"` pour annoncer le changement de salle.
- `prefers-reduced-motion: reduce` → désactive : transitions caméra longues, animations shaders modulées, pulses de particules, transitions CSS.
- **Mode Lecture** : rendu HTML intégral du parcours (12 sections) **sans dépendance WebGL**.
- Fallback WebGL automatique : si `detectWebGL() === false` → activer directement le Mode Lecture, pas d'écran d'erreur.

## Raccourcis clavier
| Touche              | Action                                      |
| ------------------- | ------------------------------------------- |
| `←` / `→`           | Salle précédente / suivante                 |
| `Home` / `End`      | Première / dernière salle                   |
| `Tab` / `Shift+Tab` | Navigation entre éléments interactifs       |
| `Enter` / `Space`   | Activer le bouton focusé                    |
| `i`                 | Toggle Inspection (quand possible)          |
| `g`                 | Toggle Visite Guidée                        |
| `m`                 | Toggle Audio                                |
| `h`                 | Toggle Panel (hide/show)                    |
| `r`                 | Toggle Mode Lecture                         |
| `Esc`               | Quitter inspection ou mode lecture          |

## Checklist
- [ ] Chaque raccourci clavier documenté dans [`references/keyboard-and-aria-map.md`](./references/keyboard-and-aria-map.md) **et** dans le README jury.
- [ ] Les raccourcis ignorent les events quand `document.activeElement` est un `input` / `textarea` (sauf `Esc`).
- [ ] `:focus-visible` dessiné partout, jamais `outline: none` seul.
- [ ] Tests : parcours complet au clavier **sans la souris**, puis **sans WebGL** (bloquer via DevTools).
- [ ] Contraste vérifié : texte / fond ≥ 4.5:1.
- [ ] `prefers-reduced-motion` testé en forçant la media query dans DevTools.

## Références
- [`references/keyboard-and-aria-map.md`](./references/keyboard-and-aria-map.md)
- [`references/reading-mode-fallback.md`](./references/reading-mode-fallback.md)
