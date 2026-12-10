import * as THREE from "three";

/**
 * Generates seamless world-space Vietnamese countryside packed-earth & fine gravel village lane materials.
 */
export class RoadSurfaceTextureFactory {
  static _cache = new Map();

  /** Creates a 512x512 seamless sun-baked packed-earth & fine river-gravel lane texture (Node safe). */
  static createCountryLaneTexture() {
    if (this._cache.has("countryLane")) return this._cache.get("countryLane");
    if (typeof document === "undefined") {
      const fallback = new THREE.DataTexture(new Uint8Array([203, 184, 150, 255]), 1, 1);
      this._cache.set("countryLane", fallback);
      return fallback;
    }
    const c = document.createElement("canvas"); c.width = 512; c.height = 512;
    const ctx = c.getContext("2d"); let s = 109;
    const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    ctx.fillStyle = "#c8b38c"; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 240; i += 1) {
      ctx.fillStyle = i % 3 === 0 ? "rgba(176,152,114,0.16)" : i % 3 === 1 ? "rgba(218,200,164,0.16)" : "rgba(148,130,96,0.12)";
      const x = rand() * 512, y = rand() * 512, rx = 14 + rand() * 34, ry = 8 + rand() * 18, a = rand() * Math.PI;
      for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
        ctx.beginPath(); ctx.ellipse(x + ox, y + oy, rx, ry, a, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (let i = 0; i < 3200; i += 1) {
      ctx.fillStyle = i % 4 === 0 ? "rgba(232,218,188,0.28)" : i % 4 === 1 ? "rgba(136,114,82,0.24)" : i % 4 === 2 ? "rgba(164,154,132,0.25)" : "rgba(116,126,76,0.14)";
      const x = rand() * 512, y = rand() * 512, sz = 1.2 + rand() * 2.4;
      ctx.beginPath(); ctx.arc(x, y, sz, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
    this._cache.set("countryLane", tex);
    return tex;
  }

  /** Creates a world-space textured MeshLambertMaterial with organically feathered edges for zero-seam junctions. */
  static createSeamlessLaneMaterial() {
    if (this._cache.has("seamlessLaneMat")) return this._cache.get("seamlessLaneMat");
    const mat = new THREE.MeshLambertMaterial({
      map: this.createCountryLaneTexture(),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vLaneWorldPos;\nvarying vec2 vLaneUv;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLaneWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvLaneUv = uv;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vLaneWorldPos;\nvarying vec2 vLaneUv;")
        .replace("#include <map_fragment>", `
#ifdef USE_MAP
  vec4 sampledLane = texture2D( map, vLaneWorldPos.xz * 0.135 );
  float macroWear = 0.94 + 0.07 * sin(vLaneWorldPos.x * 0.27 + cos(vLaneWorldPos.z * 0.23));
  diffuseColor.rgb *= sampledLane.rgb * macroWear;
#endif
float edgeNoise = (sin(vLaneWorldPos.x * 1.7 + vLaneWorldPos.z * 1.3) * 0.5 + sin(vLaneWorldPos.x * 3.9 - vLaneWorldPos.z * 3.1) * 0.3) * 0.045;
float sideAlpha = smoothstep(0.02 + edgeNoise, 0.24 + edgeNoise, vLaneUv.x) * smoothstep(0.98 - edgeNoise, 0.76 - edgeNoise, vLaneUv.x);
float endAlpha = smoothstep(0.0, 1.0, vLaneUv.y);
diffuseColor.a *= sideAlpha * endAlpha;`);
    };
    mat.customProgramCacheKey = () => "tet-seamless-village-lane-v1";
    this._cache.set("seamlessLaneMat", mat);
    return mat;
  }
}
