/**
 * Défi CESI — Mascotte Lumen.
 *
 * Lumen est une petite flamme (clin d'œil à la salle 1 — première énergie
 * domestiquée). Elle apparaît en bas à gauche de l'écran, parle via bulles
 * contextuelles, respecte le niveau d'intrusion choisi, se tait sur demande,
 * se mémorise entre deux visites (localStorage), reste utilisable au
 * clavier et ignorée quand `prefers-reduced-motion` est actif.
 */

import './mascotte.css';
import { loadPrefs, savePrefs, INTRUSION, INTRUSION_LABELS } from './prefs.js';
import { createTriggers } from './triggers.js';

export const challengeMeta = {
  id: 'mascotte',
  title: 'Lumen — mascotte secondaire (défi CESI)',
  partner: 'CESI Arras',
  summary:
    "Depuis l'itération v2, la mascotte officielle du musée est Cosmo Pingu. Lumen la flamme reste disponible ici comme mascotte secondaire : préférences d'intrusion, mode Clippy, raccourci clavier. Cliquez sur « Afficher Lumen » pour la ramener.",
};

const FLAME_SVG = `<svg class="lumen__flame" viewBox="0 0 24 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="lumen-g" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stop-color="#ff7a1a"/>
      <stop offset="60%" stop-color="#ffb84d"/>
      <stop offset="100%" stop-color="#fff2b0"/>
    </linearGradient>
  </defs>
  <path d="M12 2 C 8 10, 4 12, 4 20 C 4 26, 8 30, 12 30 C 16 30, 20 26, 20 20 C 20 14, 16 14, 16 10 C 16 6, 14 4, 12 2 Z"
        fill="url(#lumen-g)"/>
  <circle cx="12" cy="22" r="3.5" fill="#fff6dd" opacity="0.85"/>
</svg>`;

