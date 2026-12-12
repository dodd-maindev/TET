const NOISE_FN = `
float hash21(vec2 p) { p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 43.2); return fract(p.x * p.y); }
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}`;

/** Soft curved double-filament translucent water trail following the fish's real swim curve. */
export const WAKE_RIBBON_VERT = `
attribute float aFade;
varying vec2 vUv; varying float vFade;
void main() {
  vUv = uv; vFade = aFade;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const WAKE_RIBBON_FRAG = `${NOISE_FN}
uniform float uTime, uSeed;
varying vec2 vUv; varying float vFade;
void main() {
  float u = vUv.x, lat = (vUv.y - 0.5) * 2.0;
  float edgeFade = pow(clamp(1.0 - abs(lat), 0.0, 1.0), 1.35);
  float wisp = exp(-pow(abs(lat) - 0.44, 2.0) * 8.5) + exp(-lat * lat * 3.4) * 0.42;
  float flow = noise2(vec2(u * 4.8 - uTime * 0.65, lat * 2.3 + uSeed));
  float breakup = smoothstep(0.18, 0.85, flow + 0.34 * (1.0 - u));
  float lenFade = smoothstep(0.0, 0.09, u) * pow(clamp(1.0 - u, 0.0, 1.0), 1.75);
  float alpha = clamp(edgeFade * wisp * breakup * lenFade * vFade * 0.44, 0.0, 0.46);
  if (alpha < 0.006) discard;
  gl_FragColor = vec4(0.94, 0.99, 1.0, alpha);
}`;

/** Thin, softly feathered, organically imperfect expanding water ripple rings. */
export const RIPPLE_RING_VERT = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export const RIPPLE_RING_FRAG = `
uniform float uProgress, uSeed, uStrength;
varying vec2 vUv;
void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float r = length(p), ang = atan(p.y, p.x + 1e-5);
  float rw = r + sin(ang * 3.0 + uSeed) * 0.042 + cos(ang * 5.0 - uSeed * 1.3) * 0.024;
  float ring1 = exp(-pow((rw - mix(0.20, 0.88, uProgress)) * 17.0, 2.0));
  float ring2 = exp(-pow((rw - mix(0.08, 0.60, uProgress)) * 21.0, 2.0)) * 0.62;
  float env = smoothstep(0.0, 0.14, uProgress) * pow(clamp(1.0 - uProgress, 0.0, 1.0), 1.55) * smoothstep(0.98, 0.72, r);
  float alpha = (ring1 + ring2) * env * uStrength;
  if (alpha < 0.006) discard;
  gl_FragColor = vec4(0.96, 1.0, 1.0, clamp(alpha * 1.45, 0.0, 0.42));
}`;

/** Tiny glossy translucent water bubble with circular rim highlight and gentle alpha fade. */
export const BUBBLE_VERT = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export const BUBBLE_FRAG = `
uniform float uAlpha;
varying vec2 vUv;
void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float r = length(p);
  if (r > 0.98) discard;
  float rim = smoothstep(0.45, 0.88, r) * smoothstep(0.98, 0.82, r);
  float glint = exp(-dot(p - vec2(-0.34, 0.34), p - vec2(-0.34, 0.34)) * 14.0);
  float body = (0.14 + rim * 0.55 + glint * 0.75) * uAlpha;
  gl_FragColor = vec4(0.92, 0.99, 1.0, clamp(body, 0.0, 0.72));
}`;
