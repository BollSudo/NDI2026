precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform float uIntensity;
uniform float uReducedMotion;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  float t = mix(uTime * 1.5, uTime * 0.2, uReducedMotion);
  vec2 uv = vUv;
  uv.x += (noise(vec2(uv.y * 6.0, t)) - 0.5) * 0.12;
  float n = fbm(uv * vec2(3.0, 6.0) + vec2(0.0, -t));
  float heat = smoothstep(0.0, 1.0, uv.y) * (0.75 + 0.5 * n) * uIntensity;
  vec3 hot = vec3(1.0, 0.9, 0.55);
  vec3 cool = vec3(1.0, 0.25, 0.02);
  vec3 color = mix(hot, cool, clamp(1.0 - heat, 0.0, 1.0));
  float shape = smoothstep(0.0, 0.25, uv.y) * (1.0 - smoothstep(0.55, 1.1, uv.y));
  float edge = smoothstep(0.05, 0.45, 0.5 - abs(uv.x - 0.5));
  float alpha = clamp(heat * shape * edge, 0.0, 1.0);
  gl_FragColor = vec4(color, alpha);
}
