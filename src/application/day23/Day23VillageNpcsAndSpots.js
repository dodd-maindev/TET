import * as THREE from "three";
import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { DynamicBodyCollisionResolver } from "../DynamicBodyCollisionResolver.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Manages outdoor Day 23 NPC roster with authentic Tet props/chores and priority-aware spots.
 */
export class Day23VillageNpcsAndSpots {
  /** Spawns all 8 outdoor Day 23 village NPCs including crying Be Bi with visible tear drops. */
  static spawnAll(scene) {
    const mk = (cfg) => {
      const n = new NpcCharacterAgent({ ...cfg, scene });
      n.group.rotation.y = cfg.yaw || 0; n.group.visible = false;
      n.state = cfg.state || "busy"; n.currentChoreAnim = cfg.anim || "idle";
      return n;
    };
    const npcs = {
      coTu: mk({ id: "d23-cotu", name: "Cô Tư", role: "mom", propType: "fan", homePos: [-58.4, 0.08, 0.85], greetPos: [-58.4, 0.08, 0.85], yaw: 0, anim: "fan", avatar: "cozy-family", cozyModel: "villager_woman" }),
      bacNam: mk({ id: "d23-bacnam", name: "Bác Năm", role: "dad", propType: "cloth", homePos: [-53.6, 0.08, 15.35], greetPos: [-53.6, 0.08, 15.35], yaw: Math.PI, anim: "wipe", avatar: "cozy-family", cozyModel: "neighbor" }),
      chiHoa: mk({ id: "d23-chihoa", name: "Chị Hoa", role: "mom", propType: "kettle", homePos: [-53.0, 0.08, 0.85], greetPos: [-53.0, 0.08, 0.85], yaw: 0, anim: "pour", avatar: "cozy-family", cozyModel: "villager_woman" }),
      baBay: mk({ id: "d23-babay", name: "Bà Bảy", role: "grandma", propType: "fan", homePos: [-63.8, 0.08, 0.95], greetPos: [-63.8, 0.08, 0.95], yaw: 0.14, anim: "fan", avatar: "cozy-family", cozyModel: "villager_woman" }),
      cuThem: mk({ id: "d23-cuthem", name: "Cụ Thêm", role: "grandma", propType: "betel", homePos: [-65.8, 0.08, 8.2], greetPos: [-65.8, 0.08, 8.2], yaw: Math.PI / 2, anim: "betel", avatar: "cozy-family", cozyModel: "villager_woman" }),
      laiDo: mk({ id: "d23-laido", name: "Bác Lái Đò", role: "boatman", propType: "broom", homePos: [41.9, 0.56, 51.2], greetPos: [41.9, 0.56, 51.2], yaw: 0.8, anim: "sweep", avatar: "cozy-family", cozyModel: "boatman" }),
      ongDo: mk({ id: "d23-ongdo", name: "Ông Đồ", role: "grandpa", propType: "brush", homePos: [50.2, 0.16, 0.38], greetPos: [50.2, 0.16, 0.38], yaw: 0, anim: "write", avatar: "cozy-family" }),
      beBi: mk({ id: "d23-bebi", name: "Bé Bi", role: "mom", propType: "none", homePos: [-20.5, 0.05, -20.5], greetPos: [-20.5, 0.05, -20.5], yaw: 0.6, state: "busy", anim: "cry", avatar: "cozy-family", cozyModel: "bebi" }),
    };
    npcs.beBi.stylizedRoot.scale.setScalar(0.76); npcs.beBi.nameplate.position.y = 1.46;
    const tears = new THREE.Group(), tMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.88 });
    for (const sx of [-0.055, 0.055]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), tMat); d.scale.set(0.8, 1.4, 0.8); d.position.set(sx, -0.02, 0.165); tears.add(d); }
    npcs.beBi.limbs?.head?.add(tears); npcs.beBi.tearsGroup = tears;
    const nonLa = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.14, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xe7c888, roughness: 0.78, side: THREE.DoubleSide }));
    nonLa.position.set(0, 0.20, 0); npcs.laiDo.limbs?.head?.add(nonLa);
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.85 });
    const scarfNeck = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 6, 14), scarfMat);
    scarfNeck.rotation.x = Math.PI / 2; scarfNeck.position.set(0, 1.32, 0.01); npcs.laiDo.stylizedRoot?.add(scarfNeck);
    for (const sx of [-0.045, 0.045]) { const tl = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.018), scarfMat); tl.position.set(sx, 1.18, 0.125); tl.rotation.z = sx * -1.4; npcs.laiDo.stylizedRoot?.add(tl); }
    npcs.cuThem.sitAtTable(-65.8, 8.2, Math.PI / 2, 0.46); npcs.cuThem.currentChoreLabel = "đang têm trầu cánh phượng";
    npcs.ongDo.sitAtTable(50.2, 0.38, 0, 0.60); npcs.ongDo.currentChoreLabel = "đang thảo chữ Nho";
    return npcs;
  }

  /** Syncs NPC visibility/tears/pinwheel state and returns the prioritized closest Day 23 spot. */
  static findSpotAndUpdateNpcs(dt, playerPose, npcs, props, playerCtrl = null, extraSpots = [], isOverview = false) {
    npcs.cuThem.setSpecialHint(!day23State.hasGrandmaFlower); npcs.ongDo.setSpecialHint(!day23State.calligraphyWord);
    npcs.beBi.setSpecialHint(!day23State.pinwheelReturned); npcs.laiDo.setSpecialHint(day23State.carpReleased && !day23State.riverCleaned && !npcs.laiDo.onBoat && npcs.laiDo.boatWalkPhase !== "walking_to_boat" && (!day23State.boatCleanupAccepted || day23State.litterCleaned >= 6));
    if (npcs.beBi.tearsGroup) npcs.beBi.tearsGroup.visible = !day23State.pinwheelReturned;
    if (!day23State.pinwheelReturned && npcs.beBi.state !== "running") { npcs.beBi.state = "busy"; npcs.beBi.currentChoreAnim = "cry"; }
    if (props?.droppedPinwheel) props.droppedPinwheel.visible = Boolean(day23State.pinwheelQuestStarted && !day23State.pinwheelPicked);
    const visibleNpcs = [];
    for (const k of Object.keys(npcs)) {
      const n = npcs[k], dist = Math.hypot(playerPose.x - n.group.position.x, playerPose.z - n.group.position.z);
      n.group.visible = isOverview || n.onBoat || n.state === "running" || dist <= 52;
      if (!n.group.visible) continue;
      if (!n.onBoat) visibleNpcs.push(n);
      if (!n.onBoat && n.boatWalkPhase !== "walking_to_boat") n.update(dt, playerPose);
    }
    if (playerCtrl?.posture === "stand") DynamicBodyCollisionResolver.resolvePlayerAgainstNpcs(playerCtrl?.vrm?.scene?.position, playerCtrl.velocity, visibleNpcs, 0.72, playerCtrl);
    const hasExtra = extraSpots.some(Boolean);
    this._spotTimer = (this._spotTimer || 0) - dt;
    if (!hasExtra && !this._hadExtra && this._spotTimer > 0) return this._cachedSpot;
    this._hadExtra = hasExtra; this._spotTimer = 0.066;
    const pSpot = props?.pinwheelSpot || { x: -15.5, z: -9.5 };
    const boatLabel = day23State.boatCleanupAccepted && day23State.litterCleaned >= 6 && !day23State.riverCleaned ? i18n.pick("Báo Bác Lái Đò đã vớt sạch rác trên sông", "Report river cleanup finished to Boatman") : i18n.pick("Trò chuyện với Bác Lái Đò", "Talk to the River Boatman");
    const cand = [
      ...extraSpots.filter(Boolean),
      !day23State.hasCarp && { type: "stall", key: "carp", x: -58.4, z: 2.25, r: 3.3, label: i18n.pick("Chọn mua Cá Chép Đỏ (Sạp Cô Tư)", "Pick Red Carp basin (Aunt Tu's stall)") },
      !day23State.hasCrowns && { type: "stall", key: "crowns", x: -53.6, z: 13.95, r: 3.3, label: i18n.pick("Chọn bộ Mũ Áo Hia Ông Táo (Sạp Bác Năm)", "Pick Kitchen Gods set (Uncle Nam)") },
      !day23State.hasFlowers && { type: "stall", key: "flowers", x: -53.0, z: 2.25, r: 3.3, label: i18n.pick("Chọn Hoa Cúc đại đóa tươi (Chị Hoa)", "Pick fresh Chrysanthemums (Ms. Hoa)") },
      !day23State.hasGrandmaFlower && { type: "cu-them", x: -65.8, z: 8.2, r: 2.9, label: i18n.pick("Hỏi thăm Cụ Thêm & mua cơi trầu têm biếu Bà", "Chat with Grandma Them & buy folded betel") },
      day23State.kitchenAltarDone && !day23State.jossPaperBurned && { type: "burn-joss", prio: true, x: 3.65, z: -5.25, r: 3.2, label: i18n.pick("Hóa vàng bộ Mũ Áo Hia ngoài sân", "Burn Kitchen Gods paper robes") },
      day23State.kitchenAltarDone && !day23State.carpReleased && { type: "carp-release", x: 43.6, z: 53.4, r: 3.5, label: i18n.pick("Nghiêng chậu đồng thả 3 cá chép đỏ", "Tilt brass basin to release 3 red carp") },
      day23State.bambooDelivered && !day23State.cayNeuErected && { type: "cay-neu", x: 4.2, z: -10.2, r: 4.6, label: i18n.pick("Trang trí & dựng Cây Nêu trước sân nhà", "Decorate & hoist Tet Cay Neu") },
      !day23State.calligraphyWord && { type: "ong-do", x: 50.2, z: 0.8, r: 2.9, label: i18n.pick("Giải đố Tết & xin chữ Ông Đồ sân Đình", "Solve Tet riddle & request Calligraphy") },
      !day23State.shrineSwept && { type: "shrine", x: 50.6, z: -47.8, r: 4.2, label: i18n.pick("Quét sạch lá đa sân Miếu Làng", "Sweep fallen banyan leaves at Shrine") },
      !day23State.pinwheelPicked && { type: "pinwheel-cry", x: -20.5, z: -20.5, r: 3.1, label: i18n.pick(day23State.pinwheelQuestStarted ? "Hỏi lại Bé Bi về chiếc chong chóng" : "Hỏi thăm Bé Bi đang đứng khóc", day23State.pinwheelQuestStarted ? "Ask Little Bi about the pinwheel" : "Comfort crying Little Bi") },
      day23State.pinwheelQuestStarted && !day23State.pinwheelPicked && { type: "pinwheel-pick", x: pSpot.x, z: pSpot.z, r: 3.0, label: i18n.pick("Nhặt chiếc chong chóng tre của Bé Bi", "Pick up Little Bi's bamboo pinwheel") },
      day23State.pinwheelPicked && !day23State.pinwheelReturned && { type: "pinwheel-give", x: -20.5, z: -20.5, r: 2.9, label: i18n.pick("Quay thử chong chóng rồi trả Bé Bi", "Test the pinwheel and give it back to Bi") },
      { type: "boatman", x: npcs.laiDo.group.position.x, z: npcs.laiDo.group.position.z, r: 3.1, label: boatLabel },
      day23State.boatCleanupAccepted && !day23State.riverCleaned && day23State.litterCleaned < 6 && { type: "boat-cleanup", x: 41.8, z: 56.4, r: 3.6, label: i18n.pick("🚣 Lên đò cùng Bác Lái Đò vớt rác trên sông", "🚣 Step onto sampan boat to clean river litter") },
    ].filter(Boolean);
    let best = null, minD = Infinity;
    for (const c of cand) { const d = Math.hypot(playerPose.x - c.x, playerPose.z - c.z); if (d < (c.r ?? 3.5) && (c.prio ? (!best?.prio || d < minD) : (!best?.prio && d < minD))) { minD = d; best = c; } }
    return (this._cachedSpot = best);
  }

  /** Enforces solid collision against outdoor Mom, Dad, Photographer NPC, and camera gear props. */
  static resolveDynamicActors(playerCtrl, mom, photoService, dad = null) {
    const p = playerCtrl?.vrm?.scene?.position, gear = photoService?.gear;
    if (!p || playerCtrl.posture !== "stand") return;
    DynamicBodyCollisionResolver.resolvePlayerAgainstNpcs(p, playerCtrl.velocity, [mom, dad, photoService?.npc], 0.72, playerCtrl);
    if (gear?.tripod) DynamicBodyCollisionResolver.resolveCircleObstacles(p, playerCtrl.velocity, [{ x: gear.tripod.position.x, z: gear.tripod.position.z, r: 0.42 }, { x: gear.easel.position.x, z: gear.easel.position.z, r: 0.42 }], 0.32);
    playerCtrl.collisionSystem?.resolvePosition(p, 0.36);
  }
}
