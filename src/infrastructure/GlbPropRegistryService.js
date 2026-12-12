import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GlbMaterialOptimizer } from "./GlbMaterialOptimizer.js";
import { ContactShadowFactory } from "./ContactShadowFactory.js";

const DRACO_CDN = "https://www.gstatic.com/draco/versioned/decoders/1.5.7/";

/**
 * Preloads, ground-normalizes, and material-optimizes GLB 3D props registered in public/models/props/manifest.json.
 */
export class GlbPropRegistryService {
  static _templates = new Map();
  static _loaded = false;

  /** Fetches manifest.json and loads each declared GLB file once during map boot. */
  static async preloadAll() {
    if (this._loaded || typeof fetch !== "function" || typeof window === "undefined") return;
    this._loaded = true;
    try {
      const res = await fetch("/models/props/manifest.json", { cache: "no-cache" });
      const entries = res.ok ? Object.entries((await res.json())?.props || {}) : [];
      if (entries.length === 0) return;
      const draco = new DRACOLoader().setDecoderPath(DRACO_CDN);
      const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
      const fileCache = new Map();
      await Promise.all(entries.map(async ([key, cfg]) => {
        if (!cfg?.file) return;
        try {
          if (!fileCache.has(cfg.file)) fileCache.set(cfg.file, loader.loadAsync(`/models/props/${cfg.file}`));
          const gltf = await fileCache.get(cfg.file);
          this._templates.set(key, this.normalizeTemplate(gltf.scene.clone(true), cfg));
        } catch (err) { console.warn(`[GlbPropRegistryService] Failed to load ${cfg.file}:`, err); }
      }));
      draco.dispose();
    } catch { /* silent fallback when manifest absent or empty */ }
  }

  /** Scales to target height, centers X/Z, rests bottom on y=0+yOffset, disables tree self-shadowing, and fixes materials. */
  static normalizeTemplate(root, { height = 1.0, yOffset = 0, scale = [1, 1, 1], rotY = 0, castShadow = true, receiveShadow, trunkRadius = 0, trunkOffset = [0, 0], noCollide = false, keepMetal = false, sunlitBounce = 0.09, liftDarkBark = true, nightGlow = 0, doubleSided = false, cullDist = 0, contactShadowRadius = 0 } = {}) {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root), size = new THREE.Vector3(), center = new THREE.Vector3();
    box.getSize(size); box.getCenter(center);
    const s = height > 0 && size.y > 0.001 ? height / size.y : 1, [sx, sy, sz] = Array.isArray(scale) ? scale : [1, 1, 1];
    const shouldReceiveShadow = receiveShadow !== undefined ? Boolean(receiveShadow) : !(trunkRadius > 0);
    root.scale.set(s * sx, s * sy, s * sz); root.position.set(-center.x * s * sx, -box.min.y * s * sy + yOffset, -center.z * s * sz);
    root.traverse((o) => {
      if (!o.isMesh) return;
      if (!o.geometry.attributes.normal) GlbMaterialOptimizer.computeSmoothNormalsByPosition(o.geometry);
      o.castShadow = Boolean(castShadow);
      o.receiveShadow = shouldReceiveShadow; o.userData.noBatch = true;
      if (!o.castShadow) o.userData.noCastShadow = true;
      if (trunkRadius > 0 || noCollide) o.userData.noCollide = true;
      o.material = GlbMaterialOptimizer.toFastMaterial(o.material, { keepMetal, sunlitBounce, liftDarkBark, nightGlow, doubleSided });
    });
    const wrapper = new THREE.Group(), pivot = new THREE.Group();
    pivot.add(root);
    pivot.rotation.y = rotY || 0; wrapper.add(pivot);
    if (cullDist > 0) wrapper.userData.glbCullDist = cullDist;
    if (contactShadowRadius > 0) {
      const disc = ContactShadowFactory.createDisc(contactShadowRadius, 0.42, 0.014);
      disc.userData.noCollide = true; wrapper.add(disc);
    }
    if (trunkRadius > 0) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(trunkRadius, trunkRadius, 2.2, 8));
      col.position.set(trunkOffset?.[0] || 0, 1.1, trunkOffset?.[1] || 0);
      col.visible = false; col.userData.isCircleCollider = true; col.userData.circleRadius = trunkRadius;
      wrapper.add(col);
    }
    return wrapper;
  }

  /** Updates GLB foliage bounce intensity when switching between day, sunset, and night. */
  static applyAtmosphere(mode = "day") { GlbMaterialOptimizer.applyAtmosphere(mode); }

  /** Returns true if a normalized GLB template exists for the given prop key. */
  static has(key) { return this._templates.has(key); }

  /** Returns an instance clone sharing GPU buffers/textures, or null if using procedural fallback. */
  static createClone(key, scale = 1) {
    const tpl = this._templates.get(key);
    if (!tpl) return null;
    const clone = tpl.clone(true);
    if (scale !== 1) clone.scale.multiplyScalar(scale);
    return clone;
  }
}
