/**
 * Défi KPS/ESIEA — Snake Pingouin narratif.
 *
 * Le joueur guide un manchot empereur (tête du snake) qui doit récupérer
 * d'autres manchots pour les rallier à sa file : chaque sauvetage allonge
 * le serpent et fait progresser le score. Les obstacles sont de vrais
 * éléments HTML (<p>, <aside>, <blockquote>, <h3>, <section>…) qui portent
 * des faits scientifiques vérifiés sur l'évolution et la survie des
 * manchots — ils servent AUSSI de narration à lire pendant la partie.
 *
 * Score temps réel + meilleur score persistant en localStorage.
 */

import './pingu.css';
import {
  CELL, COLS, ROWS, START_COL, START_ROW, buildBoard, isCellInObstacle,
} from './level.js';

export const challengeMeta = {
  id: 'pingouin',
  title: 'Snake Pingouin — Nuit polaire',
  partner: 'KPS · ESIEA Paris',
  summary:
    "Un Snake où la file s'allonge en recueillant d'autres manchots. Les obstacles sont de vrais éléments HTML portant les faits scientifiques sur l'évolution, la « tortue » thermique et le relais parental.",
};

const HIGHSCORE_KEY = 'ndi2027:snake-pingouin.highscore.v1';

let openInstance = null;

export function init({ store } = {}) {
  void store;
  return {
    challengeMeta,
    actions: [
      {
        label: 'Jouer au Snake Pingouin',
        run: () => openGame(),
      },
    ],
    dispose() {
      if (openInstance) openInstance.close();
    },
  };
}

