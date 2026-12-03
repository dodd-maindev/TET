import * as THREE from "three";

/**
 * Handles smooth camera fly-to interpolation toward target coordinates.
 */
export class CameraTransitionController {
  /**
   * Binds the transition controller to a camera and OrbitControls instance.
   * @param {THREE.PerspectiveCamera} camera
   * @param {import("three/addons/controls/OrbitControls.js").OrbitControls} controls
   */
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;
    this.desiredCameraPosition = null;
    this.desiredTarget = null;
  }

  /**
   * Starts a smooth fly-to transition to the given target and camera position.
   * @param {[number, number, number]} target
   * @param {[number, number, number]} cameraPosition
   */
  flyTo(target, cameraPosition) {
    this.desiredTarget = new THREE.Vector3(...target);
    this.desiredCameraPosition = new THREE.Vector3(...cameraPosition);
  }

  /**
   * Advances the interpolation each frame and stops when near the destination.
   */
  update() {
    if (this.desiredCameraPosition && this.desiredTarget) {
      this.camera.position.lerp(this.desiredCameraPosition, 0.08);
      this.controls.target.lerp(this.desiredTarget, 0.08);
      if (this.camera.position.distanceTo(this.desiredCameraPosition) < 0.25) {
        this.desiredCameraPosition = null;
        this.desiredTarget = null;
      }
    }
    this.controls.update();
  }
}
