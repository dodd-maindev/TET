/**
 * WebGL1/WebGL2-safe GLSL shaders for miniature 3D fireflies (head, reddish pronotum, dark elytra,
 * subtle hindwings, luminous lantern abdomen) and soft HDR golden-lime bioluminescent tail glow.
 */
const FF_FN = `
vec3 ffPos(vec3 anc, vec3 orb, float ph, float t, vec2 pPos) {
  float s = orb.z, r = orb.x, b = orb.y;
  vec3 p = anc + vec3(sin(t * s + ph) * r + cos(t * s * 0.57 + ph * 1.7) * r * 0.45, sin(t * s * 1.15 + ph * 0.9) * b, cos(t * s * 0.83 + ph * 1.3) * r + sin(t * s * 0.49 + ph * 2.1) * r * 0.45);
  vec2 raw = p.xz - pPos; float d = length(raw), outerR = 2.45;
  if (d < outerR && p.y < 2.35) {
    float hMask = 1.0 - smoothstep(1.85, 2.35, p.y), minR = 1.05;
    vec2 bias = vec2(cos(ph * 5.13), sin(ph * 5.13)) * 0.08 * (1.0 - smoothstep(0.0, 0.35, d));
    vec2 dir = normalize(raw + bias);
    float pushedD = max(d, mix(minR, outerR, pow(d / outerR, 1.35)));
    p.xz = pPos + dir * mix(d, pushedD, hMask);
    p.y += 0.34 * (1.0 - d / outerR) * hMask;
  }
  return p;
}`;

export const FIREFLY_BODY_VS = `
precision highp float;
attribute vec3 aAnchor, aOrbit; attribute float aPhase, aHue, aPart;
uniform float uTime; uniform vec2 uPlayerPos;
varying float vPulse, vHue, vPart, vFogDepth;
${FF_FN}
void main() {
  vec3 p0 = ffPos(aAnchor, aOrbit, aPhase, uTime, uPlayerPos);
  vec3 p1 = ffPos(aAnchor, aOrbit, aPhase, uTime + 0.08, uPlayerPos);
  vec3 fwd = length(p1 - p0) > 0.0001 ? normalize(p1 - p0) : vec3(0.0, 0.0, 1.0);
  vec3 rt = normalize(abs(fwd.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : cross(vec3(0.0, 1.0, 0.0), fwd));
  vec3 up = cross(fwd, rt), lp = position;
  if (aPart > 0.6 && aPart < 1.5) lp.y += sin(uTime * 36.0 + aPhase * 11.0) * abs(lp.x) * 1.15;
  vec3 wp = p0 + rt * lp.x + up * lp.y + fwd * lp.z;
  vPulse = 0.22 + 0.78 * pow(max(0.0001, 0.5 + 0.5 * sin(uTime * (0.95 + aOrbit.z * 0.75) + aPhase)), 1.7);
  vHue = aHue; vPart = aPart;
  vec4 mv = viewMatrix * modelMatrix * vec4(wp, 1.0); vFogDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

export const FIREFLY_BODY_FS = `
precision mediump float;
uniform float uNightAlpha, uFogDensity;
varying float vPulse, vHue, vPart, vFogDepth;
void main() {
  float fogAttn = clamp(exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth), 0.0, 1.0);
  if (vPart < 0.2) {
    gl_FragColor = vec4(vec3(0.09, 0.06, 0.04), uNightAlpha * fogAttn);
  } else if (vPart < 0.6) {
    gl_FragColor = vec4(vec3(0.42, 0.14, 0.10), uNightAlpha * fogAttn);
  } else if (vPart < 1.5) {
    gl_FragColor = vec4(vec3(0.38, 0.34, 0.22), 0.22 * uNightAlpha * fogAttn);
  } else {
    vec3 col = mix(vec3(1.85, 1.50, 0.32), vec3(1.35, 1.90, 0.36), vHue) * (0.35 + 0.85 * vPulse);
    gl_FragColor = vec4(col, uNightAlpha * fogAttn);
  }
}`;

export const FIREFLY_VS = `
precision highp float;
attribute vec3 aOrbit; attribute float aPhase, aSize, aHue;
uniform float uTime, uPixelRatio; uniform vec2 uPlayerPos;
varying float vPulse, vHue, vFogDepth;
${FF_FN}
void main() {
  vec3 p0 = ffPos(position, aOrbit, aPhase, uTime, uPlayerPos);
  vec3 p1 = ffPos(position, aOrbit, aPhase, uTime + 0.08, uPlayerPos);
  vec3 fwd = length(p1 - p0) > 0.0001 ? normalize(p1 - p0) : vec3(0.0, 0.0, 1.0);
  vec3 wp = p0 - fwd * 0.025;
  vPulse = 0.22 + 0.78 * pow(max(0.0001, 0.5 + 0.5 * sin(uTime * (0.95 + aOrbit.z * 0.75) + aPhase)), 1.7);
  vHue = aHue;
  vec4 mv = viewMatrix * modelMatrix * vec4(wp, 1.0); vFogDepth = -mv.z;
  gl_PointSize = clamp((aSize * uPixelRatio * (0.55 + 0.70 * vPulse)) / max(1.8, vFogDepth), 4.0, 26.0);
  gl_Position = projectionMatrix * mv;
}`;

export const FIREFLY_FS = `
precision mediump float;
uniform float uNightAlpha, uFogDensity;
varying float vPulse, vHue, vFogDepth;
void main() {
  float r = length((gl_PointCoord - 0.5) * 2.0);
  if (r >= 1.0) discard;
  float env = 1.0 - r * r;
  float intensity = (exp(-r * r * 36.0) * 1.4 + exp(-r * r * 7.5) * 0.55 + pow(max(0.0001, 1.0 - r), 3.0) * 0.48) * env;
  vec3 col = mix(vec3(1.55, 1.38, 0.34), vec3(1.15, 1.65, 0.36), vHue);
  float fogAttn = clamp(exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth), 0.0, 1.0);
  float alpha = intensity * uNightAlpha * (0.20 + 0.80 * vPulse) * fogAttn;
  if (alpha < 0.008) discard;
  gl_FragColor = vec4(col, alpha);
}`;
