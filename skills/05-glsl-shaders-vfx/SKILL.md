# 05 — Shaders GLSL & VFX

## Objectif
Écrire des **shaders custom légers** et des systèmes de particules pour les effets signature : flamme, courbure espace-temps, souvenirs qui s'effacent / se stabilisent.

## Quand l'utiliser
Phase 4. Fichiers : `src/shaders/*.js`, utilisés dans `EnvironmentFX.js` et certains exhibits.

## Règles non négociables
- **Un seul `ShaderMaterial` par effet partagé**. Pas d'instance par exhibit si l'uniform n'en demande pas.
- Uniforms obligatoires : `uTime` (float), `uIntensity` (float), `uReducedMotion` (float 0/1).
- Jamais de `GLSL` compilé côté runtime depuis une chaîne lue au fetch : tout est bundlé par Vite (`import glsl from './fire.glsl?raw'`).
- Précision : `precision highp float;` dans le fragment, `mediump` acceptable pour le vertex.
- Fallback graceful : si `renderer.capabilities.isWebGL2 === false`, désactiver les effets non essentiels (grille spacetime), ne jamais crasher.

## Format d'export d'un shader
```js
// src/shaders/fireShader.js
import vertexShader from './fire.vert?raw';
import fragmentShader from './fire.frag?raw';
import * as THREE from 'three';

export function createFireMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uReducedMotion: { value: 0 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
  });
}
```

Dans `update()`, mettre à jour `material.uniforms.uTime.value = elapsedTime` — **pas d'allocation**.

## Checklist
- [ ] Chaque shader a un vertex + fragment en fichiers séparés `.vert` / `.frag` chargés `?raw`.
- [ ] `uReducedMotion` est lu depuis le store et propagé aux materials.
- [ ] Les shaders de particules désactivent `depthWrite` et activent `blending: AdditiveBlending`.
- [ ] Shader `spacetime` : préserver la forme centrale (puits) même si `uReducedMotion = 1` (déformation statique autorisée).
- [ ] `material.dispose()` dans le `dispose()` de l'exhibit porteur.

## Références
- [`references/fire-and-particles.md`](./references/fire-and-particles.md)
- [`references/spacetime-grid.md`](./references/spacetime-grid.md)
- [`references/memory-fade-effect.md`](./references/memory-fade-effect.md)
