/**
 * Photorealistic GPU pyrotechnic curved ribbon & smoke shaders (precision highp float).
 */
export const FIREWORK_STREAK_VERTEX = `
precision highp float;
attribute vec3 aStartPos, aVel, aColorCore, aColorTail;
attribute vec4 aParams, aStyle;
uniform float uTime, uAspect;
varying vec2 vUv;
varying vec3 vCore, vTail;
varying float vAgeFrac, vStrobe, vKind;

vec3 evalPos(float t, float drag, float grav) {
  float invD = 1.0 / drag, e = exp(-drag * t), dragDist = (1.0 - e) * invD, gravDrop = (grav * invD) * (t - dragDist);
  vec3 wind = (aStyle.w > 0.5 && aStyle.w < 1.5)
    ? vec3(0.45 * sin(aStartPos.x * 0.65 + t * 1.15), 0.0, 0.35 * cos(aStartPos.z * 0.65 + t * 0.95)) * (t * t * 0.24)
    : vec3(0.0);
  vec3 p = aStartPos + aVel * dragDist + vec3(0.0, -gravDrop, 0.0) + wind;
  if (aStyle.w > 1.5 && aStyle.w < 2.5) p.y += t * 0.35;
  return p;
}

void main() {
  float age = uTime - aParams.x, life = max(aParams.y, 0.001);
  if (age < 0.0 || age > life) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vAgeFrac = 2.0; return; }
  float u = age / life, drag = max(aParams.z, 0.001), grav = aParams.w;
  bool isHalo = (aStyle.w > 1.5 && aStyle.w < 2.5), isPoint = (aStyle.w > 1.5);
  float rScale = isHalo ? (0.45 + 1.45 * sqrt(u)) : mix(1.0, 0.38, u), hw;
  if (isPoint) {
    vec4 clipH = projectionMatrix * modelViewMatrix * vec4(evalPos(age, drag, grav), 1.0);
    if (clipH.w <= 0.12) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vAgeFrac = 2.0; return; }
    hw = max((aStyle.x * 0.90 / max(clipH.w, 1.0)) * rScale, isHalo ? 0.01 : 0.0017 * clamp(aStyle.x * 6.5, 0.75, 1.55));
    gl_Position = vec4((clipH.xy / clipH.w + (position.xy * 2.0 * hw) / vec2(uAspect, 1.0)) * clipH.w, clipH.z, clipH.w);
  } else {
    float dtTail = clamp(aStyle.y * (1.0 - 0.18 * u), 0.0, 0.54), tS = max(0.0, age - (1.0 - uv.y) * dtTail);
    vec3 pS = evalPos(tS, drag, grav), vS = aVel * exp(-drag * tS) + vec3(0.0, -(grav / drag) * (1.0 - exp(-drag * tS)), 0.0);
    vec4 clipS = projectionMatrix * modelViewMatrix * vec4(pS, 1.0);
    if (clipS.w <= 0.12) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vAgeFrac = 2.0; return; }
    vec4 clipN = projectionMatrix * modelViewMatrix * vec4(pS + vS * 0.04, 1.0);
    vec2 ndcS = clipS.xy / clipS.w, ndcN = clipN.w > 0.12 ? (clipN.xy / clipN.w) : ndcS;
    vec2 diff = (ndcN - ndcS) * vec2(uAspect, 1.0);
    float len = length(diff);
    vec2 dir = len > 0.0002 ? diff / len : vec2(0.0, -1.0), perp = vec2(dir.y, -dir.x);
    hw = max((aStyle.x * 0.90 / max(clipS.w, 1.0)) * rScale, 0.0017 * clamp(aStyle.x * 6.5, 0.75, 1.55));
    float wTaper = hw * mix(0.45, 1.0, uv.y), headTip = uv.y > 0.99 ? hw * 1.15 : 0.0;
    gl_Position = vec4((ndcS + (perp * (position.x * 2.0 * wTaper) + dir * headTip) / vec2(uAspect, 1.0)) * clipS.w, clipS.z, clipS.w);
  }
  vUv = uv; vCore = aColorCore; vTail = aColorTail; vAgeFrac = u; vStrobe = aStyle.z; vKind = aStyle.w;
}
`;

