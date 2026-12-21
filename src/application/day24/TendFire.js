import * as T from "three";
import { TeaStreamEffect } from "../../infrastructure/interior/TeaStreamEffect.js";
import { sound } from "./WorldActivity.js";
import { place } from "./KitchenModel.js";
import { updateLivePour, stopLivePour, stepIgnite } from "./HearthIgniteHelper.js";

const ease = (t) => T.MathUtils.smoothstep(t, 0, 1);

/** Animates bucket pouring (live & auto), lengthwise wood insertion, and matchbox ignition. */
export class TendFire {
  /** Attaches water stream effect and water surface ripple ring to the hearth root. */
  constructor(w) {
    this.w = w; this.h = w.h; this.pouredLive = 0; this.pailHome = this.h.bucket.position.clone();
    this.jet = new TeaStreamEffect(this.h.root); this.jet.mesh.material.color.setHex(0x9ddfff);
    this.ripple = place(this.h.root, new T.Mesh(new T.RingGeometry(0.92, 1, 36),
      new T.MeshBasicMaterial({ color: 0xcbfaff, transparent: true, depthWrite: false })), 0, 0, 0);
    this.ripple.rotation.x = -Math.PI / 2; this.ripple.visible = false;
  }
  /** Starts an automated pour, match ignition, or lengthwise log insert/remove transition. */
  start(o, remove = false) {
    const { logs, bucket, igniter } = this.h;
    if (o === igniter) { this.motion = { o, time: 0, ignite: true }; return; }
    const from = o.position.clone(), fromRotY = o.rotation.y;
    if (o !== bucket && !remove && this.w.heat > 86) { o.position.copy(o.userData.home); o.rotation.y = 0; return; }
    const x = [0, -0.115, 0.115].find((sx) => !logs.some((l) => (l.userData.inStove || l.userData.burning) && Math.abs(l.position.x - sx) < 0.01));
    if (o !== bucket && !remove && x == null) { o.position.copy(o.userData.home); o.rotation.y = 0; return; }
    const end = remove ? o.userData.home : new T.Vector3(x, 0.09, 0.399);
    this.motion = { o, from, end, fromRotY, remove, time: 0, water: this.w.water, scale: o.scale.x };
  }
  /** Continuously pours water into the pot while the player holds the bucket above it. */
  livePour(dt, x, z) { updateLivePour(this, dt, x, z); }
  /** Stops live pouring and optionally returns the bucket cleanly to its resting spot. */
  stopLive(snapHome = false) { stopLivePour(this, snapHome); }
  /** Advances the active automated motion (ignite, bucket pour, or lengthwise log slide). */
  update(dt) {
    const m = this.motion; if (!m) return;
    if (m.ignite) { if (stepIgnite(this, m, dt)) this.motion = null; return; }
    m.time += dt; const { o, from, end, remove, time } = m;
    if (o === this.h.bucket) { this.pour(m); if (time < 1.85) return; }
    else {
      const u = Math.min(1, time / 1.03), t = remove ? 1 - u : u;
      const a = ease(t / 0.62), b = ease((t - 0.62) / 0.38);
      o.position.lerpVectors(remove ? end : from, remove ? from : end, a);
      o.position.z += a * (1 - b) * 0.37 + Math.sin(Math.PI * a) * 0.23;
      o.scale.setScalar(remove ? T.MathUtils.lerp(1, m.scale, a) : 1);
      o.position.y += Math.sin(Math.PI * a) * 0.177;
      o.rotation.y = remove ? -Math.PI / 2 * (1 - a) : T.MathUtils.lerp(m.fromRotY ?? 0, -Math.PI / 2, Math.min(1, a * 1.4));
      if (u < 1) return;
      if (remove) {
        const wasBurning = Boolean(o.userData.burning);
        o.userData.inStove = o.userData.burning = false; o.rotation.y = 0; o.scale.setScalar(1);
        if (wasBurning) this.w.heat = T.MathUtils.clamp(this.w.heat - 48, 0, 100);
      } else {
        o.userData.inStove = true; o.rotation.y = -Math.PI / 2;
        if (this.w.heat > 0) { o.userData.burning = true; this.w.heat = T.MathUtils.clamp(this.w.heat + 48, 0, 100); }
        else o.userData.burning = false;
      }
      sound("bamboo_chop");
    }
    this.motion = null;
  }
  /** Runs automatic curved bucket-pour fallback for quick drops. */
  pour(m) {
    const { time: t, o, from } = m, { fill, water } = this.h;
    const a = ease(t / 0.43), b = ease((t - 1.3) / 0.55), f = ease((t - 0.55) / 0.78);
    o.position.copy(from).lerp(this.over ??= new T.Vector3(-0.415, 0.98, 0), a).lerp(this.pailHome, b);
    o.position.y += 0.25 * (Math.sin(Math.PI * a) + Math.sin(Math.PI * b));
    o.rotation.z = -1.29 * ease((t - 0.33) / 0.46) * (1 - ease((t - 1.23) / 0.35));
    fill.position.y = 0.22 - 0.185 * f; fill.scale.setScalar(1 - 0.22 * f); fill.visible = f < 0.97;
    const flowing = t > 0.55 && t < 1.33; this.jet.mesh.visible = this.ripple.visible = flowing;
    this.w.water = Math.min(100, m.water + 59 * f); water.position.y = 0.25 + 0.0034 * this.w.water;
    if (flowing) {
      if (!m.sounded) { sound("water_slosh"); m.sounded = true; }
      this.jet.s.set(0.197, 0.25, 0).applyQuaternion(o.quaternion).add(o.position);
      this.jet.e.set(0.056, Math.max(0.373, water.position.y + 0.012), 0.02);
      this.jet.drawArc(t, 0.026 * Math.sin(Math.PI * (t - 0.55) / 0.78) ** 0.35);
      const phase = (t * 3) % 1; this.ripple.position.copy(this.jet.e);
      this.ripple.scale.setScalar(0.025 + 0.177 * phase); this.ripple.material.opacity = 0.88 * (1 - phase);
    }
    if (t >= 1.85) stopLivePour(this, false);
  }
  /** Completes any in-flight motion cleanly when exiting the mini-game. */
  settle() { if (this.motion) this.update(2); stopLivePour(this, false); }
  /** Consumes only actively burning logs over time; unlit logs wait safely inside the stove. */
  burn(dt) {
    const logs = this.h.logs.filter((o) => o.userData.burning);
    for (const o of this.h.logs) if (!o.userData.inStove && !o.userData.burning && o.scale.x < 1) o.scale.setScalar(Math.min(1, o.scale.x + dt * 3));
    const w = this.w; w.heat = Math.max(0, w.heat - 3.25 * dt);
    const ember = w.heat - 48 * (logs.length - 1);
    if (logs.length) logs[0].scale.setScalar(ease(ember / 5));
    if (logs.length && ember <= 0) { const o = logs[0]; o.userData.burning = o.userData.inStove = false; o.position.copy(o.userData.home); o.rotation.y = 0; o.scale.setScalar(0.001); }
  }
}
