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
    const scale = isMobile ? 0.72 : 1.0;
    const wp = new THREE.Vector3();
    scene.updateMatrixWorld(true);
    scene.traverse((obj) => {
      const dist = obj.userData?.glbCullDist;
      if (!(dist > 0)) return;
      let hasLight = false;
      obj.traverse((child) => { if (child.isLight) hasLight = true; });
      if (hasLight) return;
      obj.getWorldPosition(wp);
      const r = dist * scale;
      this.entries.push({ obj, x: wp.x, z: wp.z, distSq: r * r });
    });
  }

  /** Updates visibility of distant GLB props every 6th frame or immediately on overview camera toggle. */
  update(playerPose, isOverview = false) {
    if (this.entries.length === 0) return;
    this._frame = (this._frame + 1) % 6;
    if (this._frame !== 1 && this._lastOverview === isOverview) return;
    this._lastOverview = isOverview;
    for (let i = 0; i < this.entries.length; i += 1) {
      const e = this.entries[i];
      if (isOverview || !playerPose) { e.obj.visible = true; continue; }
      const dx = playerPose.x - e.x, dz = playerPose.z - e.z;
      e.obj.visible = dx * dx + dz * dz <= e.distSq;
    }
  }
}
