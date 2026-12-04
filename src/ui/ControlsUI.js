/**
 * ControlsUI — Barre d'outils (toggle audio, inspect, visite, panel, lecture).
 */

const TOGGLE_ACTIONS = {
  'toggle-audio': 'isAudioOn',
  'toggle-inspect': 'isInspecting',
  'toggle-guided': 'isGuidedTour',
  'toggle-panel': 'isPanelHidden',
  'toggle-reading': 'isReadingMode',
};

export function mountControls({ root, store, maxIndex }) {
  if (!root) return { dispose: () => {} };

  const topIndex = Number.isFinite(maxIndex) ? maxIndex : Infinity;
  const buttons = root.querySelectorAll('button[data-action]');
  const unsubscribers = [];

  buttons.forEach((btn) => {
    const action = btn.dataset.action;

    if (action === 'prev' || action === 'next') {
      btn.addEventListener('click', () => {
        const i = store.get('activeRoomIndex');
        let next;
        if (action === 'prev') {
          next = i - 1;
          if (next < 0) next = topIndex;       // boucle
        } else {
          next = i + 1;
          if (next > topIndex) next = 0;       // boucle
        }
        store.set('activeRoomIndex', next);
      });
      return;
    }

    const stateKey = TOGGLE_ACTIONS[action];
    if (!stateKey) return;

    btn.addEventListener('click', () => {
      store.set(stateKey, !store.get(stateKey));
    });

    const unsub = store.subscribe(stateKey, (value) => {
      btn.setAttribute('aria-pressed', value ? 'true' : 'false');
      btn.classList.toggle('is-on', !!value);
    });
    unsubscribers.push(unsub);
  });

  return {
    dispose() {
      unsubscribers.forEach((u) => u());
    },
  };
}
