// Floating dust (GL points) with perspective size attenuation.
uniform float uTime;
uniform float uScroll;   // parallax offset in world units
uniform float uSpan;     // vertical wrap distance
uniform float uSize;
uniform vec3  uColor;
varying float vAlpha;

#ifdef VERTEX_STAGE
attribute float aSeed;
void main() {
  vec3 p = position;
  p.x += sin(uTime * 0.12 + aSeed * 6.283) * 0.3;
  float y = p.y + uScroll + uTime * 0.03 * (0.5 + aSeed);
  p.y = mod(y + uSpan * 0.5, uSpan) - uSpan * 0.5;      // wrap so the field never runs out
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (0.4 + aSeed) * (10.0 / -mv.z); // farther (larger -z) → smaller
  gl_Position = projectionMatrix * mv;
  vAlpha = 0.15 + 0.55 * fract(aSeed * 7.3);
}
#endif

#ifdef FRAGMENT_STAGE
void main() {
  float d = length(gl_PointCoord - 0.5);                // distance from sprite centre
  gl_FragColor = vec4(uColor, smoothstep(0.5, 0.05, d) * vAlpha);
}
#endif
