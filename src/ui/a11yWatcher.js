/**
 * a11yWatcher — surveille les préférences A11Y du système pendant la session.
 * Si l'utilisateur bascule `prefers-reduced-motion` dans son OS, le store
 * et la classe `html.reduced-motion` sont mis à jour sans recharger la page.
 */

export function mountA11yWatcher({ store }) {
  if (typeof window.matchMedia !== 'function') return { dispose: () => {} };

  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');

  function applyReduced(reduced) {
    document.documentElement.classList.toggle('reduced-motion', !!reduced);
    store.set('prefersReducedMotion', !!reduced);
  }

  applyReduced(mql.matches);

  const handler = (event) => applyReduced(event.matches);
  if (mql.addEventListener) mql.addEventListener('change', handler);
  else if (mql.addListener) mql.addListener(handler);

  return {
    dispose() {
      if (mql.removeEventListener) mql.removeEventListener('change', handler);
      else if (mql.removeListener) mql.removeListener(handler);
    },
  };
}
