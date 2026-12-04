/**
 * TransitionNarratorUI (iteration v10) — titre + citation au centre, hold ≥ 5s après la transition.
 *
 * Affiche uniquement le titre et la citation (plus de hook ni de période —
 * déplacées ailleurs). Attend la fin du wormhole (~1.6 s) + reste visible
 * pendant au moins 5 s de hold stable, puis fade-out lent.
 */
import { getPioneersData } from '../data/pioneers.js';

const WORMHOLE_DURATION_MS = 1600;
const HOLD_AFTER_WORMHOLE_MS = 5000;
// Durée du fade-out rapide quand une transition d'ère démarre
// alors que le titre précédent est toujours visible. Doit matcher
// la valeur CSS `.transition-narrator.is-swapping` (0.35 s).
const SWAP_FADE_MS = 350;

export function mountTransitionNarrator({ store, data }) {
  const root = document.createElement('section');
  root.className = 'transition-narrator';
  root.setAttribute('role', 'status');
  root.setAttribute('aria-live', 'polite');
  root.innerHTML = `
    <h3 class="transition-narrator__title" data-slot="title"></h3>
    <p class="transition-narrator__quote" data-slot="quote"></p>
  `;
  document.body.appendChild(root);

  const slots = {
    title: root.querySelector('[data-slot="title"]'),
    quote: root.querySelector('[data-slot="quote"]'),
  };

  let hideTimer = 0;
  let swapTimer = 0;

  function clearHideTimer() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
  }
  function clearSwapTimer() {
    if (swapTimer) { clearTimeout(swapTimer); swapTimer = 0; }
  }

  function render(exhibit) {
    if (!exhibit) return;
    slots.title.textContent = exhibit.title;
    const { quote } = getPioneersData(exhibit.id);
    if (quote?.text) {
      slots.quote.hidden = false;
      slots.quote.textContent = `« ${quote.text} »${quote.author ? ' — ' + quote.author : ''}`;
    } else {
      slots.quote.hidden = true;
    }
    root.style.setProperty('--accent', exhibit.color);
  }

  // Monte un nouveau titre en fade-in. Utilisé après un swap réussi.
  function fadeInNew(exhibit) {
    render(exhibit);
    root.classList.remove('is-leaving', 'is-swapping');
    // Force reflow pour que la transition d'opacité joue bien.
    void root.offsetWidth;
    root.classList.add('is-visible');
    hideTimer = setTimeout(hide, WORMHOLE_DURATION_MS + HOLD_AFTER_WORMHOLE_MS);
  }

  function show(exhibit) {
    clearHideTimer();
    clearSwapTimer();
    const isCurrentlyVisible = root.classList.contains('is-visible');
    if (isCurrentlyVisible) {
      // Fade-out rapide du titre courant AVANT de monter le nouveau.
      // Évite que l'ancien titre reste à l'écran pendant la transition.
      root.classList.remove('is-visible', 'is-leaving');
      root.classList.add('is-swapping');
      swapTimer = setTimeout(() => {
        swapTimer = 0;
        fadeInNew(exhibit);
      }, SWAP_FADE_MS);
    } else {
      fadeInNew(exhibit);
    }
  }

  function hide() {
    clearHideTimer();
    root.classList.remove('is-visible', 'is-swapping');
    root.classList.add('is-leaving');
  }

  const unsub = store.subscribe('activeRoomIndex', (i) => {
    show(data[i]);
  });

  return {
    show,
    hide,
    dispose() {
      clearHideTimer();
      clearSwapTimer();
      unsub();
      root.remove();
    },
  };
}
