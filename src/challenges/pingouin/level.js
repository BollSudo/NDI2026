/**
 * Terrain narratif du Snake Pingouin.
 *
 * Chaque obstacle est un vrai élément HTML (<p>, <aside>, <blockquote>,
 * <h3>, <section>) portant un fait scientifique vérifié sur les manchots /
 * pingouins. Ils occupent une plage de cellules de la grille — le snake
 * meurt en entrant en collision avec l'un de ces rectangles.
 *
 * Iteration v14 :
 *  - Grille agrandie : 48×26 (vs 36×20) → plus d'espace de jeu.
 *  - Obstacles RÉDUITS (6 → vs 10) ET PLUS PETITS pour la jouabilité.
 *  - Positions RANDOMISÉES à chaque partie, en gardant intacte la zone de
 *    spawn du joueur (START_COL/START_ROW + marge).
 */

export const CELL = 24;
export const COLS = 48;
export const ROWS = 26;
export const BOARD_W = COLS * CELL;
export const BOARD_H = ROWS * CELL;

/** Zone protégée autour du spawn du joueur (ne jamais y placer d'obstacle). */
export const START_COL = 6;
export const START_ROW = 13;
const SAFE_RADIUS = 5;    // cases autour du spawn à conserver libres

/**
 * Faits vérifiés (sources : Prum et al. 2015 — Nature ; IUCN Red List ;
 * Williams, The Penguins, Oxford Bird Families ; BAS / CNRS Chizé).
 * Iteration v14 : 6 faits (vs 10), chacun plus compact.
 */
export const NARRATIVE_FACTS = [
  {
    tag: 'h3',
    kind: 'headline',
    text: 'Manchot ≠ pingouin',
    w: 7, h: 2,
  },
  {
    tag: 'p',
    kind: 'fact',
    text: "En français, pingouin = Alcidés (Nord, vole). Manchot = Spheniscidés (Sud, aptère).",
    w: 9, h: 3,
  },
  {
    tag: 'aside',
    kind: 'fact',
    text: "Le Grand Pingouin s'est éteint en 1844 — chassé pour plumes et graisse.",
    w: 7, h: 3,
  },
  {
    tag: 'blockquote',
    kind: 'fact',
    text: "« Tortue » thermique : 10 ind/m², +35 °C au cœur quand il gèle à −45 °C dehors.",
    w: 10, h: 3,
  },
  {
    tag: 'section',
    kind: 'fact',
    text: "Mâle empereur : couve 65 jours sur ses pattes, à jeun. Relais au retour de la femelle.",
    w: 9, h: 3,
  },
  {
    tag: 'p',
    kind: 'fact',
    text: "Apnée : jusqu'à 500 m et 20 min — record d'oiseau.",
    w: 6, h: 2,
  },
];

/** PRNG XorShift pour un placement reproductible par partie (seed optionnel). */
function createRng(seed = Date.now()) {
  let s = (seed | 0) || 1;
  return function rand() {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

function overlaps(a, b, margin = 2) {
  return (
    a.col < b.col + b.w + margin &&
    a.col + a.w + margin > b.col &&
    a.row < b.row + b.h + margin &&
    a.row + a.h + margin > b.row
  );
}

function inSafeZone(def) {
  // Rectangle de protection autour du spawn du joueur.
  const safe = {
    col: START_COL - SAFE_RADIUS,
    row: START_ROW - SAFE_RADIUS,
    w: SAFE_RADIUS * 2,
    h: SAFE_RADIUS * 2,
  };
  return overlaps(def, safe, 0);
}

/**
 * Place les obstacles aléatoirement dans la grille sans chevauchement ni
 * empiètement sur la zone de spawn du joueur. Retourne un tableau
 * d'obstacles {tag, kind, text, col, row, w, h, minCol, maxCol, minRow, maxRow, el}.
 */
export function buildBoard(stage, { seed } = {}) {
  stage.style.width = `${BOARD_W}px`;
  stage.style.height = `${BOARD_H}px`;

  const rand = createRng(seed);
  const placed = [];

  for (const base of NARRATIVE_FACTS) {
    // Jusqu'à 80 essais pour trouver une case libre, sinon on lâche cet
    // obstacle (garantit qu'une seed pathologique ne bloque pas le jeu).
    let placedThis = null;
    for (let tries = 0; tries < 80; tries++) {
      const col = 1 + Math.floor(rand() * (COLS - base.w - 2));
      const row = 1 + Math.floor(rand() * (ROWS - base.h - 2));
      const candidate = { ...base, col, row };
      if (inSafeZone(candidate)) continue;
      let collide = false;
      for (const p of placed) {
        if (overlaps(candidate, p, 2)) { collide = true; break; }
      }
      if (collide) continue;
      placedThis = candidate;
      break;
    }
    if (placedThis) placed.push(placedThis);
  }

  const obstacles = [];
  for (const def of placed) {
    const el = document.createElement(def.tag);
    el.className = 'snake-obstacle';
    el.dataset.kind = def.kind;
    el.textContent = def.text;
    el.style.left = `${def.col * CELL}px`;
    el.style.top = `${def.row * CELL}px`;
    el.style.width = `${def.w * CELL}px`;
    el.style.height = `${def.h * CELL}px`;
    el.setAttribute('aria-hidden', 'false');
    stage.appendChild(el);
    obstacles.push({
      ...def,
      el,
      minCol: def.col,
      minRow: def.row,
      maxCol: def.col + def.w - 1,
      maxRow: def.row + def.h - 1,
    });
  }
  return obstacles;
}

export function isCellInObstacle(obstacles, col, row) {
  for (const o of obstacles) {
    if (col >= o.minCol && col <= o.maxCol && row >= o.minRow && row <= o.maxRow) {
      return o;
    }
  }
  return null;
}
