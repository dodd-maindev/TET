import * as THREE from "three";

const PATCHED = new WeakSet();

/**
 * Injects depth-based underwater light absorption into standard Three.js materials so any part
 * of a rock, fish, pebble, or reed below the waterline turns darker and greener with depth,
 * clearly separating emergent, half-submerged, and fully submerged objects.
 */
export class UnderwaterTintPatcher {
  /** Patches a material once; strength scales how fast colour is absorbed per metre below waterY. */
  static apply(material, { waterY = 0.21, strength = 4.0, tint = 0x5f9c8c, scatter = 0x123c38 } = {}) {
    if (!material || PATCHED.has(material)) return material;
    PATCHED.add(material);
    const uniforms = {
      uUwWaterY: { value: waterY }, uUwStrength: { value: strength },
      uUwTint: { value: new THREE.Color(tint) }, uUwScatter: { value: new THREE.Color(scatter) },
    };
    const previous = material.onBeforeCompile;
    material.onBeforeCompile = (shader, renderer) => {
      previous?.call(material, shader, renderer);
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = `varying float vUwWorldY;\n${shader.vertexShader}`.replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vec4 uwPos = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          uwPos = instanceMatrix * uwPos;
        #endif
        vUwWorldY = (modelMatrix * uwPos).y;`
      );
      shader.fragmentShader = `uniform float uUwWaterY, uUwStrength; uniform vec3 uUwTint, uUwScatter; varying float vUwWorldY;\n${shader.fragmentShader}`.replace(
        "#include <dithering_fragment>",
        `float uwD = clamp((uUwWaterY - vUwWorldY) * uUwStrength, 0.0, 1.0);
        float uwLine = 1.0 - smoothstep(0.0, 0.018, abs(vUwWorldY - uUwWaterY - 0.006));
        gl_FragColor.rgb *= mix(1.0, 0.72, uwLine * 0.6);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * uUwTint + uUwScatter * 0.35, smoothstep(0.0, 1.0, uwD));
        #include <dithering_fragment>`
      );
    };
    const prevKey = material.customProgramCacheKey?.bind(material);
    material.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|uw-tint-v1`;
    material.needsUpdate = true;
    return material;
  }

  /** Patches every mesh material under a root object. */
  static applyToObject(root, options) {
    root?.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) this.apply(m, options);
    });
  }
}
