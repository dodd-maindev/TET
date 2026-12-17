import * as THREE from "three";
import { ALTAR_COORDS } from "../../infrastructure/interior/AncestralAltarBuilder.js";
import { VrmRitualPoseLibrary } from "../../infrastructure/day23/VrmRitualPoseLibrary.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { ActivityReservationHelper } from "../physics/ActivityReservationHelper.js";

const PALM_POS = new THREE.Vector3(), CENSER_POS = new THREE.Vector3(...ALTAR_COORDS.INCENSE_TOP);
const FINGERS = ["Index", "Middle", "Ring", "Little"];
const sm = (x) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t;

/** Diegetic 3D ancestral altar incense ritual: closed palm grip, 3 bows, continuous FK reach into Bat Huong. */
export class AltarIncenseActivity {
  /** Initializes incense ritual state and 3D prop references. */
  constructor() { this.isActive = false; this.isQuestMode = true; this.phase = "approach"; this.elapsed = 0; this.incenseBundle = null; this.lastPlantedBundle = null; this.smokePuffs = []; }

  /** Creates 3 incense sticks converging at the grip and fanning outward at the top. */
  createIncenseBundle() {
    const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: 0xdc2626 }), bodyM = new THREE.MeshStandardMaterial({ color: 0x78350f }), tipM = new THREE.MeshBasicMaterial({ color: 0xff5722 }), smkM = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.36, depthWrite: false });
    this.smokePuffs = [];
    for (const [rx, rz] of [[0.06, -0.14], [-0.07, 0], [0.06, 0.14]]) {
      const st = new THREE.Group(); st.rotation.set(rx, 0, rz);
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.09, 6), red); f.position.y = 0.045;
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.22, 6), bodyM); bd.position.y = 0.19;
      const tp = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 6, 6), tipM); tp.position.y = 0.305;
      st.add(f, bd, tp); g.add(st);
    }
    for (let i = 0; i < 6; i += 1) { const pf = new THREE.Mesh(new THREE.SphereGeometry(0.016 + (i % 2) * 0.008, 6, 6), smkM); pf.userData = { phase: i * 0.18 }; g.add(pf); this.smokePuffs.push(pf); }
    return g;
  }

  /** Curls all fingers cleanly into a closed grip so the hand holds the incense naturally. */
  applyHandGrip(b, r, l) { for (const f of FINGERS) { b(`right${f}Proximal`, 0, 0, 1.25 * r); b(`right${f}Intermediate`, 0, 0, 1.15 * r); b(`left${f}Proximal`, 0, 0, -1.1 * l); b(`left${f}Intermediate`, 0, 0, -1.0 * l); } b("rightThumbProximal", 0, -0.55 * r, 0.45 * r); }

  /** Finds any visible standing family member currently occupying the altar front zone. */
  findAltarOccupant(playerCtrl) {
    const npcs = playerCtrl?.interiorNavigation?.npcs || [];
    return npcs.find((n) => n?.group?.visible && !n.isSeated && n.group.position.z < -3.45 && Math.abs(n.group.position.x) < 1.35) || null;
  }

  /** Returns polite permission and warm step-aside lines tailored to the occupant's family role. */
  getYieldLines(npc) {
    const role = npc?.role || "grandpa";
    const askMap = {
      grandpa: ["Ông ơi, cháu xin phép vào thắp nén hương cho tổ tiên ạ.", "Grandpa, may I politely step in to light incense for our ancestors?"],
      grandma: ["Bà ơi, cháu xin phép vào thắp nén hương cho tổ tiên ạ.", "Grandma, may I politely step in to light incense for our ancestors?"],
      dad: ["Bố ơi, con xin phép vào thắp nén hương cho tổ tiên ạ.", "Dad, may I politely step in to light incense for our ancestors?"],
      mom: ["Mẹ ơi, con xin phép vào thắp nén hương cho tổ tiên ạ.", "Mom, may I politely step in to light incense for our ancestors?"],
    };
    const replyMap = {
      grandpa: ["Ừ, cháu vào thắp hương đi, để ông nhường chỗ cho.", "Of course, go right ahead — let me step aside for you."],
      grandma: ["Ừ, cháu vào thắp hương đi, để bà nhường chỗ cho.", "Of course, go right ahead — let me step aside for you."],
      dad: ["Ừ, con vào thắp hương đi, để bố nhường chỗ cho.", "Sure, go right ahead — let me step aside for you."],
      mom: ["Ừ, con vào thắp hương đi, để mẹ nhường chỗ cho.", "Sure, go right ahead — let me step aside for you."],
    };
    return { ask: i18n.pick(...(askMap[role] || askMap.grandpa)), reply: i18n.pick(...(replyMap[role] || replyMap.grandpa)) };
  }

  /** Advances the polite ask-and-wait sequence before walking up to the altar. */
  updateWaitYield(dt) {
    const npc = this.yieldNpc, vrm = this.playerCtrl.vrm, pos = vrm.scene.position;
    if (!npc) { this.phase = "approach"; this.playerCtrl.animState?.playClip("Walk", false, 0.9); return; }
    this.playerCtrl.turnToward(new THREE.Vector3(npc.group.position.x - pos.x, 0, npc.group.position.z - pos.z), 8, dt);
    this.playerCtrl.animState?.update(dt, 0, false);
    this.yieldElapsed += dt;
    if (!this.yieldDispatched && this.yieldElapsed >= 1.2) {
      this.yieldDispatched = true;
      const sideX = npc.group.position.x >= 0 ? 1.85 : -1.85;
      npc.currentChoreLabel = ""; npc.currentChoreAnim = "idle"; npc.setChoreProp("none");
      npc.assignTask(sideX, -3.45, sideX > 0 ? -Math.PI / 2 : Math.PI / 2, false);
      const { reply } = this.getYieldLines(npc);
      this.setSub?.(reply);
      this.hud?.show(i18n.pick(`🙏 Đợi ${npc.name || "người nhà"} bước ra nhường chỗ…`, `🙏 Waiting politely for ${npc.name || "family"} to step aside…`), 0);
    }
    const clearDist = Math.hypot(npc.group.position.x, npc.group.position.z - ALTAR_COORDS.BOW_STAND_Z);
    if (this.yieldDispatched && (clearDist >= 1.35 || this.yieldElapsed >= 6.0)) {
      this.yieldNpc = null; this.phase = "approach";
      this.playerCtrl.animState?.playClip("Walk", false, 0.9);
      this.hud?.show(i18n.pick("🙏 Đang tiến lại trước bàn thờ gia tiên…", "🙏 Approaching the ancestral altar…"), 0);
    }
  }

  /** Starts the altar incense ritual in either quest-report mode or universal ambient worship mode. */
  start({ interiorScene, playerCtrl, hudBanner, subtitleSetter, isQuestMode = true, onComplete }) {
    if (this.isActive) return;
    this.isActive = true; this.isQuestMode = isQuestMode; this.elapsed = 0;
    this.scene = interiorScene; this.playerCtrl = playerCtrl; this.hud = hudBanner; this.setSub = subtitleSetter; this.onComplete = onComplete;
    if (document.pointerLockElement) document.exitPointerLock?.();
    if (playerCtrl.nameplate) playerCtrl.nameplate.visible = false;
    playerCtrl.velocity.set(0, 0, 0); playerCtrl.posture = "busy_3d";
    ActivityReservationHelper.begin(playerCtrl, "altar_main", 0, ALTAR_COORDS.BOW_STAND_Z, 0.92, null, { autoStepAside: false });
    const occupant = this.findAltarOccupant(playerCtrl);
    if (occupant) {
      this.phase = "wait_yield"; this.yieldNpc = occupant; this.yieldElapsed = 0; this.yieldDispatched = false;
      playerCtrl.animState?.playClip("Idle", false, 1.0);
      const { ask } = this.getYieldLines(occupant);
      this.setSub?.(ask);
      this.hud?.show(i18n.pick(`🙏 Xin phép ${occupant.name || "người nhà"} để vào thắp hương…`, `🙏 Asking ${occupant.name || "family"} politely to step in…`), 0);
      return;
    }
    this.yieldNpc = null; this.phase = "approach"; playerCtrl.animState?.playClip("Walk", false, 0.9);
    this.hud?.show(i18n.pick("🙏 Đang tiến lại trước bàn thờ gia tiên…", "🙏 Approaching the ancestral altar…"), 0);
  }

  /** Updates wait-yield, walk-up, 3 calm bows, and physically continuous FK hand-to-Bat-Huong planting. */
  update(dt, camera) {
    if (!this.isActive) return;
    const vrm = this.playerCtrl.vrm, pos = vrm.scene.position, standZ = ALTAR_COORDS.BOW_STAND_Z;
    camera.position.lerp(new THREE.Vector3(-1.55, 1.88, -2.95), Math.min(1, dt * 3.2)); camera.lookAt(0, 1.44, -5.22);
    if (this.phase === "wait_yield") { this.updateWaitYield(dt); return; }
    if (this.phase === "approach") {
      const dx = 0 - pos.x, dz = standZ - pos.z, dist = Math.hypot(dx, dz);
      if (dist > 0.06) { const s = Math.min(dist, 1.85 * dt); pos.x += (dx / dist) * s; pos.z += (dz / dist) * s; pos.y = 0; this.playerCtrl.turnToward(new THREE.Vector3(dx, 0, dz), 12, dt); this.playerCtrl.animState?.update(dt, 1.75, false); return; }
      const diff = Math.atan2(Math.sin(Math.PI - vrm.scene.rotation.y), Math.cos(Math.PI - vrm.scene.rotation.y));
      if (Math.abs(diff) > 0.07) { vrm.scene.rotation.y += diff * Math.min(1, dt * 12); this.playerCtrl.animState?.update(dt, 0, false); return; }
      vrm.scene.rotation.set(0, Math.PI, 0); this.playerCtrl.animState?.playClip("Idle", false, 1.0); this.playerCtrl.animState?.mixer.update(0.2);
      if (this.lastPlantedBundle) { this.scene?.remove(this.lastPlantedBundle); this.lastPlantedBundle = null; }
      this.incenseBundle = this.createIncenseBundle(); this.scene.add(this.incenseBundle); this.phase = "ritual"; this.elapsed = 0; return;
    }

    this.elapsed += dt;
    const t = this.elapsed, b = (n, x, y, z) => vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z);
    for (const zBone of ["hips", "upperChest", "leftShoulder", "rightShoulder", "rightHand"]) b(zBone, 0, 0, 0);
    if (t < 5.4) {
      const bow = 0.5 - 0.5 * Math.cos((t / 5.4) * Math.PI * 6);
      VrmRitualPoseLibrary.applyPrayerBow(vrm, bow, Math.min(1, t / 0.45));
      this.applyHandGrip(b, 1, 1); this.incenseBundle.rotation.set(-0.14 - 0.28 * bow, 0, 0);
      this.hud?.show(i18n.pick(`🙏 Thành kính vái gia tiên (${Math.min(3, Math.floor((t / 5.4) * 3) + 1)}/3 vái)…`, `🙏 Bowing respectfully (${Math.min(3, Math.floor((t / 5.4) * 3) + 1)}/3)…`), (t / 8.45) * 100);
      this.setSub?.(this.isQuestMode ? i18n.pick("Cậu chắp tay thành kính vái ba vái, báo cáo ông bà tổ tiên con đã về ăn Tết…", "Bowing three times, reporting home to the ancestors…") : i18n.pick("Thành kính dâng nén hương thơm tưởng nhớ ông bà tổ tiên…", "Respectfully offering fragrant incense to honor the ancestors…"));
    } else if (t < 6.6) {
      const u = sm((t - 5.4) / 1.2); pos.z = mix(standZ, -4.64, u);
      b("spine", mix(0, 0.16, u), 0, 0); b("chest", mix(0, 0.10, u), 0, 0); b("head", mix(0, 0.12, u), 0, 0);
      b("leftUpperArm", mix(0.05, 0, u), mix(-0.45, -0.22, u), mix(-1.1, -1.25, u)); b("leftLowerArm", 0, mix(-1.4, -0.25, u), 0);
      b("rightUpperArm", mix(0.05, 0, u), mix(0.45, 1.86, u), mix(1.1, -0.729, u)); b("rightLowerArm", 0, mix(1.4, 0.07, u), 0);
      b("rightHand", 0, 0, mix(0.25, 0, u)); this.applyHandGrip(b, 1, mix(1, 0, u)); this.incenseBundle.rotation.set(mix(-0.14, 0, u), 0, 0);
      this.hud?.show(i18n.pick("🕯️ Đưa hương qua vành bát hương…", "🕯️ Raising incense above the bowl rim…"), (t / 8.45) * 100);
    } else if (t < 7.35) {
      const u = sm((t - 6.6) / 0.75); pos.z = -4.64;
      b("spine", mix(0.16, 0.22, u), 0, 0); b("chest", mix(0.10, 0.12, u), 0, 0); b("head", mix(0.12, 0.16, u), 0, 0);
      b("leftUpperArm", 0, -0.22, -1.25); b("leftLowerArm", 0, -0.25, 0);
      b("rightUpperArm", 0, mix(1.86, 1.579, u), mix(-0.729, -0.510, u)); b("rightLowerArm", 0, mix(0.07, 0.471, u), 0);
      this.applyHandGrip(b, 1, 0); this.incenseBundle.rotation.set(0, 0, 0);
      this.hud?.show(i18n.pick("🕯️ Cắm nhẹ 3 nén hương xuống bát hương…", "🕯️ Planting 3 incense sticks directly into the bowl…"), (t / 8.45) * 100);
      this.setSub?.(i18n.pick("Khói trầm lan nhẹ ấm áp khắp gian nhà đón năm mới bình an.", "Warm incense smoke drifts softly through the home, welcoming a peaceful New Year."));
    } else if (t < 8.45) {
      const w = sm((t - 7.35) / 1.10), lift = Math.sin(Math.min(1, w * 1.35) * Math.PI) * 0.24; pos.z = mix(-4.64, standZ, w);
      b("spine", mix(0.22, 0, w), 0, 0); b("chest", mix(0.12, 0, w), 0, 0); b("head", mix(0.16, 0, w), 0, 0);
      if (w < 0.08) tetSfx.play("incense_light", 1, 900);
      b("leftUpperArm", 0, -0.22, -1.25); b("leftLowerArm", 0, -0.25, 0);
      b("rightUpperArm", 0, mix(1.579, 0.20, w), mix(-0.510, 1.25, w) - lift); b("rightLowerArm", 0, mix(0.471, 0.22, w), 0);
      this.applyHandGrip(b, Math.max(0, 1 - (t - 7.35) / 0.25), 0);
    } else { this.finish(); return; }

    vrm.update(dt); vrm.scene.updateMatrixWorld(true);
    (vrm.humanoid?.getRawBoneNode("rightMiddleProximal") || vrm.humanoid?.getRawBoneNode("rightHand"))?.getWorldPosition(PALM_POS);
    PALM_POS.y -= 0.035;
    if (t >= 7.35) { this.incenseBundle.position.copy(CENSER_POS); this.incenseBundle.rotation.set(0, 0, 0); } else this.incenseBundle.position.copy(PALM_POS);
    for (const pf of this.smokePuffs) { const c = (t * 0.65 + pf.userData.phase) % 1; pf.position.set(Math.sin(t * 2.4 + pf.userData.phase * 6) * 0.025, 0.32 + c * 0.32, Math.cos(t * 1.9 + pf.userData.phase * 5) * 0.015); pf.scale.setScalar(0.6 + c * 1.15); }
  }

  /** Leaves the 3 lit incense sticks planted in Bat Huong, opens fingers, and completes the activity. */
  finish() {
    this.isActive = false; ActivityReservationHelper.end(this.playerCtrl); this.applyHandGrip((n, x, y, z) => this.playerCtrl.vrm.humanoid?.getNormalizedBoneNode(n)?.rotation.set(x, y, z), 0, 0);
    if (this.incenseBundle) { this.incenseBundle.position.copy(CENSER_POS); this.incenseBundle.rotation.set(0, 0, 0); this.lastPlantedBundle = this.incenseBundle; }
    if (this.playerCtrl.nameplate) this.playerCtrl.nameplate.visible = true;
    this.setSub?.(""); this.hud?.hide(); this.playerCtrl.standUp(0, ALTAR_COORDS.BOW_STAND_Z); this.onComplete?.();
  }
}