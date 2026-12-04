/**
 * HelpButtonUI (iteration v12) — bouton d'aide en bas à droite.
 *
 * Clique sur « ? » → ouvre un encart d'aide listant les interactions clés :
 *  - Icône Lumière (gauche) → détails de l'œuvre
 *  - Téléporteur (droite) → changer d'ère
 *  - Caméra → cliquer et maintenir pour tourner
 * Fermeture : Échap, clic sur le bouton de fermeture, ou clic hors de la carte.
 */

export function mountHelpButton() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'help-button';
  button.setAttribute('aria-label', "Afficher l'aide à la navigation");
  button.setAttribute('aria-expanded', 'false');
  button.title = "Aide à la navigation";
  button.innerHTML = `<span class="help-button__glyph" aria-hidden="true">?</span>`;
  document.body.appendChild(button);

  const dialog = document.createElement('section');
  dialog.className = 'help-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'false');
  dialog.setAttribute('aria-labelledby', 'help-dialog-title');
  dialog.hidden = true;
  dialog.innerHTML = `
    <header class="help-dialog__header">
      <h2 id="help-dialog-title">Aide à la navigation</h2>
      <button type="button" class="help-dialog__close" aria-label="Fermer l'aide">×</button>
    </header>
    <ul class="help-dialog__list">
      <li class="help-dialog__item">
        <span class="help-dialog__icon" aria-hidden="true">💡</span>
        <div>
          <h3>Icône Lumière</h3>
          <p>Cliquer sur la lumière à gauche pour plus de détails sur l'œuvre.</p>
        </div>
      </li>
      <li class="help-dialog__item">
        <span class="help-dialog__icon" aria-hidden="true">🌀</span>
        <div>
          <h3>Téléporteur</h3>
          <p>Cliquer sur le téléporteur à droite pour changer d'ère.</p>
        </div>
      </li>
      <li class="help-dialog__item">
        <span class="help-dialog__icon" aria-hidden="true">🖱️</span>
        <div>
          <h3>Caméra</h3>
          <p>Cliquer et maintenir pour tourner la vue.</p>
        </div>
      </li>
      <li class="help-dialog__item">
        <span class="help-dialog__icon" aria-hidden="true">⌨️</span>
        <div>
          <h3>Clavier</h3>
          <p>Flèches ← / → pour changer d'ère · Échap pour fermer les panneaux.</p>
        </div>
      </li>
    </ul>
    <p class="help-dialog__credit">
      <span aria-hidden="true">✦</span> Site développé à l'aide de l'IA générative.
    </p>
  `;
  document.body.appendChild(dialog);

  const closeBtn = dialog.querySelector('.help-dialog__close');

  let isOpen = false;

  function open() {
    if (isOpen) return;
    isOpen = true;
    dialog.hidden = false;
    requestAnimationFrame(() => dialog.classList.add('is-visible'));
    button.setAttribute('aria-expanded', 'true');
    button.classList.add('is-active');
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onOutsideClick, true);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    dialog.classList.remove('is-visible');
    setTimeout(() => { if (!isOpen) dialog.hidden = true; }, 220);
    button.setAttribute('aria-expanded', 'false');
    button.classList.remove('is-active');
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('pointerdown', onOutsideClick, true);
  }

  function toggle() {
    if (isOpen) close(); else open();
  }

  function onKey(e) {
    if (e.key === 'Escape') { close(); }
  }

  function onOutsideClick(e) {
    if (!isOpen) return;
    if (dialog.contains(e.target) || button.contains(e.target)) return;
    close();
  }

  button.addEventListener('click', toggle);
  closeBtn.addEventListener('click', close);

  return {
    open,
    close,
    toggle,
    dispose() {
      close();
      button.remove();
      dialog.remove();
    },
  };
}
