# 01 — Setup Vite Vanilla + Three.js

## Objectif
Poser un projet Vite minimal, ES Modules, qui boote Three.js avec un cycle de vie propre : renderer, scene, loop, resize, dispose.

## Quand l'utiliser
Phase 1 du projet. Toute initialisation `package.json`, `vite.config.js`, `index.html`, `src/main.js`, `src/core/SceneManager.js`.

## Règles non négociables
- **Zéro framework UI** (React / Vue / Svelte / Angular interdits).
- **Trois.js uniquement** (`three`) pour la 3D. Pas de moteur tiers.
- Modules **ES uniquement** (`type: "module"`, pas de CommonJS).
- `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` — jamais plus.
- Détection WebGL **avant** d'instancier le renderer. Fallback vers le mode lecture HTML si absent.
- **Aucune allocation** dans la boucle (`new THREE.Vector3()`, tableau littéral, closure) : tous les temporaires sont réutilisés.

## Checklist
- [ ] `package.json` liste `vite` (dev) et `three` (runtime) — rien d'autre côté runtime.
- [ ] `vite.config.js` : `base: './'` (déploiement statique) et `manualChunks` pour isoler `three` du bundle principal.
- [ ] `index.html` : balises `<canvas id="app-canvas">`, `<main id="hud">` et fallback `<noscript>` + `<section id="reading-mode">`.
- [ ] `src/main.js` : détecte WebGL → monte `SceneManager` → sinon active le Mode Lecture.
- [ ] `src/core/SceneManager.js` : expose `init()`, `start()`, `stop()`, `dispose()`.
- [ ] `window.addEventListener('visibilitychange', …)` met en pause la boucle quand l'onglet n'est pas visible.
- [ ] `window.addEventListener('resize', …)` met à jour `renderer.setSize` et `camera.aspect`.

## Interface SceneManager (contrat)
```js
import * as THREE from 'three';

export function createSceneManager({ canvas, store }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  let running = false;
  const clock = new THREE.Clock();
  const updaters = new Set();

  function loop() {
    if (!running) return;
    const dt = clock.getDelta();
    const t = clock.elapsedTime;
    updaters.forEach((u) => u(t, dt));
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  return {
    scene, camera, renderer,
    add: (obj) => scene.add(obj),
    onUpdate: (fn) => (updaters.add(fn), () => updaters.delete(fn)),
    start() { running = true; clock.start(); requestAnimationFrame(loop); },
    stop() { running = false; clock.stop(); },
    resize(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    dispose() {
      running = false;
      renderer.dispose();
      scene.traverse((obj) => {
        obj.geometry?.dispose?.();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
    },
  };
}
```

## Références
- [`references/vite-config-template.md`](./references/vite-config-template.md)
- [`references/webgl-lifecycle.md`](./references/webgl-lifecycle.md)
