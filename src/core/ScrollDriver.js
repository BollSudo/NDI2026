/**
 * ScrollDriver — Molette → navigation fluide entre salles.
 * - Accumulateur sur deltaY, seuil pour déclencher un changement de salle.
 * - Cooldown entre deux changements pour éviter le saut multi-pas.
 * - Désactivé quand le mode lecture / le mini-jeu / une modale est ouverts.
 * - Boucle infinie : passé la dernière salle on repart à 0, et inversement,
 *   avec un petit fade géré par main.js via l'évènement `looped`.
 */

const THRESHOLD = 90;          // pixels de scroll avant de changer de salle
const COOLDOWN_MS = 420;       // délai minimal entre deux changements
const DECAY = 0.85;            // décroissance de l'accumulateur par frame

export function createScrollDriver({ canvas, store, maxIndex, onLoop }) {
  let accumulator = 0;
  let lastChangeAt = 0;

  function isLocked() {
    if (store.get('isReadingMode')) return true;
    if (document.body.classList.contains('challenges-menu-open')) return true;
    if (document.body.classList.contains('future-wall-open')) return true;
    if (document.querySelector('.pingu:not([hidden])')) return true;
    if (document.querySelector('.lumen__settings:not([hidden])')) return true;
    return false;
  }

  function advance(direction) {
    const i = store.get('activeRoomIndex');
    let next = i + direction;
    if (next > maxIndex) {
      next = 0;
      onLoop?.('forward');
    } else if (next < 0) {
      next = maxIndex;
      onLoop?.('backward');
    }
    store.set('activeRoomIndex', next);
  }

  function onWheel(event) {
    if (isLocked()) return;
    event.preventDefault();
    accumulator += event.deltaY;

    const now = performance.now();
    if (now - lastChangeAt < COOLDOWN_MS) return;

    if (accumulator >= THRESHOLD) {
      lastChangeAt = now;
      accumulator = 0;
      advance(+1);
    } else if (accumulator <= -THRESHOLD) {
      lastChangeAt = now;
      accumulator = 0;
      advance(-1);
    }
  }

  function tick() {
    accumulator *= DECAY;
    if (Math.abs(accumulator) < 1) accumulator = 0;
  }

  canvas.addEventListener('wheel', onWheel, { passive: false });

  return {
    update: tick,
    dispose() {
      canvas.removeEventListener('wheel', onWheel);
    },
  };
}
