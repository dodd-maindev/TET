import * as T from "three";
import { place } from "./KitchenModel.js";
import { createBasinRig, createPorkRig } from "./PrepVisualFactory.js";
import { p, sound } from "./WorldActivity.js";

const CLOUDY_COL = [new T.Color(0xf3eee0), new T.Color(0xdbe2a8)];
const CLEAR_COL = new T.Color(0xa3dce8);

/** Base class for Day 24 close-up kitchen-table mini-games with persistent chair seating. */
export class TableTask {
  height = 0.838;
  constructor(table) {
    this.table = table; this.eye = new T.Vector3(7.7, 2.68, 3.02); this.look = new T.Vector3(7.7, 0.8, 1.8);
    this.tools = place(table.root, new T.Group(), 0, 0.028, 0); this.done = false; this.progress = 0;
  }
  input(type, hit) { if (!hit || this.done) return; this.move(type, hit.x - 7.7, hit.z - 1.8); }
  dispose() { this.tools.removeFromParent(); this.tools.traverse((o) => o.geometry?.dispose()); }
  /** Seats the player comfortably on the kitchen dining chair after exiting or finishing. */
  onExit(ctrl) { if (ctrl?.setPosture && ctrl.posture === "stand") ctrl.setPosture("sit", [7.7, 0, 3.38], Math.PI, [5.95, 9.45, 0.48, 2.52]); }
}

/** Tactile 3-stage Day 24 prep: wash sticky rice, rinse mung bean husks, and slice whole pork belly into 4 strips. */
export class Prep extends TableTask {
  index = 0; amount = 0; cuts = new Set(); _ripPhase = 0; _chopT = 0; _time = 0;
  constructor(table) { super(table); Object.assign(this, createBasinRig(this.tools), createPorkRig(this.tools)); this.next(); }
  next() {
    this.source = this.table.bowls[this.index].children[0]; this.source.visible = false;
    const isPork = this.index === 2; this.basin.visible = !isPork; this.porkGroup.visible = this.knife.visible = isPork;
    if (!isPork) {
      this.food = this.source.clone(); this.food.visible = true; place(this.tools, this.food, 0, 0.118, 0); this.food.scale.set(1.45, 1, 1.45);
      this.waterMat.color.copy(CLOUDY_COL[this.index]); this.waterMat.opacity = this.index === 0 ? 0.78 : 0.72;
      this.huskMat.color.setHex(this.index === 0 ? 0xd8c7a3 : 0x4d7c2b);
      this.husks.forEach((h) => { h.visible = true; h.scale.setScalar(1); }); this.rippleMat.opacity = 0;
    } else this.food = null;
    this.tip = [
      p("Khuấy tròn trong thau vo sạch nước gạo nếp", "Swirl in the basin until the rice water runs clear"),
      p("Đãi sạch vỏ đậu xanh nổi trên mặt nước", "Swirl to rinse away the green mung bean husks"),
      p("Kéo dao dọc theo 3 vạch vàng thái thịt · 0/3", "Slice down all 3 golden lines on the pork belly · 0/3"),
    ][this.index];
  }
  move(type, x, z) {
    if (type === "down") { this.prev = { x, z }; return; }
    if (!this.prev) return;
    const a = this.prev;
    if (this.index < 2) {
      if (Math.hypot(x, z) < 0.27 && Math.hypot(a.x, a.z) < 0.27) {
        const ang = Math.atan2(a.x * z - x * a.z, a.x * x + a.z * z);
        const swirl = Math.min(0.45, Math.abs(ang)) + Math.min(0.18, Math.hypot(x - a.x, z - a.z) * 0.8);
        this.amount += swirl; this.food.rotation.y += ang;
        this.ripple.position.set(x * 0.55, 0.098, z * 0.55); this.rippleMat.opacity = 0.72; this._ripPhase = 0;
        const pct = Math.min(1, this.amount / 6);
        this.waterMat.color.copy(CLOUDY_COL[this.index]).lerp(CLEAR_COL, pct);
        this.waterMat.opacity = T.MathUtils.lerp(this.index === 0 ? 0.78 : 0.72, 0.42, pct);
        this.husks.forEach((h, i) => {
          const t = T.MathUtils.clamp((pct - i * 0.05) / 0.55, 0, 1), ang2 = h.userData.angle + pct * 4.2, r = h.userData.baseR + t * 0.14;
          h.position.set(Math.cos(ang2) * r, 0.099, Math.sin(ang2) * r);
          h.scale.setScalar(Math.max(0.001, 1 - t)); h.visible = t < 0.98;
        });
        if (swirl > 0.03) sound("water_wash");
      }
    } else {
      this.knife.position.x = T.MathUtils.clamp(x, -0.22, 0.22); this.knife.position.z = T.MathUtils.clamp(z, -0.14, 0.14);
      for (let i = 0; i < 3; i += 1) {
        if (this.cuts.has(i)) continue;
        const gx = this.guides[i].position.x, crossed = (a.z * z <= 0) || (Math.abs(z) < 0.12 && Math.abs(z - a.z) > 0.04);
        if (Math.abs(x - gx) < 0.042 && crossed) {
          this.cuts.add(i); this.amount += 2; this._chopT = 0.22; this.guides[i].visible = false;
          for (let k = 0; k < 4; k += 1) this.pieces[k].userData.targetX += k <= i ? -0.014 : 0.014;
          for (let j = 0; j < 3; j += 1) this.guides[j].position.x = (this.pieces[j].userData.targetX + this.pieces[j + 1].userData.targetX) * 0.5;
          sound("bamboo_chop");
          this.tip = p("Kéo dao dọc theo 3 vạch vàng thái thịt · ", "Slice down all 3 golden lines · ") + this.cuts.size + "/3"; break;
        }
      }
    }
    this.prev = type === "up" ? null : { x, z }; this.progress = (this.index + Math.min(1, this.amount / 6)) * 100 / 3;
    if (this.amount < 6) return;
    this.source.visible = true; this.food?.removeFromParent(); this.prev = null; this.amount = 0;
    if (this.index < 2) sound("water_slosh"); sound("dish_clink");
    if (++this.index === 3) { this.done = true; this.tip = p("Đã vo nếp, đãi đậu và thái xong thịt ba chỉ!", "Rice rinsed, beans cleaned, and pork belly sliced!"); }
    else this.next();
  }
  update(dt) {
    this._time += dt;
    if (this.rippleMat.opacity > 0) { this._ripPhase += dt * 3; this.ripple.scale.setScalar(1 + this._ripPhase * 1.1); this.rippleMat.opacity = Math.max(0, this.rippleMat.opacity - dt * 1.8); }
    for (const piece of this.pieces) piece.position.x += (piece.userData.targetX - piece.position.x) * Math.min(1, dt * 11);
    if (this._chopT > 0) { this._chopT = Math.max(0, this._chopT - dt); const k = Math.sin((this._chopT / 0.22) * Math.PI); this.knife.position.y = 0.095 - 0.048 * k; this.knife.rotation.x = 0.14 * k; }
    else { this.knife.position.y = 0.095; this.knife.rotation.x = 0; }
  }
  dispose() { if (this.source) this.source.visible = true; this.food?.removeFromParent(); super.dispose(); }
}
