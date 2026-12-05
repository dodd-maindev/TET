const NOISE_GLSL = `
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}`;

export const WATER_BED_VERT = `varying vec3 vWorldPos; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWorldPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;

export const WATER_SURF_VERT = `uniform float uTime; varying vec3 vWorldPos; void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  wp.y += sin(wp.x * 0.85 + uTime * 1.25) * cos(wp.z * 0.78 - uTime * 1.05) * 0.011;
  vWorldPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp;
}`;

export const WATER_BED_FRAG = `${NOISE_GLSL}
uniform float uTime, uRadius, uFogDensity, uNightMix;
uniform vec2 uCenter; uniform vec3 uSandColor, uMossColor, uDeepBedColor, uCausticColor, uFogColor; varying vec3 vWorldPos;
float causticWeb(vec2 p, float t) {
  vec2 q = p * 0.92 + vec2(noise2(p * 0.55 + t * 0.16), noise2(p * 0.55 - t * 0.13)) * 1.6;
  float a = abs(sin(q.x * 1.85 + t * 0.85) + cos(q.y * 1.95 - t * 0.72));
  float b = abs(sin((q.x - q.y) * 1.45 - t * 0.65) + cos((q.x + q.y) * 1.35 + t * 0.55));
  return pow(clamp(1.0 - min(a, b) * 0.68, 0.0, 1.0), 2.6);
}
void main() {
  vec2 p = vWorldPos.xz;
  float dist = clamp(length(p - uCenter) / max(uRadius, 0.1), 0.0, 1.0);
  float mottle = noise2(p * 0.6) * 0.6 + noise2(p * 1.9) * 0.4;
  float deepMask = 1.0 - smoothstep(0.08, 0.86, dist + (mottle - 0.5) * 0.08);
  vec3 bank = mix(uSandColor * 0.78, uSandColor * 1.02, mottle);
  vec3 bed = mix(mix(bank, uMossColor, smoothstep(0.14, 0.48, deepMask)), uDeepBedColor, smoothstep(0.42, 0.88, deepMask));
  bed += uCausticColor * causticWeb(p, uTime) * mix(0.28, 0.07, deepMask) * (1.0 - 0.72 * uNightMix);
  float fogD = length(cameraPosition - vWorldPos);
  vec3 col = mix(bed, uFogColor, clamp(1.0 - exp(-uFogDensity * uFogDensity * fogD * fogD), 0.0, 1.0));
  gl_FragColor = vec4(col, smoothstep(1.0, 0.89, dist));
}`;

export const WATER_SURF_FRAG = `${NOISE_GLSL}
uniform float uTime, uRadius, uFogDensity, uNightMix;
uniform vec2 uCenter; uniform vec3 uSunDir, uShallowTint, uDeepTint, uSkyColor, uFogColor; varying vec3 vWorldPos;
void main() {
  vec2 p = vWorldPos.xz;
  float dist = clamp(length(p - uCenter) / max(uRadius, 0.1), 0.0, 1.0);
  float deepMask = 1.0 - smoothstep(0.10, 0.88, dist);
  vec2 nBase = vec2(cos(p.x * 1.45 + uTime * 1.4), sin(p.y * 1.38 - uTime * 1.25)) * 0.055 + vec2(noise2(p * 2.4 + uTime * 0.25) - 0.5) * 0.045;
  vec3 N = normalize(vec3(nBase.x, 1.0, nBase.y)), V = normalize(cameraPosition - vWorldPos);
  float fresnel = 0.07 + 0.44 * pow(1.0 - max(dot(N, V), 0.0), 3.2);
  vec3 waterCol = mix(mix(uShallowTint, uDeepTint, deepMask), uSkyColor, clamp(fresnel, 0.0, 0.50));
  float spec = pow(max(dot(N, normalize(normalize(uSunDir) + V)), 0.0), 84.0) * (1.0 - 0.7 * uNightMix);
  waterCol += vec3(1.0, 0.96, 0.86) * spec * 0.52;
  float shoreRipple = smoothstep(0.81, 0.97, dist) * pow(0.5 + 0.5 * sin(dist * 34.0 - uTime * 1.8), 3.0);
  waterCol = mix(waterCol, vec3(0.90, 0.96, 0.95), shoreRipple * 0.24 * (1.0 - 0.45 * uNightMix));
  float fogD = length(cameraPosition - vWorldPos);
  waterCol = mix(waterCol, uFogColor, clamp(1.0 - exp(-uFogDensity * uFogDensity * fogD * fogD), 0.0, 1.0));
  float alpha = clamp(mix(0.28, 0.70, deepMask) * smoothstep(1.0, 0.89, dist), 0.0, 0.86);
  gl_FragColor = vec4(waterCol, alpha);
}`;
