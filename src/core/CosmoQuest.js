/**
 * CosmoQuest — état persistant de la chasse au trésor "Trouver Cosmo".
 *
 * `foundIds` : Set<exhibitId> stocké en localStorage. Le compteur = taille,
 * le total = nombre d'exhibits éligibles (tous sauf l'intro et la finale).
 *
 * API :
 *   quest.markFound(exhibitId): boolean    // true = première découverte
 *   quest.isFound(exhibitId): boolean
 *   quest.getFoundCount()
 *   quest.getTotal()
 *   quest.isComplete()
 *   quest.subscribe(fn)                     // notification à chaque find
 */

const STORAGE_KEY = 'ndi2027:cosmoQuest.foundIds.v1';

export function createCosmoQuest({ exhibits, excludeIds = ['intro', 'duality-finale'] }) {
  const eligibleIds = exhibits
    .filter((e) => !excludeIds.includes(e.id))
    .map((e) => e.id);

  let found = new Set(loadFromStorage());
  // Nettoyage : ne garde que les ids éligibles qui existent encore
  found = new Set([...found].filter((id) => eligibleIds.includes(id)));

  const listeners = new Set();

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...found]));
    } catch { /* quota / privé */ }
  }

  function markFound(exhibitId) {
    if (!eligibleIds.includes(exhibitId)) return false;
    if (found.has(exhibitId)) return false;
    found.add(exhibitId);
    saveToStorage();
    notify();
    return true;
  }

  function isFound(exhibitId) { return found.has(exhibitId); }
  function getFoundCount() { return found.size; }
  function getTotal() { return eligibleIds.length; }
  function isComplete() { return found.size >= eligibleIds.length; }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function notify() {
    const state = { count: found.size, total: eligibleIds.length, complete: isComplete() };
    for (const fn of listeners) fn(state);
  }

  // Dev-only : reset (exposé via window pour debug mais non appelé en prod)
  function reset() {
    found = new Set();
    saveToStorage();
    notify();
  }

  return {
    markFound,
    isFound,
    getFoundCount,
    getTotal,
    isComplete,
    subscribe,
    reset,
    eligibleIds,
  };
}
