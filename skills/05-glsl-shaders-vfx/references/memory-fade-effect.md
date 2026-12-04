# memory-fade-effect.md

## Narration
Les souvenirs du futur **s'effacent** à l'intro (portail) et **se stabilisent** dans la salle 11 (Horizon 2046). Même shader, uniform `uStabilize` différent.

## Fragment
```glsl
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uStabilize;   // 0 = fade, 1 = stabilize
uniform float uReducedMotion;

float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  float t = mix(uTime, 0.0, uReducedMotion);
  float n = noise(vUv * 50.0 + t * 0.3);
  float glitch = step(0.985 - 0.02 * (1.0 - uStabilize), n);
  float base = smoothstep(0.0, 1.0, vUv.y) * (1.0 - uStabilize * 0.5);
  vec3 color = mix(vec3(0.5, 0.65, 1.0), vec3(0.9, 1.0, 0.7), uStabilize);
  gl_FragColor = vec4(color + glitch * 0.6, base + glitch * 0.3);
}
```

## Côté JS
Transition entre intro et épilogue : animer `uStabilize` de `0.0` à `1.0` sur ~1.2s quand la salle 11 devient active. Puis maj au clic sur "Laisser un vœu" (petit pulse `uStabilize += 0.03`, clampé à 1.0).

## Pour les particules
`PointsMaterial` n'est pas assez expressif → utiliser `ShaderMaterial` avec `gl_PointSize`, `discard` si distance > 0.5 du centre du point (particules rondes).
