// Slow drifting haze on a far plane. A 2D stand-in for volumetric fog.
uniform float uTime;
uniform vec3  uColor;
varying vec2 vUv;

#ifdef VERTEX_STAGE
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
#endif

#ifdef FRAGMENT_STAGE
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);                           // smooth interpolation weights
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec2 p = vUv * vec2(4.0, 2.5);
  float n = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {                          // four octaves: each finer and weaker
    n += a * noise(p + uTime * 0.025 * float(i + 1));
    p *= 2.03; a *= 0.5;
  }
  float falloff = smoothstep(0.75, 0.1, distance(vUv, vec2(0.5)));
  gl_FragColor = vec4(uColor, pow(n, 2.2) * falloff * 0.35);
}
#endif
