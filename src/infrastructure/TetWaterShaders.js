/** Shared GLSL: noise, baked shoreline depth, directional wave heights, and live ripple rings. */
import { WATER_DEPTH_GLSL } from "./water/WaterDepthProfile.js";

export const WATER_COMMON_GLSL = `
uniform float uTime, uShoreMax, uMaxDepth, uRampWidth, uSurfaceY, uFogDensity, uFogNear, uFogFar, uNightMix;
uniform vec2 uBoxMin, uBoxSize, uFlowDir; uniform sampler2D uShoreTex; uniform vec4 uRipples[8];
uniform vec3 uFogColor; varying vec3 vWorldPos;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
vec2 shoreSample(vec2 p) { vec4 s = texture2D(uShoreTex, (p - uBoxMin) / uBoxSize); return vec2(s.r * uShoreMax, s.g); }
${WATER_DEPTH_GLSL}
float waterDepth(vec2 p, float sd) { return uSurfaceY - 0.045 + bedDrop(sd); }
float calmMask(vec2 p) { return mix(0.3, 1.0, smoothstep(0.3, 0.75, noise2(p * 0.09 + uTime * 0.012))); }
float waveHeight(vec2 p, float calm) {
  vec2 f = uFlowDir, c = vec2(-f.y, f.x);
  return (noise2(p * 0.9 - f * uTime * 0.32) * 0.62 + noise2(p * 2.4 - c * uTime * 0.28 + 7.1) * 0.38) * calm * 0.075 + noise2(p * 11.0 - f * uTime * 0.9) * 0.005;
}
vec2 rippleSlope(vec2 p) {
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 8; i++) {
    vec4 r = uRipples[i]; float age = uTime - r.z;
    if (age < 0.0 || age > 3.4 || r.w <= 0.0) continue;
    vec2 diff = p - r.xy; float d = length(diff), w = d - age * 0.55;
    float env = exp(-w * w * 22.0) * (1.0 - age / 3.4) * r.w / (1.0 + d * 1.6);
    float dhdr = (24.0 * cos(w * 24.0) - 44.0 * w * sin(w * 24.0)) * env;
    slope += (diff / max(d, 0.001)) * dhdr * 0.016;
  }
  return slope;
}
vec3 waterNormal(vec2 p, float calm) {
  float e = 0.05, h0 = waveHeight(p, calm);
  vec2 rg = rippleSlope(p);
  return normalize(vec3(h0 - waveHeight(p + vec2(e, 0.0), calm) - rg.x * e, e, h0 - waveHeight(p + vec2(0.0, e), calm) - rg.y * e));
}
vec3 applyFog(vec3 c) { float d = length(cameraPosition - vWorldPos); return mix(c, uFogColor, clamp(1.0 - exp(-uFogDensity * uFogDensity * d * d), 0.0, 1.0)); }
`;

export const WATER_VERT = `varying vec3 vWorldPos; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWorldPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;

/** Displaces a flat world-space grid into the real basin: wading shelf, sloping bank, deep floor. */
export const WATER_BED_VERT = `${WATER_COMMON_GLSL}
varying float vInside;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec2 s = shoreSample(wp.xz);
  vInside = s.y;
  wp.y = s.y > 0.5 ? 0.045 - bedDrop(s.x) : -0.06;
  vWorldPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp;
}`;

/** Natural bed seen through clear water: silt, moss, pebbles, refraction wobble, moving caustics. */
export const WATER_BED_FRAG = `${WATER_COMMON_GLSL}
uniform vec3 uBedShallow, uBedMoss, uBedDeep, uCausticColor; varying float vInside;
float causticWeb(vec2 p, float t) {
  vec2 q = p + vec2(noise2(p * 0.6 + t * 0.15), noise2(p * 0.6 - t * 0.12)) * 1.3;
  float a = abs(sin(q.x * 2.0 + t * 0.8) + cos(q.y * 2.1 - t * 0.7)), b = abs(sin((q.x - q.y) * 1.5 - t * 0.6) + cos((q.x + q.y) * 1.4 + t * 0.5));
  return smoothstep(0.55, 0.95, 1.0 - min(a, b) * 0.7);
}
void main() {
  if (vInside < 0.5) discard;
  vec2 p = vWorldPos.xz;
  float depth = max(0.0, uSurfaceY - vWorldPos.y), dn = clamp(depth / max(uMaxDepth, 0.01), 0.0, 1.0);
  vec2 q = p + vec2(sin(p.x * 1.8 + uTime * 1.1) + cos(p.y * 1.7 - uTime * 0.9), cos(p.x * 1.6 - uTime * 0.8) + sin(p.y * 2.1 + uTime)) * (0.022 * depth);
  float mottle = noise2(q * 0.7) * 0.5 + noise2(q * 2.6) * 0.3 + noise2(q * 9.0) * 0.2;
  float pebble = smoothstep(0.62, 0.78, noise2(q * 5.5)) * (1.0 - dn * 0.7);
  vec3 bed = mix(uBedShallow, uBedMoss, smoothstep(0.1, 0.7, dn + (mottle - 0.5) * 0.4));
  bed = mix(bed, uBedDeep, smoothstep(0.5, 1.0, dn)) * (0.72 + mottle * 0.56);
  bed = mix(bed, bed * 0.55 + vec3(0.03), pebble * 0.7);
  float c = causticWeb(q * 1.3, uTime);
  float lightPatch = smoothstep(0.3, 0.75, noise2(p * 0.11 + uTime * 0.02));
  bed += uCausticColor * c * 0.32 * lightPatch * exp(-depth * 1.2) * (1.0 - 0.75 * uNightMix);
  gl_FragColor = vec4(applyFog(bed), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const OBJECT_RIPPLE_VERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** Soft, faint concentric rings where still water laps around emergent rocks and the boat. */
export const OBJECT_RIPPLE_FRAG = `
uniform float uTime, uSeed, uOpacity, uNightMix; varying vec2 vUv;
void main() {
  vec2 d = (vUv - 0.5) * 2.0; float r = length(d);
  if (r > 0.98) discard;
  float ang = atan(d.y, d.x + 1e-5), rw = r + sin(ang * 3.0 + uSeed) * 0.04 + cos(ang * 5.0 - uSeed) * 0.02;
  float wave = fract(rw * 2.2 - uTime * 0.32);
  float ring = smoothstep(0.7, 0.9, wave) * smoothstep(1.0, 0.92, wave);
  float alpha = ring * smoothstep(0.3, 0.46, r) * smoothstep(0.98, 0.5, r) * uOpacity * (1.0 - 0.6 * uNightMix);
  if (alpha < 0.008) discard;
  gl_FragColor = vec4(0.9, 0.96, 0.97, clamp(alpha, 0.0, 0.35));
}`;
