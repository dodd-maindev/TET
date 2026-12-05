import * as THREE from "three";
import { TaoQuanCrownBuilder } from "../../infrastructure/day23/TaoQuanCrownBuilder.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

/**
 * Runs brief 1.0s-1.3s embodied VRM animations & 3D handheld props for Day 23 side quests
 * (bamboo scoop net for river litter, bend-down pinwheel pickup, pinwheel/flower hand-offs).
 */
export class Day23SideActionHelper {
  /** Initializes active side-action timer and temporary 3D prop handle. */
  constructor() { this.active = null; }

  /** Returns true while a side-quest VRM reaction animation is running. */
  isBusy() { return Boolean(this.active); }

  /** Equips a 1.7m bamboo scoop net, dips it into river water over 1.2s, and scoops target litter. */
  playLitterScoop({ scene, playerCtrl, targetItem, onDone }) {
    if (this.active) return;
    const net = new THREE.Group();
    net.add(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 1.5, 6), new THREE.MeshStandardMaterial({ color: 0xca8a04 })));
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 6, 14), new THREE.MeshStandardMaterial({ color: 0x92400e }));
    hoop.rotation.x = Math.PI / 2; hoop.position.y = -0.82; net.add(hoop);
    const hand = playerCtrl.vrm.humanoid?.getRawBoneNode("rightHand"); hand?.add(net);
    tetSfx.play("net_scoop"); this.startAction({ dur: 1.2, playerCtrl, temp: net, parent: hand, targetItem, kind: "scoop", scene, onDone });
  }

  /** Bends player forward over 1.0s reaching downward to pick up the dropped bamboo pinwheel. */
  playPinwheelPickup({ playerCtrl, pinwheelMesh, onDone }) {
    if (!this.active) { tetSfx.play("pinwheel_pick"); this.startAction({ dur: 1.0, playerCtrl, targetItem: pinwheelMesh, kind: "pickup", onDone }); }
  }

  /** Extends spinning pinwheel toward Little Bi over 1.1s and attaches a mini pinwheel to Bi's hand. */
  playGivePinwheel({ scene, playerCtrl, beBiNpc, makePinwheelFn, onDone }) {
    if (this.active) return;
    const prop = makePinwheelFn(0.7); prop.position.set(0, -0.05, 0.14);
    const hand = playerCtrl.vrm.humanoid?.getRawBoneNode("rightHand"); hand?.add(prop);
    tetSfx.play("pinwheel_pick");
    const finishExtra = () => { if (beBiNpc?.limbs?.rightArm) { const mini = makePinwheelFn(0.52); mini.position.set(0, -0.44, 0.12); beBiNpc.limbs.rightArm.add(mini); beBiNpc.pinwheelRotor = mini.userData.rotor; } };
    this.startAction({ dur: 1.1, playerCtrl, temp: prop, parent: hand, npc: beBiNpc, kind: "give", scene, finishExtra, onDone });
  }

  /** Extends Cu Them's golden marigold bouquet to Grandma over 1.3s then reveals tea-table vase. */
  playGiveGrandmaFlowers({ scene, playerCtrl, grandmaNpc, vaseMesh, onDone }) {
    if (this.active) return;
    const bq = TaoQuanCrownBuilder.createMarigoldBetelDish("lush", new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    bq.scale.setScalar(0.65); bq.position.set(0, -0.04, 0.14);
    const hand = playerCtrl.vrm.humanoid?.getRawBoneNode("rightHand"); hand?.add(bq);
    const finishExtra = () => { tetSfx.play("flower_vase"); if (vaseMesh) vaseMesh.visible = true; };
    this.startAction({ dur: 1.3, playerCtrl, temp: bq, parent: hand, npc: grandmaNpc, kind: "give", scene, finishExtra, onDone });
  }

  /** Internal helper locking player movement briefly, turning toward target & launching timer. */
  startAction(cfg) {
    const p = cfg.playerCtrl.vrm.scene;
    const tgt = cfg.targetItem?.position || cfg.npc?.group?.position;
    if (tgt) p.rotation.y = Math.atan2(tgt.x - p.position.x, tgt.z - p.position.z);
    cfg.playerCtrl.velocity.set(0, 0, 0); cfg.playerCtrl.posture = "busy_3d";
    this.active = { ...cfg, t: 0 };
  }

  /** Updates VRM posture/prop arc and cleanly restores Idle once completed. */
  update(dt) {
    if (!this.active) return;
    const a = this.active; a.t += dt;
    const w = Math.sin(Math.min(1, a.t / a.dur) * Math.PI), vrm = a.playerCtrl.vrm;
    const b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    if (a.kind === "scoop") { b("spine", 0.34 * w, 0, 0); b("rightUpperArm", 0.25, 1.05 * w, 0.65); b("rightLowerArm", 0, 0.4 * w, 0); if (a.t > a.dur * 0.5 && a.targetItem) a.targetItem.position.y += dt * 0.55; }
    else if (a.kind === "pickup") { b("spine", 0.52 * w, 0, 0); b("rightUpperArm", 0.2, 0.9 * w, 0.6); }
    else if (a.kind === "give") { b("spine", 0.14 * w, 0, 0); b("leftUpperArm", 0.2, -0.85 * w, -0.85); b("rightUpperArm", 0.2, 0.85 * w, 0.85); }
    vrm.update(dt);
    if (a.t >= a.dur) {
      if (a.temp && a.parent) a.parent.remove(a.temp);
      a.finishExtra?.(); a.playerCtrl.standUp();
      const cb = a.onDone; this.active = null; cb?.();
    }
  }
}