export function init({ store, openFutureWall } = {}) {
  if (!store) throw new Error('[mascotte] store manquant');

  let prefs = loadPrefs();

  // --- DOM ---
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'lumen';
  launcher.setAttribute('aria-label', 'Lumen — mascotte du musée (cliquez pour les réglages)');
  launcher.title = 'Lumen la flamme — ouvrir les réglages (intrusion, mode Clippy)';
  launcher.innerHTML = FLAME_SVG;
  document.body.appendChild(launcher);

  const bubble = document.createElement('div');
  bubble.className = 'lumen__bubble';
  bubble.setAttribute('role', 'status');
  bubble.setAttribute('aria-live', 'polite');
  bubble.hidden = true;
  document.body.appendChild(bubble);

  const settings = document.createElement('div');
  settings.className = 'lumen__settings';
  settings.setAttribute('role', 'dialog');
  settings.setAttribute('aria-modal', 'true');
  settings.setAttribute('aria-labelledby', 'lumen-settings-title');
  settings.hidden = true;
  settings.innerHTML = `
    <div class="lumen__settings-backdrop" data-close></div>
    <div class="lumen__settings-content">
      <h2 id="lumen-settings-title">Réglages de Lumen</h2>
      <label>
        Niveau d'intrusion : <strong data-level></strong>
        <input type="range" min="0" max="3" step="1" data-intrusion />
      </label>
      <label class="checkbox-row">
        <input type="checkbox" data-clippy />
        Mode « Clippy » (insistant — bonus démo)
      </label>
      <p class="lumen__settings-hint" style="font-size:0.8rem; color: var(--color-text-muted);">
        0 = silencieuse, 1 = discrète, 2 = normale, 3 = bavarde.
        Les réglages sont conservés entre deux visites.
      </p>
      <div class="lumen__settings-buttons">
        <button type="button" data-hide title="Masquer Lumen (vous pourrez la rappeler par le menu Défis)">Masquer Lumen</button>
        <button type="button" data-reset title="Revenir aux réglages par défaut">Réinitialiser</button>
        <button type="button" class="is-primary" data-close title="Fermer la fenêtre (Échap)">Fermer</button>
      </div>
    </div>
  `;
  document.body.appendChild(settings);

  const slider = settings.querySelector('[data-intrusion]');
  const levelLabel = settings.querySelector('[data-level]');
  const clippyToggle = settings.querySelector('[data-clippy]');

  function applyPrefs() {
    launcher.hidden = !!prefs.hidden;
    launcher.classList.toggle('clippy', !!prefs.clippyMode && prefs.intrusion >= 1);
    launcher.classList.toggle('is-minimized', prefs.intrusion === INTRUSION.mute);
    slider.value = String(prefs.intrusion);
    levelLabel.textContent = INTRUSION_LABELS[prefs.intrusion];
    clippyToggle.checked = !!prefs.clippyMode;
    if (prefs.intrusion === INTRUSION.mute) {
      bubble.hidden = true;
    }
  }

  function markSeen(triggerId) {
    if (!triggerId) return;
    prefs.seen[triggerId] = (prefs.seen[triggerId] || 0) + 1;
    savePrefs(prefs);
  }

  let hideBubbleTimer = 0;

  function speak({ text, hint = 'astuce', triggerId, action } = {}) {
    if (prefs.hidden || prefs.intrusion === INTRUSION.mute) return;
    if (triggerId) markSeen(triggerId);

    bubble.innerHTML = '';
    if (hint) {
      const tag = document.createElement('span');
      tag.className = 'lumen__hint';
      tag.textContent = hint;
      bubble.appendChild(tag);
    }
    const p = document.createElement('p');
    p.className = 'lumen__text';
    p.textContent = text;
    bubble.appendChild(p);

    const actionsRow = document.createElement('div');
    actionsRow.className = 'lumen__actions';
    if (action && typeof action.run === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'is-primary';
      btn.textContent = action.label;
      btn.title = action.label;
      btn.addEventListener('click', () => {
        action.run();
        bubble.hidden = true;
      });
      actionsRow.appendChild(btn);
    }
    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.textContent = 'Compris';
    dismiss.title = 'Masquer ce message de Lumen';
    dismiss.addEventListener('click', () => (bubble.hidden = true));
    actionsRow.appendChild(dismiss);
    bubble.appendChild(actionsRow);

    bubble.hidden = false;

    clearTimeout(hideBubbleTimer);
    const duration = prefs.clippyMode ? 15_000 : (prefs.intrusion === INTRUSION.bavarde ? 12_000 : 9_000);
    hideBubbleTimer = setTimeout(() => { bubble.hidden = true; }, duration);
  }

  // --- Interactions ---

  function openSettings() {
    applyPrefs();
    settings.hidden = false;
    slider.focus({ preventScroll: true });
  }

  function closeSettings() {
    settings.hidden = true;
    launcher.focus({ preventScroll: true });
  }

  launcher.addEventListener('click', () => {
    if (bubble.hidden) openSettings();
    else bubble.hidden = true;
  });

  settings.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.hasAttribute('data-close')) closeSettings();
  });

  slider.addEventListener('input', () => {
    prefs.intrusion = Number(slider.value) || 0;
    levelLabel.textContent = INTRUSION_LABELS[prefs.intrusion];
    savePrefs(prefs);
    applyPrefs();
  });

  clippyToggle.addEventListener('change', () => {
    prefs.clippyMode = clippyToggle.checked;
    savePrefs(prefs);
    applyPrefs();
  });

  settings.querySelector('[data-hide]').addEventListener('click', () => {
    prefs.hidden = true;
    savePrefs(prefs);
    applyPrefs();
    closeSettings();
  });

  settings.querySelector('[data-reset]').addEventListener('click', () => {
    prefs = { intrusion: INTRUSION.normal, clippyMode: false, hidden: false, seen: {} };
    savePrefs(prefs);
    applyPrefs();
  });

  const onKey = (e) => {
    if (e.key === 'Escape' && !settings.hidden) {
      e.preventDefault();
      closeSettings();
    }
  };
  document.addEventListener('keydown', onKey);

  // --- Triggers ---

  const triggersMgr = createTriggers();
  const actions = {
    openFutureWall: () => openFutureWall?.(),
  };

  function speakWithAction(payload) {
    if (payload.triggerId === 'horizon-arrival' && openFutureWall) {
      speak({
        ...payload,
        action: { label: 'Ouvrir le mur', run: () => openFutureWall() },
      });
      return;
    }
    speak(payload);
  }

  triggersMgr.mountAll({ store, prefs, speak: speakWithAction, actions });

  applyPrefs();

  // --- API exposée ---

  function restore() {
    prefs.hidden = false;
    savePrefs(prefs);
    applyPrefs();
  }

  function dispose() {
    triggersMgr.dispose();
    document.removeEventListener('keydown', onKey);
    clearTimeout(hideBubbleTimer);
    launcher.remove();
    bubble.remove();
    settings.remove();
  }

  return {
    challengeMeta,
    actions: [
      {
        label: 'Afficher Lumen',
        run: () => {
          restore();
          openSettings();
        },
      },
    ],
    dispose,
  };
}
