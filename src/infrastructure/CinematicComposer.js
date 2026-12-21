import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { GRADE_SHADER } from "./CinematicGradeShader.js";

/** Keep the blur buffers small when EffectComposer resizes all passes. */
class SoftBloomPass extends UnrealBloomPass {
  setSize(width, height) {
    super.setSize(Math.max(1, Math.ceil(width / 2)), Math.max(1, Math.ceil(height / 2)));
  }
}

/** Allocate HDR targets only for presets that actually use bloom. */
export function createComposer(post, renderer, scene, camera) {
  const sz = new THREE.Vector2(); renderer.getSize(sz);
  const w = Math.max(1, sz.x), h = Math.max(1, sz.y);
  const msaaSamples = renderer.capabilities.isWebGL2 ? Math.min(2, renderer.capabilities.maxSamples || 2) : 0;
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: msaaSamples });
  post.composer = new EffectComposer(renderer, rt);
  post.composer.setPixelRatio(post.currentPixelRatio); post.composer.setSize(w, h);
  post.renderPass = new RenderPass(scene, camera);
  post.bloomPass = new SoftBloomPass(new THREE.Vector2(Math.max(1, Math.floor(w * 0.25)), Math.max(1, Math.floor(h * 0.25))), 0.10, 0.30, 1.35);
  post.gradePass = new ShaderPass(GRADE_SHADER);
  post.gradePass.uniforms.uSharpen.value = 0.14;
  post.gradePass.uniforms.uTexel.value.set(1 / Math.max(1, w * post.currentPixelRatio), 1 / Math.max(1, h * post.currentPixelRatio));
  post.composer.addPass(post.renderPass); post.composer.addPass(post.bloomPass);
  post.composer.addPass(post.gradePass); post.composer.addPass(new OutputPass());
}
