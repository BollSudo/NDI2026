/**
 * LoaderUI — Écran de chargement plein-écran avec barre de progression.
 * Fade out progressif une fois le LoadingOrchestrator prêt.
 */

export function mountLoader({ orchestrator }) {
  const root = document.createElement('div');
  root.className = 'app-loader';
  root.setAttribute('role', 'status');
  root.setAttribute('aria-live', 'polite');
  root.setAttribute('aria-label', 'Chargement du musée');
  root.innerHTML = `
    <div class="app-loader__pulse" aria-hidden="true"></div>
    <h1 class="app-loader__title">Musée des Réussites de l'Humanité</h1>
    <p class="app-loader__subtitle">Nuit de l'Info 2026 — chargement des œuvres…</p>
    <div class="app-loader__bar" aria-hidden="true">
      <div class="app-loader__fill" data-fill></div>
    </div>
    <p class="app-loader__hint" data-hint>Préparation…</p>
  `;
  document.body.appendChild(root);

  const fill = root.querySelector('[data-fill]');
  const hint = root.querySelector('[data-hint]');

  const unsub = orchestrator.onProgress((ratio, labels) => {
    const pct = Math.round(ratio * 100);
    fill.style.width = `${pct}%`;
    const current = labels[labels.length - 1];
    hint.textContent = pct >= 100 ? 'Scène prête.' : `${pct}%  ·  ${current || 'préparation…'}`;
  });

  function fadeOut() {
    root.classList.add('is-leaving');
    setTimeout(() => {
      unsub();
      root.remove();
    }, 650);
  }

  return { fadeOut, root };
}
