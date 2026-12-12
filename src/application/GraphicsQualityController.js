import * as THREE from "three";
import { GRAPHICS_MODES, GraphicsQualityConfig, getPresetConfig } from "../domain/GraphicsQualityConfig.js";

/**
 * Coordinates graphics quality presets (auto, low, medium, high) across renderer, shadows, grass, and culling.
 */
export class GraphicsQualityController {
  /** Initializes saved quality mode and applies initial renderer/post-processing preset. */
  constructor(environment) {
    this.env = environment;
    this.mode = GraphicsQualityConfig.loadSavedMode();
    this.resolvedTier = "medium";
    this.cameraFar = environment?.isTouchMobile ? 118 : 135;
    this.scene = null;
    this.animSystem = null;
    this.apply(this.mode);
  }

  /** Returns the active user setting ("auto", "low", "medium", or "high"). */
  getMode() { return this.mode; }

  /** Returns the effective hardware tier currently in use ("low", "medium", or "high"). */
  getResolvedTier() { return this.resolvedTier; }

  /** Returns the configured outdoor draw distance for the active quality tier. */
  getCameraFar() { return this.cameraFar; }

  /** Attaches runtime scene, grass, and GLB distance culler once village assets finish loading. */
  attachVillageSystems(scene, animSystem) {
    this.scene = scene;
    this.animSystem = animSystem;
    this.apply(this.mode);
  }

  /** Updates the user's graphics mode, persists it, and applies it immediately. */
  setMode(mode) {
    if (!GRAPHICS_MODES.includes(mode)) return;
    this.mode = mode;
    GraphicsQualityConfig.saveMode(mode);
    this.apply(mode);
  }

  /** Applies DPR, shadow map mode, post-processing, grass density, anisotropy, and culling distances. */
  apply(mode = this.mode) {
    const env = this.env;
    if (!env?.renderer) return;
    const isMob = Boolean(env.isTouchMobile);
    const tier = mode === "auto" ? GraphicsQualityConfig.detectRecommendedTier(env.renderer, isMob) : mode;
    this.resolvedTier = tier;
    const cfg = getPresetConfig(tier, isMob);
    this.cameraFar = cfg.cameraFar;
    this._applyLightingAndShadows(env, cfg);
    env.postProcessor?.applyQuality?.({ maxDpr: cfg.maxDpr, minDpr: cfg.minDpr, postFx: cfg.postFx, adaptiveDpr: mode === "auto" });
    env.postProcessor?.setAtmosphere?.(env.activePostMode || env.atmosphereMode || "day");
    this.animSystem?.grass?.setQuality?.(cfg.grassDensity, cfg.grassFade[0], cfg.grassFade[1]);
    this.animSystem?.glbCuller?.setDistanceScale?.(cfg.glbCullScale);
    if (this.scene) this._applyTextureAnisotropy(this.scene, env.renderer, cfg.anisotropy);
  }

  /** Updates directional sun shadow enablement, softness, frustum size, and IBL bounce multiplier. */
  _applyLightingAndShadows(env, cfg) {
    env.envIntensityMul = cfg.envMul;
    const baseIbl = env.atmosphereMode === "night" ? 0.07 : env.atmosphereMode === "sunset" ? 0.12 : 0.14;
    env.scene.environmentIntensity = baseIbl * cfg.envMul;
    env.renderer.shadowMap.enabled = cfg.shadows;
    env.sunLight.castShadow = cfg.shadows;
    env.renderer.shadowMap.type = cfg.shadowType === "soft" ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    env.renderer.shadowMap.autoUpdate = cfg.shadowAutoUpdate;
    env.shadowFollowEveryFrame = cfg.shadowAutoUpdate;
    env.shadowExtent = cfg.shadowExt;
    const dynChar = Boolean(cfg.shadows && cfg.shadowAutoUpdate);
    env.scene.userData.dynamicCharacterShadows = dynChar;
    env.scene.traverse((obj) => {
      if (obj.userData?.isDynamicCharacterShadow) obj.castShadow = dynChar;
      else if (obj.userData?.isFakeCastStreak) obj.visible = !dynChar;
    });
    if (env.sunLight.shadow.mapSize.x !== cfg.shadowSize) {
      env.sunLight.shadow.mapSize.set(cfg.shadowSize, cfg.shadowSize);
      env.sunLight.shadow.map?.dispose?.();
      env.sunLight.shadow.map = null;
    }
    env._lastShadowX = Infinity;
    env.renderer.shadowMap.needsUpdate = true;
    env.updateShadowFocus(env.sunLight.target.position.x, env.sunLight.target.position.z, Boolean(env.lastShadowOverview));
  }

  /** Caps max texture anisotropy across loaded scene materials for crisp angled ground/wood textures. */
  _applyTextureAnisotropy(scene, renderer, target) {
    const aniso = Math.min(target, renderer.capabilities?.getMaxAnisotropy?.() || 1);
    const seen = new Set();
    scene.traverse((obj) => {
      const m = obj.material;
      if (!m || seen.has(m)) return;
      seen.add(m);
      if (m.map && m.map.anisotropy !== aniso) { m.map.anisotropy = aniso; m.map.needsUpdate = true; }
    });
  }
}
