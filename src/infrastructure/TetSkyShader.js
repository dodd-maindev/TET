/**
 * Mobile & Desktop WebGL-safe Sky Dome shaders: highp/chord-distance Sun & cratered golden Moon,
 * NaN-safe pow() guards, circular pinpoint stars, Milky Way band, and perspective fBM clouds.
 */
export const SKY_VERT = `
precision highp float;
varying vec3 vWorldDir;
void main() {
  vWorldDir = position;
  mat4 rotView = viewMatrix;
  rotView[3][0] = 0.0; rotView[3][1] = 0.0; rotView[3][2] = 0.0;
  vec4 clipPos = projectionMatrix * rotView * vec4(position, 1.0);
  gl_Position = vec4(clipPos.xy, clipPos.w * 0.9999, clipPos.w);
}`;

export const SKY_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float uTime, uNightMix;
uniform vec3 uSunDir, uMoonDir, uZenithColor, uMidColor, uHorizonColor, uGroundColor, uSunColor;
varying vec3 vWorldDir;

float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 hash33(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm2(vec2 p) { return vnoise(p) * 0.56 + vnoise(p * 2.07 + 4.1) * 0.30 + vnoise(p * 4.31 + 9.7) * 0.14; }

vec3 starLayer(vec3 d, float scale, float radius, float threshold, float t) {
  vec3 p = d * scale, id = floor(p), h = hash33(id);
  if (h.x < threshold) return vec3(0.0);
  vec3 cn = id + 0.25 + h * 0.50;
  float dist = length(d - cn / max(length(cn), 0.001)) * scale;
  float tw = 0.55 + 0.45 * sin(t * (1.8 + h.y * 2.6) + h.z * 50.0);
  vec3 tint = mix(vec3(1.0, 0.88, 0.72), mix(vec3(1.0, 0.99, 0.96), vec3(0.76, 0.86, 1.0), h.z), h.y);
  return tint * smoothstep(radius, radius * 0.12, dist) * tw;
}

void main() {
  vec3 dir = normalize(vWorldDir), sDir = normalize(uSunDir), mDir = normalize(uMoonDir);
  float h = clamp(dir.y, 0.0, 1.0);
  vec3 sky = mix(mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h)), uZenithColor, smoothstep(0.22, 0.88, h));

  float sunDot = max(dot(dir, sDir), 0.0001), sunVis = smoothstep(-0.04, 0.08, sDir.y) * (1.0 - 0.85 * uNightMix);
  float hDot = max(dot(dir.xz / max(length(dir.xz), 0.001), sDir.xz / max(length(sDir.xz), 0.001)), 0.0001);
  sky += uSunColor * pow(hDot, 4.0) * (1.0 - smoothstep(0.0, 0.36, h)) * smoothstep(-0.08, 0.28, sDir.y) * (1.0 - 0.82 * uNightMix) * 0.24;
  sky = mix(uGroundColor, sky, smoothstep(-0.08, 0.04, dir.y));

  float sunDisc = smoothstep(0.054, 0.038, length(dir - sDir));
  sky += uSunColor * (sunDisc * 2.2 + pow(sunDot, 160.0) * 0.75 + pow(sunDot, 14.0) * 0.24) * sunVis;

  float moonDot = max(dot(dir, mDir), 0.0001), dMoon = length(dir - mDir);
  float moonVis = smoothstep(-0.03, 0.08, mDir.y) * smoothstep(0.08, 0.55, uNightMix + 0.35 * (1.0 - max(sDir.y, 0.0)));
  if (moonVis > 0.01 && dMoon < 0.28) {
    vec3 mRt = normalize(cross(vec3(0.0, 1.0, 0.0), mDir)), mUp = cross(mDir, mRt);
    vec2 mUv = vec2(dot(dir, mRt), dot(dir, mUp));
    float craters = fbm2(mUv * 54.0 + vec2(3.1, 1.7)) * 0.68 + fbm2(mUv * 155.0 - vec2(1.4, 5.2)) * 0.32;
    vec3 moonTex = mix(vec3(0.56, 0.48, 0.34), vec3(0.96, 0.89, 0.70), smoothstep(0.32, 0.78, craters)) * (0.70 + 0.28 * smoothstep(0.052, 0.010, length(mUv)));
    sky = mix(sky, moonTex, smoothstep(0.056, 0.044, dMoon) * moonVis);
  }
  sky += vec3(0.96, 0.84, 0.56) * (pow(moonDot, 160.0) * 0.16 + pow(moonDot, 36.0) * 0.045) * moonVis;

  float nightFade = smoothstep(0.28, 0.85, uNightMix) * smoothstep(0.03, 0.24, dir.y);
  if (nightFade > 0.01) {
    float mwBand = pow(max(1.0 - abs(dot(dir, normalize(vec3(0.42, 0.35, -0.84)))), 0.0001), 6.0);
    sky += vec3(0.11, 0.15, 0.28) * mwBand * smoothstep(0.30, 0.85, fbm2(dir.xz * 4.5 + dir.y * 2.0)) * nightFade * 0.65;
    vec3 stars = starLayer(dir, 58.0, 0.16, 0.986, uTime) * 1.35 + starLayer(dir, 128.0, 0.20, 0.982, uTime + 7.0) * 0.85;
    sky += stars * nightFade * (1.0 - smoothstep(0.062, 0.044, dMoon) * moonVis) * (1.0 - pow(moonDot, 48.0) * 0.55);
  }

  vec2 clUv = dir.xz / (max(dir.y, 0.0) + 0.18) * 1.35 + vec2(uTime * 0.012, -uTime * 0.008);
  float cl = smoothstep(0.46, 0.82, fbm2(clUv)) * smoothstep(0.03, 0.22, dir.y);
  vec3 clCol = mix(mix(vec3(0.96, 0.97, 0.99), vec3(1.0, 0.78, 0.62), smoothstep(0.28, 0.02, sDir.y)), vec3(0.16, 0.22, 0.36), uNightMix);
  sky = mix(sky, clCol, cl * mix(0.36, 0.18, uNightMix));

  if (dir.y > -0.05 && dir.y < 0.15) {
    vec2 hDir = dir.xz / max(length(dir.xz), 0.001);
    float a = atan(hDir.y, hDir.x), sunW = smoothstep(0.28, 0.02, sDir.y) * (1.0 - 0.85 * uNightMix);
    float farH = clamp(0.068 + 0.036 * sin(a * 3.0 + 0.4) + 0.022 * cos(a * 7.0 - 1.1) + 0.011 * sin(a * 13.0 + 0.7), 0.025, 0.138);
    vec3 farCol = mix(mix(vec3(0.14, 0.23, 0.29), vec3(0.24, 0.13, 0.18), sunW), vec3(0.005, 0.009, 0.022), uNightMix);
    farCol = mix(uHorizonColor, farCol, smoothstep(0.0, 0.09, max(dir.y, 0.0)) * 0.72 + 0.22);
    sky = mix(sky, farCol, smoothstep(farH + 0.004, farH - 0.004, dir.y) * smoothstep(-0.05, -0.005, dir.y));
    float nearH = clamp(0.028 + 0.014 * sin(a * 5.0 + 1.8) + 0.008 * cos(a * 11.0 - 0.3), 0.012, 0.052);
    vec3 nearCol = mix(mix(vec3(0.052, 0.118, 0.044), vec3(0.075, 0.050, 0.032), sunW), vec3(0.002, 0.0038, 0.007), uNightMix);
    nearCol = mix(uHorizonColor, nearCol, smoothstep(0.0, 0.055, max(dir.y, 0.0)) * 0.65 + 0.35);
    sky = mix(sky, nearCol, smoothstep(nearH + 0.003, nearH - 0.003, dir.y) * smoothstep(-0.05, -0.005, dir.y));
  }
  gl_FragColor = vec4(sky, 1.0);
}`;
