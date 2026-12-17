import { Vector3 } from "three";

const CLOTH_THICKNESS = 0.006, FLOOR_CLEARANCE = 0.024;

/**
 * Zero-allocation collision solver keeping female Ao Dai cloth clear of
 * tapered pelvis/leg capsules (with directional flap guard), floor, and seats.
 */
export class ClothCollisionSolver {
  /** Caches character leg/hip bones and pre-allocated world/local capsule buffers. */
  constructor(model) {
    this.hips = model.getObjectByName("hips");
    this.legPairs = [];
    for (const side of ["left", "right"]) {
      for (const [sN, eN, rA, rB, isThigh] of [["UpperLeg", "LowerLeg", 0.084, 0.080, true], ["LowerLeg", "Foot", 0.080, 0.084, false]]) {
        const startBone = model.getObjectByName(side + sN), endBone = model.getObjectByName(side + eN);
        if (startBone && endBone) this.legPairs.push({ startBone, endBone, rA, rB, isThigh });
      }
    }
    this.capsules = Array.from({ length: 5 }, () => ({ a: new Vector3(), b: new Vector3(), rA: 0.08, rB: 0.08 }));
    this.localLegs = Array.from({ length: 4 }, () => ({ a: new Vector3(), b: new Vector3(), rA: 0.08, rB: 0.08 }));
    this.activeCapsuleCount = 0; this.nearbyBoxes = [];
    this.fwd = new Vector3(0, 0, 1); this.axis = new Vector3(); this.closest = new Vector3();
  }

  /** Refreshes world capsules, model-local leg capsules, forward vector, and nearby boxes. */
  prepareFrame(npc, worldScale, modelWorld, modelWorldInv, isSeated = false) {
    this.fwd.set(0, 0, 1).transformDirection(modelWorld); this.fwd.y = 0;
    if (this.fwd.lengthSq() < 1e-6) this.fwd.set(0, 0, 1); else this.fwd.normalize();
    let count = 0;
    if (this.hips) {
      const cap = this.capsules[count++];
      cap.a.set(-0.055 * worldScale, 0.02, 0).applyMatrix4(this.hips.matrixWorld);
      cap.b.set(0.055 * worldScale, 0.02, 0).applyMatrix4(this.hips.matrixWorld);
      cap.rA = cap.rB = (0.098 + 0.006) * worldScale;
    }
    const pad = (isSeated ? 0.008 : 0.010) * worldScale;
    for (let i = 0; i < this.legPairs.length; i++) {
      const pair = this.legPairs[i], cap = this.capsules[count++], lCap = this.localLegs[i];
      pair.startBone.getWorldPosition(cap.a); pair.endBone.getWorldPosition(cap.b);
      if (pair.isThigh) cap.a.lerp(cap.b, isSeated ? 0.08 : 0.18);
      const r0 = isSeated ? (pair.isThigh ? 0.080 : 0.078) : pair.rA, r1 = isSeated ? 0.078 : pair.rB;
      cap.rA = r0 * worldScale + pad; cap.rB = r1 * worldScale + pad;
      lCap.a.copy(cap.a).applyMatrix4(modelWorldInv); lCap.b.copy(cap.b).applyMatrix4(modelWorldInv);
      lCap.rA = cap.rA / (worldScale || 1); lCap.rB = cap.rB / (worldScale || 1);
    }
    this.activeCapsuleCount = count; this.nearbyBoxes.length = 0;
    const allBoxes = npc.interiorNavigation?.boxes, root = npc.group.position;
    if (!allBoxes) return;
    for (let i = 0; i < allBoxes.length; i++) {
      const e = allBoxes[i], b = e.box;
      if (b && b.max.x > root.x - 1 && b.min.x < root.x + 1 && b.max.z > root.z - 1 && b.min.z < root.z + 1) this.nearbyBoxes.push(e);
    }
  }

