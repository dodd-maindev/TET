import * as THREE from "three";

const MAT_KEY = "baseVillageLawnMat";

/**
 * Generates the seamless dappled Vietnamese countryside grass material for the village ground plane,
 * with world-space multi-frequency macro variation to eliminate visible tiling at any altitude.
 */
export class VillageBaseLawnMaterialFactory {
  static _cache = new Map();

  /** Returns a cached MeshStandardMaterial blending painted grass detail with world-space macro tones. */
  static createMaterial() {
    if (this._cache.has(MAT_KEY)) return this._cache.get(MAT_KEY);
    if (typeof document === "undefined") {
      const fb = new THREE.MeshStandardMaterial({ color: 0x5d7e39, roughness: 0.96, metalness: 0.0 });
      this._cache.set(MAT_KEY, fb);
      return fb;
    }
    const mat = new THREE.MeshStandardMaterial({ map: this.createSeamlessTexture(), roughness: 0.96, metalness: 0.0 });
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vLawnWorldPos;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLawnWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vLawnWorldPos;")
        .replace("#include <map_fragment>", `#include <map_fragment>
float wA = sin(vLawnWorldPos.x * 0.09 + cos(vLawnWorldPos.z * 0.08));
float wB = cos(vLawnWorldPos.x * 0.21 - vLawnWorldPos.z * 0.17);
float wMix = clamp(0.5 + 0.32 * wA + 0.18 * wB, 0.0, 1.0);
vec3 warmOlive = vec3(1.07, 1.03, 0.91);
vec3 coolMeadow = vec3(0.91, 0.98, 0.93);
diffuseColor.rgb *= mix(coolMeadow, warmOlive, wMix);`);
    };
    mat.customProgramCacheKey = () => "tet-village-base-lawn-v1";
    this._cache.set(MAT_KEY, mat);
    return mat;
  }

  /** Paints a 512x512 seamless dappled countryside grass texture with subtle earth & clover flecks. */
  static createSeamlessTexture() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 512;
    const ctx = c.getContext("2d"); let s = 219;
    const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    ctx.fillStyle = "#5d7e39"; ctx.fillRect(0, 0, 512, 512);
    const mottles = ["rgba(122,156,74,0.22)", "rgba(68,96,40,0.20)", "rgba(148,168,86,0.14)", "rgba(120,104,68,0.08)"];
    for (let i = 0; i < 85; i += 1) {
      const x = rand() * 512, y = rand() * 512, r = 20 + rand() * 44;
      ctx.fillStyle = mottles[i % mottles.length];
      for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
        ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    const blades = ["#446229", "#547634", "#6b8f42", "#7ea14e", "#90ad5a"];
    ctx.lineCap = "round";
    for (let i = 0; i < 1800; i += 1) {
      const x = rand() * 512, y = rand() * 512, h = 6 + rand() * 12, lean = (rand() - 0.5) * 7;
      ctx.strokeStyle = blades[i % blades.length]; ctx.lineWidth = 1.1 + rand() * 1.3;
      for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
        if (x + ox < -18 || x + ox > 530 || y + oy < -18 || y + oy > 530) continue;
        ctx.beginPath(); ctx.moveTo(x + ox, y + oy); ctx.quadraticCurveTo(x + ox + lean * 0.5, y + oy - h * 0.5, x + ox + lean, y + oy - h); ctx.stroke();
      }
    }
    for (let i = 0; i < 65; i += 1) {
      ctx.fillStyle = i % 3 === 0 ? "rgba(254,240,138,0.48)" : i % 3 === 1 ? "rgba(255,255,255,0.42)" : "rgba(104,88,58,0.22)";
      ctx.beginPath(); ctx.arc(rand() * 512, rand() * 512, 1.2 + rand() * 1.5, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(28, 28); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
}
