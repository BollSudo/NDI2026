/**
 * ChallengesMenuUI — Panneau d'informations sur les défis secondaires.
 *
 * Iteration v15 : refonte épurée.
 *  - Chaque défi = titre + sous-titre uniquement.
 *  - Plus de boutons « Voir les commandes » / « Jouer au snake ».
 *  - Le défi cURL affiche la liste des commandes DIRECTEMENT sous le sous-titre.
 */

export function mountChallengesMenu({ challenges }) {
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'challenges-menu__launcher glass';
  launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-label', 'Ouvrir le menu des défis');
  launcher.title = 'Ouvrir la liste des défis secondaires';
  launcher.innerHTML = '<span aria-hidden="true">⚑</span><span>Défis</span>';
  document.body.appendChild(launcher);

  const panel = document.createElement('section');
  panel.className = 'challenges-menu__panel glass';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-labelledby', 'challenges-menu-title');
  panel.hidden = true;
  panel.innerHTML = `
    <header>
      <h2 id="challenges-menu-title">Défis secondaires</h2>
      <button type="button" class="challenges-menu__close" aria-label="Fermer" title="Fermer le menu (Échap)">✕</button>
    </header>
    <ul data-list></ul>
  `;
  document.body.appendChild(panel);

  const list = panel.querySelector('[data-list]');
  const closeBtn = panel.querySelector('.challenges-menu__close');

  for (const ch of challenges) {
    const li = document.createElement('li');
    li.className = 'challenges-menu__item';

    let commandsBlock = '';
    if (Array.isArray(ch.commands) && ch.commands.length > 0) {
      const items = ch.commands
        .map((c) => `<li><code>${escapeHtml(c)}</code></li>`)
        .join('');
      commandsBlock = `<ul class="challenges-menu__commands">${items}</ul>`;
    }

    li.innerHTML = `
      <h3>${escapeHtml(ch.title)}</h3>
      <p class="challenges-menu__subtitle">${escapeHtml(ch.subtitle)}</p>
      ${commandsBlock}
    `;
    list.appendChild(li);
  }

  function open() {
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    document.body.classList.add('challenges-menu-open');
    closeBtn.focus({ preventScroll: true });
  }

  function close() {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('challenges-menu-open');
    launcher.focus({ preventScroll: true });
  }

  launcher.addEventListener('click', () => (panel.hidden ? open() : close()));
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      e.preventDefault();
      close();
    }
  });

  return {
    open,
    close,
    dispose() {
      launcher.remove();
      panel.remove();
    },
  };
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
