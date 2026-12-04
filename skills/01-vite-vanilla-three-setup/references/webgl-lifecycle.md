# webgl-lifecycle.md — Hygiène du cycle de vie

## Détection WebGL
```js
export function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}
```

## Pause automatique
Suspendre la boucle quand l'utilisateur quitte l'onglet (économie batterie / CPU).
```js
document.addEventListener('visibilitychange', () => {
  if (document.hidden) sceneManager.stop();
  else sceneManager.start();
});
```

## Resize
Lire la taille **du conteneur**, pas de `window`, pour fonctionner si le canvas est embarqué.
```js
const resize = () => {
  const { clientWidth: w, clientHeight: h } = canvas.parentElement;
  sceneManager.resize(w, h);
};
window.addEventListener('resize', resize, { passive: true });
resize();
```

## Dispose
Ordre à respecter :
1. `sceneManager.stop()`
2. Pour chaque exhibit : `exhibit.dispose()` → libère géométries + matériaux + textures custom.
3. `renderer.dispose()`.
4. Retirer tous les écouteurs (`AbortController` ou référence stockée).

## Pièges fréquents
- `OrbitControls` garde des écouteurs DOM : appeler `controls.dispose()`.
- Les textures issues de `CanvasTexture` ne sont pas automatiquement libérées : les stocker et `.dispose()` à la fin.
- Les `ShaderMaterial` partagent souvent des uniforms : vérifier qu'aucune `Texture` n'est référencée par deux matériaux avant dispose.
