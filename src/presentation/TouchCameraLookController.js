/**
 * Handles right-side single-finger camera orbiting and two-finger pinch-to-zoom on touch screens.
 */
export class TouchCameraLookController {
  /** Attaches multi-touch camera orbit and pinch-zoom listeners to the WebGL canvas. */
  constructor(application, getJoystickTouchId) {
    this.application = application;
    this.getJoyId = getJoystickTouchId;
    this.lookTouchId = null; this.lookX = 0; this.lookY = 0; this.pinchDist = 0;
    const dom = application?.environment?.renderer?.domElement;
    if (!dom) return;

    dom.addEventListener("touchstart", (e) => {
      const rig = this.application?.playerController?.cameraRig;
      if (!rig || !rig.allowPointerLock || rig.mode === "free") return;
      if (e.touches.length === 2) {
        this.pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        return;
      }
      if (this.lookTouchId !== null) return;
      const t = e.changedTouches[0];
      if (t.identifier === this.getJoyId()) return;
      this.lookTouchId = t.identifier; this.lookX = t.clientX; this.lookY = t.clientY;
    }, { passive: true });

    dom.addEventListener("touchmove", (e) => {
      const rig = this.application?.playerController?.cameraRig;
      if (!rig || !rig.allowPointerLock || rig.mode === "free") return;
      if (e.touches.length === 2 && this.pinchDist > 0) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        rig.targetDistance = Math.max(2.2, Math.min(12.5, rig.targetDistance - (d - this.pinchDist) * 0.02));
        this.pinchDist = d; return;
      }
      for (const t of e.changedTouches) if (t.identifier === this.lookTouchId) {
        rig.yaw -= (t.clientX - this.lookX) * 0.0055;
        rig.pitch = Math.max(-1.05, Math.min(0.65, rig.pitch - (t.clientY - this.lookY) * 0.0045));
        this.lookX = t.clientX; this.lookY = t.clientY;
      }
    }, { passive: true });

    const endLook = (e) => {
      if (e.touches.length < 2) this.pinchDist = 0;
      for (const t of e.changedTouches) if (t.identifier === this.lookTouchId) this.lookTouchId = null;
    };
    dom.addEventListener("touchend", endLook);
    dom.addEventListener("touchcancel", endLook);
  }
}
