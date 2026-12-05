import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const GRADE_SHADER = {
  uniforms: { tDiffuse: { value: null }, uVignette: { value: 0.15 }, uSaturation: { value: 1.06 } },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uVignette; uniform float uSaturation; varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 base = pow(max(tex.rgb, vec3(0.0)), vec3(1.04));
      float luma = dot(base, vec3(0.2126, 0.7152, 0.0722));
      vec3 col = mix(vec3(luma), base, uSaturation) * vec3(1.015, 1.002, 0.978);
      float vig = 1.0 - smoothstep(0.45, 1.12, length(vUv - 0.5) * 1.42) * uVignette;
      gl_FragColor = vec4(col * vig, tex.a);
    }`,
};

const BLOOM_PRESETS = {
  day: { strength: 0.10, radius: 0.30, threshold: 1.35, vignette: 0.15 },
  sunset: { strength: 0.16, radius: 0.36, threshold: 1.25, vignette: 0.19 },
  night: { strength: 0.30, radius: 0.44, threshold: 1.05, vignette: 0.24 },
  indoor: { strength: 0.05, radius: 0.24, threshold: 1.45, vignette: 0.15 },
};

/** Manages pre-baked PMREM IBL environment lighting, selective HDR bloom, color grading, and 60 FPS scaling. */
export class CinematicPostProcessor {
  /** Initializes IBL environment map, multisampled HDR EffectComposer, and FPS governor. */
  constructor(renderer, scene, camera) {
    this.renderer = renderer;
    this.maxPixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
    this.currentPixelRatio = this.maxPixelRatio;
    this.fpsAccum = 0; this.fpsFrames = 0; this.adjustCooldown = 0;
    this.envMap = this.createEnvironmentMap(renderer);
    const sz = new THREE.Vector2(); renderer.getSize(sz);
    const w = Math.max(1, sz.x), h = Math.max(1, sz.y);
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 2 });
    this.composer = new EffectComposer(renderer, rt);
    this.composer.setPixelRatio(this.currentPixelRatio); this.composer.setSize(w, h);
    this.renderPass = new RenderPass(scene, camera);
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(Math.max(1, Math.floor(w * 0.5)), Math.max(1, Math.floor(h * 0.5))), 0.10, 0.30, 1.35);
    this.gradePass = new ShaderPass(GRADE_SHADER);
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.gradePass);
    this.composer.addPass(new OutputPass());
    this.setAtmosphere("day");
  }
  /** Pre-bakes a studio PMREM environment cubemap for subtle sheen on metal, porcelain, and water. */
  createEnvironmentMap(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
    const envTex = pmrem.fromScene(room, 0.04).texture;
    room.dispose(); pmrem.dispose();
    return envTex;
  }
  /** Updates HDR-only selective bloom intensity and filmic vignette for Day, Sunset, Night, or Indoor scenes. */
  setAtmosphere(mode = "day") {
    const p = BLOOM_PRESETS[mode] || BLOOM_PRESETS.day;
    this.bloomPass.strength = p.strength; this.bloomPass.radius = p.radius;
    this.bloomPass.threshold = p.threshold; this.bloomPass.enabled = p.strength > 0.11;
    this.gradePass.uniforms.uVignette.value = p.vignette;
  }
  /** Resizes the composer and half-res bloom buffers cleanly when the viewport dimensions change. */
  resize(width, height) {
    if (!width || !height) return;
    this.renderer.setPixelRatio(this.currentPixelRatio); this.renderer.setSize(width, height);
    this.composer.setPixelRatio(this.currentPixelRatio); this.composer.setSize(width, height);
    this.bloomPass?.resolution.set(Math.max(1, Math.floor(width * 0.5)), Math.max(1, Math.floor(height * 0.5)));
  }
  /** Monitors rolling 30-frame timing and scales pixelRatio (0.85-1.25) to hold smooth 60 FPS. */
  trackPerformance(dt) {
    if (!dt || dt <= 0) return;
    this.adjustCooldown = Math.max(0, this.adjustCooldown - dt); this.fpsAccum += dt; this.fpsFrames += 1;
    if (this.fpsFrames < 30) return;
    const avgFps = this.fpsFrames / Math.max(0.001, this.fpsAccum);
    this.fpsAccum = 0; this.fpsFrames = 0;
    if (this.adjustCooldown > 0) return;
    let nextRatio = this.currentPixelRatio;
    if (avgFps < 46 && nextRatio > 0.85) nextRatio = Math.max(0.85, nextRatio - 0.15);
    else if (avgFps > 56 && nextRatio < this.maxPixelRatio) nextRatio = Math.min(this.maxPixelRatio, nextRatio + 0.10);
    if (Math.abs(nextRatio - this.currentPixelRatio) > 0.01) {
      this.currentPixelRatio = nextRatio; this.adjustCooldown = 2.5;
      const sz = new THREE.Vector2(); this.renderer.getSize(sz); this.resize(sz.x, sz.y);
    }
  }
  /** Renders any scene/camera pair through the HDR bloom + filmic output pipeline with safe fallback. */
  render(scene, camera, dt = 0.016) {
    this.trackPerformance(dt);
    try {
      this.renderPass.scene = scene; this.renderPass.camera = camera;
      this.composer.render();
    } catch (_) { this.renderer.render(scene, camera); }
  }
}
