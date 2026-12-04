/**
 * CosmoQuestUI (iteration v10) — compteur haut-droite + bouton déblocage.
 *
 * Deux éléments distincts :
 *   - un badge compteur `3 / 15` (avec tooltip explicatif au survol)
 *   - un bouton "🐧 Jouer avec Cosmo" qui n'apparaît qu'une fois tous trouvés
 *
 * S'abonne au `CosmoQuest` passé en option, se rend à chaque changement.
 */

export function mountCosmoQuestUI({ quest, onPlay }) {
  const host = document.createElement('div');
  host.className = 'cosmo-quest';
  host.innerHTML = `
    <div class="cosmo-quest__counter" data-slot="counter" aria-live="polite">
      <span class="cosmo-quest__penguin" aria-hidden="true">🐧</span>
      <span class="cosmo-quest__count" data-slot="count">0 / 0</span>
      <span class="cosmo-quest__tooltip" role="tooltip">
        <strong>Mission : Trouver Cosmo Pingu</strong><br>
        Explorez chaque ère et cliquez sur Cosmo Pingu pour le marquer trouvé. Une
        fois toutes les ères validées, le mini-jeu se débloque !
      </span>
    </div>
    <button type="button" class="cosmo-quest__unlock" data-slot="unlock" hidden>
      <span aria-hidden="true">🐧</span> Jouer avec Cosmo Pingu
    </button>
  `;
  document.body.appendChild(host);

  const slots = {
    count: host.querySelector('[data-slot="count"]'),
    unlock: host.querySelector('[data-slot="unlock"]'),
    counter: host.querySelector('[data-slot="counter"]'),
  };

  slots.unlock.addEventListener('click', () => onPlay?.());

  function render(state) {
    slots.count.textContent = `${state.count} / ${state.total}`;
    slots.counter.classList.toggle('is-complete', state.complete);
    slots.unlock.hidden = !state.complete;
  }

  // Rendu initial
  render({ count: quest.getFoundCount(), total: quest.getTotal(), complete: quest.isComplete() });

  const unsub = quest.subscribe(render);

  return {
    dispose() {
      unsub();
      host.remove();
    },
    pulseFound() {
      // feedback visuel après une nouvelle découverte
      slots.counter.classList.remove('is-found-pulse');
      // force reflow pour redémarrer l'animation
      // eslint-disable-next-line no-unused-expressions
      void slots.counter.offsetWidth;
      slots.counter.classList.add('is-found-pulse');
    },
  };
}
