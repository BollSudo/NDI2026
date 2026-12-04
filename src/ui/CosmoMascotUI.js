/**
 * CosmoMascotUI (iteration v13) — Cosmo devient une vraie mascotte d'antan.
 *
 * Comportements :
 *   • Bulle de bienvenue au démarrage.
 *   • Après 30 s d'inactivité : son (si activé) + un des 5 messages aléatoires.
 *   • Messages contextuels par ère (fréquence modulée par le niveau d'intrusion).
 *   • Félicitations si la quête Cosmo est complétée (16/16).
 *   • Bouton réglages bas-droite : son on/off, intrusion (Minimal / Normal / Maximal).
 *   • Mode Maximal : Cosmo migre lentement vers le centre pour attirer l'attention.
 *     Changement de niveau → reset immédiat de la position d'origine.
 *   • Préférences persistées en localStorage.
 *   • Accessibilité : clavier, aria-live, respect de prefers-reduced-motion.
 *
 * API :
 *   mountCosmoMascot({ store, exhibits, quest, penguin, onOpenGame })
 *     → { dispose, notifyFound(), notifyQuestComplete() }
 */

const STORAGE_KEY = 'ndi2027:cosmo-mascot.prefs.v1';
const INACTIVITY_MS = 30_000;

export const INTRUSION = { minimal: 0, normal: 1, maximal: 2 };
export const INTRUSION_LABELS = { 0: 'Minimale', 1: 'Normale', 2: 'Maximale' };

const IDLE_MESSAGES = [
  "Fatigué ? Clique sur le téléporteur à droite pour changer d'ère !",
  "Encore là ? Essaie la flèche → de la télécommande pour avancer dans le temps.",
  "Un petit saut d'époque ? Le téléporteur ambré à droite te promène dans les siècles.",
  "Hé, le musée continue ! Clique le téléporteur de droite pour la suite du voyage.",
  "Pssst — le futur t'attend. Un clic sur le téléporteur à droite et hop, autre ère.",
  "Tu sais quoi ? Un clic sur le téléporteur droit et tu changes d'histoire.",
  "Allez, on bouge ! Téléporteur à droite = saut vers une nouvelle salle.",
];

const WELCOME_MESSAGES = [
  "Salut ! Je m'appelle Cosmo Pingu, Démiurge Cosmique. Je t'accompagne dans ce voyage. Clique sur l'ampoule à gauche pour les détails, le téléporteur à droite pour changer d'ère.",
  "Bienvenue, voyageur·se ! Moi c'est Cosmo Pingu. Flèches ← → pour naviguer, lumière à gauche pour lire, téléporteur à droite pour sauter d'ère. Je veille sur ta visite.",
];

const CONTEXTUAL = {
  // id de l'exhibit → tableau de messages (on tire au sort)
  'intro': [
    "On commence au vestibule temporel — un seuil entre deux mondes. Clique le téléporteur à droite quand tu veux partir.",
  ],
  'recap-origines': [
    "Le feu. Trois ruptures tiennent dans cette salle : cuisson, cité, loi. Trois fondations sur lesquelles tout le reste pose.",
  ],
  'recap-sciences': [
    "Copernic, Galilée, Léonard : l'imagination devient méthode. On observe, on mesure, on recommence.",
  ],
  'recap-matiere': [
    "Bohr et Einstein : la matière et l'espace-temps changent d'échelle. Sans eux, pas de GPS, pas de laser, pas de transistor.",
  ],
  'recap-numerique': [
    "Du ruban de Turing au Web : l'information devient inscriptible, partageable, mondialisée.",
  ],
  'apollo-moon': [
    "20 juillet 1969. 64 Ko de RAM dans le module Eagle — moins qu'une vignette de smartphone moderne.",
  ],
  'ai-generative': [
    "L'IA générative transforme l'accès au savoir. À nous d'apprendre à vérifier, attribuer, encadrer.",
  ],
  'quantum-computing': [
    "Superposition, intrication : le calcul quantique explore plusieurs états à la fois. −273 °C au cœur du processeur.",
  ],
  'biotech': [
    "CRISPR : des ciseaux génétiques. Casgevy (2023) soigne déjà la drépanocytose. L'éthique avance avec la technique.",
  ],
  'connect-space': [
    "Un étage orbital qui revient se poser. En 2024, plus de 60 % des lancements réutilisent leur premier étage.",
  ],
  'air-mobility': [
    "Les eVTOL consomment 5 à 10 fois moins d'énergie par km que l'hélicoptère. Reste à penser les règles.",
  ],
  'clean-energy': [
    "Décembre 2022, Lawrence Livermore : plus d'énergie en sortie qu'en entrée laser. Premier pas net vers la fusion.",
  ],
  'space-infra': [
    "Un data center en orbite basse dissipe sa chaleur dans le vide. Pas d'eau, pas de climatisation.",
  ],
  'first-mars': [
    "Fenêtre de tir vers Mars tous les 26 mois. Le vrai défi : y rester plusieurs centaines de jours.",
  ],
  'quantum-teleport': [
    "Rien ne va plus vite que la lumière ici : la téléportation quantique transmet un ÉTAT, pas une information instantanée.",
  ],
  'intergalactic-voyage': [
    "Breakthrough Starshot : propulser une nano-sonde à 20 % de la vitesse de la lumière par laser depuis la Terre. On y pense déjà.",
  ],
  'regen-cities': [
    "Singapour, Copenhague, Amsterdam : les prototypes existent. La densité peut redevenir désirable.",
  ],
  'duality-finale': [
    "Deux portes. Destruction à gauche, espoir à droite. Le pas suivant est à toi.",
  ],
};

