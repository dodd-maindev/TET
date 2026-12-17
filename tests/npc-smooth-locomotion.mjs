import assert from "node:assert/strict";
import * as T from "three";

globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const noopCtx = new Proxy({ font: "", fillStyle: "", strokeStyle: "", lineWidth: 1, textAlign: "", textBaseline: "", globalAlpha: 1 }, { get: (t, k) => (k in t ? t[k] : k === "measureText" ? () => ({ width: 20 }) : (k.includes("Gradient") ? () => ({ addColorStop() {} }) : () => {})) });
globalThis.document ??= { createElement: () => ({ width: 64, height: 32, getContext: () => noopCtx }), createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) };
const { VillageCollisionSystem } = await import("../src/application/VillageCollisionSystem.js");
const { InteriorNavigation } = await import("../src/application/interior/InteriorNavigation.js");
const { NpcCharacterAgent } = await import("../src/application/npc/NpcCharacterAgent.js");
const { NpcObstacleAvoidanceHelper } = await import("../src/application/npc/NpcObstacleAvoidanceHelper.js");

const scene = new T.Scene();
const box = (w, h, d, x, z, seat = false) => {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d)); m.position.set(x, h / 2, z);
  m.userData.solidCollider = true; m.userData.seatCollider = seat; scene.add(m); return m;
};
box(0.18, 4, 4.4, 4.2, -4.1); box(0.18, 4, 4.4, 4.2, 4.1);
box(0.68, 0.34, 1.85, 1.68, -0.6, true); box(1.86, 0.53, 1.38, 0, -0.6);
const collision = new VillageCollisionSystem(); collision.collectFromScene(scene);
const player = { vrm: { scene: new T.Group() } }; player.vrm.scene.position.set(0, 0, 8);
const npcs = []; const nav = new InteriorNavigation(collision, npcs, player);
const angDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

// 1. 180-deg turnToward smoothness + convergence
const npc1 = new NpcCharacterAgent({ id: "t1", name: "Ông", role: "grandpa", homePos: [0, 0, 2], greetPos: [0, 0, 2], scene });
npc1.group.rotation.y = 0; npc1._lastDt = 1 / 60;
let maxDelta180 = 0;
for (let i = 0; i < 78; i++) {
  const prev = npc1.group.rotation.y; npc1.turnToward(0, -1, 1 / 60 * 6);
  maxDelta180 = Math.max(maxDelta180, angDiff(npc1.group.rotation.y, prev));
}
assert.ok(maxDelta180 <= 0.085 && angDiff(npc1.group.rotation.y, Math.PI) < 0.03, "180-deg turn smoothness failed");

