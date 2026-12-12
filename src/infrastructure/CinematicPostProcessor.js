import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GRADE_SHADER, BLOOM_PRESETS } from "./CinematicGradeShader.js";

/** Manages PMREM IBL lighting, direct hardware MSAA forward rendering, and selective bloom. */
export class CinematicPostProcessor {
  /** Initializes IBL, skips heavy offscreen passes on mobile, and tunes adaptive HiDPI DPR. */
  constructor(renderer, scene, camera) {
    this.renderer = renderer;
    const dpr = window.devicePixelRatio || 1;
    this.isTouchHiDpi = (navigator.maxTouchPoints > 0 || window.matchMedia?.("(pointer: coarse)")?.matches) && dpr >= 1.5;
    this.maxPixelRatio = Math.min(dpr, this.isTouchHiDpi ? 1.85 : 1.5);
    this.minPixelRatio = this.isTouchHiDpi ? Math.min(dpr, 1.5) : 1.0;
    this.currentPixelRatio = this.maxPixelRatio;
    this.fpsAccum = 0; this.fpsFrames = 0; this.adjustCooldown = 0; this.isHighRefresh = false; this.fpsCap = 0;
    this.enablePostFx = false; this.allowAdaptiveDpr = true;
    this.envMap = this.createEnvironmentMap(renderer);
    this.composer = null; this.bloomPass = null; this.gradePass = null;
    if (!this.isTouchHiDpi) {
      const sz = new THREE.Vector2(); renderer.getSize(sz);
      const w = Math.max(1, sz.x), h = Math.max(1, sz.y);
      const msaaSamples = renderer.capabilities.isWebGL2 ? Math.min(2, renderer.capabilities.maxSamples || 2) : 0;
      const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: msaaSamples });
      this.composer = new EffectComposer(renderer, rt);
      this.composer.setPixelRatio(this.currentPixelRatio); this.composer.setSize(w, h);
      this.renderPass = new RenderPass(scene, camera);
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(Math.max(1, Math.floor(w * 0.25)), Math.max(1, Math.floor(h * 0.25))), 0.10, 0.30, 1.35);
      this.gradePass = new ShaderPass(GRADE_SHADER);
      this.gradePass.uniforms.uSharpen.value = 0.10;
      this.gradePass.uniforms.uTexel.value.set(1 / Math.max(1, w * this.currentPixelRatio), 1 / Math.max(1, h * this.currentPixelRatio));
      this.composer.addPass(this.renderPass); this.composer.addPass(this.bloomPass);
      this.composer.addPass(this.gradePass); this.composer.addPass(new OutputPass());
    }
    this.setAtmosphere("day");
  }
  /** Pre-bakes a studio PMREM environment cubemap for subtle sheen on metal, porcelain, and water. */
  createEnvironmentMap(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
    const envTex = pmrem.fromScene(room, 0.04).texture; room.dispose(); pmrem.dispose(); return envTex;
  }
  /** Updates HDR-only selective bloom intensity and filmic vignette for Day, Sunset, Night, or Indoor. */
  setAtmosphere(mode = "day") {
    const p = BLOOM_PRESETS[mode] || BLOOM_PRESETS.day;
    if (this.bloomPass) {
      this.bloomPass.strength = p.strength; this.bloomPass.radius = p.radius;
      this.bloomPass.threshold = p.threshold; this.bloomPass.enabled = Boolean(this.enablePostFx && !this.isTouchHiDpi);
    }
    if (this.gradePass) this.gradePass.uniforms.uVignette.value = p.vignette;
  }
  /** Applies DPR bounds, selective bloom/sharpen, and adaptive scaling for GraphicsQualityController. */
  applyQuality({ maxDpr, minDpr, postFx = false, adaptiveDpr = true } = {}) {
    const dpr = window.devicePixelRatio || 1;
    this.maxPixelRatio = Math.min(dpr, maxDpr || (this.isTouchHiDpi ? 1.85 : 1.5));
    this.minPixelRatio = Math.min(this.maxPixelRatio, minDpr || (this.isTouchHiDpi ? 1.5 : 1.0));
    this.currentPixelRatio = this.maxPixelRatio; this.enablePostFx = Boolean(postFx); this.allowAdaptiveDpr = Boolean(adaptiveDpr);
    if (this.gradePass) this.gradePass.uniforms.uSharpen.value = this.enablePostFx ? 0.14 : 0.10;
    const sz = new THREE.Vector2(); this.renderer.getSize(sz); this.resize(sz.x, sz.y);
  }
  /** Resizes the renderer and optional desktop bloom composer cleanly on viewport change. */
  resize(width, height) {
    if (!width || !height) return;
    this.renderer.setPixelRatio(this.currentPixelRatio); this.renderer.setSize(width, height);
    this.composer?.setPixelRatio(this.currentPixelRatio); this.composer?.setSize(width, height);
    this.bloomPass?.resolution.set(Math.max(1, Math.floor(width * 0.25)), Math.max(1, Math.floor(height * 0.25)));
    this.gradePass?.uniforms?.uTexel?.value.set(1 / Math.max(1, width * this.currentPixelRatio), 1 / Math.max(1, height * this.currentPixelRatio));
  }
  /** Syncs the user's configured FPS limit so low caps (30/60) do not trigger false DPR drops. */
  setTargetFps(cap) { this.fpsCap = Number(cap) || 0; this.fpsAccum = 0; this.fpsFrames = 0; }
  /** Monitors 60-frame FPS while keeping mobile crisp (>= 1.5x) and respecting user FPS caps. */
  trackPerformance(dt) {
    if (!dt || dt <= 0 || !this.allowAdaptiveDpr) return;
    this.adjustCooldown = Math.max(0, this.adjustCooldown - dt); this.fpsAccum += dt; this.fpsFrames += 1;
    if (this.fpsFrames < 60) return;
    const avgFps = this.fpsFrames / Math.max(0.001, this.fpsAccum);
    this.fpsAccum = 0; this.fpsFrames = 0;
    if (this.adjustCooldown > 0) return;
    if (avgFps > 68) this.isHighRefresh = true;
    const dropAt = this.fpsCap > 0 ? Math.max(24, Math.round(this.fpsCap * 0.82)) : (this.isTouchHiDpi ? (this.isHighRefresh ? 92 : 48) : 46);
    const raiseAt = this.fpsCap > 0 ? Math.round(this.fpsCap * 0.94) : (this.isTouchHiDpi && this.isHighRefresh ? 112 : 57);
    let nextRatio = this.currentPixelRatio;
    if (avgFps < dropAt && nextRatio > this.minPixelRatio) nextRatio = Math.max(this.minPixelRatio, nextRatio - 0.15);
    else if (avgFps > raiseAt && nextRatio < this.maxPixelRatio) nextRatio = Math.min(this.maxPixelRatio, nextRatio + 0.10);
    if (Math.abs(nextRatio - this.currentPixelRatio) > 0.01) {
      this.currentPixelRatio = nextRatio; this.adjustCooldown = 4.0;
      const sz = new THREE.Vector2(); this.renderer.getSize(sz); this.resize(sz.x, sz.y);
    }
  }
  /** Uses fast direct hardware MSAA rendering on mobile & daytime/indoor, composer only for PC night bloom. */
  render(scene, camera, dt = 0.016) {
    this.trackPerformance(dt);
    if (this.isTouchHiDpi || !this.composer || !this.bloomPass?.enabled) { this.renderer.render(scene, camera); return; }
    try { this.renderPass.scene = scene; this.renderPass.camera = camera; this.composer.render(); }
    catch (_) { this.renderer.render(scene, camera); }
  }
}
