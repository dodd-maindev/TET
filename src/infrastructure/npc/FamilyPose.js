import { TABLE_HEIGHT } from "../../domain/TeaRoom.js";
import { Vector3, Quaternion, Euler, MathUtils } from "three";

const position = bone => bone.getWorldPosition(new Vector3());
const rotation = bone => bone.getWorldQuaternion(new Quaternion());
const xAxis = new Vector3(1, 0, 0);
const yAxis = new Vector3(0, 1, 0);
const zAxis = new Vector3(0, 0, 1);
const tmpQuat = new Quaternion();

// Capture the unscaled T-pose once. Solve in model space so the same
// targets work at either end of the table, regardless of character yaw.
class Arm {
  constructor(model, side, sign, grip) {
    this.upper = model.getObjectByName(side + "UpperArm");
    this.lower = model.getObjectByName(side + "LowerArm");
    const hand = this.hand = model.getObjectByName(side + "Hand");
    this.handLocal = hand.quaternion.clone();
    this.handRest = rotation(hand);
    this.flat = new Quaternion().setFromAxisAngle(new Vector3(0,1,0), -sign*Math.PI/2);
    this.origin = position(this.upper);
    this.a = this.origin.distanceTo(position(this.lower));
    this.b = position(this.lower).distanceTo(position(hand)) + 0.055;
    this.axis = new Vector3(sign, 0, 0);
    this.pole = new Vector3(sign * 0.6, -1, -0.32);
    this.parentInv = rotation(this.upper.parent).invert();
    this.upperRest = rotation(this.upper);
    this.lowerRest = rotation(this.lower);
    this.handInv = rotation(hand).invert();
    this.grip = grip;
    this.defaultGrip = grip.quaternion.clone();
    this.defaultOffset = grip.position.clone();
    this.direction = new Vector3();
    this.elbow = new Vector3();
    this.reach = new Vector3();
    this.swing = new Quaternion();
    this.flex = new Quaternion();
    this.angle = new Euler();
    this.twist = new Quaternion();
    this.fingers = [];
    for (const finger of ["Index", "Middle", "Ring", "Little"]) {
      for (const [joint, bend] of [["Proximal", 0.94], ["Intermediate", 1.18], ["Distal", 0.58]]) {
        const bone = model.getObjectByName(side + finger + joint);
        const axis = new Vector3(0, 0, -sign).applyQuaternion(rotation(bone).invert());
        const rest = bone.quaternion.clone();
        this.fingers.push({ bone, rest, curled: rest.clone().multiply(new Quaternion().setFromAxisAngle(axis, bend)) });
      }
    }
  }

  reset(curl, twist = 0) {
    this.hand.quaternion.copy(this.handLocal);
    this.twist.setFromAxisAngle(xAxis, twist);
    for (const { bone, rest, curled } of this.fingers) bone.quaternion.slerpQuaternions(rest, curled, curl);
    this.grip.position.copy(this.defaultOffset);
    this.grip.quaternion.copy(this.defaultGrip);
  }

  surface(body, x, y, z) {
    // Solve the wrist first, then align the palm with the surface.
    this.b -= 0.055;
    this.aim(body, x, y, z - 0.055 * body.scale);
    this.b += 0.055;
    const modelWorld=body.model.getWorldQuaternion(new Quaternion());
    const parentWorld=this.hand.parent.getWorldQuaternion(new Quaternion());
    this.hand.quaternion.copy(parentWorld.invert()).multiply(modelWorld).multiply(this.flat).multiply(this.handRest);
    this.grip.quaternion.copy(this.handInv).multiply(this.flat.clone().invert());
  }