  /** Projects one world particle outside floor, capsules (directional on legs), and nearby boxes. */
  projectParticle(pos, prevY, targetY, flapSign = 1, isSeated = false, row = 2) {
    if (pos.y < FLOOR_CLEARANCE) pos.y = FLOOR_CLEARANCE;
    for (let i = row <= 1 ? 1 : 0; i < this.activeCapsuleCount; i++) {
      const cap = this.capsules[i];
      this.axis.subVectors(cap.b, cap.a);
      const lenSq = this.axis.lengthSq();
      const t = lenSq > 1e-8 ? Math.max(0, Math.min(1, this.closest.subVectors(pos, cap.a).dot(this.axis) / lenSq)) : 0;
      const r = cap.rA + (cap.rB - cap.rA) * t;
      this.closest.copy(cap.a).addScaledVector(this.axis, t);
      this.axis.subVectors(pos, this.closest);
      const distSq = this.axis.lengthSq(), fwdComp = i >= 1 ? this.axis.x * this.fwd.x * flapSign + this.axis.z * this.fwd.z * flapSign : 1;
      const latSq = i >= 1 && !isSeated && t > 0.02 && t < 0.98 && fwdComp < 0 ? Math.max(0, distSq - fwdComp * fwdComp) : distSq;
      if (latSq < r * r) {
        if (i >= 1 && !isSeated && t > 0.02 && t < 0.98 && fwdComp < 0) {
          pos.addScaledVector(this.fwd, flapSign * Math.sqrt(Math.max(0, r * r - latSq)) - fwdComp); continue;
        }
        const dist = Math.sqrt(distSq);
        if (dist < 1e-5) this.axis.set(this.fwd.x * flapSign, isSeated && flapSign > 0 ? 0.35 : 0, this.fwd.z * flapSign).normalize();
        else this.axis.divideScalar(dist);
        if (i >= 1) {
          const dotFwd = this.axis.x * this.fwd.x * flapSign + this.axis.z * this.fwd.z * flapSign;
          const horiz = isSeated && Math.abs(cap.b.y - cap.a.y) < 0.5 * Math.hypot(cap.b.x - cap.a.x, cap.b.y - cap.a.y, cap.b.z - cap.a.z);
          if (horiz && flapSign > 0) { if (this.axis.y < 0.25) { this.axis.y = 0.25; this.axis.normalize(); } }
          else if (dotFwd < 0.25) { this.axis.x += (0.35 - dotFwd) * this.fwd.x * flapSign; this.axis.z += (0.35 - dotFwd) * this.fwd.z * flapSign; this.axis.normalize(); }
        }
        pos.copy(this.closest).addScaledVector(this.axis, r);
      }
    }
    for (let i = 0; i < this.nearbyBoxes.length; i++) {
      const e = this.nearbyBoxes[i], box = e.box, top = box.max.y + (e.seat && box.max.y < 0.4 ? 0.10 : 0);
      if (pos.x <= box.min.x - CLOTH_THICKNESS || pos.x >= box.max.x + CLOTH_THICKNESS || pos.z <= box.min.z - CLOTH_THICKNESS ||
          pos.z >= box.max.z + CLOTH_THICKNESS || pos.y >= top + CLOTH_THICKNESS || pos.y < box.min.y - CLOTH_THICKNESS) continue;
      if (prevY >= top || targetY >= top - 0.04) { pos.y = top + CLOTH_THICKNESS; continue; }
      const dL = pos.x - box.min.x, dR = box.max.x - pos.x, dF = pos.z - box.min.z, dB = box.max.z - pos.z, dT = top - pos.y;
      const m = Math.min(dL, dR, dF, dB, dT);
      if (m === dL) pos.x = box.min.x - CLOTH_THICKNESS; else if (m === dR) pos.x = box.max.x + CLOTH_THICKNESS;
      else if (m === dF) pos.z = box.min.z - CLOTH_THICKNESS; else if (m === dB) pos.z = box.max.z + CLOTH_THICKNESS;
      else pos.y = top + CLOTH_THICKNESS;
    }
    if (pos.y < FLOOR_CLEARANCE) pos.y = FLOOR_CLEARANCE;
  }
}
