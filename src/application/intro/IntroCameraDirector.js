import * as THREE from "three";

/**
 * Directs smoothly interpolated cinematic camera framing across all 155s intro beats.
 */
export class IntroCameraDirector {
  /** Initializes smoothed camera position and lookAt targets to prevent jarring jumps. */
  constructor() {
    this.pos = new THREE.Vector3(9.2, 2.0, 8.4);
    this.look = new THREE.Vector3(4.2, 1.45, 0.2);
  }

  /** Instantly places the camera during peak black fade so it opens cleanly with zero slide. */
  snapTo(camera, tx, ty, tz, lx, ly, lz) {
    this.pos.set(tx, ty, tz); this.look.set(lx, ly, lz);
    camera.position.copy(this.pos); camera.lookAt(this.look);
  }

  /** Smoothly eases camera position and lookAt toward targets (or snaps cleanly on fade beats). */
  moveCamera(camera, tx, ty, tz, lx, ly, lz, dt, rate = 4.0) {
    const k = Math.min(1, dt * rate);
    this.pos.x += (tx - this.pos.x) * k; this.pos.y += (ty - this.pos.y) * k; this.pos.z += (tz - this.pos.z) * k;
    this.look.x += (lx - this.look.x) * k; this.look.y += (ly - this.look.y) * k; this.look.z += (lz - this.look.z) * k;
    camera.position.copy(this.pos);
    camera.lookAt(this.look);
  }

  /** Frames the waiting-at-stop beat with character centered-left and avenue receding smoothly. */
  updateArrivalCamera(t, dt, camera) {
    const pan = Math.min(1, Math.max(0, (t - 10.0) / 8.0));
    const ease = pan * pan * (3 - 2 * pan);
    this.moveCamera(camera, 9.2, 2.0, 8.4 - Math.min(1, t / 18) * 1.4, 4.2 - ease * 0.8, 1.45, 0.2 + ease * 2.8, dt, 6.0);
  }

  /** Frames cabin beats with slow, gentle glides and zero rapid camera whips. */
  updateCabinCamera(t, dt, camera, charPos) {
    if (t < 36) {
      this.moveCamera(camera, 1.85, 2.25, -1.6, charPos.x, 1.75, charPos.z, dt, 1.8);
    } else if (t < 49) {
      this.moveCamera(camera, 1.98, 1.92, 1.62, 1.0, 1.78, 0.12, dt, 1.6);
    } else if (t < 59) {
      const ease = 1 - Math.pow(1 - Math.min(1, (t - 49) / 3.2), 3);
      this.moveCamera(camera, 1.58 - ease * 0.52, 2.02 - ease * 0.16, 0.72 - ease * 0.53, 0.98, 1.64, 0.50, dt, 2.6);
    } else if (t < 72.5) {
      this.moveCamera(camera, 1.88, 1.95, 1.38, 1.06, 1.84, 0.05, dt, 1.5);
    } else if (t < 82.5) {
      this.moveCamera(camera, 2.05, 1.98, -0.35, -6.0, 1.65, 2.0, dt, 1.5);
    } else if (t < 106) {
      this.moveCamera(camera, 1.96, 1.94, 1.18, 0.96, 1.80, 0.08, dt, 0.95);
    } else if (t < 128) {
      this.moveCamera(camera, -4.8, 2.45, 6.2, 1.8, 1.8, 0.0, dt, 1.5);
    } else if (t < 138) {
      this.moveCamera(camera, 1.92, 1.95, 1.42, 0.98, 1.82, 0.05, dt, 1.6);
    } else {
      this.moveCamera(camera, 1.85, 2.25, -1.2, charPos.x, 1.75, charPos.z, dt, 1.8);
    }
  }
}
