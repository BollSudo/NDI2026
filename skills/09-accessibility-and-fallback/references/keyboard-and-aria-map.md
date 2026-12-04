# keyboard-and-aria-map.md

## Détection globale des raccourcis
```js
function isTypingInField(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable;
}

document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented) return;
  if (e.key !== 'Escape' && isTypingInField(document.activeElement)) return;

  switch (e.key) {
    case 'ArrowLeft':  store.set('activeRoomIndex', Math.max(0, i - 1)); break;
    case 'ArrowRight': store.set('activeRoomIndex', Math.min(11, i + 1)); break;
    case 'Home':       store.set('activeRoomIndex', 0); break;
    case 'End':        store.set('activeRoomIndex', 11); break;
    case 'Escape':     store.set('isInspecting', false); store.set('isReadingMode', false); break;
    case 'i': case 'I': store.set('isInspecting', !store.get('isInspecting')); break;
    case 'g': case 'G': store.set('isGuidedTour', !store.get('isGuidedTour')); break;
    case 'm': case 'M': store.set('isAudioOn', !store.get('isAudioOn')); break;
    case 'h': case 'H': store.set('isPanelHidden', !store.get('isPanelHidden')); break;
    case 'r': case 'R': store.set('isReadingMode', !store.get('isReadingMode')); break;
    default: return;
  }
  e.preventDefault();
});
```

## ARIA par composant
| Élément                 | Attributs                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `#exhibit-panel`        | `role="region"`, `aria-labelledby="exhibit-title"`, `aria-live="polite"`                       |
| `#timeline ol li`       | `role="listitem"`. Chaque bouton : `aria-current="step"` si active, `aria-label="Salle N — Titre"` |
| `#controls button`      | `aria-label` explicite ; toggles : `aria-pressed="true|false"`                                |
| `#reading-mode`         | `role="region"`, `aria-label="Mode lecture"` ; `hidden` quand inactif                         |
| Canvas `#app-canvas`    | `role="img"`, `aria-label="Scène 3D du musée"` ; **jamais tabbable** par défaut               |

## Annonces polies
Le `aria-live="polite"` sur le panneau suffit pour annoncer les titres : à chaque `render()`, remplacer le texte **une seule fois** (pas de clignotement de contenu) pour que NVDA/VoiceOver annonce correctement.
