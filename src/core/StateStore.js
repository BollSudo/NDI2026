/**
 * StateStore — Pub/Sub minimal, Vanilla JS.
 * Voir skills/06-museum-hud-and-ui/references/ui-state-sync.md
 */

export function createStateStore(initial = {}) {
  const state = { ...initial };
  const subs = new Map();

  function get(key) {
    return state[key];
  }

  function set(key, value) {
    if (Object.is(state[key], value)) return;
    state[key] = value;
    subs.get(key)?.forEach((fn) => fn(value, key));
  }

  function subscribe(key, fn) {
    if (!subs.has(key)) subs.set(key, new Set());
    subs.get(key).add(fn);
    fn(state[key], key);
    return () => subs.get(key)?.delete(fn);
  }

  function dispose() {
    subs.clear();
  }

  return { get, set, subscribe, dispose };
}

export function createAppStore() {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

  return createStateStore({
    activeRoomIndex: 0,
    isInspecting: false,
    isGuidedTour: false,
    isAudioOn: false,
    isPanelHidden: false,
    isReadingMode: false,
    prefersReducedMotion,
    wishes: readWishesFromStorage(),
  });
}

const WISHES_KEY = 'ndi2026.wishes';

function readWishesFromStorage() {
  try {
    const raw = localStorage.getItem(WISHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 200) : [];
  } catch {
    return [];
  }
}

export function persistWishes(wishes) {
  try {
    localStorage.setItem(WISHES_KEY, JSON.stringify(wishes.slice(0, 200)));
  } catch {
    // Quota dépassé ou storage indisponible : on garde en mémoire.
  }
}
