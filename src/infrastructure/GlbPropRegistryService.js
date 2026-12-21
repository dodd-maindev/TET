import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GlbMaterialOptimizer } from "./GlbMaterialOptimizer.js";
import { GlbTextureMemoryOptimizer } from "./GlbTextureMemoryOptimizer.js";
import { ContactShadowFactory } from "./ContactShadowFactory.js";
import { GlbCameraProfileBuilder } from "./GlbCameraProfileBuilder.js";
import { registerDetail } from "./PropDetail.js";
const DRACO_PATH = "/libs/draco/", BASIS_PATH = "/libs/basis/";

/** Preloads, normalizes, and KTX2/Meshopt-decodes GLB props from public/models/props/manifest.json. */
export class GlbPropRegistryService {
  static _templates = new Map(); static _loaded = false;

  /** Fetches manifest.json and loads each declared GLB + optional LOD1 mesh once at boot. */
  static async preloadAll(renderer = null) {
    if (this._loaded || typeof fetch !== "function" || typeof window === "undefined") return;
    this._loaded = true;
    try {
      const res = await fetch("/models/props/manifest.json", { cache: "no-cache" });
      const entries = res.ok ? Object.entries((await res.json())?.props || {}) : [];
      if (entries.length === 0) return;
      const draco = new DRACOLoader().setDecoderPath(DRACO_PATH);
      const ktx2 = renderer ? new KTX2Loader().setTranscoderPath(BASIS_PATH).detectSupport(renderer) : null;
      const loader = new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder);
      if (ktx2) loader.setKTX2Loader(ktx2);
      const fileCache = new Map();
      const loadFile = (f) => fileCache.get(f) || fileCache.set(f, loader.loadAsync(`/models/props/${f}`)).get(f);
      await Promise.all(entries.map(async ([key, cfg]) => {
        if (!cfg?.file) return;
        try {
          const targetFile = GlbTextureMemoryOptimizer.isTouchMobile() && cfg.mobileFile ? cfg.mobileFile : cfg.file;
          const lodFile = cfg.lodFile || (targetFile === cfg.file && cfg.mobileFile);
          const [gltf, lodGltf] = await Promise.all([loadFile(targetFile).catch(() => loadFile(cfg.file)), lodFile ? loadFile(lodFile).catch(() => null) : null]);
          this._templates.set(key, this.normalizeTemplate(gltf.scene.clone(true), cfg, lodGltf?.scene?.clone(true) || null));
        } catch (err) { console.warn(`[GlbPropRegistryService] Failed to load ${cfg.file}:`, err); }
      }));
      draco.dispose(); ktx2?.dispose?.();
    } catch { /* silent fallback when manifest absent or empty */ }
  }

  /** Aligns optional LOD1 meshes to LOD0, optimizes materials, and adds canopy/trunk colliders. */
  static normalizeTemplate(root, cfg = {}, lodRoot = null) {
    const { height = 1.0, yOffset = 0, scale = [1, 1, 1], rotY = 0, castShadow = true, receiveShadow, trunkRadius = 0, trunkOffset = [0, 0], canopyStart = 0.34, noCollide = false, keepMetal = false, sunlitBounce = 0.09, liftDarkBark = true, nightGlow = 0, doubleSided = false, cullDist = 0, lodDist = Math.min(22, Math.max(5, height * 2.5)), contactShadowRadius = 0 } = cfg;
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root), size = new THREE.Vector3(), center = new THREE.Vector3();
    box.getSize(size); box.getCenter(center);
    const s = height > 0 && size.y > 0.001 ? height / size.y : 1, [sx, sy, sz] = Array.isArray(scale) ? scale : [1, 1, 1];
    const shouldReceiveShadow = receiveShadow !== undefined ? Boolean(receiveShadow) : !(trunkRadius > 0);
    root.scale.set(s * sx, s * sy, s * sz); root.position.set(-center.x * s * sx, -box.min.y * s * sy + yOffset, -center.z * s * sz);
    root.updateMatrixWorld(true);
    const lodMeshes = [];
    if (lodRoot) { lodRoot.scale.copy(root.scale); lodRoot.position.copy(root.position); lodRoot.updateMatrixWorld(true); lodRoot.traverse((m) => { if (m.isMesh) lodMeshes.push(m); }); }
    const invO = new THREE.Matrix4(), relM = new THREE.Matrix4();
    let meshIdx = 0;
    root.traverse((o) => {
      if (!o.isMesh) return;
      if (!o.geometry.attributes.normal) GlbMaterialOptimizer.computeSmoothNormalsByPosition(o.geometry);
      const lm = lodMeshes[meshIdx++];
      if (lm?.geometry && lodDist > 0) {
        relM.multiplyMatrices(invO.copy(o.matrixWorld).invert(), lm.matrixWorld);
        const lg = registerDetail(o.geometry, lm.geometry, relM, lodDist);
        if (!lg.attributes.normal) GlbMaterialOptimizer.computeSmoothNormalsByPosition(lg);
      }
      const effCast = Boolean(castShadow) && GlbTextureMemoryOptimizer.shouldCastShadow(cfg);
      o.castShadow = effCast; o.receiveShadow = shouldReceiveShadow; o.userData.noBatch = true;
      if (!o.castShadow) o.userData.noCastShadow = true;
      if (trunkRadius > 0 || noCollide) o.userData.noCollide = true;
      o.material = GlbMaterialOptimizer.toFastMaterial(o.material, { keepMetal, sunlitBounce, liftDarkBark, nightGlow, doubleSided });
    });
    const wrapper = new THREE.Group(), pivot = new THREE.Group();
    pivot.add(root); pivot.rotation.y = rotY || 0; wrapper.add(pivot);
    if (cullDist > 0) wrapper.userData.glbCullDist = cullDist;
    const effContact = contactShadowRadius > 0 ? contactShadowRadius : (!GlbTextureMemoryOptimizer.shouldCastShadow(cfg) && trunkRadius > 0 ? trunkRadius * 1.4 : 0);
    if (effContact > 0) { const disc = ContactShadowFactory.createDisc(effContact, 0.42, 0.014); disc.userData.noCollide = true; wrapper.add(disc); }
    let slices = [];
    if (trunkRadius > 0) {
      slices = GlbCameraProfileBuilder.buildSlices(wrapper, root, trunkRadius, 6);
    if (slices.length > 0) wrapper.userData.cameraSlices = slices;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(trunkRadius, trunkRadius, 2.2, 8)), totalH = size.y * s * sy;
    col.position.set(trunkOffset?.[0] || 0, 1.1, trunkOffset?.[1] || 0);
    Object.assign(col.userData, { isCircleCollider: true, circleRadius: trunkRadius, canopyRx: size.x * 0.5 * s * sx * 0.90, canopyRz: size.z * 0.5 * s * sz * 0.90, canopyMinY: Math.max(0.95, yOffset + totalH * canopyStart), canopyMaxY: yOffset + totalH * 0.98, hasCameraSlices: slices.length > 0 });
    col.visible = false; wrapper.add(col);
    }
    return wrapper;
  }

  /** Updates GLB foliage bounce intensity when switching between day, sunset, and night. */
  static applyAtmosphere(mode = "day") { GlbMaterialOptimizer.applyAtmosphere(mode); }
  /** Returns true if a normalized GLB template exists for the given prop key. */
  static has(key) { return this._templates.has(key); }
  /** Returns an instance clone sharing GPU buffers/textures, or null if using procedural fallback. */
  static createClone(key, scale = 1) {
    const tpl = this._templates.get(key); if (!tpl) return null;
    const clone = tpl.clone(true); if (scale !== 1) clone.scale.multiplyScalar(scale); return clone;
  }
}