const QUEST_FOUND_MESSAGES = [
  "Oh, tu m'as trouvé ici aussi ! Continue, il y en a d'autres cachés dans les ères.",
  "Bien vu — un Cosmo Pingu de plus à ta file !",
  "Tu as l'œil. Encore quelques frères à retrouver dans les époques.",
];

const QUEST_COMPLETE_MESSAGES = [
  "🏆 Bravo, tu as retrouvé TOUS les Cosmo Pingu du musée ! Clique sur « Jouer avec Cosmo Pingu » en haut à droite pour lancer le Snake Pingouin.",
  "🎉 Félicitations, voyageur·se ! Toute la famille Cosmo Pingu est réunie. Le mini-jeu est maintenant débloqué en haut à droite.",
];

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultPrefs();
    const parsed = JSON.parse(raw) || {};
    return {
      ...defaultPrefs(),
      ...parsed,
    };
  } catch {
    return defaultPrefs();
  }
}

function defaultPrefs() {
  return {
    soundOn: false,       // off par défaut (règle projet : audio off par défaut)
    intrusion: INTRUSION.normal,
    welcomeSeen: false,
    questCompleteSeen: false,
  };
}

function savePrefs(prefs) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch { /* quota */ }
}

/** Petit bip court et doux via Web Audio — zéro asset externe. */
function playBip({ frequency = 620, duration = 0.18, volume = 0.08 } = {}) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    osc.onended = () => { try { ctx.close(); } catch { /* noop */ } };
  } catch { /* silencieux */ }
}

