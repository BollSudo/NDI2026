# 06 — HUD & UI du musée

## Objectif
Overlay HTML/CSS synchronisé avec la 3D : frise chronologique, panneau explicatif, contrôles (audio, inspection, visite guidée, mode lecture), mur interactif 2046.

## Quand l'utiliser
Phase 4. Fichiers : `src/ui/*.js`, `src/styles/*.css`.

## Règles non négociables
- **Pas de framework UI** : Vanilla JS + `querySelector` + templates `<template>` HTML.
- **Pub/Sub via `StateStore`** : tout composant UI s'abonne à ses clés et met à jour son DOM — jamais de référence croisée entre composants UI.
- CSS variables comme design tokens (`--color-accent`, `--radius-md`, `--shadow-glass`, `--transition-base`).
- Glassmorphism **sobre** : `backdrop-filter: blur(16px)` + `background: rgba(10, 15, 25, 0.65)` + bord fin.
- Contraste **WCAG AA ≥ 4.5:1** (texte principal) / **3:1** (texte large).
- Animations UI respectent `prefers-reduced-motion` (bascule via `media query` CSS + classe `.reduced-motion` sur `<html>`).

## Structure HTML (extrait)
```html
<main id="hud" aria-live="polite">
  <section id="exhibit-panel" class="panel glass" role="region" aria-labelledby="exhibit-title">
    <h2 id="exhibit-title"></h2>
    <p class="period"></p>
    <div class="body"></div>
    <p class="fact"></p>
  </section>

  <nav id="timeline" class="timeline glass" role="navigation" aria-label="Frise chronologique">
    <ol></ol>
  </nav>

  <aside id="controls" class="controls glass" role="toolbar" aria-label="Contrôles">
    <button data-action="toggle-audio"></button>
    <button data-action="toggle-inspect"></button>
    <button data-action="toggle-guided"></button>
    <button data-action="toggle-reading"></button>
    <button data-action="toggle-panel"></button>
  </aside>
</main>

<section id="reading-mode" hidden></section>
```

## Interface d'un composant UI
```js
export function createExhibitPanelUI({ root, store, data }) {
  const titleEl = root.querySelector('#exhibit-title');
  const periodEl = root.querySelector('.period');
  const bodyEl = root.querySelector('.body');
  const factEl = root.querySelector('.fact');

  const unsub = store.subscribe('activeRoomIndex', (i) => render(data[i]));

  function render(exhibit) {
    titleEl.textContent = exhibit.title;
    periodEl.textContent = exhibit.period;
    bodyEl.textContent = exhibit.body;
    factEl.textContent = exhibit.fact;
    root.classList.remove('is-entering');
    void root.offsetWidth;                // force reflow
    root.classList.add('is-entering');
  }

  return { dispose: () => unsub() };
}
```

## Checklist
- [ ] Un seul `setState` propage à **tous** les composants abonnés (pas de rerender manuel ailleurs).
- [ ] Les boutons portent `aria-pressed` pour les toggles (audio, panel, reading).
- [ ] La frise liste les 12 étapes, chacune avec `aria-current="step"` pour l'active.
- [ ] Chaque composant expose `dispose()` qui débranche ses abonnements.
- [ ] Le CSS utilise `:focus-visible` et jamais `outline: none` sans remplacement.

## Références
- [`references/ui-state-sync.md`](./references/ui-state-sync.md)
- [`references/glassmorphism-design-system.md`](./references/glassmorphism-design-system.md)