// 2. Curved doorway arc, pivot footsteps, zero crab-slide, and organic gait bounce/twist/bank
const npc2 = new NpcCharacterAgent({ id: "t2", name: "Bố", role: "dad", homePos: [-2, 0, -3], greetPos: [-2, 0, -3], scene });
npcs.push(npc2); npc2.interiorNavigation = nav; npc2.group.rotation.y = Math.PI;
npc2.assignTask(1.40, -1.1, Math.PI / 2, true, [], 0.46, { label: "sit", anim: "idle" });
let first5Dist = 0, maxCornerDelta = 0, arrivedSnap = 0, maxTurnLeg = 0, maxCrab = 0, maxBob = 0, maxTwist = 0, maxBank = 0;
const pStart = npc2.group.position.clone();
for (let i = 0; i < 900; i++) {
  const prevPos = npc2.group.position.clone(), prevYaw = npc2.group.rotation.y, wasWalking = npc2.state === "walking_task";
  npc2.update(1 / 60, player.vrm.scene.position);
  const stepDist = npc2.group.position.distanceTo(prevPos), delta = angDiff(npc2.group.rotation.y, prevYaw);
  if (i === 4) first5Dist = npc2.group.position.distanceTo(pStart);
  if (wasWalking && npc2.state === "busy") arrivedSnap = delta;
  if (!npc2.isSeated) maxCornerDelta = Math.max(maxCornerDelta, delta);
  if (!npc2.isWalking && !npc2.isSeated) maxTurnLeg = Math.max(maxTurnLeg, Math.abs(npc2.limbs.leftLeg.rotation.x));
  if (npc2.isWalking && stepDist * 60 > 0.65) {
    maxCrab = Math.max(maxCrab, angDiff(npc2.group.rotation.y, Math.atan2(npc2.group.position.x - prevPos.x, npc2.group.position.z - prevPos.z)));
  }
  const g = npc2._gait;
  if (g && !npc2.isSeated) { maxBob = Math.max(maxBob, g.bobY); maxTwist = Math.max(maxTwist, Math.abs(g.torsoTwist)); maxBank = Math.max(maxBank, Math.abs(g.bankRoll)); }
  const ignore = npc2.seatOnArrive ? new Set([nav.support(1.40, -1.1)]) : null;
  if (!npc2.isSeated) assert.ok(nav.clear(npc2.group.position.x, npc2.group.position.z, 0.20, ignore), "clipped on curved corner");
  if (npc2.isSeated) break;
}
assert.ok(first5Dist < 0.04, `pivoting npc moonwalked backward (${first5Dist.toFixed(3)}m)`);
assert.ok(maxTurnLeg > 0.08, `turn-in-place spun like frozen statue (leg=${maxTurnLeg.toFixed(3)})`);
assert.ok(maxCrab < 0.35, `crab-sliding detected (${maxCrab.toFixed(3)} rad)`);
assert.ok(maxCornerDelta <= 0.11 && arrivedSnap <= 0.09, `corner/arrival snap (${maxCornerDelta.toFixed(4)}/${arrivedSnap.toFixed(4)})`);
assert.ok(maxBob > 0.008 && maxTwist > 0.02 && maxBank > 0.005, `missing organic gait (bob=${maxBob.toFixed(3)}, twist=${maxTwist.toFixed(3)}, bank=${maxBank.toFixed(3)})`);
assert.ok(npc2.isSeated && npc2._gait.bobY === 0 && npc2._gait.bankRoll === 0, "gait must zero on seat");

// 3. Standing chore turn uses smooth arrival + stepping limbs without snap
const npc3 = new NpcCharacterAgent({ id: "t3", name: "Bà", role: "grandma", homePos: [0, 0, 2], greetPos: [0, 0, 2], scene });
npc3.group.rotation.y = 0; npc3.assignTask(0, 1.0, Math.PI, false, [], 0.46, { label: "stand", anim: "idle" });
let maxStandDelta = 0, standArrivedSnap = 0;
for (let i = 0; i < 300; i++) {
  const prev = npc3.group.rotation.y, w = npc3.state === "walking_task";
  npc3.update(1 / 60, player.vrm.scene.position);
  const d = angDiff(npc3.group.rotation.y, prev);
  if (w && npc3.state === "busy") standArrivedSnap = d;
  maxStandDelta = Math.max(maxStandDelta, d);
  if (npc3.state === "busy" && npc3.choreYaw == null && (npc3._gait?.activeBlend ?? 0) < 0.05) break;
}
assert.ok(maxStandDelta <= 0.09 && standArrivedSnap <= 0.09 && angDiff(npc3.group.rotation.y, Math.PI) < 0.035, "standing chore turn failed");

// 4. Outdoor avoidance curves smoothly on sudden 90-deg turn instead of sharp zig-zag
const outPos = new T.Vector3(0, 0, 0);
for (let i = 0; i < 15; i++) NpcObstacleAvoidanceHelper.moveWithAvoidance(outPos, 0, 10, 2.2, 1 / 60, [], outPos);
const preTurn = outPos.clone();
NpcObstacleAvoidanceHelper.moveWithAvoidance(outPos, preTurn.x + 10, preTurn.z, 2.2, 1 / 60, [], outPos);
const turnStepYaw = Math.atan2(outPos.x - preTurn.x, outPos.z - preTurn.z);
assert.ok(turnStepYaw < 0.35, `outdoor turn snapped too sharply (${turnStepYaw.toFixed(3)} rad)`);
console.log("PASS natural NPC locomotion:", { maxTurnLeg: +maxTurnLeg.toFixed(3), maxCrab: +maxCrab.toFixed(3), maxBob: +maxBob.toFixed(3), maxTwist: +maxTwist.toFixed(3), maxBank: +maxBank.toFixed(3), outdoorTurnStepYaw: +turnStepYaw.toFixed(3) });