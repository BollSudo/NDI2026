# fire-and-particles.md

## Shader de flamme (vertex)
```glsl
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
```

## Shader de flamme (fragment)
Gradient vertical chaud + bruit pseudo-aléatoire modulé par le temps.
```glsl
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uIntensity;
uniform float uReducedMotion;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float a = hash(i), b = hash(i + vec2(1,0));
  float c = hash(i + vec2(0,1)), d = hash(i + vec2(1,1));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void main() {
  float t = mix(uTime * 1.5, uTime * 0.2, uReducedMotion);
  float n = noise(vUv * vec2(4.0, 8.0) + vec2(0.0, -t));
  float heat = smoothstep(0.0, 1.0, vUv.y) * (0.8 + 0.4 * n) * uIntensity;
  vec3 color = mix(vec3(1.0, 0.8, 0.2), vec3(1.0, 0.25, 0.0), 1.0 - heat);
  float alpha = smoothstep(0.1, 0.9, heat) * (1.0 - vUv.y);
  gl_FragColor = vec4(color, alpha);
}
```

## Particules d'étincelles
`THREE.Points` + buffer attributes `position`, `velocity`, `life`. Update :
```js
for (let i = 0; i < count; i++) {
  positions[i * 3 + 1] += velocities[i] * dt;
  lives[i] -= dt;
  if (lives[i] <= 0) resetParticle(i);
}
positionAttr.needsUpdate = true;
```

## Pièges
- `depthWrite = false` sinon les particules trouent le rendu.
- `blending = THREE.AdditiveBlending` pour l'effet glow.
- Clamp le nombre de particules : **400 max** pour tenir 60 FPS sur GPU intégré.
