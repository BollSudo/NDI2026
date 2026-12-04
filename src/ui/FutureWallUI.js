/**
 * FutureWallUI — "Laisser un vœu pour 2046".
 *
 * Bouton flottant qui n'apparaît que sur la salle finale (index 13, Deux portes).
 * Modale accessible (role=dialog, focus trap, Escape pour fermer).
 * Les vœux sont stockés dans `store.wishes` et persistés par StateStore.
 */

const WISH_MAX_LENGTH = 180;
const WISH_INDEX = 17;

export function mountFutureWall({ store }) {
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'future-wall__launcher glass';
  launcher.setAttribute('aria-label', 'Laisser un vœu pour 2046');
  launcher.title = 'Déposer un vœu sur le mur numérique pour 2046';
  launcher.innerHTML = '<span aria-hidden="true">✴</span><span>Laisser un vœu pour 2046</span>';
  launcher.hidden = true;
  document.body.appendChild(launcher);

  const dialog = document.createElement('div');
  dialog.className = 'future-wall__dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'future-wall-title');
  dialog.hidden = true;
  dialog.innerHTML = `
    <div class="future-wall__backdrop" data-close></div>
    <div class="future-wall__content glass" role="document">
      <header class="future-wall__header">
        <h2 id="future-wall-title">Mur des vœux — Horizon 2046</h2>
        <button type="button" class="future-wall__close" aria-label="Fermer" title="Fermer la fenêtre (Échap)" data-close>✕</button>
      </header>
      <form class="future-wall__form" data-form>
        <label for="future-wall-input">
          Qu'aimeriez-vous laisser pour celles et ceux de 2046 ?
        </label>
        <textarea
          id="future-wall-input"
          name="wish"
          maxlength="${WISH_MAX_LENGTH}"
          rows="3"
          placeholder="Un espoir, une intention, un petit geste…"
          required></textarea>
        <div class="future-wall__meta">
          <span data-counter aria-live="polite">0 / ${WISH_MAX_LENGTH}</span>
          <button type="submit" class="future-wall__submit" title="Déposer ce vœu dans la galerie">Déposer</button>
        </div>
      </form>
      <section class="future-wall__list" aria-label="Vœux déjà déposés">
        <h3>Déjà déposés <span class="future-wall__count" data-count>(0)</span></h3>
        <ol data-wishes></ol>
      </section>
    </div>
  `;
  document.body.appendChild(dialog);

  const form = dialog.querySelector('[data-form]');
  const textarea = dialog.querySelector('#future-wall-input');
  const counter = dialog.querySelector('[data-counter]');
  const wishesList = dialog.querySelector('[data-wishes]');
  const countBadge = dialog.querySelector('[data-count]');

  let previouslyFocused = null;

  function renderCounter() {
    counter.textContent = `${textarea.value.length} / ${WISH_MAX_LENGTH}`;
  }

  function renderWishes(wishes) {
    wishesList.innerHTML = '';
    const safe = Array.isArray(wishes) ? wishes : [];
    countBadge.textContent = `(${safe.length})`;
    const toRender = safe.slice(-20).reverse();
    for (const wish of toRender) {
      const li = document.createElement('li');
      li.textContent = wish.text || '';
      wishesList.appendChild(li);
    }
  }

  function openDialog() {
    previouslyFocused = document.activeElement;
    dialog.hidden = false;
    document.body.classList.add('future-wall-open');
    requestAnimationFrame(() => textarea.focus({ preventScroll: true }));
  }

  function closeDialog() {
    dialog.hidden = true;
    document.body.classList.remove('future-wall-open');
    if (previouslyFocused?.focus) previouslyFocused.focus({ preventScroll: true });
  }

  function submitWish(text) {
    const trimmed = (text || '').trim().slice(0, WISH_MAX_LENGTH);
    if (!trimmed) return;
    // Iteration v17 : persistance via le service SQLite (POST /api/wishes).
    // L'enregistrement local (store.wishes) reste conservé pour l'affichage
    // immédiat dans la fenêtre "Futur" — l'API fait l'agrégation globale.
    const wishes = Array.isArray(store.get('wishes')) ? store.get('wishes') : [];
    const next = [...wishes, { text: trimmed, at: Date.now() }].slice(-200);
    store.set('wishes', next);
    textarea.value = '';
    renderCounter();
    // Fire-and-forget : si le backend est indisponible, l'UX ne bloque pas.
    // Le backend normalise + incrémente l'occurrence côté serveur.
    try {
      fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
        keepalive: true,
      }).catch(() => { /* silencieux : offline / API down */ });
    } catch { /* fetch indisponible : no-op */ }
  }

  function onKeydown(event) {
    if (dialog.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDialog();
      return;
    }
    if (event.key === 'Tab') {
      const focusables = dialog.querySelectorAll(
        'button, [href], textarea, input, select, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  launcher.addEventListener('click', openDialog);
  dialog.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.hasAttribute('data-close')) {
      closeDialog();
    }
  });
  textarea.addEventListener('input', renderCounter);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitWish(textarea.value);
  });
  document.addEventListener('keydown', onKeydown);

  const unsubIndex = store.subscribe('activeRoomIndex', (index) => {
    const isHorizon = index === WISH_INDEX;
    launcher.hidden = !isHorizon;
    if (!isHorizon && !dialog.hidden) closeDialog();
  });

  const unsubWishes = store.subscribe('wishes', renderWishes);

  return {
    openDialog,
    closeDialog,
    dispose() {
      unsubIndex();
      unsubWishes();
      document.removeEventListener('keydown', onKeydown);
      launcher.remove();
      dialog.remove();
    },
  };
}
