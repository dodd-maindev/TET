import { indexPropDetails } from "../infrastructure/PropDetail.js";
import * as THREE from "three";

/**
 * Distance-culls distant light-free GLB prop subtrees every 6th frame to cut sub-pixel draw overhead.
 */
export class GlbDistanceCuller {
  /** Indexes all light-free GLB prop groups declaring userData.glbCullDist with world XZ coordinates. */
  constructor(scene) {
    this.entries = [];
    this._frame = 0;
    this._lastOverview = null;
    const isMobile = typeof navigator !== "undefined" && (navigator.maxTouchPoints > 0 || (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches));
    this.baseScale = isMobile ? 0.58 : 1.0;
    this.cullInterval = isMobile ? 4 : 6;
    this.qualityScale = 1.0;
    const wp = new THREE.Vector3();
    scene.updateMatrixWorld(true);
    this.details = indexPropDetails(scene);
    scene.traverse((obj) => {
      const dist = obj.userData?.glbCullDist;
      if (!(dist > 0)) return;
      let hasLight = false;
      obj.traverse((child) => { if (child.isLight) hasLight = true; });
      if (hasLight) return;
      obj.getWorldPosition(wp);
      const r = Math.max(22, dist * this.baseScale);
      this.entries.push({ obj, x: wp.x, z: wp.z, baseDist: dist, distSq: r * r });
    });
  }

  /** Adjusts active GLB prop visibility range when switching graphics quality presets. */
  setDistanceScale(scale = 1.0) {
    this.qualityScale = scale;
    const eff = this.baseScale * scale;
    for (let i = 0; i < this.entries.length; i += 1) {
      const r = Math.max(22, this.entries[i].baseDist * eff);
      this.entries[i].distSq = r * r;
    }
    this._lastOverview = null;
    this._frame = 0;
  }

  /** Updates visibility of distant GLB props every 6th frame or immediately on overview camera toggle. */
  update(playerPose, isOverview = false) {
    this._frame = (this._frame + 1) % this.cullInterval;
    if (this._frame !== 1 && this._lastOverview === isOverview) return;
    this._lastOverview = isOverview;
    if (playerPose) for (const update of this.details) update(playerPose, isOverview);
    for (let i = 0; i < this.entries.length; i += 1) {
      const e = this.entries[i];
      if (isOverview || !playerPose) { e.obj.visible = true; continue; }
      const dx = playerPose.x - e.x, dz = playerPose.z - e.z;
      e.obj.visible = dx * dx + dz * dz <= e.distSq;
    }
  }
}
