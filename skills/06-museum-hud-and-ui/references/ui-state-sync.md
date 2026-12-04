# ui-state-sync.md — StateStore Pub/Sub

## Interface minimale
```js
export function createStateStore(initial = {}) {
  const state = { ...initial };
  const subs = new Map();   // key → Set<fn>

  function get(key) { return state[key]; }

  function set(key, value) {
    if (Object.is(state[key], value)) return;
    state[key] = value;
    subs.get(key)?.forEach((fn) => fn(value, key));
  }

  function subscribe(key, fn) {
    if (!subs.has(key)) subs.set(key, new Set());
    subs.get(key).add(fn);
    fn(state[key], key);                     // appel initial
    return () => subs.get(key).delete(fn);
  }

  return { get, set, subscribe };
}
```

## Clés de l'application
```js
createStateStore({
  activeRoomIndex: 0,         // 0..11
  isInspecting: false,
  isGuidedTour: false,
  isAudioOn: false,
  isPanelHidden: false,
  isReadingMode: false,
  prefersReducedMotion: false,
  wishes: [],                 // mur 2046
});
```

## Règles d'or
- **Jamais** de mutation de `state` en dehors de `set()` (pas de `state.x.push(...)`).
- Pour un tableau : `set('wishes', [...get('wishes'), newWish])`.
- Un composant qui a besoin de plusieurs clés s'abonne à chacune indépendamment.
- Éviter les clés dérivées : calculer au moment du render plutôt que stocker.