  aim(body, x, y, z, pitch = 0, yaw = 0, roll = 0) {
    const shoulder = this.reach.copy(this.origin).sub(body.pivot).applyQuaternion(body.lean).add(body.pivot);
    const d = this.direction.set(x, y - body.model.position.y, z).divideScalar(body.scale).sub(shoulder);
    const { a, b } = this;
    const length = MathUtils.clamp(d.length(), Math.abs(a - b) + 0.001, a + b - 0.001);
    d.normalize();
    const along = (a * a + length * length - b * b) / (2 * length);
    const height = Math.sqrt(Math.max(0, a * a - along * along));
    const elbow = this.elbow.copy(this.pole).addScaledVector(d, -this.pole.dot(d))
      .normalize().multiplyScalar(height).addScaledVector(d, along);
    this.flex.setFromUnitVectors(this.axis, d.multiplyScalar(length).sub(elbow).normalize());
    this.flex.multiply(this.twist);
    this.swing.setFromUnitVectors(this.axis, elbow.normalize());
    this.upper.quaternion.copy(this.parentInv).multiply(body.inverseLean).multiply(this.swing).multiply(this.upperRest);
    this.lower.quaternion.copy(this.upperRest).invert().multiply(this.swing.invert()).multiply(this.flex).multiply(this.lowerRest);
    this.grip.position.copy(this.axis).multiplyScalar(0.055).applyQuaternion(this.handInv);
    this.grip.quaternion.setFromEuler(this.angle.set(pitch, yaw, roll)).premultiply(this.flex.invert()).premultiply(this.handInv);
  }
}

export class FamilyPose {
  constructor(model, limbs) {
    this.model = model;
    this.spine = model.getObjectByName("spine");
    this.pivot = position(this.spine);
    this.rest = this.spine.quaternion.clone();
    this.lean = new Quaternion();
    this.inverseLean = new Quaternion();
    this.left = new Arm(model, "left", 1, limbs.leftGrip);
    this.right = new Arm(model, "right", -1, limbs.rightGrip);
  }

