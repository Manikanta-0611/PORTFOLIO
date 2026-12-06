// Liquid-glass layer drawn additively over the physical glass letters.
// One file, two stages: the TypeScript side prepends VERTEX_STAGE or FRAGMENT_STAGE.

uniform float uTime;
uniform float uGlitch;   // 1 = broken digital signal, 0 = settled glass
uniform float uReveal;   // overall opacity, 0..1
uniform vec3  uMouse;    // pointer ray hit on the z=0 plane, world units

varying vec3 vWorldPos;
varying vec3 vNormalW;

float hash11(float n) { return fract(sin(n) * 43758.5453123); }

#ifdef VERTEX_STAGE
void main() {
  vec3 p = position;
  // Slice the letter into horizontal bands and shove each sideways by a random
  // amount that changes ~18 times a second.
  float band = floor(p.y * 14.0);
  float tick = floor(uTime * 18.0);
  float jump = hash11(band * 17.0 + tick) - 0.5;                 // -0.5..0.5
  float gate = step(0.55, hash11(band * 3.1 + tick * 1.7));      // only ~45% of bands move
  p.x += jump * gate * uGlitch * 0.55;

  vec4 world = modelMatrix * vec4(p, 1.0);
  vWorldPos = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);              // valid because scale is uniform
  gl_Position = projectionMatrix * viewMatrix * world;
}
#endif

#ifdef FRAGMENT_STAGE
uniform vec3 uTint;
uniform vec3 uWarm;

// A procedural photo studio sampled by direction. Cheaper than a render target
// and needs no HDR download.
vec3 studio(vec3 d) {
  float up    = smoothstep(-0.4, 1.0, d.y);
  vec3  col   = mix(vec3(0.004, 0.006, 0.012), uTint * 0.22, up);
  float key   = pow(max(dot(d, normalize(vec3(-0.6, 0.7, 0.4))), 0.0), 24.0);  // soft box, top left
  float fill  = pow(max(dot(d, normalize(vec3(0.8, -0.2, 0.5))), 0.0), 40.0);  // warm kicker, right
  float strip = smoothstep(0.06, 0.0, abs(d.y - 0.28));                        // thin horizon light
  return col + vec3(1.4) * key + uWarm * fill + uTint * strip * 0.5;
}

// Height field for caustics: three sine waves bent by each other read as water.
float ripple(vec2 p, float t) {
  p += 0.35 * vec2(sin(p.y * 1.7 + t), cos(p.x * 1.9 - t * 0.8));
  return sin(p.x * 3.1 + t * 1.1) * sin(p.y * 2.7 - t * 0.9) + 0.5 * sin((p.x + p.y) * 4.3 + t * 1.4);
}

void main() {
  vec3 V = normalize(cameraPosition - vWorldPos);   // surface → eye
  vec3 N = normalize(vNormalW);
  if (!gl_FrontFacing) N = -N;

  // Normal map from the height field, by finite differences (slope in x and y).
  vec2  uvw = vWorldPos.xy * 2.2;
  float e   = 0.04;
  float h   = ripple(uvw, uTime);
  vec2  grad = vec2(ripple(uvw + vec2(e, 0.0), uTime) - h, ripple(uvw + vec2(0.0, e), uTime) - h) / e;

  // Proximity: 1 right under the pointer, fading to 0 about two units away.
  float prox = 1.0 - smoothstep(0.0, 2.0, distance(vWorldPos.xy, uMouse.xy));
  N = normalize(N + vec3(grad, 0.0) * (0.035 + 0.06 * prox));

  // Index of refraction rises near the pointer, so the glass "thickens".
  float ior    = mix(1.15, 1.6, prox);
  float facing = clamp(dot(N, V), 0.0, 1.0);
  float edge   = 1.0 - facing;                       // 0 head-on, 1 at grazing angles
  float spread = 0.01 + 0.09 * edge + uGlitch * 0.1; // dispersion, strongest on edges

  // Chromatic aberration: each channel bends by a slightly different amount.
  vec3 refr;
  refr.r = studio(refract(-V, N, 1.0 / (ior - spread))).r;
  refr.g = studio(refract(-V, N, 1.0 / ior)).g;
  refr.b = studio(refract(-V, N, 1.0 / (ior + spread))).b;

  vec3  refl    = studio(reflect(-V, N));
  float fresnel = 0.04 + 0.96 * pow(edge, 4.0);      // Schlick approximation, F0 = 4% for glass
  vec3  rim     = vec3(0.85, 0.9, 1.0) * pow(edge, 2.5) * 0.65;                // chrome edge light
  float caustic = pow(clamp(1.0 - abs(h), 0.0, 1.0), 6.0);                     // bright thin filaments
  vec3  col     = mix(refr, refl, fresnel) + rim + uTint * caustic * (0.12 + 0.5 * prox);

  // Glitch phase: flickering scanlines that melt away as the glass settles.
  float scan = step(0.5, fract(vWorldPos.y * 22.0 + uTime * 9.0));
  col = mix(col, vec3(scan * 0.2, scan * 0.9, 1.0), uGlitch * 0.7);

  gl_FragColor = vec4(col * uReveal, 1.0);           // additive blending: black adds nothing
}
#endif
