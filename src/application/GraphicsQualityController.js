import { VIEW_RADIUS } from "../infrastructure/PlayerView.js";
import { applyTextureAnisotropy } from "../infrastructure/TextureAnisotropy.js";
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
  apply(mode = this.mode, fallbackTier = null) {
    const env = this.env;
    if (!env?.renderer) return;
    const isMob = Boolean(env.isTouchMobile);
    const tier = mode === "auto" ? fallbackTier ?? GraphicsQualityConfig.detectRecommendedTier(env.renderer, isMob) : mode;
    this.resolvedTier = tier;
    const cfg = getPresetConfig(tier, isMob);
    if (mode === "auto" && !isMob) {
      if (tier === "high") Object.assign(cfg, { maxDpr: 1.25, shadowExt: 48, shadowSize: 2048, shadowAutoUpdate: false, glbCullScale: 0.85, grassFade: [22, 34] });
      cfg.minDpr = tier === "high" ? 0.84 : tier === "medium" ? 0.8 : 0.68;
      if (tier === "medium") Object.assign(cfg, { maxDpr: 1.2, shadowSize: 1024, shadowExt: 40,
        grassDensity: 0.78, grassFade: [28, 42], glbCullScale: 0.88 });
    }
    if (env.postProcessor) env.postProcessor.reduceTier = mode === "auto" && !isMob && tier !== "low"
      ? () => this.apply("auto", tier === "high" ? "medium" : "low") : null;
    this.viewRadius = cfg.viewRadius || VIEW_RADIUS; this.cameraFar = Math.max(cfg.cameraFar, this.viewRadius + 16); env.viewRadius = this.viewRadius;
    env.limitHorizon = true;
    this._applyLightingAndShadows(env, cfg);
    env.postProcessor?.applyQuality?.({ maxDpr: cfg.maxDpr, minDpr: cfg.minDpr, postFx: cfg.postFx, adaptiveDpr: mode === "auto", preserveRatio: !!fallbackTier });
    if (env.postProcessor) env.postProcessor.directDay = mode === "auto" && !isMob;
    env.postProcessor?.setAtmosphere?.(env.activePostMode || env.atmosphereMode || "day");
    this.animSystem?.grass?.setQuality?.(cfg.grassDensity, cfg.grassFade[0], cfg.grassFade[1]);
    this.animSystem?.glbCuller?.setDistanceScale?.(cfg.glbCullScale);
    if (this.scene) applyTextureAnisotropy(this.scene, env.renderer, cfg.anisotropy);
  }

  /** Updates directional sun shadow enablement, softness, frustum size, and IBL bounce multiplier. */
  _applyLightingAndShadows(env, cfg) {
    env.envIntensityMul = cfg.envMul;
    const baseIbl = env.atmosphereMode === "night" ? 0.07 : env.atmosphereMode === "sunset" ? 0.12 : 0.14;
    env.scene.environmentIntensity = baseIbl * cfg.envMul;
    env.renderer.shadowMap.enabled = cfg.shadows;
    env.sunLight.castShadow = cfg.shadows;
    env.renderer.shadowMap.type = cfg.shadowType === "soft" ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    env.renderer.shadowMap.autoUpdate = false;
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
    const overview = Boolean(env.lastShadowOverview);
    env.lastShadowOverview = null;
    env.renderer.shadowMap.needsUpdate = true;
    env.updateShadowFocus(env.sunLight.target.position.x, env.sunLight.target.position.z, overview);
  }
}
