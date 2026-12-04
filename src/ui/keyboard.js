/**
 * keyboard.js — Raccourcis globaux.
 * Voir skills/09-accessibility-and-fallback/references/keyboard-and-aria-map.md
 */

function isTypingInField(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable;
}

export function bindKeyboard({ store, maxIndex }) {
  const handler = (e) => {
    if (e.defaultPrevented) return;
    if (e.key !== 'Escape' && isTypingInField(document.activeElement)) return;

    const i = store.get('activeRoomIndex');

    switch (e.key) {
      case 'ArrowLeft':
        store.set('activeRoomIndex', Math.max(0, i - 1));
        break;
      case 'ArrowRight':
        store.set('activeRoomIndex', Math.min(maxIndex, i + 1));
        break;
      case 'Home':
        store.set('activeRoomIndex', 0);
        break;
      case 'End':
        store.set('activeRoomIndex', maxIndex);
        break;
      case 'Escape':
        if (store.get('isInspecting')) store.set('isInspecting', false);
        else if (store.get('isReadingMode')) store.set('isReadingMode', false);
        else return;
        break;
      case 'i': case 'I':
        store.set('isInspecting', !store.get('isInspecting'));
        break;
      case 'g': case 'G':
        store.set('isGuidedTour', !store.get('isGuidedTour'));
        break;
      case 'm': case 'M':
        store.set('isAudioOn', !store.get('isAudioOn'));
        break;
      case 'h': case 'H':
        store.set('isPanelHidden', !store.get('isPanelHidden'));
        break;
      case 'r': case 'R':
        store.set('isReadingMode', !store.get('isReadingMode'));
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  document.addEventListener('keydown', handler);

  return {
    dispose() {
      document.removeEventListener('keydown', handler);
    },
  };
}
