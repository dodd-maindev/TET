import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CameraTransitionController } from "./CameraTransitionController.js";
import { CinematicPostProcessor } from "./CinematicPostProcessor.js";
import { TetSkyDomeFactory } from "./TetSkyDomeFactory.js";
import { TetWaterShaderFactory } from "./TetWaterShaderFactory.js";
import { GlbPropRegistryService } from "./GlbPropRegistryService.js";

/** Manages the Three.js scene, renderer, IBL, sky dome, crisp sun shadows, and Day/Sunset/Night lighting. */
export class WorldEnvironmentController {
  /** Initializes the renderer, camera, controls, lighting rigs, sky dome, IBL, and post-processor. */
  constructor(containerElement) {
    this.containerElement = containerElement; this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xe6e2d6); this.scene.fog = new THREE.FogExp2(0xe6e2d6, 0.0024);
    const w = containerElement.clientWidth, h = containerElement.clientHeight;
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.15, 460); this.camera.position.set(-8, 92, -122);
    this.renderer = this.createRenderer(w, h); this.controls = this.createControls();
    this.cameraTransition = new CameraTransitionController(this.camera, this.controls);
    this.atmosphereMode = "day"; this.activePostMode = null; this.lastShadowOverview = null;
    this.shadowFollowEveryFrame = false; this.shadowExtent = this.isTouchMobile ? 42 : 56; this.envIntensityMul = 1.0;
    this._lastShadowX = Infinity; this._lastShadowZ = Infinity;
    this.createLights();
    this.postProcessor = new CinematicPostProcessor(this.renderer, this.scene, this.camera);
    this.scene.environment = this.postProcessor.envMap; this.scene.environmentIntensity = 0.14;
    TetSkyDomeFactory.createSkyDome(this.scene);
  }
  /** Configures WebGLRenderer with crisp hardware MSAA, stable shadows, and ACES Filmic exposure. */
  createRenderer(width, height) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    const dpr = window.devicePixelRatio || 1;
    this.isTouchMobile = (navigator.maxTouchPoints > 0 || window.matchMedia?.("(pointer: coarse)")?.matches) && dpr >= 1.5;
    renderer.setSize(width, height); renderer.setPixelRatio(Math.min(dpr, this.isTouchMobile ? 1.85 : 1.5));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
    this.containerElement.appendChild(renderer.domElement); return renderer;
  }
  /** Creates OrbitControls with smooth damping and ground-safe polar limits. */
  createControls() {
    const controls = new OrbitControls(this.camera, this.renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.07; controls.maxPolarAngle = Math.PI * 0.46;
    controls.minDistance = 8; controls.maxDistance = 230; controls.target.set(0, 1, 0); return controls;
  }
  /** Adds contrasted sunlight (1024 mobile / 2048 PC shadow map) and natural hemisphere fill. */
  createLights() {
    this.hemiLight = new THREE.HemisphereLight(0xcbe2ff, 0x59422e, 0.56); this.scene.add(this.hemiLight);
    this.sunLight = new THREE.DirectionalLight(0xffe5b8, 2.15); this.sunLight.position.set(54, 64, 38);
    const sSize = this.isTouchMobile ? 1024 : 2048, ext = this.isTouchMobile ? 42 : 56;
    this.sunLight.castShadow = true; this.sunLight.shadow.mapSize.set(sSize, sSize);
    this.sunLight.shadow.bias = -0.0005; this.sunLight.shadow.normalBias = 0.04;
    Object.assign(this.sunLight.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 10, far: 210 });
    this.scene.add(this.sunLight, this.sunLight.target);
  }
  /** Shifts the directional shadow frustum smoothly (28m step in Medium, per-frame texel-snapped in High). */
  updateShadowFocus(x = 0, z = 0, isOverview = false) {
    if (!this.sunLight?.castShadow) return;
    const snap = (v) => Math.round(v * 20) * 0.05;
    const movedFar = this.shadowFollowEveryFrame ? !isOverview : Math.hypot(x - this._lastShadowX, z - this._lastShadowZ) >= (this.isTouchMobile ? 38 : 28);
    if (this.lastShadowOverview === isOverview && (isOverview || !movedFar)) return;
    if (isOverview) { this.sunLight.target.position.set(0, 0, 0); this.sunLight.position.set(54, 64, 38); }
    else { this._lastShadowX = snap(x); this._lastShadowZ = snap(z); this.sunLight.target.position.set(this._lastShadowX, 0, this._lastShadowZ); this.sunLight.position.set(this._lastShadowX + 54, 64, this._lastShadowZ + 38); }
    this.sunLight.target.updateMatrixWorld(); this.renderer.shadowMap.needsUpdate = true;
    if (this.lastShadowOverview === isOverview) return;
    this.lastShadowOverview = isOverview;
    const ext = isOverview ? 105 : (this.shadowExtent || (this.isTouchMobile ? 42 : 56));
    Object.assign(this.sunLight.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext }); this.sunLight.shadow.camera.updateProjectionMatrix();
  }
  /** Smoothly flies the camera and orbit target to a new viewpoint. */
  flyTo(target, cameraPosition) { this.cameraTransition.flyTo(target, cameraPosition); }
  /** Switches between crisp Spring Daylight and glowing New Year's Eve Night. */
  setNightMode(isNightMode, lanternLights) {
    const mode = isNightMode ? "night" : "day", bgHex = isNightMode ? 0x111526 : 0xe6e2d6;
    this.atmosphereMode = mode; this.scene.background.setHex(bgHex); this.scene.fog.color.setHex(bgHex);
    this.scene.fog.density = isNightMode ? 0.0042 : 0.0024; this.hemiLight.intensity = isNightMode ? 0.28 : 0.56;
    this.sunLight.intensity = isNightMode ? 0.28 : 2.15; this.sunLight.color.setHex(isNightMode ? 0x8ea4d2 : 0xffe5b8);
    this.scene.environmentIntensity = (isNightMode ? 0.07 : 0.14) * (this.envIntensityMul || 1);
    for (const light of lanternLights) light.intensity = isNightMode ? 6.5 : 0;
    TetSkyDomeFactory.applyAtmosphere(this.scene, mode); TetWaterShaderFactory.applyAtmosphere(this.scene, mode); GlbPropRegistryService.applyAtmosphere(mode); this.renderer.shadowMap.needsUpdate = true;
  }
  /** Transitions village lighting, sky dome, and water shader to golden Tet afternoon sunset. */
  setSunsetMode() {
    this.atmosphereMode = "sunset"; this.scene.background.setHex(0xf2ba86);
    this.scene.fog.color.setHex(0xf2ba86); this.scene.fog.density = 0.0030;
    this.sunLight.color.setHex(0xffad5c); this.sunLight.intensity = 1.85;
    this.hemiLight.intensity = 0.48; this.scene.environmentIntensity = 0.12 * (this.envIntensityMul || 1);
    TetSkyDomeFactory.applyAtmosphere(this.scene, "sunset"); TetWaterShaderFactory.applyAtmosphere(this.scene, "sunset"); GlbPropRegistryService.applyAtmosphere("sunset"); this.renderer.shadowMap.needsUpdate = true;
  }
  /** Resizes the renderer and cinematic post-processing composer cleanly. */
  handleResize(width, height) { this.postProcessor?.resize(width, height); }
  /** Renders the scene cleanly via direct hardware MSAA forward rendering or desktop night bloom. */
  renderScene(scene, camera, dt = 0.016, isIndoor = false) {
    const mode = isIndoor ? "indoor" : this.atmosphereMode;
    if (this.activePostMode !== mode) { this.activePostMode = mode; this.postProcessor.setAtmosphere(mode); }
    this.postProcessor.render(scene, camera, dt);
  }
  /** Updates OrbitControls transitions and renders the active village scene cleanly. */
  updateAndRender(dt = 0.016) { if (this.controls.enabled) this.cameraTransition.update(); this.renderScene(this.scene, this.camera, dt, false); }
}
