import { HumanEntity } from "./HumanEntity.js";

/**
 * Player-controlled HumanEntity wrapping PlayerCharacterController.
 */
export class PlayerEntity extends HumanEntity {
  /** Creates the singleton PlayerEntity bound to `playerController`. */
  constructor({ id = "player", domain = "outdoor", controller = null, meshRoot = null, radius = 0.30, personalBuffer = 0.07, personalSpace = 0.72 } = {}) {
    super({ id, role: "player", domain, meshRoot: meshRoot || controller?.vrm?.scene || null, radius, personalBuffer, personalSpace, controller });
    this.isPlayer = true;
  }

  /** Syncs live meshRoot from attached VRM scene when loaded lazily, then updates XZ bounds. */
  syncPosition() {
    if (!this.meshRoot && this.controller?.vrm?.scene) this.meshRoot = this.controller.vrm.scene;
    super.syncPosition();
  }

  /** Reads busy lock directly from controller posture (`busy_3d`) or explicit flag. */
  getEffectiveBusy() { return Boolean(this.isBusy || this.controller?.posture === "busy_3d"); }

  /** Reads seated or lying posture directly from PlayerCharacterController. */
  getEffectiveSeated() { return Boolean(this.isSeated || this.controller?.posture === "sit" || this.controller?.posture === "lie"); }

  /** Returns true when player VRM exists and matches current indoor/outdoor domain. */
  isActiveInDomain(domain) { return Boolean(this.controller?.vrm && (domain === "indoor") === Boolean(this.controller?.isIndoor)); }

  /** Returns the player's horizontal velocity vector if available. */
  getVelocity() { return this.controller?.velocity || null; }
}