function randomOf(list) {
  if (!list || list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
}

export function mountCosmoMascot({ store, exhibits, quest, penguin, onOpenGame }) {
  let prefs = loadPrefs();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Bulle de parole (bottom-left, flotte près de l'écran) ---
  const bubble = document.createElement('div');
  bubble.className = 'cosmo-mascot-bubble';
  bubble.setAttribute('role', 'status');
  bubble.setAttribute('aria-live', 'polite');
  bubble.hidden = true;
  bubble.innerHTML = `
    <div class="cosmo-mascot-bubble__avatar" aria-hidden="true">
      ${cosmoPinguImage({ size: 40 })}
    </div>
    <div class="cosmo-mascot-bubble__body">
      <header class="cosmo-mascot-bubble__header">
        <strong class="cosmo-mascot-bubble__name">Cosmo Pingu</strong>
        <span class="cosmo-mascot-bubble__tag" data-slot="tag">astuce</span>
      </header>
      <p class="cosmo-mascot-bubble__text" data-slot="text"></p>
      <div class="cosmo-mascot-bubble__actions">
        <button type="button" class="cosmo-mascot-bubble__action is-primary" data-slot="cta" hidden></button>
        <button type="button" class="cosmo-mascot-bubble__dismiss" title="OK, Cosmo Pingu peut se taire">Compris</button>
      </div>
    </div>
  `;
  document.body.appendChild(bubble);

  const slots = {
    tag: bubble.querySelector('[data-slot="tag"]'),
    text: bubble.querySelector('[data-slot="text"]'),
    cta: bubble.querySelector('[data-slot="cta"]'),
    dismiss: bubble.querySelector('.cosmo-mascot-bubble__dismiss'),
  };
  slots.dismiss.addEventListener('click', hideBubble);

  // --- Icône statique Cosmo Pingu en bas-gauche (iteration v15 : purement visuelle) ---
  const mascotIcon = document.createElement('div');
  mascotIcon.className = 'cosmo-mascot-icon';
  mascotIcon.setAttribute('aria-hidden', 'true');
  mascotIcon.innerHTML = cosmoPinguImage({ size: 48, alt: '' });
  document.body.appendChild(mascotIcon);

  // --- Bouton de réglages (bas-droite, icône engrenage — iteration v15) ---
  const settingsBtn = document.createElement('button');
  settingsBtn.type = 'button';
  settingsBtn.className = 'cosmo-mascot-settings-btn';
  settingsBtn.setAttribute('aria-label', 'Réglages de Cosmo Pingu');
  settingsBtn.setAttribute('aria-expanded', 'false');
  settingsBtn.title = 'Réglages de Cosmo Pingu (mascotte)';
  settingsBtn.innerHTML = `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="cosmo-mascot-cog">
      <path fill="currentColor" d="M12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Zm7.43-2.5-.01-.02c.04-.32.08-.65.08-.98s-.04-.66-.08-.99l2.1-1.63a.5.5 0 0 0 .12-.64l-2-3.46a.5.5 0 0 0-.6-.22l-2.47.99a7.46 7.46 0 0 0-1.71-.99l-.37-2.63A.5.5 0 0 0 14 2h-4a.5.5 0 0 0-.5.42l-.37 2.63a7.46 7.46 0 0 0-1.71.99l-2.47-.99a.5.5 0 0 0-.6.22l-2 3.46a.5.5 0 0 0 .12.64L4.56 11c-.04.33-.08.66-.08.99s.04.66.08.99l-2.1 1.63a.5.5 0 0 0-.12.64l2 3.46c.14.24.43.33.68.22l2.47-.99c.53.4 1.1.74 1.71.99l.37 2.63c.04.25.26.42.5.42h4c.24 0 .46-.17.5-.42l.37-2.63c.61-.25 1.18-.59 1.71-.99l2.47.99c.25.11.54.02.68-.22l2-3.46a.5.5 0 0 0-.12-.64l-2.1-1.63Z"/>
    </svg>
  `;
  document.body.appendChild(settingsBtn);

  // --- Panneau réglages ---
  const settings = document.createElement('section');
  settings.className = 'cosmo-mascot-settings';
  settings.setAttribute('role', 'dialog');
  settings.setAttribute('aria-labelledby', 'cosmo-settings-title');
  settings.hidden = true;
  settings.innerHTML = `
    <header class="cosmo-mascot-settings__header">
      <h2 id="cosmo-settings-title">Réglages de Cosmo Pingu</h2>
      <button type="button" class="cosmo-mascot-settings__close" aria-label="Fermer les réglages">×</button>
    </header>
    <div class="cosmo-mascot-settings__body">
      <label class="cosmo-mascot-settings__row">
        <span>Son de Cosmo Pingu</span>
        <span class="cosmo-mascot-switch">
          <input type="checkbox" data-sound />
          <span class="cosmo-mascot-switch__slot"></span>
        </span>
      </label>
      <fieldset class="cosmo-mascot-settings__intrusion">
        <legend>Niveau d'intrusion</legend>
        <label><input type="radio" name="cosmo-intrusion" value="0" data-intrusion> <strong>Minimale</strong> <span>— aucun message, Cosmo Pingu se tait.</span></label>
        <label><input type="radio" name="cosmo-intrusion" value="1" data-intrusion> <strong>Normale</strong> <span>— messages contextuels équilibrés.</span></label>
        <label><input type="radio" name="cosmo-intrusion" value="2" data-intrusion> <strong>Maximale</strong> <span>— Cosmo Pingu migre lentement vers le centre pour attirer l'attention.</span></label>
      </fieldset>
    </div>
  `;
  document.body.appendChild(settings);

  const soundInput = settings.querySelector('[data-sound]');
  const intrusionInputs = settings.querySelectorAll('[data-intrusion]');
  const settingsClose = settings.querySelector('.cosmo-mascot-settings__close');

  function applyPrefsToUi() {
    soundInput.checked = !!prefs.soundOn;
    for (const input of intrusionInputs) {
      input.checked = Number(input.value) === prefs.intrusion;
    }
  }

  function openSettings() {
    applyPrefsToUi();
    settings.hidden = false;
    settingsBtn.setAttribute('aria-expanded', 'true');
    settingsBtn.classList.add('is-active');
    requestAnimationFrame(() => settings.classList.add('is-visible'));
    document.addEventListener('keydown', onSettingsKey);
  }
  function closeSettings() {
    settings.classList.remove('is-visible');
    setTimeout(() => { if (!settings.classList.contains('is-visible')) settings.hidden = true; }, 200);
    settingsBtn.setAttribute('aria-expanded', 'false');
    settingsBtn.classList.remove('is-active');
    document.removeEventListener('keydown', onSettingsKey);
  }
  function onSettingsKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeSettings(); }
  }

  settingsBtn.addEventListener('click', () => {
    settings.hidden ? openSettings() : closeSettings();
  });
  settingsClose.addEventListener('click', closeSettings);

  soundInput.addEventListener('change', () => {
    prefs.soundOn = !!soundInput.checked;
    savePrefs(prefs);
  });

  for (const input of intrusionInputs) {
    input.addEventListener('change', () => {
      const newLevel = Number(input.value);
      const oldLevel = prefs.intrusion;
      prefs.intrusion = newLevel;
      savePrefs(prefs);
      // Reset immédiat de la position si on quitte le niveau Maximal.
      if (oldLevel === INTRUSION.maximal && newLevel !== INTRUSION.maximal) {
        penguin?.setCenterMigrationActive?.(false);
      }
      if (newLevel === INTRUSION.maximal) {
        penguin?.setCenterMigrationActive?.(true);
      }
      // Si on passe à Minimal, cache la bulle courante.
      if (newLevel === INTRUSION.minimal) hideBubble();
    });
  }

  // --- API bulle ---
  let hideTimer = 0;
  function hideBubble() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
    bubble.classList.remove('is-visible');
    setTimeout(() => { if (!bubble.classList.contains('is-visible')) bubble.hidden = true; }, 250);
  }

  function speak({ text, tag = 'astuce', duration = 10_000, action = null, bypassIntrusion = false }) {
    if (!text) return;
    if (!bypassIntrusion && prefs.intrusion === INTRUSION.minimal) return;
    if (prefs.soundOn) playBip({ frequency: 620 });

    slots.text.textContent = text;
    slots.tag.textContent = tag;
    if (action && typeof action.run === 'function') {
      slots.cta.hidden = false;
      slots.cta.textContent = action.label || 'OK';
      slots.cta.onclick = () => { try { action.run(); } catch { /* noop */ } hideBubble(); };
    } else {
      slots.cta.hidden = true;
      slots.cta.onclick = null;
    }
    bubble.hidden = false;
    requestAnimationFrame(() => bubble.classList.add('is-visible'));

    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(hideBubble, duration);
  }

  // --- Déclencheurs ---

  // 1. Bienvenue (joué une fois par session persistée)
  const welcomeDelay = reducedMotion ? 400 : 2800;
  setTimeout(() => {
    if (prefs.intrusion === INTRUSION.minimal) return;
    speak({
      text: randomOf(WELCOME_MESSAGES),
      tag: 'bienvenue',
      duration: 14_000,
    });
    prefs.welcomeSeen = true;
    savePrefs(prefs);
  }, welcomeDelay);

  // 2. Inactivité : 30 s sans input → son + message aléatoire (parmi 7)
  let lastActivity = Date.now();
  function bumpActivity() { lastActivity = Date.now(); }
  const activityEvents = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'];
  for (const ev of activityEvents) window.addEventListener(ev, bumpActivity, { passive: true });

  const idleTimer = setInterval(() => {
    if (document.hidden) return;
    if (prefs.intrusion === INTRUSION.minimal) return;
    if (Date.now() - lastActivity < INACTIVITY_MS) return;
    speak({ text: randomOf(IDLE_MESSAGES), tag: 'inactif', duration: 11_000 });
    lastActivity = Date.now();                  // reset pour éviter le spam
  }, 5000);

  // 3. Messages contextuels par ère (modulés par intrusion)
  let roomDebounce = 0;
  const unsubRoom = store.subscribe('activeRoomIndex', (i) => {
    clearTimeout(roomDebounce);
    if (prefs.intrusion === INTRUSION.minimal) return;
    const exhibit = exhibits[i];
    if (!exhibit) return;
    const pool = CONTEXTUAL[exhibit.id];
    if (!pool || pool.length === 0) return;
    // Niveau Normal : 1 msg sur 2 par ère ; Maximal : systématique.
    if (prefs.intrusion === INTRUSION.normal && Math.random() < 0.5) return;
    roomDebounce = setTimeout(() => {
      speak({ text: randomOf(pool), tag: exhibit.period || 'contexte', duration: 10_500 });
    }, 2200);                                   // attend la fin du wormhole / narrator
  });

  // 4. Découverte d'un Cosmo
  function notifyFound() {
    speak({ text: randomOf(QUEST_FOUND_MESSAGES), tag: 'trouvé !', duration: 6000 });
  }

  // 5. Quête complétée (une seule fois persistée)
  function notifyQuestComplete() {
    if (prefs.questCompleteSeen) return;
    prefs.questCompleteSeen = true;
    savePrefs(prefs);
    speak({
      text: randomOf(QUEST_COMPLETE_MESSAGES),
      tag: '🏆 bravo',
      duration: 14_000,
      action: onOpenGame ? { label: '🐧 Lancer le Snake Pingouin', run: () => onOpenGame() } : null,
      bypassIntrusion: true,                    // félicitations toujours visibles
    });
  }

  // S'abonner aussi à la quête directement pour attraper les completions tardives
  const unsubQuest = quest?.subscribe?.((state) => {
    if (state.complete) notifyQuestComplete();
  });

  // État initial du penguin
  applyPrefsToUi();
  if (prefs.intrusion === INTRUSION.maximal) {
    penguin?.setCenterMigrationActive?.(true);
  }

  return {
    notifyFound,
    notifyQuestComplete,
    openSettings,
    dispose() {
      for (const ev of activityEvents) window.removeEventListener(ev, bumpActivity);
      clearInterval(idleTimer);
      clearTimeout(roomDebounce);
      unsubRoom?.();
      unsubQuest?.();
      hideBubble();
      bubble.remove();
      settings.remove();
      settingsBtn.remove();
      mascotIcon.remove();
    },
  };
}

