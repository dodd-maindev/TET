/**
 * Handles right-side camera orbiting and two-finger pinch-to-zoom on touch screens,
 * strictly ignoring active joystick/action-button/HUD touches so walking + looking works smoothly.
 */
export class TouchCameraLookController {
  /** Attaches multi-touch camera orbit and pinch-zoom listeners to the WebGL canvas. */
  constructor(application, isControlTouch) {
    this.application = application;
    this.isControlTouch = isControlTouch;
    this.lookTouchId = null; this.lookX = 0; this.lookY = 0; this.pinchDist = 0;
    const dom = application?.environment?.renderer?.domElement;
    if (!dom) return;

    const getCamTouches = (e) => [...e.touches].filter((t) => !this.isControlTouch(t.identifier));
    const hudSel = ".dialogue-box, .interact-prompt, .door-prompt-button, .tet-quick-drawer, .minimap-panel, .quest-panel, .mobile-act-btn, .mobile-joystick-base, .minigame-action-btn";

    dom.addEventListener("touchstart", (e) => {
      const rig = this.application?.playerController?.cameraRig;
      if (!rig || !rig.allowPointerLock || rig.isInputLocked || rig.mode === "free") return;
      if (e.target?.closest?.(hudSel)) return;
      const cam = getCamTouches(e);
      if (cam.length === 2) {
        this.pinchDist = Math.hypot(cam[0].clientX - cam[1].clientX, cam[0].clientY - cam[1].clientY);
        this.lookTouchId = null; return;
      }
      if (this.lookTouchId !== null && ![...e.touches].some((t) => t.identifier === this.lookTouchId)) this.lookTouchId = null;
      if (this.lookTouchId !== null) return;
      for (const t of e.changedTouches) {
        if (this.isControlTouch(t.identifier)) continue;
        this.lookTouchId = t.identifier; this.lookX = t.clientX; this.lookY = t.clientY; break;
      }
    }, { passive: true });

    dom.addEventListener("touchmove", (e) => {
      const rig = this.application?.playerController?.cameraRig;
      if (!rig || !rig.allowPointerLock || rig.isInputLocked || rig.mode === "free") return;
      const cam = getCamTouches(e);
      if (cam.length === 2 && this.pinchDist > 0) {
        const d = Math.hypot(cam[0].clientX - cam[1].clientX, cam[0].clientY - cam[1].clientY);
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
      if (getCamTouches(e).length < 2) this.pinchDist = 0;
      if (e.touches.length === 0) { this.lookTouchId = null; return; }
      for (const t of e.changedTouches) if (t.identifier === this.lookTouchId) this.lookTouchId = null;
    };
    dom.addEventListener("touchend", endLook);
    dom.addEventListener("touchcancel", endLook);
  }
}