function loadHighscore() {
  try {
    const raw = localStorage.getItem(HIGHSCORE_KEY);
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function saveHighscore(n) {
  try { localStorage.setItem(HIGHSCORE_KEY, String(n)); } catch { /* quota / privé */ }
}

export function openGame() {
  if (openInstance) return;

  const root = document.createElement('section');
  root.className = 'pingu';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Snake Pingouin — mini-jeu narratif');
  root.innerHTML = `
    <header class="pingu__header">
      <div class="pingu__title">
        <h2>Snake Pingouin — Nuit polaire</h2>
        <p class="pingu__sub">Guidez le manchot, ralliez ses congénères, survivez à la banquise d'HTML.</p>
      </div>
      <div class="pingu__stats" role="status" aria-live="polite">
        <span class="pingu__stat">Score&nbsp;: <strong data-score>0</strong></span>
        <span class="pingu__stat">Meilleur&nbsp;: <strong data-best>0</strong></span>
        <span class="pingu__stat">File&nbsp;: <strong data-length>1</strong></span>
      </div>
      <button type="button" class="pingu__close" aria-label="Quitter le jeu" title="Fermer (Échap)">Quitter ✕</button>
    </header>

    <div class="pingu__layout">
      <div class="pingu__stage" tabindex="0" aria-label="Zone de jeu — Snake Pingouin"></div>
      <aside class="pingu__sidebar" aria-label="Notes de terrain">
        <h3>Notes de terrain</h3>
        <p class="pingu__note" data-note>
          <strong>Mission.</strong> Vous dirigez un manchot empereur. Chaque
          autre manchot rallié à votre file vous apporte un point et vous
          allonge d'un segment. Les textes autour sont de vrais faits —
          évitez-les comme vous éviteriez une crevasse.
        </p>
        <p class="pingu__hint">
          Flèches ou ZQSD · <kbd>Espace</kbd> pause · <kbd>R</kbd> recommencer · <kbd>Échap</kbd> quitter
        </p>
      </aside>
    </div>

    <footer class="pingu__footer">
      <span>Les blocs narratifs sont de vrais <code>&lt;p&gt;</code>, <code>&lt;aside&gt;</code>, <code>&lt;blockquote&gt;</code>, <code>&lt;h3&gt;</code>, <code>&lt;section&gt;</code>. Entrer dedans, c'est perdre la partie.</span>
    </footer>
  `;
  document.body.appendChild(root);

  const stage = root.querySelector('.pingu__stage');
  const scoreEl = root.querySelector('[data-score]');
  const bestEl = root.querySelector('[data-best]');
  const lengthEl = root.querySelector('[data-length]');
  const noteEl = root.querySelector('[data-note]');
  const closeBtn = root.querySelector('.pingu__close');

  let highscore = loadHighscore();
  bestEl.textContent = String(highscore);

  // Iteration v14 : les positions des obstacles sont randomisées à chaque
  // nouvelle partie (`buildBoard` retire et replace les blocs avec un nouveau
  // seed). On conserve la zone de spawn du joueur libre.
  let obstacles = buildBoard(stage);

  // --- Banner "game over" / "pause" ---
  const banner = document.createElement('div');
  banner.className = 'pingu__banner';
  banner.hidden = true;
  stage.appendChild(banner);

  // --- Rendu du snake et des manchots-nourriture via <div> absolus ---
  const snakeLayer = document.createElement('div');
  snakeLayer.className = 'snake-layer';
  stage.appendChild(snakeLayer);

  const foodEl = document.createElement('div');
  foodEl.className = 'snake-food';
  foodEl.setAttribute('aria-hidden', 'true');
  foodEl.innerHTML = penguinSVG();
  stage.appendChild(foodEl);

  // --- État du jeu ---
  const game = {
    body: [{ col: START_COL, row: START_ROW }],
    dir: { col: 1, row: 0 },
    nextDir: { col: 1, row: 0 },
    pendingGrowth: 2,     // commence avec 3 segments (1 + 2 pending)
    food: null,
    score: 0,
    running: true,
    paused: false,
    over: false,
    tickMs: 140,
    lastTick: 0,
    noteIndex: 0,
  };

  // --- Narration tournante ---
  const NOTE_POOL = [
    { title: 'Manchot ≠ pingouin', body: 'En français, "pingouin" désigne les Alcidés (hémisphère Nord). Les oiseaux de l\'Antarctique sont des MANCHOTS (Spheniscidés, aptères).' },
    { title: 'La « tortue »', body: 'Les manchots empereurs se serrent à ~10 individus/m². Au cœur du groupe, +35 °C quand il gèle à −45 °C dehors — les individus tournent pour partager la chaleur.' },
    { title: 'Relais parental', body: 'Le mâle couve l\'œuf 65 jours sur ses pattes, à jeun, pendant que la femelle pêche en mer. Puis relais pour nourrir le poussin.' },
    { title: 'Évolution', body: 'Les manchots descendent d\'oiseaux volants il y a ~60 Ma. Waimanu manneringi est un des plus anciens fossiles (Nouvelle-Zélande).' },
    { title: 'Grand pingouin', body: 'Pinguinus impennis, vrai pingouin aptère de l\'Atlantique Nord, s\'est éteint en 1844 — chassé pour ses plumes et sa graisse.' },
    { title: 'Apnée', body: 'Un manchot empereur plonge jusqu\'à 500 m et tient 20 min sous l\'eau — record d\'oiseau.' },
  ];

  function nextNote(trigger) {
    game.noteIndex = (game.noteIndex + 1) % NOTE_POOL.length;
    const n = NOTE_POOL[game.noteIndex];
    noteEl.innerHTML = `<strong>${escapeHtml(n.title)}.</strong> ${escapeHtml(n.body)}`;
    if (trigger === 'score') noteEl.classList.add('is-pulse');
    setTimeout(() => noteEl.classList.remove('is-pulse'), 600);
  }

  function placeFood() {
    for (let tries = 0; tries < 500; tries++) {
      const col = Math.floor(Math.random() * COLS);
      const row = Math.floor(Math.random() * ROWS);
      if (col < 0 || col >= COLS || row < 0 || row >= ROWS) continue;
      if (isCellInObstacle(obstacles, col, row)) continue;
      if (game.body.some((s) => s.col === col && s.row === row)) continue;
      // Marge d'un rang autour des obstacles pour que ce soit atteignable sans grappillage
      const near = isCellInObstacle(obstacles, col + 1, row) || isCellInObstacle(obstacles, col - 1, row)
                || isCellInObstacle(obstacles, col, row + 1) || isCellInObstacle(obstacles, col, row - 1);
      if (near && tries < 100) continue;
      game.food = { col, row };
      foodEl.style.left = `${col * CELL}px`;
      foodEl.style.top = `${row * CELL}px`;
      return;
    }
    // Fallback — case presque sûrement libre près du départ
    game.food = { col: START_COL + 2, row: START_ROW };
    foodEl.style.left = `${(START_COL + 2) * CELL}px`;
    foodEl.style.top = `${START_ROW * CELL}px`;
  }

  // --- Rendu ---
  function renderSnake() {
    snakeLayer.innerHTML = '';
    for (let i = 0; i < game.body.length; i++) {
      const seg = game.body[i];
      const el = document.createElement('div');
      el.className = i === 0 ? 'snake-seg snake-seg--head' : 'snake-seg snake-seg--tail';
      el.style.left = `${seg.col * CELL}px`;
      el.style.top = `${seg.row * CELL}px`;
      if (i === 0) el.innerHTML = penguinSVG('head');
      snakeLayer.appendChild(el);
    }
    lengthEl.textContent = String(game.body.length);
  }

  function showBanner(html, duration = 0) {
    banner.innerHTML = html;
    banner.hidden = false;
    if (duration > 0) {
      setTimeout(() => { if (banner.innerHTML === html) { banner.hidden = true; banner.innerHTML = ''; } }, duration);
    }
  }
  function hideBanner() { banner.hidden = true; banner.innerHTML = ''; }

  // --- Mécanique de jeu ---
  function tick() {
    if (!game.running || game.paused || game.over) return;
    // Applique la direction mise en file (bloque les demi-tours instantanés)
    if (game.nextDir.col !== -game.dir.col || game.nextDir.row !== -game.dir.row) {
      game.dir = game.nextDir;
    }
    const head = game.body[0];
    const nx = head.col + game.dir.col;
    const ny = head.row + game.dir.row;

    // Collision mur
    if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return gameOver('Le manchot est tombé dans la crevasse.');
    // Collision obstacle narratif
    const hitObs = isCellInObstacle(obstacles, nx, ny);
    if (hitObs) {
      hitObs.el.classList.add('is-hit');
      setTimeout(() => hitObs.el.classList.remove('is-hit'), 600);
      return gameOver(`Vous êtes entré dans « ${hitObs.text.split(':')[0].slice(0, 46)}… »`);
    }
    // Collision avec soi-même
    for (let i = 0; i < game.body.length; i++) {
      const s = game.body[i];
      if (s.col === nx && s.row === ny) {
        if (i === game.body.length - 1 && game.pendingGrowth === 0) break;
        return gameOver('Le manchot s\'est pris les pieds dans sa propre file.');
      }
    }

    game.body.unshift({ col: nx, row: ny });
    if (game.pendingGrowth > 0) {
      game.pendingGrowth--;
    } else {
      game.body.pop();
    }

    // Mange un manchot ?
    if (game.food && game.food.col === nx && game.food.row === ny) {
      game.score++;
      scoreEl.textContent = String(game.score);
      game.pendingGrowth += 1;
      foodEl.classList.remove('is-eat');
      void foodEl.offsetWidth;
      foodEl.classList.add('is-eat');
      // Accélération progressive, plafonnée pour rester jouable
      game.tickMs = Math.max(70, game.tickMs - 2);
      nextNote('score');
      if (game.score > highscore) {
        highscore = game.score;
        saveHighscore(highscore);
        bestEl.textContent = String(highscore);
      }
      placeFood();
    }

    renderSnake();
  }

  function gameOver(reason) {
    game.over = true;
    game.running = false;
    const beatHighscore = game.score === highscore && game.score > 0;
    showBanner(`
      <h3>Fin de la mission</h3>
      <p>${escapeHtml(reason)}</p>
      <p>Score : <strong>${game.score}</strong> · Meilleur : <strong>${highscore}</strong>${beatHighscore ? ' · 🏅 record battu !' : ''}</p>
      <p><kbd>R</kbd> pour recommencer · <kbd>Échap</kbd> pour quitter</p>
    `);
  }

  function resetGame() {
    // Iteration v14 : à chaque nouvelle partie, on retire les obstacles
    // existants et on en replace de nouveaux (positions randomisées via un
    // nouveau seed horodaté), tout en préservant la zone de spawn.
    for (const o of obstacles) o.el.remove();
    obstacles = buildBoard(stage, { seed: Date.now() + Math.floor(Math.random() * 1e6) });
    // Re-stacker la couche snake et la food au-dessus des nouveaux obstacles.
    stage.appendChild(snakeLayer);
    stage.appendChild(foodEl);
    stage.appendChild(banner);

    game.body = [{ col: START_COL, row: START_ROW }];
    game.dir = { col: 1, row: 0 };
    game.nextDir = { col: 1, row: 0 };
    game.pendingGrowth = 2;
    game.score = 0;
    game.running = true;
    game.paused = false;
    game.over = false;
    game.tickMs = 140;
    scoreEl.textContent = '0';
    lengthEl.textContent = '1';
    placeFood();
    renderSnake();
    hideBanner();
  }

  function togglePause() {
    if (game.over) return;
    game.paused = !game.paused;
    if (game.paused) {
      showBanner('<h3>Pause</h3><p>Appuyez sur <kbd>Espace</kbd> pour reprendre.</p>');
    } else {
      hideBanner();
    }
  }

  // --- Entrée clavier ---
  function onKeyDown(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeGame(); return; }
    if (e.key === 'r' || e.key === 'R') { e.preventDefault(); resetGame(); return; }
    if (e.key === ' ' || e.key === 'Space' || e.code === 'Space') { e.preventDefault(); togglePause(); return; }
    if (e.key === 'ArrowLeft'  || e.key === 'q' || e.key === 'Q') { e.preventDefault(); setDir(-1, 0); }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); setDir( 1, 0); }
    if (e.key === 'ArrowUp'    || e.key === 'z' || e.key === 'Z') { e.preventDefault(); setDir(0, -1); }
    if (e.key === 'ArrowDown'  || e.key === 's' || e.key === 'S') { e.preventDefault(); setDir(0,  1); }
  }
  function setDir(col, row) {
    if (col === -game.dir.col && row === -game.dir.row) return; // demi-tour interdit
    game.nextDir = { col, row };
  }

  // Capture phase pour prendre la priorité sur les raccourcis globaux du musée
  // (sinon les flèches font À LA FOIS tourner le snake ET changer d'ère).
  stage.addEventListener('keydown', onKeyDown);
  document.addEventListener('keydown', onKeyDown, true);
  closeBtn.addEventListener('click', closeGame);

  // --- Boucle principale (requestAnimationFrame + accumulateur) ---
  let rafId = 0;
  function loop(ts) {
    if (!openInstance) return;
    if (!game.lastTick) game.lastTick = ts;
    if (ts - game.lastTick >= game.tickMs) {
      game.lastTick = ts;
      tick();
    }
    rafId = requestAnimationFrame(loop);
  }

  function closeGame() {
    if (!openInstance) return;
    cancelAnimationFrame(rafId);
    stage.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keydown', onKeyDown, true);
    openInstance = null;
    root.remove();
  }

  openInstance = { close: closeGame };

  // Démarrage
  placeFood();
  renderSnake();
  stage.focus({ preventScroll: true });
  rafId = requestAnimationFrame(loop);
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function penguinSVG(variant = 'food') {
  const scale = variant === 'head' ? 1 : 0.88;
  return `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="transform: scale(${scale})">
      <ellipse cx="12" cy="13" rx="7" ry="8" fill="#0e1a2e"/>
      <ellipse cx="12" cy="14.5" rx="4.4" ry="5.5" fill="#f5f8fb"/>
      <circle cx="9.6" cy="9.5" r="1.4" fill="#fff"/>
      <circle cx="14.4" cy="9.5" r="1.4" fill="#fff"/>
      <circle cx="9.6" cy="9.7" r="0.7" fill="#0e1a2e"/>
      <circle cx="14.4" cy="9.7" r="0.7" fill="#0e1a2e"/>
      <path d="M10.4 11.3 L13.6 11.3 L12 13.1 Z" fill="#ffb84d"/>
      <ellipse cx="9.4" cy="21" rx="2.2" ry="1" fill="#ffb84d"/>
      <ellipse cx="14.6" cy="21" rx="2.2" ry="1" fill="#ffb84d"/>
    </svg>
  `;
}
