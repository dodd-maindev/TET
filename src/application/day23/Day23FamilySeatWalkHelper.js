import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Coordinates the 5-person Cay Neu pose positions, Bac Pho Nhay camera setup, and smooth
 * obstacle-free courtyard gate walks from the Cay Neu onto the 4 stone tea stools.
 */
export class Day23FamilySeatWalkHelper {
  /** World [x, z] positions for [grandma, grandpa, player, mom, dad] beside the Cay Neu. */
  static get POSE_SPOTS() {
    return [[1.15, -10.0], [1.85, -10.15], [2.55, -10.25], [3.25, -10.15], [3.95, -10.0]];
  }

  /** Fallback 5 stone stools matching CourtyardStoneTeaSetFactory world coordinates. */
  static get DEFAULT_SEATS() {
    return [
      { x: -4.26, y: 0.1, z: -3.42, yaw: 1.92 },
      { x: -3.79, y: 0.1, z: -5.10, yaw: 0.67 },
      { x: -2.05, y: 0.1, z: -5.17, yaw: 5.69 },
      { x: -1.45, y: 0.1, z: -3.54, yaw: 4.44 },
      { x: -2.81, y: 0.1, z: -2.46, yaw: 3.18 },
    ];
  }

  /** Positions Bac Pho Nhay, tripod, and easel facing the 5-person Cay Neu portrait line. */
  static syncCayNeuPhotoStation(photoService) {
    if (!photoService?.npc || !photoService?.gear) return;
    photoService.npc.group.position.set(1.85, 0.06, -15.1);
    photoService.npc.group.rotation.y = 0.25;
    photoService.npc.setSpecialHint(true);
    photoService.gear.tripod.position.set(2.55, 0.06, -14.8);
    photoService.gear.tripod.rotation.y = 0;
    photoService.gear.easel.position.set(3.55, 0.06, -14.6);
    photoService.gear.easel.rotation.y = -0.35;
  }

  /** Returns gate-and-table-safe waypoints from Cây Nêu to the given family stone stool. */
  static buildSeatPath(roleKey, seat) {
    const gate = [[-0.25, -9.0], [-0.25, -7.5], [-0.30, -6.0]];
    if (roleKey === "grandma") return [...gate, [-4.35, -5.95], [-4.95, -3.55], [seat.x, seat.z]];
    if (roleKey === "mom") return [...gate, [-3.65, -6.05], [seat.x, seat.z]];
    if (roleKey === "dad") return [...gate, [-0.45, -3.65], [seat.x, seat.z]];
    return [...gate, [-0.45, -2.25], [seat.x, seat.z]];
  }

  /** Creates staggered walkers for Grandma, Grandpa, Mom, and Dad heading to their stools. */
  static createWalkers(npcs, dad, seats) {
    const specs = [
      { key: "grandma", npc: npcs.grandma, seat: seats[0] },
      { key: "mom", npc: npcs.mom, seat: seats[1] },
      { key: "dad", npc: dad, seat: seats[3] },
      { key: "grandpa", npc: npcs.grandpa, seat: seats[4] },
    ];
    return specs.filter((s) => s.npc).map((s, i) => {
      s.npc.standFromTable(); s.npc.state = "idle_happy"; s.npc.currentChoreAnim = "idle";
      s.npc.setChoreProp?.("none"); s.npc.group.visible = true;
      return { ...s, wps: this.buildSeatPath(s.key, s.seat), idx: 0, delay: i * 0.45, seated: false };
    });
  }

  /** Steps all walking family members on foot toward their stone stools and seats each on arrival. */
  static updateWalkers(walkers = [], dt = 0.016, collisionSystem = null) {
    for (const w of walkers) {
      const n = w.npc;
      if (!n) continue;
      if (w.seated) { n.elapsed += dt; n.animateLimbs(false); continue; }
      if (w.delay > 0) { w.delay -= dt; n.elapsed += dt; n.animateLimbs(false); continue; }
      const [tx, tz] = w.wps[Math.min(w.idx, w.wps.length - 1)];
      const dx = tx - n.group.position.x, dz = tz - n.group.position.z, dist = Math.hypot(dx, dz);
      const isFinal = w.idx >= w.wps.length - 1;
      if (dist > 0.09) {
        const step = Math.min(dist, 1.65 * dt);
        n.group.position.x += (dx / dist) * step; n.group.position.z += (dz / dist) * step;
        if (!isFinal) collisionSystem?.resolvePosition(n.group.position, 0.28);
        n.turnToward(dx, dz, dt * 8); n.elapsed += dt; n.animateLimbs(true);
      } else if (!isFinal) {
        w.idx += 1;
      } else {
        w.seated = true;
        n.sitAtTable(w.seat.x, w.seat.z, w.seat.yaw, 0.48);
        n.currentChoreAnim = "sip"; n.setChoreProp?.("cup"); n.state = "busy";
        if (n.nameplate) n.nameplate.visible = true;
      }
    }
    return walkers.every((w) => w.seated);
  }

  /** Creates localized prompt metadata for joining the Cay Neu photo or courtyard stone stool. */
  static getPromptLabel(type) {
    return type === "photo"
      ? i18n.pick("📸 Đứng vào chụp ảnh đại gia đình bên Cây Nêu", "📸 Join family beside Cay Neu for photo")
      : i18n.pick("🍵 Ngồi xuống đôn đá cùng cả nhà nghe Ông kể Sự Tích Cây Nêu", "🍵 Sit at stone tea table for Grandpa's legend");
  }
}
