import * as THREE from "three";
import { ThirdPersonCameraFeelHelper } from "./ThirdPersonCameraFeelHelper.js";

/**
 * Third-Person Pointer-Lock camera rig with mouse-wheel zoom and Hold-V full-village overview.
 */
export class PlayerCameraRig {
  /** Initializes Third-Person orbit state, wheel zoom limits, and Hold-V overview blend. */
  constructor(environment) {
    this.environment = environment;
    this.camera = environment.camera;
    this.camera.rotation.order = "YXZ";
    this.mode = "third"; // "third" | "free"
    this.yaw = Math.PI;
    this.pitch = -0.14;
    this.currentDistance = 5.8;
    this.targetDistance = 5.8;
    this.effectiveDistance = 5.8;
    this.isHoldingOverview = false;
    this.overviewBlend = 0;
    this.roomBounds = null;
    this.occluderMeshes = [];
    this.outdoorCameraCollider = null;
    this.indoorCameraCollider = null;
    this.raycaster = new THREE.Raycaster();
    this.feel = new ThirdPersonCameraFeelHelper();
    this.smoothedPivotY = null;
    this.allowPointerLock = true;
    this.isInputLocked = false;
    this.pendingAutoLock = false;
    this.overviewPos = new THREE.Vector3(-8, 86, -112);
    this.overviewLook = new THREE.Vector3(0, 1, 0);
    this._pivot = new THREE.Vector3(); this._dir = new THREE.Vector3(); this._negDir = new THREE.Vector3();
    this._desiredPos = new THREE.Vector3(); this._armVec = new THREE.Vector3(); this._shoulder = new THREE.Vector3();
    this._thirdPos = new THREE.Vector3(); this._thirdLook = new THREE.Vector3(); this._look = new THREE.Vector3();
    this._moveFwd = new THREE.Vector3(); this._moveRight = new THREE.Vector3(); this._moveOut = new THREE.Vector3();
    this._euler = new THREE.Euler(0, 0, 0, "YXZ");

    const dom = environment.renderer.domElement;
    dom.addEventListener("contextmenu", (e) => e.preventDefault());
    dom.addEventListener("mousedown", (e) => {
      if (this.mode === "free" || !this.allowPointerLock || this.isInputLocked) return;
      if (e.button === 2) {
        this.pendingAutoLock = false;
        if (document.pointerLockElement === dom) document.exitPointerLock?.();
        else dom.requestPointerLock?.()?.catch?.(() => {});
      } else if (e.button === 0 && this.pendingAutoLock && document.pointerLockElement !== dom) {
        this.pendingAutoLock = false;
        dom.requestPointerLock?.()?.catch?.(() => {});
      }
    });
    window.addEventListener("keydown", (e) => {
      if (!this.pendingAutoLock || this.mode === "free" || !this.allowPointerLock || this.isInputLocked || document.pointerLockElement === dom) return;
      if (["w", "a", "s", "d"].includes(e.key.toLowerCase())) {
        this.pendingAutoLock = false;
        dom.requestPointerLock?.()?.catch?.(() => {});
      }
    });
    window.addEventListener("mousemove", (e) => {
      if (this.mode === "free" || this.isInputLocked || document.pointerLockElement !== dom) return;
      const sens = ThirdPersonCameraFeelHelper.getSensitivity();
      this.yaw -= e.movementX * 0.0024 * sens;
      this.pitch = Math.max(-1.05, Math.min(0.65, this.pitch - e.movementY * 0.0022 * sens));
    });
    window.addEventListener("wheel", (e) => {
      if (this.mode !== "third" || this.isHoldingOverview || this.isInputLocked) return;
      this.targetDistance = Math.max(2.2, Math.min(12.5, this.targetDistance + e.deltaY * 0.0045));
    }, { passive: true });
  }

  /** Locks or unlocks camera orbit, zoom, overview hold, and pointer lock during dialogues. */
  setInputLocked(locked) {
    this.isInputLocked = Boolean(locked);
    if (!this.isInputLocked) return;
    this.pendingAutoLock = false;
    this.isHoldingOverview = false;
    if (document.pointerLockElement) document.exitPointerLock?.();
  }

  /** Re-engages center-reticle pointer lock immediately (or on next canvas/WASD input if outside a gesture). */
  requestLock() {
    const dom = this.environment.renderer.domElement;
    if (this.mode === "free" || !this.allowPointerLock || this.isInputLocked || document.pointerLockElement === dom) return;
    this.pendingAutoLock = true;
    try {
      const res = dom.requestPointerLock?.();
      if (res && typeof res.then === "function") res.then(() => { this.pendingAutoLock = false; }).catch(() => {});
      else if (document.pointerLockElement === dom) this.pendingAutoLock = false;
    } catch { /* wait for next user gesture */ }
  }

  /** Sets active camera mode ("third" or "free" for minimap pin inspection). */
  setMode(mode, vrmScene) {
    if (this.mode === "free" && mode === "third") this.feel.beginReturnBlend(this.camera, this.environment.controls.target);
    this.mode = mode;
    this.environment.controls.enabled = mode === "free";
    if (mode === "free" && document.pointerLockElement) document.exitPointerLock?.();
    this.feel.resetFade(vrmScene);
  }

