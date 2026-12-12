import * as THREE from "three";

const CAPPED = new WeakSet();
const NO_MOB_SHADOW = new Set(["bamboo_cluster.glb", "river_lotus.glb", "coconut_tree.glb", "small_village_tree.glb", "marigold_pot.glb", "kumquat_tree.glb", "tet_lantern.glb"]);

/** Cuts GLB GPU memory & shadow-pass triangle count on touch mobile while keeping models crisp. */
export class GlbTextureMemoryOptimizer {
  /** Returns true on coarse/touch mobile screens where VRAM and fillrate matter most. */
  static isTouchMobile() {
    return typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)")?.matches)));
  }

  /** Frees unused PBR normal/roughness/metalness/ao maps stripped during Lambert conversion. */
  static disposeUnusedPbrMaps(mat) {
    for (const k of ["roughnessMap", "metalnessMap", "normalMap", "aoMap", "bumpMap"]) {
      if (mat?.[k]) { mat[k].dispose?.(); mat[k] = null; }
    }
  }

  /** Downscales oversized 2K/4K GLB diffuse textures to maxDim on mobile once per shared texture. */
  static capMobileTexture(tex, maxDim = 1024) {
    if (!this.isTouchMobile() || !tex?.image || CAPPED.has(tex) || typeof document === "undefined") return;
    CAPPED.add(tex);
    const img = tex.image, w = img.width || img.naturalWidth || 0, h = img.height || img.naturalHeight || 0;
    if (w <= maxDim && h <= maxDim) return;
    const sc = maxDim / Math.max(w, h), dw = Math.max(2, Math.round(w * sc)), dh = Math.max(2, Math.round(h * sc));
    const c = document.createElement("canvas"); c.width = dw; c.height = dh;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, dw, dh);
    tex.image = c; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = 1; tex.needsUpdate = true;
  }

  /** Disables costly shadow casting on mobile for 50k-137k-tri decorative foliage meshes. */
  static shouldCastShadow(cfg) {
    return !this.isTouchMobile() || !NO_MOB_SHADOW.has(cfg?.file);
  }
}
