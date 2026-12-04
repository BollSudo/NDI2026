precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform float uStabilize;
uniform float uReducedMotion;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  float t = mix(uTime, 0.0, uReducedMotion);
  vec2 cell = floor(vUv * 48.0);
  float n = hash(cell + vec2(floor(t * 2.5), 0.0));
  float glitchThreshold = 0.985 - 0.02 * (1.0 - uStabilize);
  float glitch = step(glitchThreshold, n);

  vec2 centered = vUv - 0.5;
  float r = length(centered);
  float ring = smoothstep(0.42, 0.2, r) * (1.0 - smoothstep(0.1, 0.0, r));

  vec3 coldBlue = vec3(0.45, 0.65, 1.0);
  vec3 warmGreen = vec3(0.9, 1.0, 0.7);
  vec3 color = mix(coldBlue, warmGreen, uStabilize);

  float baseAlpha = ring * (0.4 + 0.3 * sin(t + r * 8.0));
  float alpha = clamp(baseAlpha + glitch * 0.6, 0.0, 1.0);

  gl_FragColor = vec4(color + glitch * 0.3, alpha);
}
