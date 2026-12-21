import { TendFire } from "./TendFire.js";
import { hasUnlitStoveLog } from "./HearthIgniteHelper.js";
import { reminisce } from "./WatchFamily.js";
import { day24 } from "../../domain/day24/Day24.js";
import { dawnLines } from "../../domain/day24/FamilyLines.js";
import * as T from "three";
import { p, sound } from "./WorldActivity.js";
import { fireX, fireZ, traySlot, potSlot } from "./Hearth.js";
import { tetClockService as clock } from "../TetClockAndFireworkService.js";

/** Night-watch boiling activity: load cakes, pour water live from pail, insert wood lengthwise & strike matchbox. */
export class NightWatch {
  constructor(hearth, family, dialogue) {
    this.dialogue = dialogue; this.h = hearth; this.tend = new TendFire(this); this.family = family; this.beat = 0;
    this.look = new T.Vector3(fireX, 0.38, fireZ); this.eye = new T.Vector3(fireX, 2.64, fireZ + 2.04);
    this.height = 0.23; this.time = 0; this.progress = 0; this.start = Math.max(1170, clock.minutesOfDay);
    this.heat = 0; this.water = 0; this.loaded = 0; this.lifted = 0; this.simmer = 0; this._dragXZ = [0, 0]; this.hint();
  }
  hint() {
    if (this.loaded < 4) { this.tip = p("Kéo từng bánh từ khay vào nồi", "Drag each cake from tray to pot") + " · " + this.loaded + "/4"; return; }
    if (this.simmer >= 36) { this.tip = p("Trời sáng! Kéo từng bánh lên khay", "Dawn! Drag the cakes onto the tray") + " · " + this.lifted + "/4"; return; }
    const unlit = hasUnlitStoveLog(this.h.logs);
    const act = this.water < 28 && !unlit ? p("Giữ xô nước trên nồi để đổ nước", "Hold the pail over the pot to pour")
      : this.heat <= 0 && unlit ? p("Chạm hộp diêm đỏ bên phải để đánh lửa nhóm bếp", "Tap the red matchbox on the right to strike a fire")
      : this.heat < 26 ? p("Kéo củi theo chiều dọc vào cửa bếp", "Slide wood lengthwise into the stove")
      : this.heat > 86 ? p("Lửa to! Chạm bếp để rút củi", "Tap fire to reduce heat")
      : p("Giữ lửa đều · Chạm củi để rút", "Steady fire · Tap log to remove");
    this.tip = act + " · " + p("Lửa ", "Heat ") + Math.round(this.heat) + "% · " + p("Nước ", "Water ") + Math.round(this.water) + "%";
  }
  input(type, hit, ray) {
    if (!hit || this.done || this.pause || this.tend.motion) return;
    const { cakes, bucket, logs, igniter, flame } = this.h, ready = this.simmer >= 36;
    if (type === "down") {
      const items = this.loaded < 4 ? cakes.filter((o) => !o.userData.inside) : ready ? cakes.filter((o) => o.userData.inside) : [...logs, bucket, igniter, ...(flame.visible ? flame.children : [])];
      const o = ray.intersectObjects(items, false)[0]?.object;
      if (!o || (logs.includes(o) && o.scale.x < 1 && !o.userData.burning && !o.userData.inStove)) return;
      if (o === igniter) { if (this.heat <= 0 && hasUnlitStoveLog(logs)) this.tend.start(igniter); else this.hint(); return; }
      if (o.parent === flame || o.userData.burning || o.userData.inStove) {
        const stick = (o.userData.burning || o.userData.inStove) ? o : logs.findLast((l) => l.userData.burning || l.userData.inStove);
        if (stick) this.tend.start(stick, true); return;
      }
      this.drag = o; this.old = o.position.clone(); this.oldRotY = o.rotation.y; this.tend.pouredLive = 0;
    }
    if (!this.drag) return;
    const o = this.drag, x = hit.x - fireX, z = hit.z - fireZ; this._dragXZ[0] = x; this._dragXZ[1] = z;
    if (type === "move") {
      if (logs.includes(o)) {
        o.position.set(T.MathUtils.clamp(x, -0.96, 0.25), 0.18, T.MathUtils.clamp(z, 0.34, 0.89));
        o.rotation.y = -Math.PI / 2 * T.MathUtils.smoothstep(x, -0.62, -0.22);
      } else if (o === bucket) o.position.set(T.MathUtils.clamp(x, -0.95, 0.35), 0.72, T.MathUtils.clamp(z, -0.55, 0.45));
      else o.position.set(x * 0.76, 0.74, z * 0.76 + 0.49);
    }
    if (type !== "up") return;
    this.drag = null;
    if (logs.includes(o) && Math.hypot(x, z - 0.48) < 0.58) { this.tend.start(o); return; }
    if (o === bucket) {
      if (this.tend.pouredLive > 4) { this.tend.stopLive(true); this.hint(); return; }
      this.tend.stopLive(false); if (Math.hypot(x, z + 0.26) < 0.65) { this.tend.start(o); return; }
    }
    o.position.copy(this.old); if (logs.includes(o)) o.rotation.y = this.oldRotY || 0;
    if (cakes.includes(o) && (ready ? Math.hypot(x - 0.82, z) < 0.52 : Math.hypot(x, z + 0.23) < 0.63)) {
      o.userData.inside = !ready; o.position.set(...(ready ? traySlot(this.lifted++) : potSlot(this.loaded++))); sound("altar_place");
    }
    this.hint();
    if (this.lifted === 4) { this.done = true; this.progress = 100; this.tip = p("Bốn bánh chín thơm. Cùng cả nhà đón bình minh!", "Four cakes ready at sunrise!"); sound("quest_done"); }
  }
  dispose() { this.tend.settle(); }
  /** Seats the player on the wooden stool beside the hearth when exiting or finishing. */
  onExit(ctrl) { if (ctrl?.setPosture && ctrl.posture === "stand") ctrl.setPosture("sit", [2.25, 0.1, -3.22], Math.PI, [2.0, 2.5, -3.45, -2.99]); }
  cancel() {
    if (!this.drag) return;
    if (this.drag === this.h.bucket) this.tend.stopLive(true);
    this.drag.position.copy(this.old); if (this.h.logs.includes(this.drag)) this.drag.rotation.y = this.oldRotY || 0; this.drag = null;
  }
  update(dt) {
    if (this.loaded < 4 || this.simmer >= 36) return;
    if (this.tend.motion) { this.tend.update(dt); this.hint(); return; }
    if (this.drag === this.h.bucket) { this.tend.livePour(dt, this._dragXZ[0], this._dragXZ[1]); this.hint(); return; }
    if (reminisce(this, dt) || this.drag) return;
    this.time += dt; this.tend.burn(dt); this.water = Math.max(0, this.water - (this.heat > 86 ? 8 : 2.7) * dt);
    const hot = this.heat >= 26 && this.heat <= 86 && this.water >= 28;
    if (hot) this.simmer = Math.min(36, this.simmer + dt);
    this.progress = 15 + 2 * this.simmer; const { steam, flame, water } = this.h;
    flame.children.forEach((f, i) => { f.scale.y = 0.88 + 0.21 * Math.sin(this.time * 12 + i * 3); f.rotation.z = 0.17 * Math.sin(this.time * 8 + i); });
    flame.visible = this.heat > 0; flame.scale.y = 0.45 + this.heat * 0.009 + Math.sin(this.time * 22) * 0.11;
    this.h.light(flame.visible ? 0.31 + this.heat * 0.006 + Math.sin(this.time * 17) * 0.04 : 0);
    water.position.y = 0.25 + 0.0034 * this.water;
    steam.forEach((s, i) => { const f = (this.time * 0.75 + i / 9) % 1; s.position.set(0.23 * Math.sin(i), water.position.y + 0.04 + f * 0.45, 0.2 * Math.cos(i * 5)); s.material.opacity = hot ? (1 - f) * 0.55 : 0; s.scale.setScalar(0.185 + 0.32 * f); });
    const minute = Math.floor(this.start + (1800 - this.start) * this.simmer / 36) % 1440;
    if (clock.minutesOfDay !== minute) { clock.minutesOfDay = minute; clock.emit(); }
    if (this.simmer === 36) { this.h.light(0); flame.visible = false; water.position.y = 0.25; steam.forEach((s) => { s.material.opacity = 0; }); }
    this.hint(); this.tip = clock.getSnapshot().timeStr + " · " + this.tip;
  }
}
export function startWatch(yard) {
  yard.watch ??= new NightWatch(yard.fire, yard.family, yard.dialogue);
  yard.play(yard.playerCtrl, yard.watch, () => { day24.stage = "done"; yard.questManager.completeQuest("d24-boil"); yard.dialogue.startDialogue(dawnLines, () => {}); });
}
