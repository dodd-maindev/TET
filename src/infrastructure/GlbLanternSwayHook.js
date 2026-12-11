const SWAY_UNIFORM = { value: 0 };

/**
 * Injects gentle GPU wind pendulum sway around the top hanging ring (y=1.99)
 * on batched instanced Tet lanterns so 59 lanterns sway smoothly in minimal draw calls.
 */
export class GlbLanternSwayHook {
  /** Attaches the shared vertex sway uniform & GLSL rotation around the top lantern ring. */
  static apply(material) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uSwayTime = SWAY_UNIFORM;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uSwayTime;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
#ifdef USE_INSTANCING
  vec3 swW = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
#else
  vec3 swW = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
#endif
  float swA = sin(uSwayTime * 2.1 + swW.x * 0.7 + swW.z * 0.5) * 0.055;
  float swC = cos(swA), swS = sin(swA), swDy = transformed.y - 1.99;
  transformed.xy = vec2(transformed.x * swC - swDy * swS, 1.99 + transformed.x * swS + swDy * swC);`
        );
    };
    material.customProgramCacheKey = () => "tet-glb-lantern-sway-v1";
  }

  /** Updates the shared GPU wind phase time once per frame. */
  static update(elapsed) { SWAY_UNIFORM.value = elapsed; }
}
