import * as THREE from "three";
import { GlbLanternSwayHook } from "./GlbLanternSwayHook.js";
import { GlbTextureMemoryOptimizer } from "./GlbTextureMemoryOptimizer.js";

const COLOR_RICHNESS_CHUNK = `#include <map_fragment>
  float glbLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
  diffuseColor.rgb = max(mix(vec3(glbLum), diffuseColor.rgb, 1.18), vec3(0.0));
  float glbMid = smoothstep(0.03, 0.12, glbLum);
  diffuseColor.rgb = mix(diffuseColor.rgb + vec3(0.012, 0.0085, 0.006) * (1.0 - smoothstep(0.0, 0.04, glbLum)), pow(max(diffuseColor.rgb, vec3(0.001)), vec3(1.08)), glbMid);`;

const HALF_LAMBERT_PARS = THREE.ShaderChunk.lights_lambert_pars_fragment.replace(
  "saturate( dot( geometryNormal, directLight.direction ) )",
  "clamp( dot( geometryNormal, directLight.direction ) * 0.58 + 0.42, 0.0, 1.0 )"
);

/**
 * Optimizes GLB meshes with seam-welded smooth normals, botanical albedo contrast, Half-Lambert wrap, and night dimming.
 */
export class GlbMaterialOptimizer {
  static _lambertCache = new Map();
  static _atmosphereMode = "day";

  /** Computes area-weighted vertex normals welded by quantized 3D position so UV seams never create hard creases. */
  static computeSmoothNormalsByPosition(geometry) {
    const pos = geometry.attributes?.position;
    if (!pos) return;
    const vCount = pos.count, keys = new Array(vCount), accum = new Map(), idx = geometry.index;
    for (let i = 0; i < vCount; i += 1) {
      const k = `${Math.round(pos.getX(i) * 1e4)}:${Math.round(pos.getY(i) * 1e4)}:${Math.round(pos.getZ(i) * 1e4)}`;
      keys[i] = k;
      if (!accum.has(k)) accum.set(k, [0, 0, 0]);
    }
    const triCount = idx ? idx.count / 3 : vCount / 3;
    for (let t = 0; t < triCount; t += 1) {
      const ia = idx ? idx.getX(t * 3) : t * 3, ib = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, ic = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      const ax = pos.getX(ia), ay = pos.getY(ia), az = pos.getZ(ia);
      const abx = pos.getX(ib) - ax, aby = pos.getY(ib) - ay, abz = pos.getZ(ib) - az;
      const acx = pos.getX(ic) - ax, acy = pos.getY(ic) - ay, acz = pos.getZ(ic) - az;
      const nx = aby * acz - abz * acy, ny = abz * acx - abx * acz, nz = abx * acy - aby * acx;
      for (const vi of [ia, ib, ic]) { const n = accum.get(keys[vi]); n[0] += nx; n[1] += ny; n[2] += nz; }
    }
    for (const n of accum.values()) {
      const len = Math.hypot(n[0], n[1], n[2]);
      if (len > 1e-8) { n[0] /= len; n[1] /= len; n[2] /= len; } else { n[0] = 0; n[1] = 1; n[2] = 0; }
    }
    const out = new Float32Array(vCount * 3);
    for (let i = 0; i < vCount; i += 1) {
      const n = accum.get(keys[i]);
      out[i * 3] = n[0]; out[i * 3 + 1] = n[1]; out[i * 3 + 2] = n[2];
    }
    geometry.setAttribute("normal", new THREE.BufferAttribute(out, 3));
  }

  /** Converts PBR material (including trimesh default metalness=1) to lush botanical Half-Lambert MeshLambertMaterial. */
  static toFastMaterial(mat, { keepMetal = false, sunlitBounce = 0.09, liftDarkBark = true, nightGlow = 0, doubleSided = false } = {}) {
    if (!mat || Array.isArray(mat) || (keepMetal && (mat.metalness ?? 0) > 0.15)) return mat;
    if (mat.map) { mat.map.colorSpace = THREE.SRGBColorSpace; mat.map.anisotropy = GlbTextureMemoryOptimizer.isTouchMobile() ? 1 : 2; GlbTextureMemoryOptimizer.capMobileTexture(mat.map, liftDarkBark ? 1024 : 512); }
    const key = `${mat.uuid}:${sunlitBounce}:${liftDarkBark ? 1 : 0}:${nightGlow}:${doubleSided ? 1 : 0}`;
    if (this._lambertCache.has(key)) return this._lambertCache.get(key);
    const l = new THREE.MeshLambertMaterial({
      color: mat.color ? mat.color.clone() : new THREE.Color(0xffffff),
      map: mat.map || null, alphaMap: mat.alphaMap || null,
      emissive: mat.map ? new THREE.Color(0xffffff) : (mat.emissive ? mat.emissive.clone() : new THREE.Color(0x000000)),
      emissiveMap: mat.map || null, emissiveIntensity: mat.map ? sunlitBounce : (mat.emissiveIntensity ?? 1),
      vertexColors: Boolean(mat.vertexColors), flatShading: false,
      transparent: Boolean(mat.transparent), opacity: mat.opacity ?? 1,
      alphaTest: mat.alphaTest ?? 0, side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    });
    if (liftDarkBark && mat.map) {
      l.onBeforeCompile = (sh) => {
        sh.fragmentShader = sh.fragmentShader
          .replace("#include <map_fragment>", COLOR_RICHNESS_CHUNK)
          .replace("#include <lights_lambert_pars_fragment>", HALF_LAMBERT_PARS);
      };
      l.customProgramCacheKey = () => "tet-glb-botanical-v2";
    } else if (nightGlow > 0) GlbLanternSwayHook.apply(l);
    l.userData.baseBounce = mat.map ? sunlitBounce : 0; l.userData.nightGlow = nightGlow;
    if (l.userData.baseBounce > 0 || nightGlow > 0) this._syncAtmosphere(l, this._atmosphereMode);
    this._lambertCache.set(key, l); GlbTextureMemoryOptimizer.disposeUnusedPbrMaps(mat); mat.dispose(); return l;
  }
  /** Scales sunlit bounce glow down at night/sunset while keeping glowing props like lanterns bright at night. */
  static applyAtmosphere(mode = "day") {
    this._atmosphereMode = mode;
    for (const mat of this._lambertCache.values()) this._syncAtmosphere(mat, mode);
  }
  /** Updates one cached material's emissive bounce color and intensity for day, sunset, or night. */
  static _syncAtmosphere(mat, mode) {
    const base = mat?.userData?.baseBounce || 0, glow = mat?.userData?.nightGlow || 0;
    if (!(base > 0 || glow > 0)) return;
    if (glow > 0) {
      if (mode === "night") { mat.emissive.setHex(0xff9e54); mat.emissiveIntensity = glow; }
      else if (mode === "sunset") { mat.emissive.setHex(0xffb870); mat.emissiveIntensity = glow * 0.58; }
      else { mat.emissive.setHex(0xfff0d8); mat.emissiveIntensity = base; }
      return;
    }
    if (mode === "night") { mat.emissive.setHex(0x5c73a8); mat.emissiveIntensity = base * 0.08; }
    else if (mode === "sunset") { mat.emissive.setHex(0xffc896); mat.emissiveIntensity = base * 0.55; }
    else { mat.emissive.setHex(0xffffff); mat.emissiveIntensity = base; }
  }
}
