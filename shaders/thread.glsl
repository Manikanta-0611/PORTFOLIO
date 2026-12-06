// The glowing thread that ties the chapters together.
uniform float uTime;
uniform float uProgress;  // page scroll, 0..1
uniform vec3  uColor;
uniform vec3  uHot;
varying vec2 vUv;         // x runs along the tube, y runs around it

#ifdef VERTEX_STAGE
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
#endif

#ifdef FRAGMENT_STAGE
void main() {
  // Four pulses travel down the curve. fract() gives a repeating 0..1 ramp;
  // distance from 0.5 turned into a gaussian gives a soft bright packet.
  float ramp  = fract(vUv.x * 4.0 - uTime * 0.28);
  float pulse = exp(-pow((ramp - 0.5) * 11.0, 2.0));
  // The part already travelled stays lit; the road ahead is faint.
  float lit   = 1.0 - smoothstep(uProgress, uProgress + 0.04, vUv.x);
  vec3  col   = uColor * (0.12 + 0.35 * lit) + uHot * pulse * (0.5 + 1.8 * lit);
  float ends  = smoothstep(0.0, 0.03, vUv.x) * smoothstep(1.0, 0.97, vUv.x);   // fade both tips
  gl_FragColor = vec4(col, ends * (0.25 + 0.4 * lit + 0.6 * pulse));
}
#endif