/**
 * Markup de l'icône Cosmo Pingu — logo officiel de la Nuit de l'Info 2026,
 * avec SVG de fallback (pingouin inline) si la ressource distante échoue.
 * Pour respecter la vie privée, l'image est chargée sans referrer.
 */
const COSMO_PINGU_IMAGE_URL = 'https://www.nuitdelinfo.com/logos/01a232bb-be39-7008-9d89-9a2a9338c51c.png';

function cosmoPinguImage({ size = 40, alt = '' } = {}) {
  const px = Math.round(size);
  const fallback = `
    <svg class="cosmo-pingu-fallback" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="${px}" height="${px}">
      <ellipse cx="24" cy="26" rx="14" ry="16" fill="#0e1a2e"/>
      <ellipse cx="24" cy="28" rx="9" ry="12" fill="#f5f8fb"/>
      <circle cx="20" cy="18" r="2.6" fill="#fff"/>
      <circle cx="28" cy="18" r="2.6" fill="#fff"/>
      <circle cx="20" cy="18.3" r="1.2" fill="#0e1a2e"/>
      <circle cx="28" cy="18.3" r="1.2" fill="#0e1a2e"/>
      <path d="M21 21 L27 21 L24 24 Z" fill="#ffb84d"/>
    </svg>
  `;
  return `
    <span class="cosmo-pingu-img" style="width:${px}px;height:${px}px">
      <img src="${COSMO_PINGU_IMAGE_URL}" alt="${alt}" width="${px}" height="${px}"
           loading="lazy" referrerpolicy="no-referrer"
           onerror="this.parentElement.classList.add('is-fallback');this.remove();">
      ${fallback}
    </span>
  `;
}
