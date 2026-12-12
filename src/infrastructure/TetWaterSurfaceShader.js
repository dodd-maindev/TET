import { WATER_COMMON_GLSL } from "./TetWaterShaders.js";

/**
 * Physically inspired translucent water surface:
 * glassy Schlick Fresnel reflection, gentle clamped Beer-Lambert depth absorption so fish and bed
 * stay visible even at grazing Third-Person angles, crisp sun glitter, live ripples, and soft shore.
 */
export const WATER_SURFACE_FRAG = `${WATER_COMMON_GLSL}
uniform vec3 uSunDir, uSunColor, uScatterShallow, uScatterDeep, uSkyZenith, uSkyHorizon, uShoreReflect;
uniform float uAbsorb, uSkyBoost;
void main() {
  vec2 p = vWorldPos.xz, s = shoreSample(p);
  float depth = waterDepth(p, s.x);
  vec3 N = waterNormal(p, calmMask(p)), V = normalize(cameraPosition - vWorldPos);
  float F = 0.02 + 0.34 * pow(1.0 - max(dot(N, V), 0.0), 3.8);
  vec3 R = reflect(-V, N); R.y = abs(R.y);
  vec3 sky = mix(uSkyHorizon, uSkyZenith, pow(clamp(R.y, 0.0, 1.0), 0.6));
  vec2 cuv = R.xz / (R.y + 0.18) * 1.4 + uTime * vec2(0.012, 0.006);
  float cloud = smoothstep(0.45, 0.85, noise2(cuv) * 0.65 + noise2(cuv * 2.7) * 0.35);
  sky = mix(sky, uSunColor * 0.96, cloud * 0.42 * (1.0 - uNightMix)) * uSkyBoost;
  float treeBand = (1.0 - smoothstep(0.4, 3.6, s.x)) * (1.0 - smoothstep(0.05, 0.34, R.y)) * smoothstep(0.32, 0.62, noise2(p * 0.12));
  sky = mix(sky, uShoreReflect, treeBand * 0.68);
  vec3 L = normalize(uSunDir);
  float rl = max(dot(R, L), 0.0);
  vec3 spec = uSunColor * (pow(rl, 1400.0) * 5.2 + pow(rl, 240.0) * 0.07) * (1.0 - 0.8 * uNightMix);
  float viewPath = mix(1.0, 1.32, 1.0 - clamp(V.y, 0.0, 1.0));
  float T = exp(-uAbsorb * depth * viewPath);
  vec3 scatter = mix(uScatterShallow, uScatterDeep, 1.0 - exp(-depth * 1.15));
  vec3 lit = scatter * (1.0 - T) * (1.0 - F) + sky * F + spec;
  float alpha = min(0.56, 1.0 - T * (1.0 - F));
  alpha = max(alpha, clamp(dot(spec, vec3(0.33)), 0.0, 0.92));
  float edge = smoothstep(0.0, 0.3, s.x) * s.y;
  float lap = smoothstep(0.58, 0.82, sin(s.x * 9.0 - uTime * 1.4) * 0.5 + 0.5) * (1.0 - smoothstep(0.15, 0.85, s.x));
  lap *= smoothstep(0.35, 0.7, noise2(p * 1.6 + uTime * 0.1)) * (1.0 - 0.6 * uNightMix);
  vec3 col = lit / max(alpha, 0.001);
  float a = alpha * edge;
  float foamA = lap * 0.22 * edge;
  col = mix(col, vec3(0.90, 0.96, 0.96), foamA / max(a + foamA, 0.001));
  gl_FragColor = vec4(applyFog(col), clamp(a + foamA, 0.0, 0.94));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
