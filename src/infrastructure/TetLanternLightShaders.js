/**
 * Additive Gaussian halo & ground light-pool GLSL shaders for village Tet lanterns.
 */
export const HALO_VS = `uniform float uTime;
attribute vec3 aPos; attribute float aRadius; attribute float aPhase;
varying vec2 vUv; varying float vPulse; varying float vFogD;
void main() {
  vUv = uv; vPulse = 0.93 + 0.07 * sin(uTime * 2.4 + aPhase);
  vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 wp = aPos + (rt * position.x + up * position.y) * aRadius * (0.98 + 0.04 * vPulse);
  vec4 mv = viewMatrix * vec4(wp, 1.0); vFogD = -mv.z; gl_Position = projectionMatrix * mv;
}`;

export const HALO_FS = `uniform float uGain; uniform float uFogDensity;
varying vec2 vUv; varying float vPulse; varying float vFogD;
void main() {
  if (uGain <= 0.01) discard;
  vec2 d = vUv * 2.0 - 1.0; float r2 = dot(d, d);
  if (r2 >= 1.0) discard;
  float glow = exp(-r2 * 5.8) * 0.55 + exp(-r2 * 18.0) * 0.45;
  glow *= smoothstep(1.0, 0.12, r2) * uGain * vPulse;
  vec3 col = mix(vec3(0.95, 0.28, 0.07), vec3(1.0, 0.78, 0.36), exp(-r2 * 7.0));
  gl_FragColor = vec4(col * glow * exp(-uFogDensity * uFogDensity * vFogD * vFogD * 0.7), 1.0);
}`;

export const POOL_VS = `uniform float uTime;
attribute vec3 aPoolPos; attribute vec3 aPoolMeta;
varying vec2 vUv; varying float vAlpha; varying float vFogD;
void main() {
  vUv = uv;
  vAlpha = aPoolMeta.y * (0.94 + 0.06 * sin(uTime * 2.1 + aPoolMeta.z));
  vec3 wp = vec3(aPoolPos.x + position.x * aPoolMeta.x, aPoolPos.y, aPoolPos.z + position.y * aPoolMeta.x);
  vec4 mv = viewMatrix * vec4(wp, 1.0); vFogD = -mv.z; gl_Position = projectionMatrix * mv;
}`;

export const POOL_FS = `uniform float uGain; uniform float uFogDensity;
varying vec2 vUv; varying float vAlpha; varying float vFogD;
void main() {
  if (uGain <= 0.01) discard;
  vec2 d = vUv * 2.0 - 1.0; float r2 = dot(d, d);
  if (r2 >= 1.0) discard;
  float att = (1.0 / (1.0 + r2 * 7.5)) * smoothstep(1.0, 0.06, sqrt(r2));
  vec3 col = mix(vec3(0.92, 0.36, 0.08), vec3(1.0, 0.76, 0.34), exp(-r2 * 3.8));
  gl_FragColor = vec4(col * (att * vAlpha * uGain * exp(-uFogDensity * uFogDensity * vFogD * vFogD)), 1.0);
}`;
