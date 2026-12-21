import * as T from "three";
import { Craft, amber, ivory, rose } from "../../infrastructure/interior/CozyCraft.js";
import { place } from "./KitchenModel.js";
import { sound } from "./WorldActivity.js";

const ease = (t) => T.MathUtils.smoothstep(t, 0, 1);

/** Builds a traditional red-and-gold matchbox and hidden striking match flame beside the stove. */
export function buildIgniter(root) {
  const box = new Craft().box(0xb91c1c, 0, 0.024, 0, 0.16, 0.048, 0.105, 0.008)
    .box(0xfbbf24, 0, 0.050, 0, 0.125, 0.005, 0.075)
    .box(0x5c341f, 0, 0.024, 0.054, 0.145, 0.028, 0.005);
  const igniter = place(root, box.build("matchbox"), 0.56, 0, 0.68);
  const matchFlame = place(root, new T.Group(), 0.56, 0.14, 0.68);
  place(matchFlame, new Craft().box(0xd9b382, 0, 0, 0.05, 0.012, 0.012, 0.13)
    .oval(0xff6b1a, 0, 0.015, -0.015, 0.022, 0.036, 0.022)
    .oval(0xffeb7a, 0, 0.016, -0.015, 0.012, 0.022, 0.012).build("match-spark"), 0, 0, 0);
  matchFlame.visible = false;
  return { igniter, matchFlame };
}

/** Drives continuous tea-style water pouring while the player holds the pail over the pot. */
export function updateLivePour(tend, dt, x, z) {
  const { bucket, fill, water } = tend.h;
  const over = Math.hypot(x, z + 0.26) < 0.65 && tend.w.water < 100;
  tend._liveT = (tend._liveT || 0) + dt;
  const targetTilt = over ? -1.24 : 0;
  bucket.rotation.z += (targetTilt - bucket.rotation.z) * Math.min(1, dt * 11);
  if (!over) {
    tend.jet.mesh.visible = tend.ripple.visible = false;
    tend._liveSound = false;
    return;
  }
  const add = 42 * dt;
  tend.w.water = Math.min(100, tend.w.water + add);
  tend.pouredLive = (tend.pouredLive || 0) + add;
  water.position.y = 0.25 + 0.0034 * tend.w.water;
  const drained = Math.min(0.85, (tend.pouredLive || 0) / 70);
  fill.position.y = 0.22 - 0.16 * drained;
  fill.scale.setScalar(1 - 0.18 * drained);
  if (!tend._liveSound) { sound("water_slosh"); tend._liveSound = true; }
  tend.jet.mesh.visible = tend.ripple.visible = true;
  tend.jet.s.set(0.197, 0.25, 0).applyQuaternion(bucket.quaternion).add(bucket.position);
  tend.jet.e.set(Math.max(-0.24, Math.min(0.24, x * 0.45)), Math.max(0.373, water.position.y + 0.012), 0.02);
  tend.jet.drawArc(tend._liveT, 0.025);
  const phase = (tend._liveT * 3) % 1;
  tend.ripple.position.copy(tend.jet.e);
  tend.ripple.scale.setScalar(0.025 + 0.175 * phase);
  tend.ripple.material.opacity = 0.88 * (1 - phase);
}

/** Stops live pouring, hides the water jet, and resets pail tilt/water fill cleanly. */
export function stopLivePour(tend, snapHome = false) {
  const { bucket, fill } = tend.h;
  tend.jet.mesh.visible = tend.ripple.visible = false;
  tend._liveSound = false; tend.pouredLive = 0;
  bucket.rotation.z = 0; fill.visible = true; fill.scale.setScalar(1); fill.position.y = 0.22;
  if (snapHome) bucket.position.copy(tend.pailHome);
}

/** Steps the 0.55s match-strike ignition animation, lighting all unlit logs inside the stove. */
export function stepIgnite(tend, m, dt) {
  const { matchFlame, logs } = tend.h;
  if (!m.started) { m.started = true; matchFlame.visible = true; sound("incense_light"); }
  m.time += dt;
  const u = Math.min(1, m.time / 0.55), a = ease(u);
  matchFlame.position.set(0.56 * (1 - a), 0.14 + Math.sin(Math.PI * a) * 0.08, 0.68 - 0.24 * a);
  matchFlame.scale.setScalar(0.85 + Math.sin(m.time * 32) * 0.2);
  if (u < 1) return false;
  matchFlame.visible = false;
  let litCount = 0;
  for (const l of logs) if (l.userData.inStove) { l.userData.burning = true; litCount += 1; }
  tend.w.heat = Math.min(100, litCount * 48);
  return true;
}

/** Returns true when at least one log is placed lengthwise inside the stove awaiting ignition. */
export function hasUnlitStoveLog(logs) {
  return logs.some((l) => l.userData.inStove && !l.userData.burning);
}
