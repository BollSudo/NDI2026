/**
 * TimeRemoteUI — télécommande temporelle.
 *
 * Remplace la vieille barre #controls : design type télécommande rétro-futur,
 * boutons : saut-début (⏮) · précédent (◀) · play guidée (▶/⏸) · suivant (▶) · saut-fin (⏭)
 * + un sélecteur de "saut d'époque" (menu déroulant pour sauter à une ère clé).
 */

// Iteration v12 : labels simples — nom, année ou date exacte. Plus de plage
// avec flèche/tiret (ex. « 2006–2026 ») : la télécommande affiche désormais
// un repère ponctuel pour chaque ère clé.
const ERA_JUMPS = [
  { label: 'Préhistoire', targetId: 'recap-origines' },
  { label: 'Renaissance', targetId: 'recap-sciences' },
  { label: 'XXe siècle',  targetId: 'recap-matiere' },
  { label: 'Numérique',   targetId: 'recap-numerique' },
  { label: 'Années 2020', targetId: 'ai-generative' },
  { label: '2030',        targetId: 'air-mobility' },
  { label: 'Finale',      targetId: 'duality-finale' },
];

export function mountTimeRemote({ store, data }) {
  const indexById = new Map(data.map((e, i) => [e.id, i]));
  const maxIndex = data.length - 1;

  const root = document.createElement('section');
  root.className = 'time-remote';
  root.setAttribute('role', 'toolbar');
  root.setAttribute('aria-label', 'Télécommande temporelle');
  root.innerHTML = `
    <div class="time-remote__body">
      <div class="time-remote__screen">
        <span class="time-remote__screen-label">ÉPOQUE</span>
        <span class="time-remote__screen-date" data-screen-date>—</span>
      </div>
      <div class="time-remote__pad">
        <button type="button" data-act="first" class="time-remote__btn" title="Retour au début" aria-label="Retour au début">⏮</button>
        <button type="button" data-act="prev"  class="time-remote__btn" title="Époque précédente" aria-label="Époque précédente">◀</button>
        <button type="button" data-act="play"  class="time-remote__btn time-remote__btn--primary" title="Lancer / pauser la visite guidée" aria-label="Visite guidée" aria-pressed="false">▶</button>
        <button type="button" data-act="next"  class="time-remote__btn" title="Époque suivante" aria-label="Époque suivante">▶</button>
        <button type="button" data-act="last"  class="time-remote__btn" title="Sauter à la finale" aria-label="Sauter à la finale">⏭</button>
      </div>
      <label class="time-remote__jump">
        <span>Saut d'époque</span>
        <select data-jump title="Sauter à une époque clé">
          <option value="">—</option>
          ${ERA_JUMPS.map((e) => {
            const idx = indexById.get(e.targetId);
            return idx === undefined ? '' : `<option value="${idx}">${e.label}</option>`;
          }).join('')}
        </select>
      </label>
    </div>
  `;
  document.body.appendChild(root);

  const screenDate = root.querySelector('[data-screen-date]');
  const playBtn = root.querySelector('[data-act="play"]');
  const jumpSel = root.querySelector('[data-jump]');

  function setIndex(i) {
    store.set('activeRoomIndex', Math.max(0, Math.min(maxIndex, i)));
  }

  root.querySelectorAll('.time-remote__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.act;
      const i = store.get('activeRoomIndex');
      if (act === 'first') setIndex(0);
      else if (act === 'last') setIndex(maxIndex);
      else if (act === 'prev') setIndex(i > 0 ? i - 1 : maxIndex);
      else if (act === 'next') setIndex(i < maxIndex ? i + 1 : 0);
      else if (act === 'play') store.set('isGuidedTour', !store.get('isGuidedTour'));
    });
  });

  jumpSel.addEventListener('change', (ev) => {
    const value = ev.target.value;
    if (value === '') return;
    setIndex(Number(value));
    ev.target.value = '';
  });

  // Affichage initial : la ligne de période de la salle en cours.
  const initialExhibit = data[store.get('activeRoomIndex')];
  if (initialExhibit) screenDate.textContent = formatPeriod(initialExhibit.period);

  const unsub = [
    store.subscribe('activeRoomIndex', (i) => {
      const exhibit = data[i];
      if (exhibit) screenDate.textContent = formatPeriod(exhibit.period);
    }),
    store.subscribe('isGuidedTour', (on) => {
      playBtn.textContent = on ? '⏸' : '▶';
      playBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      playBtn.classList.toggle('is-on', !!on);
    }),
  ];

  return {
    dispose() {
      unsub.forEach((u) => u());
      root.remove();
    },
    root,
  };
}

/**
 * Iteration v12 : nettoie la période pour l'afficher sur l'écran de la
 * télécommande — jamais de plage avec flèche/tiret. Garde un nom simple,
 * une année ou une date exacte.
 */
function formatPeriod(period) {
  if (!period) return '—';
  // Coupe sur tout séparateur de plage (—, –, →, ->) et ne garde que le premier segment.
  const segment = period.split(/[—–→]|->/)[0].trim();
  return segment;
}
