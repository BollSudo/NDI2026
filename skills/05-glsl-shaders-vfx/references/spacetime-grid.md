# spacetime-grid.md

## Principe
Un `PlaneGeometry(6, 6, 64, 64)` dont le **vertex shader** déforme la hauteur selon le potentiel gravitationnel d'un puits central (`1 / (r + eps)`).

## Vertex
```glsl
varying vec2 vUv;
varying float vDepth;
uniform float uTime;
uniform float uIntensity;
uniform float uReducedMotion;

void main() {
  vUv = uv;
  vec3 p = position;
  float r = length(p.xy);
  float well = -uIntensity / (r * r + 0.15);
  float wave = mix(sin(r * 4.0 - uTime * 2.0) * 0.05, 0.0, uReducedMotion);
  p.z = well + wave;
  vDepth = p.z;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
```

## Fragment (grille émissive)
```glsl
precision highp float;
varying vec2 vUv;
varying float vDepth;

void main() {
  vec2 g = fract(vUv * 20.0);
  float line = smoothstep(0.02, 0.0, min(g.x, g.y));
  vec3 color = mix(vec3(0.4, 0.55, 0.9), vec3(1.0, 0.6, 0.95), -vDepth * 2.0);
  gl_FragColor = vec4(color * line, line);
}
```

## Côté JS
```js
material.side = THREE.DoubleSide;
material.transparent = true;
material.depthWrite = false;
```

## Puits central
Sphère émissive placée à l'origine du plan, légèrement surélevée pour éviter le z-fighting. Son `MeshStandardMaterial.emissive` = `#5b1d7a`, intensité 1.5.
