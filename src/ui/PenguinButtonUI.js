/**
 * PenguinButtonUI — icône de pingouin cliquable, posée en bas à gauche.
 * (Iteration v5) remplace définitivement l'ancienne flamme Lumen.
 *
 * Au clic : appelle `onFocus()` fourni par main.js, qui déclenche un gaze
 * focus sur Cosmo dans la scène 3D.
 */

const PENGUIN_SVG = `<svg viewBox="0 0 44 50" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- Corps noir -->
  <ellipse cx="22" cy="28" rx="15" ry="18" fill="#0f1a2e"/>
  <!-- Ventre blanc -->
  <ellipse cx="22" cy="30" rx="10" ry="13" fill="#f7f8fb"/>
  <!-- Ailes -->
  <ellipse cx="6" cy="27" rx="4" ry="9" fill="#0f1a2e" transform="rotate(-12 6 27)"/>
  <ellipse cx="38" cy="27" rx="4" ry="9" fill="#0f1a2e" transform="rotate(12 38 27)"/>
  <!-- Yeux -->
  <circle cx="18" cy="19" r="2.5" fill="#fff"/>
  <circle cx="26" cy="19" r="2.5" fill="#fff"/>
  <circle cx="18" cy="19.4" r="1.2" fill="#0a0f1a"/>
  <circle cx="26" cy="19.4" r="1.2" fill="#0a0f1a"/>
  <!-- Bec -->
  <path d="M19 22 L25 22 L22 25 Z" fill="#ffb84d"/>
  <!-- Pieds -->
  <ellipse cx="16" cy="47" rx="4" ry="2" fill="#ffb84d"/>
  <ellipse cx="28" cy="47" rx="4" ry="2" fill="#ffb84d"/>
</svg>`;

export function mountPenguinButton({ onFocus }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'penguin-button';
  btn.setAttribute('aria-label', 'Retrouver Cosmo le pingouin');
  btn.title = 'Retrouver Cosmo — orienter la caméra vers la mascotte';
  btn.innerHTML = `${PENGUIN_SVG}<span class="penguin-button__label">Cosmo</span>`;
  btn.addEventListener('click', () => onFocus?.());
  document.body.appendChild(btn);

  return {
    dispose() { btn.remove(); },
    root: btn,
  };
}
