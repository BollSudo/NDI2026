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