export const FIREWORK_STREAK_FRAGMENT = `
precision highp float;
varying vec2 vUv;
varying vec3 vCore, vTail;
varying float vAgeFrac, vStrobe, vKind;

void main() {
  if (vAgeFrac > 1.0 || vAgeFrac < 0.0) discard;
  if (vKind > 1.5 && vKind < 2.5) {
    float r = length(vUv - 0.5) * 2.0;
    float flash = exp(-r * r * 6.5) * pow(max(0.0, 1.0 - vAgeFrac / 0.18), 1.8) * step(vAgeFrac, 0.18);
    float smoke = exp(-r * r * 2.6) * sin(min(1.0, vAgeFrac / 0.98) * 3.14159) * 0.15;
    vec3 fCol = mix(vec3(1.0), vCore, 0.72) * (flash * 1.45);
    vec3 sCol = mix(vec3(0.40, 0.42, 0.50), vCore, 0.40) * smoke;
    float al = clamp(flash + smoke, 0.0, 1.0);
    if (al < 0.006) discard;
    gl_FragColor = vec4(fCol + sCol, al); return;
  }
  vec3 hot = vec3(1.0, 0.99, 0.98);
  vec3 col = vAgeFrac < 0.06 ? mix(hot, vCore, smoothstep(0.0, 0.06, vAgeFrac)) : mix(vCore, vTail, smoothstep(0.34, 0.90, vAgeFrac));
  if (vKind > 2.5) {
    vec2 d = (vUv - 0.5) * 2.0; float r = length(d);
    float crossD = exp(-abs(d.x) * 18.0) * exp(-abs(d.y) * 2.8) + exp(-abs(d.y) * 18.0) * exp(-abs(d.x) * 2.8);
    float coreD = exp(-r * r * 28.0) + crossD * 0.55;
    float fade = pow(max(0.0, 1.0 - vAgeFrac), 1.20), al = clamp(coreD * fade * 1.75, 0.0, 1.0);
    if (al < 0.01) discard;
    gl_FragColor = vec4(col * (2.2 * coreD * fade), al); return;
  }
  float across = abs(vUv.x - 0.5) * 2.0, coreMask = exp(-across * across * 22.0), glowMask = exp(-across * across * 6.5) * 0.22;
  float tail = pow(smoothstep(0.0, 0.90, vUv.y), 1.80), rH = pow(across, 2.0) + pow(max(0.0, abs(vUv.y - 0.90) * 6.8), 2.0);
  float shimmer = 0.76 + 0.24 * sin(vUv.y * 26.0 + vAgeFrac * 18.0 + vTail.r * 37.0);
  float headCore = exp(-rH * 26.0) * 1.95, headGlow = exp(-rH * 8.5) * 0.28;
  float glit = (vStrobe > 0.5 && vAgeFrac > 0.28)
    ? mix(0.40, 2.25, pow(max(0.0, 0.5 + 0.5 * sin(vAgeFrac * vStrobe * 6.283 + vTail.r * 53.0)), 3.0)) : 1.0;
  float lifeFade = pow(max(0.0, 1.0 - vAgeFrac), 0.85) * glit;
  float coreBody = (tail * coreMask * shimmer + headCore) * lifeFade, glowBody = (tail * glowMask * 0.65 + headGlow) * lifeFade;
  float alpha = clamp(coreBody + glowBody, 0.0, 1.0);
  if (alpha < 0.008) discard;
  vec3 coreRgb = mix(col, hot, clamp(headCore * 0.20, 0.0, 0.30)) * (2.25 * coreBody), glowRgb = col * (glowBody * 1.15);
  gl_FragColor = vec4(coreRgb + glowRgb, alpha);
}
`;
