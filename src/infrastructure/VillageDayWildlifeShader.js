/**
 * WebGL1/WebGL2-safe GLSL shaders with highp vertex timing, GPU distance culling,
 * 3D hinged wing rotation, flap-and-glide swallow physics, and alpha-cutout textures.
 */
const FLIGHT_FN = `
vec3 dwPos(vec3 anc, vec3 orb, float ph, float sp, float t, float minY, vec2 pPos) {
  float r = orb.x, b = orb.y, s = orb.z;
  vec3 p;
  if (sp < 0.5) {
    p = anc + vec3(sin(t * s + ph) * r + cos(t * 0.43 * s + ph) * r * 0.35, sin(t * 2.1 * s + ph) * b + abs(sin(t * 4.4 + ph)) * 0.08, cos(t * 0.82 * s + ph * 1.3) * r);
  } else if (sp < 1.5) {
    p = anc + vec3(sin(t * s + ph) * r, sin(t * 1.9 * s + ph) * b, sin(t * 2.0 * s + ph) * r * 0.72);
  } else if (sp < 2.5) {
    float dart = smoothstep(-0.25, 0.75, sin(t * 0.62 * s + ph));
    p = anc + vec3(sin(t * s + ph * 1.3) * r * (0.45 + 0.55 * dart), sin(t * 1.3 * s + ph) * b, cos(t * 0.88 * s + ph) * r);
  } else {
    p = anc + vec3(cos(t * s + ph) * r + sin(t * s * 0.5 + ph) * r * 0.25, sin(t * 0.55 * s + ph) * b, sin(t * s + ph) * r * 0.88);
  }
  p.y = max(minY, p.y);
  if (sp < 2.5) {
    vec2 raw = p.xz - pPos; float d = length(raw), outerR = 2.45;
    if (d < outerR && p.y < 2.35) {
      float hMask = 1.0 - smoothstep(1.85, 2.35, p.y), minR = 1.12;
      vec2 bias = vec2(cos(ph * 5.13), sin(ph * 5.13)) * 0.08 * (1.0 - smoothstep(0.0, 0.35, d));
      vec2 dir = normalize(raw + bias);
      float pushedD = max(d, mix(minR, outerR, pow(d / outerR, 1.35)));
      p.xz = pPos + dir * mix(d, pushedD, hMask);
      p.y += 0.28 * (1.0 - d / outerR) * hMask;
    }
  }
  return p;
}`;

export const DAY_WILDLIFE_VS = `
precision highp float;
attribute vec3 aAnchor, aOrbit, aColor; attribute float aPhase, aPart;
uniform float uTime, uMinY, uMaxDist; uniform mediump float uSpecies; uniform vec2 uPlayerPos;
varying vec3 vCol; varying vec2 vUv; varying float vPart, vFogDepth, vLocalY, vLocalZ;
${FLIGHT_FN}
void main() {
  if (uMaxDist > 1.0 && distance(aAnchor.xz, uPlayerPos) > uMaxDist) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return;
  }
  vec3 p0 = dwPos(aAnchor, aOrbit, aPhase, uSpecies, uTime, uMinY, uPlayerPos);
  vec3 p1 = dwPos(aAnchor, aOrbit, aPhase, uSpecies, uTime + 0.06, uMinY, uPlayerPos);
  vec3 dMove = p1 - p0;
  vec3 fwd = length(dMove) > 0.0001 ? normalize(dMove) : vec3(0.0, 0.0, 1.0);
  vec3 rt = normalize(abs(fwd.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : cross(vec3(0.0, 1.0, 0.0), fwd));
  vec3 up = cross(fwd, rt);

  vec3 lp = position;
  if (aPart > 0.5 && aPart < 2.5) {
    float side = aPart < 1.5 ? -1.0 : 1.0, flap = 0.0;
    if (uSpecies < 0.5) flap = 0.18 + 0.74 * sin(uTime * 11.5 + aPhase * 7.0);
    else if (uSpecies < 1.5) flap = 0.12 + 0.58 * sin(uTime * 42.0 + aPhase * 9.0);
    else if (uSpecies < 2.5) flap = 0.06 + 0.28 * sin(uTime * 32.0 + aPhase * 7.0 + lp.z * 26.0);
    else flap = mix(0.08, 0.52 * sin(uTime * 9.2 + aPhase * 7.0), smoothstep(-0.2, 0.4, sin(uTime * 1.15 + aPhase * 5.0)));
    float ang = side * flap, c = cos(ang), s = sin(ang);
    lp.xy = vec2(lp.x * c - lp.y * s, lp.x * s + lp.y * c);
  }
  vec3 wp = p0 + rt * lp.x + up * lp.y + fwd * lp.z;
  vCol = aColor; vUv = uv; vPart = aPart; vLocalY = position.y; vLocalZ = position.z;
  vec4 mv = viewMatrix * modelMatrix * vec4(wp, 1.0); vFogDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

export const DAY_WILDLIFE_FS = `
precision mediump float;
uniform sampler2D uTex; uniform float uDayAlpha, uFogDensity; uniform mediump float uSpecies; uniform vec3 uFogColor;
varying vec3 vCol; varying vec2 vUv; varying float vPart, vFogDepth, vLocalY, vLocalZ;
void main() {
  float fogF = clamp(1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth), 0.0, 1.0);
  vec3 base = vCol; float alpha = 0.98;
  if (vPart > 0.5 && vPart < 2.5) {
    vec4 tex = texture2D(uTex, vUv);
    if (tex.a < 0.16) discard;
    base = uSpecies < 0.5 ? tex.rgb * vCol * 1.18 : tex.rgb;
    alpha = (uSpecies > 0.5 && uSpecies < 2.5 ? tex.a * 0.72 : 0.98);
  } else if (uSpecies < 0.5) {
    base = vec3(0.08, 0.06, 0.05);
  } else if (uSpecies < 1.5) {
    base = mix(vec3(0.07, 0.05, 0.03), vec3(0.95, 0.72, 0.08), step(0.0, sin(vLocalZ * 260.0)));
  } else if (uSpecies < 2.5) {
    base = vCol * 0.88;
  } else {
    base = (vPart > 2.5 || vLocalY > -0.003) ? vec3(0.08, 0.13, 0.25) : vec3(0.95, 0.94, 0.92);
  }
  vec3 lin = clamp(mix(base, uFogColor, fogF), 0.0, 1.0);
  gl_FragColor = vec4(mix(lin, sqrt(lin), 0.88), alpha * uDayAlpha);
}`;
