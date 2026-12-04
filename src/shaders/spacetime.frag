precision highp float;

varying vec2 vUv;
varying float vDepth;

void main() {
  vec2 g = fract(vUv * 20.0);
  float lineX = smoothstep(0.03, 0.0, g.x);
  float lineY = smoothstep(0.03, 0.0, g.y);
  float grid = max(lineX, lineY);
  vec3 cold = vec3(0.4, 0.55, 0.9);
  vec3 warm = vec3(1.0, 0.6, 0.95);
  vec3 color = mix(cold, warm, clamp(-vDepth * 1.5, 0.0, 1.0));
  float alpha = grid * 0.85;
  gl_FragColor = vec4(color * grid, alpha);
}
