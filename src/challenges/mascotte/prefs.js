/**
 * Préférences de Lumen — persistées en localStorage.
 */

const KEY = 'ndi2026.mascotte.prefs';

export const INTRUSION = {
  mute: 0,
  discrete: 1,
  normal: 2,
  bavarde: 3,
};

export const INTRUSION_LABELS = {
  0: 'Silencieuse',
  1: 'Discrète',
  2: 'Normale',
  3: 'Bavarde',
};

const DEFAULT_PREFS = {
  intrusion: INTRUSION.normal,
  clippyMode: false,
  // Masquée par défaut depuis l'itération v2 : la mascotte officielle est
  // désormais Cosmo le pingouin. Lumen reste activable via le menu « Défis ».
  hidden: true,
  seen: {},         // triggerId → nb de fois déjà joué
};

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      seen: parsed && typeof parsed.seen === 'object' ? parsed.seen : {},
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    /* quota — on continue en mémoire */
  }
}

export function resetPrefs() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
}
