import { day23State } from "../domain/day23/Day23StateService.js";
import { Day23AltarTrayBuilder } from "../infrastructure/day23/Day23AltarTrayBuilder.js";
import { VrmRitualPoseLibrary } from "../infrastructure/day23/VrmRitualPoseLibrary.js";

/**
 * Attaches and animates the two-handed brass carp basin carry directly on playerCtrl.vrm.scene,
 * seamlessly persisting from Ban Tho inside the house all the way out to the River Dock.
 */
export class PlayerCarryPropHelper {
  /** Updates basin visibility, gentle carry bob, carp tail wag, and exact two-handed grip pose. */
  static syncCarpBasinCarry(playerCtrl, speed = 0, elapsed = 0) {
    const vrm = playerCtrl?.vrm;
    if (!vrm?.scene) return;
    const active = Boolean(day23State.isDay23 && day23State.carpPickedFromAltar && !day23State.carpReleased && playerCtrl.posture === "stand" && !playerCtrl.cameraLockedByActivity);
    if (!active) { if (playerCtrl.handCarpBasin) playerCtrl.handCarpBasin.visible = false; return; }

    if (!playerCtrl.handCarpBasin) {
      playerCtrl.handCarpBasin = Day23AltarTrayBuilder.createCarpBasin();
      vrm.scene.add(playerCtrl.handCarpBasin);
    }
    const basin = playerCtrl.handCarpBasin, bob = Math.sin(elapsed * 9) * 0.008 * Math.min(1, speed / 2);
    basin.visible = true;
    basin.position.set(0, 1.075 + bob, 0.32);
    basin.rotation.set(0, 0, 0);
    basin.scale.setScalar(1.45);
    (basin.userData.fishList || []).forEach((f, i) => {
      if (f.userData?.tailPivot) f.userData.tailPivot.rotation.y = Math.sin(elapsed * 10 + i * 1.3) * 0.28;
    });

    VrmRitualPoseLibrary.applyCarpCarry(playerCtrl.vrm, 0, 1);
  }
}