  apply(npc) {
    const { elapsed: t, isSeated, isTalkingFlag } = npc;
    const chore = npc.conversationPose ? "idle" : !npc.isWalking && (isSeated || npc.state === "busy") ? npc.currentChoreAnim : null;
    const s = this.scale = this.model.scale.y;
    const base = this.model.position.y;
    const chest = base + 1.16 * s;
    const lap = base + 0.98 * s;
    const { left, right } = this;
    const holding = ["write", "stir", "fan", "repair", "sweep"].includes(chore);
    left.reset(chore === "sweep" ? 0.94 : 0.14, chore === "sweep" ? -1.2 : 0);
    right.reset(chore === "wipe" ? 0 : holding ? 0.94 : chore === "sip" ? 0.30 : ["betel", "pour", "wash"].includes(chore) ? 0.53 : 0.14,
      chore === "sip" ? 2.35 : holding ? -1.22 : 0);
    let lean = chore === "write" ? 0.62 : chore === "betel" ? 0.58 :
      chore === "arrange" && npc.workHeight ? 0.54 :
      chore === "wipe" && npc.workHeight < 0.6 ? 1.10 :
      chore === "wipe" && npc.role !== "grandma" ? 0.55 :
      chore === "wipe" || chore === "wash" ? 0.34 : chore === "stir" ? 0.16 :
      chore === "sweep" ? 0.25 : chore === "pour" ? 0.38 : 0;
    const g = !isSeated && (!chore || chore === "idle") ? npc._gait : null;
    if (g && g.activeBlend > 0.01) lean += g.pitchLean;
    this.lean.setFromAxisAngle(xAxis, lean);
    if (g && g.activeBlend > 0.01) {
      this.lean.multiply(tmpQuat.setFromAxisAngle(yAxis, (npc.lookYaw || 0) * 0.55 + g.torsoTwist));
      this.lean.multiply(tmpQuat.setFromAxisAngle(zAxis, g.bankRoll));
    } else if (npc.lookYaw) {
      this.lean.multiply(tmpQuat.setFromAxisAngle(yAxis, npc.lookYaw * 0.65));
    }
    this.inverseLean.copy(this.lean).invert();
    this.spine.quaternion.copy(this.rest).multiply(this.lean);
    const wave = Math.sin(t * 3.3);
    switch (chore) {
      case "write": {
        // The brush tip is 20.75 cm below its socket before model scaling.
        const lift = MathUtils.smoothstep(Math.cos(t * 3.3), 0.55, 1);
        left.aim(this, 0.085, TABLE_HEIGHT + 0.045, 0.50);
        right.aim(this, -0.08 + 0.043 * wave, TABLE_HEIGHT + 0.009 + 0.2075 * s + 0.032 * lift,
          0.573 + 0.032 * Math.sin(t * 1.65), -0.55);
        break;
      }
      case "betel": {
        const h = TABLE_HEIGHT + 0.118 + 0.013 * Math.cos(t * 3.3);
        left.aim(this, 0.035 + 0.014 * wave, h + 0.01, 0.519);
        right.aim(this, -0.048, h, 0.524 + 0.014 * wave, 0.24 * wave, 0.32, 0.25 * wave);
        break;
      }
      case "sip": {
        const lift = isTalkingFlag ? 0 : MathUtils.smoothstep(Math.sin(t * 1.15 - 0.5), -0.32, 0.86);
        left.aim(this, 0.138, lap, 0.28);
        right.aim(this, -0.15 * (1 - lift), chest + s * (0.288 * lift - 0.055),
          s * (0.358 - 0.117 * lift), -0.55 * lift);
        right.grip.position.set(0, 0.056, -0.048);
        break;
      }
      case "read":
        left.aim(this, 0.113 * s, chest, 0.37 * s);
        right.aim(this, -0.113 * s, chest, 0.37 * s);
        break;
      case "fan":
        left.aim(this, 0.136, lap, 0.28);
        right.aim(this, -0.22, chest, 0.34 + 0.04 * wave, 0.48 * Math.sin(t * 6.6), 0.28, 0.25);
        break;
      case "stir":
        left.aim(this, 0.22, 0.96, 0.25);
        right.aim(this, -0.1 + 0.066 * Math.cos(t * 2.7), 1.375 + 0.009 * wave,
          0.465 + 0.055 * Math.sin(t * 2.7), -0.58);
        break;
      case "wipe": {
        const cabinet = npc.role === "grandma";
        left.aim(this, 0.21, chest - 0.13, 0.28);
        right.surface(this, -0.06 + 0.06 * wave, (npc.workHeight ?? (cabinet ? 1.07 : 0.751)) + 0.027 * s, (npc.workHeight < 0.6 ? 0.55 : cabinet ? 0.54 : 0.47) + 0.025 * Math.sin(t * 6.6));
        break;
      }
      case "wash":
        left.aim(this, 0.06, 0.98, 0.406 + 0.035 * wave);
        right.aim(this, -0.054, 0.96, 0.41, wave * 0.32, t % (2 * Math.PI));
        break;
      case "sweep": {
        const angle = 0.31 * wave;
        const h = 0.81 * s * Math.cos(angle) + 0.01;
        right.aim(this, -0.08 + 0.11 * wave, h, 0.347, 0, 0, angle);
        left.aim(this, -0.08 + 0.11 * wave - 0.32 * Math.sin(angle), h + 0.32 * Math.cos(angle), 0.347);
        break;
      }
      case "pour":
        left.aim(this, 0.15, 0.94, 0.34);
        right.aim(this, -0.082, TABLE_HEIGHT + 0.319, 0.435, 0, 0, 0.92 * MathUtils.smoothstep(wave, -0.6, 0.85));
        break;
      case "repair":
        left.aim(this, 0.074, chest, 0.43);
        right.aim(this, -0.08, chest, 0.39 + wave * 0.02, 0, 0, 0.6 * Math.sin(t * 7));
        break;
      case "arrange": {
        const reach = Math.sin(t * 2.4);
        const h = npc.workHeight ?? chest + 0.085;
        left.aim(this, 0.15, h + 0.05 * reach, 0.39);
        right.aim(this, -0.125 + reach * 0.06, h - 0.04 * reach, 0.42 + 0.04 * Math.cos(t * 2.4));
        break;
      }
      case "idle":
      case undefined:
        if (isSeated) {
          left.aim(this, 0.12, lap, 0.265);
          right.aim(this, -0.12, lap, 0.265);
        }
        break;
    }
  }
}
