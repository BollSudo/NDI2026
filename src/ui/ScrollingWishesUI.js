/**
 * ScrollingWishesUI (iteration v17) — bandeau défilant des vœux les plus fréquents.
 *
 * Monté globalement, visible UNIQUEMENT quand l'ère active = finale
 * (`duality-finale`). Fetch `/api/wishes/top` (SQLite), puis fait défiler
 * les messages de GAUCHE à DROITE à vitesse modérée, hauteurs aléatoires,
 * fond opaque pour la lisibilité.
 */

const FETCH_INTERVAL_MS = 30_000;   // rafraîchissement périodique
const SPAWN_INTERVAL_MS = 2200;     // un vœu toutes les ~2 s = fréquence raisonnable
const BAND_MIN_VH = 18;             // zone verticale autorisée (en vh)
const BAND_MAX_VH = 80;
const TRAVEL_DURATION_MS = 22_000;  // vitesse modérée : 22 s pour traverser l'écran

export function mountScrollingWishes({ store, finaleId = 'duality-finale', exhibits }) {
  // Index de l'ère finale
  const finaleIndex = exhibits.findIndex((e) => e.id === finaleId);

  const root = document.createElement('div');
  root.className = 'scrolling-wishes';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Vœux déposés pour 2046');
  root.hidden = true;
  document.body.appendChild(root);

  let items = [];           // [{message, occurrence}]
  let cursor = 0;           // index tournant dans `items`
  let fetchTimer = 0;
  let spawnTimer = 0;
  let visible = false;
  // Iteration v17-bis : messages actuellement à l'écran. Empêche de spawn
  // deux bandeaux identiques simultanément — on cherche le prochain message
  // "libre" dans la liste, ou on skip ce tick si aucun n'est libre.
  const activeMessages = new Set();

  async function refreshItems() {
    try {
      const res = await fetch('/api/wishes/top?limit=80', { headers: { Accept: 'application/json' } });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.items) && data.items.length) {
        items = data.items;
        cursor = 0;
      }
    } catch {
      /* silencieux — API down : on garde le set en mémoire */
    }
  }

  function spawnOne() {
    if (!visible || !items.length) return;

    // Trouver le prochain message pas déjà affiché. On avance le curseur
    // jusqu'à `items.length` fois ; si tous les messages du top sont déjà
    // visibles simultanément (cas rare : très peu de vœux uniques), on
    // laisse passer ce tick.
    let entry = null;
    for (let i = 0; i < items.length; i++) {
      const candidate = items[(cursor + i) % items.length];
      if (!activeMessages.has(candidate.message)) {
        entry = candidate;
        cursor = (cursor + i + 1) % items.length;
        break;
      }
    }
    if (!entry) return;

    const band = document.createElement('div');
    band.className = 'scrolling-wishes__band';
    // Hauteur aléatoire (en vh) — évite les ~15 premiers vh (HUD top)
    const topVh = BAND_MIN_VH + Math.random() * (BAND_MAX_VH - BAND_MIN_VH);
    band.style.top = `${topVh}vh`;
    // Durée perturbée de ±10 % → évite l'effet « vague synchrone »
    const dur = TRAVEL_DURATION_MS * (0.9 + Math.random() * 0.2);
    band.style.animationDuration = `${dur}ms`;

    const msg = document.createElement('span');
    msg.className = 'scrolling-wishes__msg';
    msg.textContent = entry.message;

    const occ = document.createElement('span');
    occ.className = 'scrolling-wishes__occ';
    occ.textContent = entry.occurrence > 1 ? `×${entry.occurrence}` : '';
    occ.setAttribute('aria-hidden', 'true');

    band.appendChild(msg);
    if (occ.textContent) band.appendChild(occ);
    root.appendChild(band);

    // Marque le message "en vol" pour éviter un doublon simultané.
    const activeKey = entry.message;
    activeMessages.add(activeKey);

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      activeMessages.delete(activeKey);
      band.remove();
    };
    band.addEventListener('animationend', cleanup, { once: true });
    setTimeout(cleanup, dur + 1000);
  }

  function startLoops() {
    if (spawnTimer || fetchTimer) return;
    spawnOne();
    spawnTimer = setInterval(spawnOne, SPAWN_INTERVAL_MS);
    fetchTimer = setInterval(refreshItems, FETCH_INTERVAL_MS);
  }

  function stopLoops() {
    if (spawnTimer) { clearInterval(spawnTimer); spawnTimer = 0; }
    if (fetchTimer) { clearInterval(fetchTimer); fetchTimer = 0; }
    // Vider les bandeaux en vol et le registre des messages actifs
    while (root.firstChild) root.removeChild(root.firstChild);
    activeMessages.clear();
  }

  async function updateVisibility(index) {
    const next = index === finaleIndex;
    if (next === visible) return;
    visible = next;
    if (visible) {
      root.hidden = false;
      await refreshItems();
      startLoops();
    } else {
      stopLoops();
      root.hidden = true;
    }
  }

  // Prise en charge immédiate de l'ère actuelle
  updateVisibility(store.get('activeRoomIndex'));
  const unsub = store.subscribe('activeRoomIndex', (i) => updateVisibility(i));

  return {
    dispose() {
      stopLoops();
      unsub();
      root.remove();
    },
  };
}