  /** Toggles smooth bird's-eye full-village overview while the user holds the V key. */
  setOverviewHold(isHolding) {
    if (this.isInputLocked) { this.isHoldingOverview = false; return; }
    if (isHolding && this.mode === "free") this.setMode("third");
    this.isHoldingOverview = isHolding;
  }

  /** Computes ground-plane movement vector strictly from the Third-Person camera yaw without allocations. */
  computeMoveVector(fwd, strafe) {
    this._moveFwd.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    this._moveRight.crossVectors(this._moveFwd, THREE.Object3D.DEFAULT_UP).normalize();
    return this._moveOut.copy(this._moveFwd).multiplyScalar(fwd).addScaledVector(this._moveRight, strafe);
  }

  /** Smoothly updates Third-Person zoom orbit, shoulder framing, sprint FOV, near fade, and Hold-V overview. */
  update(playerPos, speed, dt, vrmScene) {
    if (this.mode === "free") { if (vrmScene) this.feel.resetFade(vrmScene); return; }

    this.currentDistance += (this.targetDistance - this.currentDistance) * (1 - Math.exp(-dt * 10));
    const targetBlend = this.isHoldingOverview ? 1 : 0;
    this.overviewBlend += (targetBlend - this.overviewBlend) * (1 - Math.exp(-dt * 6.5));
    const targetPivotY = playerPos.y + 1.38;
    if (this.smoothedPivotY === null || Math.abs(targetPivotY - this.smoothedPivotY) > 2.5) this.smoothedPivotY = targetPivotY;
    else this.smoothedPivotY += (targetPivotY - this.smoothedPivotY) * (1 - Math.exp(-dt * 14));

    const pivot = this._pivot.set(playerPos.x, this.smoothedPivotY, playerPos.z);
    const dir = this._dir.set(0, 0, -1).applyEuler(this._euler.set(this.pitch, this.yaw, 0, "YXZ"));
    const negDir = this._negDir.copy(dir).negate();
    this._desiredPos.copy(pivot).addScaledVector(negDir, this.currentDistance);
    this._desiredPos.y = Math.max(playerPos.y + 0.45, this._desiredPos.y);
    this._armVec.subVectors(this._desiredPos, pivot);
    const armLen = Math.max(0.001, this._armVec.length());
    const armDir = this._armVec.divideScalar(armLen);
    let allowedDist = armLen;
    if (this.roomBounds && this.indoorCameraCollider) {
      allowedDist = this.indoorCameraCollider.resolveRayDistance(pivot, armDir, armLen, 0.52);
    } else if (this.occluderMeshes.length > 0) {
      this.raycaster.set(pivot, armDir);
      this.raycaster.far = armLen + 0.25;
      const hits = this.raycaster.intersectObjects(this.occluderMeshes, false);
      if (hits.length > 0) allowedDist = Math.max(0.58, hits[0].distance - 0.26);
    } else if (!this.roomBounds && this.outdoorCameraCollider && this.overviewBlend < 0.08) {
      allowedDist = this.outdoorCameraCollider.resolveRayDistance(pivot, armDir, armLen, 0.58);
    }
    const pullRate = allowedDist < this.effectiveDistance ? 24 : 6.5;
    this.effectiveDistance += (allowedDist - this.effectiveDistance) * (1 - Math.exp(-dt * pullRate));
    this.effectiveDistance = Math.min(this.effectiveDistance, armLen);
    const armRatio = this.effectiveDistance / Math.max(0.001, this.currentDistance);
    const shoulder = this.feel.computeShoulderOffset(this.yaw, this.effectiveDistance, this.roomBounds ? armRatio * 0.55 : armRatio, this.overviewBlend, this._shoulder);
    const thirdPos = this._thirdPos.copy(pivot).add(shoulder).addScaledVector(armDir, this.effectiveDistance);
    thirdPos.y = Math.max(playerPos.y + 0.45, thirdPos.y);
    if (this.roomBounds) {
      thirdPos.x = Math.max(this.roomBounds.minX, Math.min(this.roomBounds.maxX, thirdPos.x));
      thirdPos.z = Math.max(this.roomBounds.minZ, Math.min(this.roomBounds.maxZ, thirdPos.z));
      thirdPos.y = Math.min(this.roomBounds.maxY, thirdPos.y);
    }
    const thirdLook = this._thirdLook.copy(pivot).add(shoulder).addScaledVector(dir, 5);
    this.feel.updateNearFade(vrmScene, this.effectiveDistance);
    this.feel.updateSprintFov(this.camera, speed, this.isHoldingOverview, dt);
    const b = this.overviewBlend;
    if (b < 0.002) {
      if (!this.feel.applyReturnBlend(this.camera, this.environment.controls.target, thirdPos, thirdLook, dt)) {
        this.camera.position.copy(thirdPos); this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
        this.environment.controls.target.copy(thirdLook);
      }
    } else {
      this.camera.position.lerpVectors(thirdPos, this.overviewPos, b);
      this._look.lerpVectors(thirdLook, this.overviewLook, b);
      this.camera.lookAt(this._look); this.environment.controls.target.copy(this._look);
    }
  }
}
