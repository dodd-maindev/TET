import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23CompanionDialogues } from "../../domain/day23/Day23CompanionDialogues.js";
import { Day23PolaroidModalPresenter } from "../../presentation/Day23PolaroidModalPresenter.js";
import { Day23FamilySeatWalkHelper } from "./Day23FamilySeatWalkHelper.js";
import { VrmPhotoPoseLibrary } from "../../infrastructure/day23/VrmPhotoPoseLibrary.js";
import { PhotoBrightnessHelper } from "../../infrastructure/day23/PhotoBrightnessHelper.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Handles the on-foot Cay Neu portrait pose capture, Bác Phó Nháy print-chat stage,
 * and live family courtyard walk transitions.
 */
export class Day23CayNeuPhotoStageHelper {
  /** Places Grandma, Grandpa, Mom & Dad beside Cây Nêu and unlocks Player to run over. */
  static enterWaitAtNeu(ctrl) {
    ctrl.ensureNpcs(); ctrl.phase = "wait_at_neu"; ctrl.isActive = false; ctrl.t = 0; ctrl.walkers = [];
    const spots = Day23FamilySeatWalkHelper.POSE_SPOTS;
    [ctrl.npcs.grandma, ctrl.npcs.grandpa, ctrl.npcs.mom, ctrl.dadCompanion?.dad].forEach((n, i) => {
      const p = spots[[0, 1, 3, 4][i]]; if (!n) return;
      n.standFromTable(); n.group.visible = true; n.group.position.set(p[0], 0.05, p[1]); n.group.rotation.y = Math.PI;
      n.setSpecialHint(n === ctrl.dadCompanion?.dad); n.setChoreProp?.("none"); n.state = "idle_happy";
    });
    Day23FamilySeatWalkHelper.syncCayNeuPhotoStation(ctrl.photoService);
    ctrl.guideRing.position.set(spots[2][0], 0.08, spots[2][1]); ctrl.guideRing.visible = true;
    ctrl.hud?.show?.(i18n.pick("📸 Ông, Bà, Bố Mẹ đã ra đứng bên Cây Nêu! Chạy ra đứng vào vòng sáng cùng cả nhà chụp ảnh nhé!", "📸 Your family is waiting beside the Cay Neu! Run into the glowing spot!"), 15);
    setTimeout(() => { if (ctrl.phase === "wait_at_neu") ctrl.hud?.hide?.(); }, 4000);
  }

  /** Transitions smoothly into the 5-person pose once Player reaches Cây Nêu. */
  static beginPhotoPose(ctrl) {
    if (ctrl.phase !== "wait_at_neu") return;
    ctrl.isActive = true; ctrl.phase = "photo_pose"; ctrl.t = 0; ctrl.guideRing.visible = false; ctrl.activePose = VrmPhotoPoseLibrary.pickNextPose();
    const rig = ctrl.playerCtrl.cameraRig; if (document.pointerLockElement) document.exitPointerLock?.();
    if (rig) { rig.allowPointerLock = false; rig.pendingAutoLock = false; }
    if (rig?.environment?.controls) rig.environment.controls.enabled = false;
    ctrl.playerCtrl.velocity.set(0, 0, 0); ctrl.playerCtrl.posture = "busy_3d"; ctrl.playerCtrl.cameraLockedByActivity = true;
    if (ctrl.playerCtrl.nameplate) ctrl.playerCtrl.nameplate.visible = false;
    if (ctrl.playerCtrl.vrm) ctrl.startPos.copy(ctrl.playerCtrl.vrm.scene.position);
    [ctrl.npcs.grandma, ctrl.npcs.grandpa, ctrl.npcs.mom, ctrl.dadCompanion?.dad, ctrl.photoService?.npc].forEach((n) => { if (n?.nameplate) n.nameplate.visible = false; n?.setSpecialHint?.(false); });
  }

