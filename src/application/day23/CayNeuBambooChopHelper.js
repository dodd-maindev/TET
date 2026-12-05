import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23StoryDialogues } from "../../domain/day23/Day23StoryDialogues.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * c * (c * (c * 6 - 15) + 10); };

/**
 * Drives Dad's embodied 3.15s bamboo chopping sequence: walk to base -> 3 machete swings
 * with flying bamboo chips -> smooth trunk topple -> dialogue & carry-home trigger.
 */
export class CayNeuBambooChopHelper {
  /** Equips the traditional machete on Dad and prepares flying bamboo chips at the cut. */
  static start(act, stalk) {
    act.chopTarget = stalk; act.chopT = 0; act.chopHits = 0;
    const dad = act.boNpc;
    if (dad) { act.chopPrevState = dad.state; dad.state = "busy"; dad.setChoreProp?.("machete"); if (dad.limbs?.prop) dad.limbs.prop.visible = true; act.chopDadStart = dad.group?.position?.clone() || null; }
    const chipMat = new THREE.MeshStandardMaterial({ color: 0xbef264, roughness: 0.7 });
    act.chopChips = Array.from({ length: 6 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.09), chipMat);
      m.position.set(stalk.position.x, 0.75, stalk.position.z); m.visible = false;
      m.userData = { vx: Math.cos(i * 1.1) * 1.4, vz: Math.sin(i * 1.1) * 1.4 };
      stalk.parent?.add(m); return m;
    });
  }

  /** Animates walk-up (0-0.75s), 3 machete slashes (0.75-2.25s), and tree fall (2.25-3.15s). */
  static update(act, dt) {
    act.chopT += dt; const t = act.chopT, dad = act.boNpc, stalk = act.chopTarget;
    if (t < 0.75) {
      const u = smooth(t / 0.75);
      if (dad?.group && act.chopDadStart) {
        dad.group.position.lerpVectors(act.chopDadStart, new THREE.Vector3(-46.25, 0.06, 46.95), u);
        dad.turnToward?.(-0.75, -0.45, dt * 10); dad.elapsed = (dad.elapsed || 0) + dt; dad.animateLimbs?.(true);
        if (dad.limbs?.prop) dad.limbs.prop.visible = true;
      }
      return;
    }
    if (t < 2.25) {
      if (dad?.limbs?.prop) dad.limbs.prop.visible = true;
      const cyc = (t - 0.75) / 0.50, idx = Math.floor(cyc), p = cyc - idx;
      const swing = p < 0.48 ? smooth(p / 0.48) : 1 - smooth((p - 0.48) / 0.52);
      if (dad?.group) dad.turnToward?.(-0.75, -0.45, dt * 10);
      if (dad?.limbs?.rightArm) dad.limbs.rightArm.rotation.set(-2.25 + swing * 2.05, 0, 0.26);
      if (dad?.limbs?.leftArm) dad.limbs.leftArm.rotation.set(-0.55 - swing * 0.25, 0, -0.2);
      if (dad?.stylizedRoot) dad.stylizedRoot.rotation.x = swing * 0.20;
      if (p >= 0.42 && act.chopHits <= idx) {
        act.chopHits = idx + 1; act.chipBurstT = 0; tetSfx.play("bamboo_chop");
      }
      if (stalk) stalk.rotation.z = act.chipBurstT >= 0 && act.chipBurstT < 0.18 ? Math.sin(act.chipBurstT * 50) * 0.035 : 0;
    } else {
      const f = smooth((t - 2.25) / 0.90);
      if (stalk) stalk.rotation.z = f * (Math.PI / 2 - 0.10);
      if (dad?.limbs?.rightArm) dad.limbs.rightArm.rotation.set(-0.35 * (1 - f), 0, 0.1);
      if (dad?.stylizedRoot) dad.stylizedRoot.rotation.x = 0.08 * (1 - f);
    }
    if (act.chipBurstT >= 0) {
      act.chipBurstT += dt; const u = Math.min(1, act.chipBurstT / 0.42);
      (act.chopChips || []).forEach((c) => {
        c.visible = u < 0.95;
        c.position.set(stalk.position.x + c.userData.vx * u, 0.75 + Math.sin(u * Math.PI) * 0.65 - u * 0.55, stalk.position.z + c.userData.vz * u);
        c.rotation.x += dt * 10; c.rotation.z += dt * 8;
      });
      if (u >= 1) act.chipBurstT = -1;
    }
    if (t < 3.15) return;
    (act.chopChips || []).forEach((c) => c.parent?.remove(c)); act.chopChips = null;
    if (dad?.stylizedRoot) dad.stylizedRoot.rotation.x = 0;
    if (dad && act.chopPrevState) dad.state = act.chopPrevState;
    dad?.setChoreProp?.("none"); act.chopT = -1;
    day23State.bambooSelected = true; day23State.bambooDelivered = false; day23State.emit();
    act.hud.hide();
    act.dialogue.startDialogue(Day23StoryDialogues.getBambooPickedLines(act.playerCtrl.playerName), () => act.finish());
  }
}
