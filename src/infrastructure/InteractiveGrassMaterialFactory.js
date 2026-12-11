import * as THREE from "three";

const VERT_HEADER = `
uniform float uTime;
uniform vec2 uPlayerPos;
uniform float uFadeStart;
uniform float uFadeEnd;
uniform vec4 uTrails[16];
varying float vTip;
varying float vWind;
varying float vShade;
`;

/** Builds MeshLambertMaterial shaders with unflipped blade normals, wind gusts, and arc footstep bending. */
export class InteractiveGrassMaterialFactory {
  /** Creates a real-lighting instanced Lambert grass or wildflower material sharing interactive uniforms. */
  static createMaterial({ isFlower = false } = {}) {
    const uniforms = {
      uTime: { value: 0 },
      uPlayerPos: { value: new THREE.Vector2(0, 0) },
      uFadeStart: { value: 34.0 },
      uFadeEnd: { value: 50.0 },
      uTrails: { value: Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 1.0, 0)) },
    };
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const tipH = isFlower ? "0.52" : "0.35";

    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${VERT_HEADER}`)
        .replace("#include <project_vertex>", InteractiveGrassMaterialFactory.buildProjectChunk(tipH))
        .replace("#include <worldpos_vertex>", "#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined( USE_SHADOWMAP ) || defined( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\n  vec4 worldPosition = gWorld;\n#endif");

      const fragTint = isFlower
        ? `diffuseColor.rgb = mix(vec3(0.32, 0.50, 0.22), diffuseColor.rgb * 1.15, smoothstep(0.68, 0.80, vTip)) * vShade;`
        : `diffuseColor.rgb *= mix(0.60, 1.16, smoothstep(0.0, 1.0, vTip)) * vShade;\ndiffuseColor.rgb += vec3(0.035, 0.055, 0.015) * max(0.0, vWind) * smoothstep(0.25, 1.0, vTip);`;

      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vTip;\nvarying float vWind;\nvarying float vShade;")
        .replace("#include <normal_fragment_begin>", "float faceDirection = 1.0;\nvec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;")
        .replace("#include <color_fragment>", `#include <color_fragment>\n${fragTint}`);
    };
    mat.customProgramCacheKey = () => (isFlower ? "tet-grass-flower-v2" : "tet-grass-turf-v2");
    return { material: mat, uniforms };
  }

  /** Returns the vertex displacement chunk using arc-preserving rotation from the blade root. */
  static buildProjectChunk(tipH) {
    return `
#ifdef USE_INSTANCING
  vec4 gBase = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
#else
  vec4 gBase = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
#endif
  float gDist = 1.0 - smoothstep(uFadeStart, uFadeEnd, distance(gBase.xz, uPlayerPos));
  if (gDist <= 0.001) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vTip = clamp(transformed.y / ${tipH}, 0.0, 1.0);
  vShade = 0.86 + 0.26 * fract(sin(dot(gBase.xz, vec2(12.9898, 78.233))) * 43758.5453);
  vec3 gLocal = transformed * gDist;
#ifdef USE_INSTANCING
  vec4 gWorld = modelMatrix * instanceMatrix * vec4(gLocal, 1.0);
#else
  vec4 gWorld = modelMatrix * vec4(gLocal, 1.0);
#endif
  float gGust = sin(uTime * 1.9 + gWorld.x * 0.16 + gWorld.z * 0.12) * 0.10 + sin(uTime * 3.5 + gWorld.x * 0.52 - gWorld.z * 0.34) * 0.035;
  float gBend = vTip * vTip * gDist;
  gWorld.x += gGust * gBend;
  gWorld.z += gGust * 0.62 * gBend;
  vWind = gGust * vTip;
  for (int i = 0; i < 16; i++) {
    vec4 tr = uTrails[i];
    if (tr.w <= 0.01) continue;
    vec2 diff = gWorld.xz - tr.xy;
    float d2 = dot(diff, diff);
    float r = max(0.25, tr.z);
    if (d2 < r * r) {
      float f = smoothstep(r, 0.0, sqrt(d2)) * tr.w * vTip;
      float ang = clamp(f * 1.25, 0.0, 1.32);
      vec2 push = d2 > 0.0001 ? normalize(diff) : vec2(0.7, 0.7);
      gWorld.xz += push * sin(ang) * gLocal.y;
      gWorld.y -= (1.0 - cos(ang)) * gLocal.y;
    }
  }
  vec4 mvPosition = viewMatrix * gWorld;
  gl_Position = projectionMatrix * mvPosition;`;
  }
}
