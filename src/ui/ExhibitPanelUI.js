/**
 * ExhibitPanelUI (iteration v7) — panneau détaillé À GAUCHE.
 *   - Position gauche (CSS panel--left)
 *   - Pionniers avec photo + lien Wikipédia (nouvel onglet)
 *   - Section "Le saviez-vous ?"
 *   - Apparaît après la fin de la transition caméra
 */
import { getPioneersData } from '../data/pioneers.js';

/** Délai d'apparition seulement à l'arrivée d'une nouvelle salle (laisse
 *  le wormhole finir). Pour une ouverture utilisateur (clic ampoule) :
 *  aucun délai — ouverture immédiate. */
const APPEAR_DELAY_AFTER_NAV_MS = 2000;
const APPEAR_DELAY_IMMEDIATE_MS = 0;

export function mountExhibitPanel({ root, store, data }) {
  if (!root) return { dispose: () => {} };

  // Iteration v12 — Portal natif : on détache le panneau du <main #hud>
  // (qui crée un stacking context contraignant) et on l'attache directement
  // à <body>. Combiné à un z-index maximal, le panneau passe désormais
  // DEVANT tous les autres éléments (title-card, télécommande, bulles,
  // compteur Cosmo, Défis, star-trail…). On applique aussi le z-index
  // en inline, ceinture et bretelles, pour éviter toute surcharge par
  // une règle future ou un stacking context inattendu.
  if (root.parentElement !== document.body) {
    document.body.appendChild(root);
  }
  root.style.setProperty('z-index', '2147483647', 'important');
  root.style.setProperty('position', 'fixed', 'important');

  const slots = {
    period: root.querySelector('[data-slot="period"]'),
    title: root.querySelector('[data-slot="title"]'),
    hook: root.querySelector('[data-slot="hook"]'),
    body: root.querySelector('[data-slot="body"]'),
    impact: root.querySelector('[data-slot="impact"]'),
    pioneers: root.querySelector('[data-slot="pioneers"]'),
    didYouKnow: root.querySelector('[data-slot="did-you-know"]'),
  };

  // Bouton fermer (v8) — permet de refermer le panneau sans aller sur l'ampoule.
  const closeBtn = root.querySelector('[data-action="close-panel"]');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => store.set('isPanelHidden', true));
  }
  // Échap ferme aussi.
  const onKey = (e) => {
    if (e.key === 'Escape' && !store.get('isPanelHidden')) {
      store.set('isPanelHidden', true);
    }
  };
  window.addEventListener('keydown', onKey);

  let appearTimer = 0;

  function clearAppearTimer() {
    if (appearTimer) { clearTimeout(appearTimer); appearTimer = 0; }
  }

  function renderPioneers(exhibitId) {
    const { pioneers } = getPioneersData(exhibitId);
    if (!pioneers || pioneers.length === 0) {
      slots.pioneers.innerHTML = '';
      slots.pioneers.hidden = true;
      return;
    }
    slots.pioneers.hidden = false;
    slots.pioneers.innerHTML = `
      <h3 class="pioneers__title">Pionniers scientifiques</h3>
      <ul class="pioneers__list">
        ${pioneers.map((p, i) => `
          <li class="pioneer">
            <div class="pioneer__portrait" data-portrait-i="${i}">
              ${p.wikipediaImage ? `
                <img src="${p.wikipediaImage}" alt="Portrait de ${escapeHtml(p.name)}"
                     loading="lazy" referrerpolicy="no-referrer"
                     onerror="this.parentElement.classList.add('is-fallback'); this.remove();">
              ` : ''}
              <div class="pioneer__portrait-fallback">${p.portrait}</div>
            </div>
            <div class="pioneer__body">
              <a href="${p.wikipedia}" target="_blank" rel="noopener noreferrer" class="pioneer__name">
                ${escapeHtml(p.name)}
                <span class="pioneer__ext" aria-hidden="true">↗</span>
              </a>
              <p class="pioneer__role">${escapeHtml(p.role)}</p>
              <p class="pioneer__note">${escapeHtml(p.note)}</p>
            </div>
          </li>
        `).join('')}
      </ul>
    `;
  }

  function renderDidYouKnow(exhibitId, fallbackFact) {
    const { didYouKnow } = getPioneersData(exhibitId);
    const text = didYouKnow || fallbackFact;
    if (!text) { slots.didYouKnow.innerHTML = ''; slots.didYouKnow.hidden = true; return; }
    slots.didYouKnow.hidden = false;
    slots.didYouKnow.innerHTML = `
      <h3 class="did-you-know__title">
        <span class="did-you-know__icon" aria-hidden="true">💡</span>
        Le saviez-vous&nbsp;?
      </h3>
      <p class="did-you-know__body">${escapeHtml(text)}</p>
    `;
  }

  function render(index) {
    const exhibit = data[index];
    if (!exhibit) return;
    slots.period.textContent = exhibit.period;
    slots.title.textContent = exhibit.title;
    slots.hook.textContent = exhibit.room.hook;
    slots.body.textContent = exhibit.room.body;
    slots.impact.textContent = exhibit.room.impact;
    renderPioneers(exhibit.id);
    renderDidYouKnow(exhibit.id, exhibit.room.fact);
    root.style.setProperty('--accent', exhibit.color);
  }

  function hideImmediately() {
    root.classList.add('is-transitioning-out');
    root.classList.remove('is-visible');
  }

  function showAfter(delay) {
    clearAppearTimer();
    if (store.get('isPanelHidden')) return;
    const apply = () => {
      root.classList.remove('is-transitioning-out');
      root.classList.add('is-visible', 'is-entering');
      setTimeout(() => root.classList.remove('is-entering'), 600);
    };
    if (delay <= 0) { apply(); return; }
    appearTimer = setTimeout(apply, delay);
  }

  render(store.get('activeRoomIndex'));
  hideImmediately();
  if (!store.get('isPanelHidden')) showAfter(APPEAR_DELAY_IMMEDIATE_MS);

  const unsub = [
    // Iteration v16 : changer d'ère FERME AUTOMATIQUEMENT le panneau détaillé.
    // Le visiteur doit explicitement cliquer sur l'ampoule pour afficher la
    // description de la nouvelle salle — jamais d'affichage automatique.
    store.subscribe('activeRoomIndex', (index) => {
      clearAppearTimer();
      hideImmediately();
      render(index);
      // Force l'état "masqué" : ferme la description précédente et empêche
      // la réouverture auto. `isPanelHidden` est sans effet si déjà `true`.
      if (!store.get('isPanelHidden')) {
        store.set('isPanelHidden', true);
      }
    }),
    // Ouverture explicite par l'utilisateur (clic ampoule) : immédiat.
    store.subscribe('isPanelHidden', (isHidden) => {
      if (isHidden) { clearAppearTimer(); hideImmediately(); }
      else { showAfter(APPEAR_DELAY_IMMEDIATE_MS); }
      root.setAttribute('aria-hidden', isHidden ? 'true' : 'false');
    }),
  ];

  return {
    dispose() {
      clearAppearTimer();
      unsub.forEach((u) => u());
      window.removeEventListener('keydown', onKey);
    },
  };
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
