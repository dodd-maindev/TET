import * as THREE from "three";

/** Filmic color-grading shader with crisp 4-tap unsharp masking and warm Tet vignette. */
export const GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.15 },
    uSaturation: { value: 1.06 },
    uSharpen: { value: 0.10 },
    uTexel: { value: new THREE.Vector2(1 / 1280, 1 / 720) },
  },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uVignette; uniform float uSaturation;
    uniform float uSharpen; uniform vec2 uTexel; varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 avg4 = (
        texture2D(tDiffuse, vUv + vec2(uTexel.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(uTexel.x, 0.0)).rgb +
        texture2D(tDiffuse, vUv + vec2(0.0, uTexel.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, uTexel.y)).rgb
      ) * 0.25;
      vec3 crisp = clamp(tex.rgb + (tex.rgb - avg4) * uSharpen, 0.0, 4.0);
      vec3 base = pow(max(crisp, vec3(0.0)), vec3(1.04));
      float luma = dot(base, vec3(0.2126, 0.7152, 0.0722));
      vec3 col = mix(vec3(luma), base, uSaturation) * vec3(1.015, 1.002, 0.978);
      float vig = 1.0 - smoothstep(0.45, 1.12, length(vUv - 0.5) * 1.42) * uVignette;
      gl_FragColor = vec4(col * vig, tex.a);
    }`,
};

/** Atmospheric bloom and vignette presets across Day, Sunset, Night, and Indoor scenes. */
export const BLOOM_PRESETS = {
  day: { strength: 0.10, radius: 0.30, threshold: 1.35, vignette: 0.15 },
  sunset: { strength: 0.16, radius: 0.36, threshold: 1.25, vignette: 0.19 },
  night: { strength: 0.30, radius: 0.44, threshold: 1.05, vignette: 0.24 },
  indoor: { strength: 0.05, radius: 0.24, threshold: 1.45, vignette: 0.15 },
};
