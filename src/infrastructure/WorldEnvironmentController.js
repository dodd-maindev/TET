import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CameraTransitionController } from "./CameraTransitionController.js";

/**
 * Manages the Three.js scene, renderer, OrbitControls, and Day/Night Tet lighting.
 */
export class WorldEnvironmentController {
  /**
   * Initializes the renderer, camera, controls, and lighting rigs.
   * @param {HTMLElement} containerElement
   */
  constructor(containerElement) {
    this.containerElement = containerElement;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf4e8cf);
    this.scene.fog = new THREE.FogExp2(0xf4e8cf, 0.0055);
    const w = containerElement.clientWidth;
    const h = containerElement.clientHeight;
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.15, 460);
    this.camera.position.set(-8, 92, -122);
    this.renderer = this.createRenderer(w, h);
    this.controls = this.createControls();
    this.cameraTransition = new CameraTransitionController(this.camera, this.controls);
    this.createLights();
  }
  /** Configures WebGLRenderer with soft shadows and ACES Filmic tone mapping. */
  createRenderer(width, height) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    this.containerElement.appendChild(renderer.domElement);
    return renderer;
  }

  /**
   * Creates OrbitControls with smooth damping and ground-safe polar limits.
   * @returns {OrbitControls}
   */
  createControls() {
    const controls = new OrbitControls(this.camera, this.renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.minDistance = 8;
    controls.maxDistance = 230;
    controls.target.set(0, 1, 0);
    return controls;
  }
  /** Adds warm sun and hemisphere lighting to the scene. */
  createLights() {
    this.hemiLight = new THREE.HemisphereLight(0xfff6e0, 0xa8825a, 1.15);
    this.scene.add(this.hemiLight);
    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    this.sunLight.position.set(36, 54, 32);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sunLight.shadow.camera, { left: -105, right: 105, top: 105, bottom: -105 });
    this.scene.add(this.sunLight);
  }

  /**
   * Smoothly flies the camera and orbit target to a new viewpoint.
   * @param {[number, number, number]} target
   * @param {[number, number, number]} cameraPosition
   */
  flyTo(target, cameraPosition) {
    this.cameraTransition.flyTo(target, cameraPosition);
  }

  /**
   * Switches between warm Spring Daylight and glowing New Year's Eve Night.
   * @param {boolean} isNightMode
   * @param {Array<THREE.PointLight>} lanternLights
   */
  setNightMode(isNightMode, lanternLights) {
    const bgHex = isNightMode ? 0x131628 : 0xf4e8cf;
    this.scene.background.setHex(bgHex);
    this.scene.fog.color.setHex(bgHex);
    this.hemiLight.intensity = isNightMode ? 0.38 : 1.15;
    this.sunLight.intensity = isNightMode ? 0.32 : 1.85;
    this.sunLight.color.setHex(isNightMode ? 0x8ea4d2 : 0xfff1d6);
    for (const light of lanternLights) light.intensity = isNightMode ? 6.5 : 2.0;
  }

  /**
   * Updates OrbitControls transitions (only in Free Map mode) and renders the scene.
   */
  updateAndRender() {
    if (this.controls.enabled) this.cameraTransition.update();
    this.renderer.render(this.scene, this.camera);
  }
}
