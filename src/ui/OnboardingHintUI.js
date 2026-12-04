/**
 * OnboardingHintUI (iteration v12) — indication one-shot « Cliquer et maintenir
 * pour tourner ». Apparaît quelques instants après le chargement, disparaît
 * au premier `pointerdown` utilisateur sur le canvas (ou après timeout de
 * sécurité). Ne réapparaît jamais dans la même session.
 */

const APPEAR_DELAY_MS = 1800;
const SAFETY_TIMEOUT_MS = 20000;

export function mountOnboardingHint({ canvas } = {}) {
  const hint = document.createElement('div');
  hint.className = 'onboarding-hint';
  hint.setAttribute('role', 'status');
  hint.setAttribute('aria-live', 'polite');
  hint.innerHTML = `
    <span class="onboarding-hint__icon" aria-hidden="true">🖱️</span>
    <span class="onboarding-hint__label">Cliquer et maintenir pour tourner la vue</span>
  `;
  document.body.appendChild(hint);

  let appearTimer = 0;
  let safetyTimer = 0;
  let dismissed = false;

  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    if (appearTimer) clearTimeout(appearTimer);
    if (safetyTimer) clearTimeout(safetyTimer);
    hint.classList.add('is-leaving');
    setTimeout(() => hint.remove(), 500);
    target?.removeEventListener('pointerdown', dismiss);
    window.removeEventListener('keydown', onKey);
  }

  function onKey(e) {
    // Dismisser aussi si la navigation clavier commence.
    if (['ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(e.key)) dismiss();
  }

  const target = canvas || document.getElementById('app-canvas') || document;
  target.addEventListener('pointerdown', dismiss, { once: true });
  window.addEventListener('keydown', onKey);

  appearTimer = setTimeout(() => {
    if (!dismissed) hint.classList.add('is-visible');
  }, APPEAR_DELAY_MS);

  // Filet de sécurité : si l'utilisateur ne clique jamais, on retire l'indication.
  safetyTimer = setTimeout(dismiss, SAFETY_TIMEOUT_MS);

  return { dismiss };
}