  /** Updates smooth walk-in to Cây Nêu pose, smiling frame, Polaroid capture & modal. */
  static updatePhotoPose(ctrl, dt, camera) {
    const vrm = ctrl.playerCtrl.vrm, goal = Day23FamilySeatWalkHelper.POSE_SPOTS[2];
    ctrl.t += dt;
    if (ctrl.t < 1.35 && vrm) {
      const u = Math.min(1, ctrl.t / 1.35), s = u * u * (3 - 2 * u);
      vrm.scene.position.lerpVectors(ctrl.startPos, new THREE.Vector3(goal[0], 0.05, goal[1]), s);
      const yaw = Math.atan2(goal[0] - ctrl.startPos.x, goal[1] - ctrl.startPos.z), ty = u > 0.78 ? Math.PI : yaw;
      vrm.scene.rotation.y += Math.atan2(Math.sin(ty - vrm.scene.rotation.y), Math.cos(ty - vrm.scene.rotation.y)) * Math.min(1, dt * 8);
      ctrl.playerCtrl.animState?.update?.(dt, 1.3, false);
    } else {
      ctrl.playerCtrl.animState?.playClip?.("Idle", false, 1.0); ctrl.playerCtrl.animState?.update?.(dt, 0, false);
      if (vrm) vrm.scene.rotation.y = Math.PI;
    }
    ctrl.tickNpcIdles(dt);
    if (ctrl.t >= 2.0 && vrm) VrmPhotoPoseLibrary.applyPose(vrm, ctrl.activePose, ctrl.t);
    vrm?.update?.(0); camera.position.lerp(ctrl.camGoal.set(2.75, 1.95, -16.6), Math.min(1, dt * 3.5));
    camera.lookAt(ctrl.lookGoal.set(3.10, 2.25, -9.8));
    ctrl.hud?.show?.(ctrl.t < 2.2 ? i18n.pick("📸 Cùng Ông, Bà, Bố Mẹ đứng vào bên Cây Nêu chụp kiểu ảnh Tết…", "📸 Stepping beside your family by the Cay Neu...") : i18n.pick("📸 Mọi người cười tươi nào... 1... 2... 3!! ✨", "📸 Everyone smile bright! 1... 2... 3!! ✨"), Math.min(98, (ctrl.t / 4.3) * 100));
    if (ctrl.t < 4.3) return;
    ctrl.phase = "photo_modal"; ctrl.hud?.hide?.(); Day23PolaroidModalPresenter.triggerFlashAndShutter();
    if (ctrl.photoService?.npc?.speechBubble) ctrl.photoService.npc.speechBubble.visible = false;
    camera.position.set(2.75, 1.95, -16.6); camera.lookAt(3.10, 2.25, -9.8); camera.updateMatrixWorld(true);
    ctrl.env.renderScene ? ctrl.env.renderScene(ctrl.scene, camera, 0, false) : ctrl.env.renderer.render(ctrl.scene, camera);
    const dataUrl = PhotoBrightnessHelper.captureBrightDataUrl(ctrl.env.renderer.domElement, 0.88), spot = { id: "cay-neu-family", vi: "Đại gia đình bên Cây Nêu chiều 23", en: "Family beside Cay Neu" };
    ctrl.lastFamilyDataUrl = dataUrl;
    day23State.addPhoto({ ...spot, dataUrl }); day23State.familyCayNeuPhotoDone = true;
    Day23PolaroidModalPresenter.show({ dataUrl, spot, count: day23State.photos.length, onClose: () => ctrl.beginPrintChatAndFamilyWalk() });
  }

  /** Walks Player up to Bác Phó Nháy to discuss printing while the family strolls into the courtyard. */
  static updatePrintChat(ctrl, dt, camera) {
    ctrl.t += dt; if (ctrl.printDlgOpen) return;
    const vrm = ctrl.playerCtrl.vrm, u = Math.min(1, ctrl.t / 1.05), s = u * u * (3 - 2 * u);
    if (vrm) { vrm.scene.position.lerpVectors(ctrl.startPos, new THREE.Vector3(2.05, 0.06, -13.4), s); vrm.scene.rotation.y = Math.PI; ctrl.playerCtrl.animState?.update?.(dt, u < 0.98 ? 1.2 : 0, false); vrm.update?.(0); }
    camera.position.lerp(ctrl.camGoal.set(3.85, 1.95, -16.8), Math.min(1, dt * 4)); camera.lookAt(ctrl.lookGoal.set(1.35, 1.25, -10.5));
    if (u < 1) return;
    ctrl.printDlgOpen = true; ctrl.playerCtrl.animState?.playClip?.("Idle", false, 1.0);
    ctrl.photoService?.npc?.setTalking?.(true); ctrl.photoService?.npc?.setSpecialHint?.(false);
    const lines = Day23CompanionDialogues.getCayNeuFamilyPrintChoiceLines(ctrl.playerCtrl.playerName || "con", (w) => { if (w) { if (day23State.marketCash >= 20000) day23State.marketCash -= 20000; day23State.addPrintedPhoto({ id: "cay-neu-family", vi: "Đại gia đình bên Cây Nêu", en: "Family beside Cay Neu", dataUrl: ctrl.lastFamilyDataUrl }); } else day23State.emit(); });
    ctrl.dialogue.startDialogue(lines, () => { ctrl.photoService?.npc?.setTalking?.(false); ctrl.photoService?.startPackAndDepart?.(); ctrl.beginWalkToStool(); });
  }
}
