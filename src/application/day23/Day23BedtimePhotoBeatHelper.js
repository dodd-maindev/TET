import * as THREE from "three";
import { VrmRitualPoseLibrary } from "../../infrastructure/day23/VrmRitualPoseLibrary.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * c * (c * (c * 6 - 15) + 10); };
const LAP_POS = new THREE.Vector3(-5.96, 0.72, -3.48);
const _lh = new THREE.Vector3(), _rh = new THREE.Vector3(), _handMid = new THREE.Vector3(), _rest = new THREE.Vector3();

const KIND_SUB = {
  mom: ["Tấm ảnh đi Chợ Tết cùng Mẹ sáng nay… nụ cười Mẹ lúc nào cũng dịu hiền ấm áp.", "That Tet Market photo with Mom this morning… her gentle smile always warms my heart."],
  dad: ["Bức ảnh hai bố con bên Ao Cá chiều 23… cả năm bận rộn, chỉ mong phút giây yên bình này.", "Our photo together by the Carp Pond… all year long, nothing beats a peaceful moment with Dad."],
  family: ["Khung ảnh đại gia đình bên Cây Nêu chiều 23… nhìn Ông Bà, Bố Mẹ đủ đầy mà thấy Tết trọn vẹn lạ.", "Everyone gathered beside the Cay Neu at sunset… seeing Grandparents and Parents whole makes Tet complete."],
};

/**
 * Animates each Day 23 framed keepsake during the seated bedtime ritual: lifting into the player's
 * real VRM hand midpoint, holding with gentle breathing sway, and turning to place it beside the lamp.
 */
export class Day23BedtimePhotoBeatHelper {
  /** Reads the live world midpoint between Alice's VRM hands so held frames stay anchored in palm grip. */
  static readHandMidpoint(vrm, out) {
    vrm?.humanoid?.getRawBoneNode("leftHand")?.getWorldPosition(_lh);
    vrm?.humanoid?.getRawBoneNode("rightHand")?.getWorldPosition(_rh);
    const yaw = vrm?.scene?.rotation?.y || Math.PI * 0.58;
    out.copy(_lh).add(_rh).multiplyScalar(0.5);
    out.x += Math.sin(yaw) * 0.035; out.z += Math.cos(yaw) * 0.035; out.y += 0.04;
    return out;
  }

  /** Animates a single keepsake frame across lift -> contemplate -> turn & place -> relax lap. */
  static animate(act, vrm, f, idx, lt, dt) {
    _rest.set(...f.userData.slotPos); f.visible = true;
    const yaw = vrm?.scene?.rotation?.y || Math.PI * 0.58, slotYaw = 0.28 + idx * 0.12;
    if (lt < 0.95) {
      if (!act.rustledFlags.has(idx)) { act.rustledFlags.add(idx); tetSfx.play("photo_rustle"); }
      const u = smooth(lt / 0.95);
      VrmRitualPoseLibrary.applySeatedBedtimePose(vrm, "SEATED_LAP", "PHOTO_HOLD", u, { headPitch: 0.16 + 0.10 * u, headYaw: 0.06 * u });
      vrm?.update?.(dt); vrm?.scene?.updateMatrixWorld(true); this.readHandMidpoint(vrm, _handMid);
      f.position.lerpVectors(LAP_POS, _handMid, smooth(lt / 0.38)); f.rotation.set(0.24 * u, (yaw - Math.PI * 0.18) * u, 0);
    } else if (lt < 3.10) {
      const sway = Math.sin(lt * 1.9) * 0.015;
      VrmRitualPoseLibrary.applySeatedBedtimePose(vrm, "PHOTO_HOLD", "PHOTO_HOLD", 1, { headPitch: 0.26 + sway, headYaw: 0.06 });
      vrm?.expressionManager?.setValue("happy", 0.65); vrm?.update?.(dt); vrm?.scene?.updateMatrixWorld(true);
      f.position.copy(this.readHandMidpoint(vrm, _handMid)); f.rotation.set(0.24 + sway, yaw - Math.PI * 0.18, 0);
      const s = KIND_SUB[f.userData.kind] || KIND_SUB.family; act.hud.setSubtitle(i18n.pick(s[0], s[1]));
    } else if (lt < 4.75) {
      const p = smooth((lt - 3.10) / 1.65), reach = Math.sin(Math.min(1, p * 1.15) * Math.PI * 0.5), place = smooth((p - 0.15) / 0.85);
      VrmRitualPoseLibrary.applySeatedBedtimePose(vrm, "PHOTO_HOLD", "PHOTO_PLACE", p, { lean: 0.14 * reach, torsoYaw: slotYaw * reach, headPitch: 0.22, headYaw: 0.24 * reach });
      vrm?.update?.(dt); vrm?.scene?.updateMatrixWorld(true); this.readHandMidpoint(vrm, _handMid);
      f.position.lerpVectors(_handMid, _rest, place); f.position.y += Math.sin(place * Math.PI) * 0.05;
      f.rotation.set(0.24 * (1 - place) - 0.14 * place, (yaw - Math.PI * 0.18) * (1 - place) + f.userData.slotRotY * place, 0);
      if (lt >= 4.55 && !act.placedFlags.has(idx)) { act.placedFlags.add(idx); tetSfx.play("frame_place"); }
    } else {
      const r = smooth((lt - 4.75) / 0.65);
      VrmRitualPoseLibrary.applySeatedBedtimePose(vrm, "PHOTO_PLACE", "SEATED_LAP", r, { lean: 0.14 * (1 - r), torsoYaw: slotYaw * (1 - r), headPitch: 0.16, headYaw: 0.24 * (1 - r) });
      vrm?.update?.(dt); f.position.copy(_rest); f.rotation.set(-0.14, f.userData.slotRotY, 0);
    }
  }
}
