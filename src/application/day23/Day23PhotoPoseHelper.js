import * as THREE from "three";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * c * (c * (c * 6 - 15) + 10); };
const turnYaw = (vrm, ty, dt, rate = 7) => { const d = Math.atan2(Math.sin(ty - vrm.scene.rotation.y), Math.cos(ty - vrm.scene.rotation.y)); vrm.scene.rotation.y += d * Math.min(1, dt * rate); };

/**
 * Drives the red-carpet posing animation (Player + optional escorted family companion)
 * smoothly walking onto the frame carpet, waving, and facing Bac Pho Nhay.
 */
export class Day23PhotoPoseHelper {
  /** Computes Player & optional escorted relative stand offsets side-by-side on the carpet. */
  static setupStandVectors(svc, spot, companionNpc) {
    svc.startPos.copy(svc.playerCtrl.vrm.scene.position);
    const sx = companionNpc ? Math.cos(spot.poseYaw) * 0.34 : 0, sz = companionNpc ? -Math.sin(spot.poseYaw) * 0.34 : 0;
    svc.poseVec.set(spot.posePos[0] - sx, spot.posePos[1], spot.posePos[2] - sz);
    if (companionNpc?.group) { svc.compStart.copy(companionNpc.group.position); svc.compPoseVec.set(spot.posePos[0] + sx, spot.posePos[1], spot.posePos[2] + sz); }
  }

  /** Updates Player (and any escorted family companion) walking calmly onto the carpet & waving. */
  static updatePosing(ctx, dt, camera) {
    const { timer, spot, playerCtrl, startPos, poseVec, momComp, compNpc, compStart, compPoseVec, hud } = ctx;
    const vrm = playerCtrl.vrm, hasComp = Boolean(compNpc?.group);
    if (timer < 1.9) {
      const k = Math.min(1, timer / 1.9), sk = smooth(k);
      const pdx = poseVec.x - startPos.x, pdz = poseVec.z - startPos.z, moveYaw = Math.hypot(pdx, pdz) > 0.20 ? Math.atan2(pdx, pdz) : spot.poseYaw;
      vrm.scene.position.lerpVectors(startPos, poseVec, sk); turnYaw(vrm, moveYaw, dt, 9); playerCtrl.animState?.update(dt, 1.1, false);
      if (hasComp) {
        const cdx = compPoseVec.x - compStart.x, cdz = compPoseVec.z - compStart.z; compNpc.group.position.lerpVectors(compStart, compPoseVec, sk);
        if (Math.hypot(cdx, cdz) > 0.20) compNpc.turnToward(cdx, cdz, dt * 9); else compNpc.turnToward(Math.sin(spot.poseYaw + 0.14), Math.cos(spot.poseYaw + 0.14), dt * 9);
        compNpc.elapsed += dt; compNpc.animateLimbs(true); if (compNpc === momComp?.mom) momComp.keepBasketLevel();
      }
      hud?.show(i18n.pick(hasComp ? (spot.isCayNeu ? `📸 Cùng ${compNpc.name} đứng bên Cây Nêu nắng chiều...` : `📸 Cùng ${compNpc.name} từ từ bước lên thảm đỏ...`) : "📸 Từ từ bước lên thảm đỏ...", hasComp ? `📸 Walking calmly into frame with ${compNpc.name}...` : "📸 Walking gently onto the red carpet..."), k * 35);
    } else if (timer < 2.5) {
      vrm.scene.position.copy(poseVec); turnYaw(vrm, spot.poseYaw, dt, 6); playerCtrl.animState?.playClip("Idle", false, 1.0); playerCtrl.animState?.mixer.update(dt);
      if (hasComp) { compNpc.group.position.copy(compPoseVec); compNpc.turnToward(Math.sin(spot.poseYaw + 0.14), Math.cos(spot.poseYaw + 0.14), dt * 6); compNpc.elapsed += dt; compNpc.animateLimbs(false); if (compNpc === momComp?.mom) momComp.keepBasketLevel(); }
      hud?.show(i18n.pick("📸 Xoay người hướng về phía Bác Phó Nháy...", "📸 Turning toward the photographer..."), 48);
    } else {
      vrm.scene.position.copy(poseVec); vrm.scene.rotation.y = spot.poseYaw; playerCtrl.animState?.playClip("Idle", false, 1.0); playerCtrl.animState?.mixer.update(dt);
      const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
      b("rightUpperArm", 0.12, 0.35, -0.58 + Math.sin(timer * 5.5) * 0.12); b("rightLowerArm", 0, 0.35, -0.52); b("head", 0.04, 0, -0.06);
      vrm.expressionManager?.setValue("happy", 0.95); vrm.expressionManager?.setValue("blink", 0);
      if (hasComp) { compNpc.group.position.copy(compPoseVec); compNpc.group.rotation.y = spot.poseYaw + 0.14; compNpc.elapsed += dt; compNpc.animateLimbs(false); if (compNpc === momComp?.mom) momComp.keepBasketLevel(); }
      hud?.show(timer < 3.6 ? i18n.pick("📸 Giơ tay cười tươi nào... Một... Hai...", "📸 Wave & smile! Ready... One... Two...") : i18n.pick("📸 BA! Cười rạng rỡ đón Xuân nhé!! ✨", "📸 THREE! Big Tet smile!! ✨"), timer < 3.6 ? 72 : 95);
    }
    camera.position.lerp(new THREE.Vector3(...spot.shotCam), Math.min(1, dt * 3.5)); camera.lookAt(new THREE.Vector3(...spot.shotLook)); vrm.update(dt);
  }
}
