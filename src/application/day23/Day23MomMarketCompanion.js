import * as THREE from "three";
import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { NpcObstacleAvoidanceHelper } from "../npc/NpcObstacleAvoidanceHelper.js";
import { MarketBasketPropBuilder } from "../../infrastructure/day23/MarketBasketPropBuilder.js";
import { Day23StoryDialogues } from "../../domain/day23/Day23StoryDialogues.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { Day23IndoorFamilyExitHelper } from "./Day23IndoorFamilyExitHelper.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
const GATE_WPS = [[-9.5, -8.5], [-10.5, 1.5], [-14.5, 7.2], [-25.0, 7.6], [-32.5, 7.8], [-39.6, 9.2]];
const STALL_WPS = [[-42.2, 7.8], [-54.5, 6.5], [-63.4, 4.15]];
const HOME_WPS = [[-54.5, 6.5], [-42.2, 7.8], [-32.5, 7.8], [-25.0, 7.6], [-14.5, 7.2], [-10.5, 1.5], [-9.5, -8.5], [-0.9, -9.0], [-0.3, -2.5]];
/** Coordinates Mom's Day 23 market trip & Player/Mom 3D woven baskets. */
export class Day23MomMarketCompanion {
  /** Spawns outdoor Mom with woven basket and prepares Player's handheld 3D basket. */
  constructor(scene, playerCtrl, hud = null) {
    this.scene = scene; this.playerCtrl = playerCtrl; this.hud = hud; this.wpIdx = 0; this.phase = "idle"; this.walkHintOn = false; this.reportedBoughtAll = false; this._handPos = new THREE.Vector3();
    this.mom = new NpcCharacterAgent({ id: "d23-mom-market", name: "Mẹ", role: "mom", propType: "none", homePos: [-0.35, 0.06, -8.9], greetPos: [-39.6, 0.08, 9.2], avatar: "cozy-family", scene });
    this.mom.group.visible = false; this.mom.state = "idle_happy";
    this.momBasket = MarketBasketPropBuilder.createBasket("rattan"); this.momBasket.position.set(0.038, 0, -0.025); this.momBasket.rotation.y = Math.PI / 2; this.mom.limbs?.leftGrip?.add(this.momBasket);
    this.playerBasket = MarketBasketPropBuilder.createBasket("crimson"); this.playerBasket.visible = false; scene.add(this.playerBasket);
  }
  /** Positions indoor Mom or walks her out the front door on foot when heading to the Tet Market. */
  static syncIndoorMom(mom, props, basketRef, walk, boughtAll, hud = null) {
    if (!mom) return basketRef;
    const momStillOut = day23State.momAtMarket && !day23State.momReturnedHome && !day23State.stoveCleaned && !day23State.kitchenAltarDone;
    if (!boughtAll && day23State.breakfastDone && !walk && !day23State.momReturnedHome) { mom.group.visible = false; mom.group.position.set(15, 0, 15); return basketRef; }
    if ((!boughtAll && day23State.momAtMarket) || momStillOut) { mom.group.visible = false; mom.group.position.set(15, 0, 15); return basketRef; }
    mom.group.visible = true;
    if (!boughtAll) return Day23IndoorFamilyExitHelper.startMomMarketExit(mom, basketRef, hud);
    if (basketRef) basketRef.visible = false; if (props?.momDongBundle) props.momDongBundle.visible = true;
    const atTable = day23State.isDay23 && !day23State.stoveCleaned;
    mom.assignTask(atTable ? 8.65 : 6.25, atTable ? 0.15 : -4.75, atTable ? Math.PI / 2 : Math.PI, false, walk ? [[9.45, -0.35]] : [], 0.46, { label: atTable ? "đang soạn đĩa mâm cỗ Tết" : "đang sắp xếp gian bếp sạch sẽ", anim: "arrange", prop: "bowl" });
    return basketRef;
  }
  /** Restores Mom to her prior market phase after a photo pause or cancelled escort. */
  resumeMarketFlow() { if (this.reportedBoughtAll) this.startReturnHome(); else if (day23State.talkedMomAtMarketGate) { this.phase = "to_stall"; this.wpIdx = 0; this.mom.setSpecialHint(false); } else { this.phase = "to_gate"; this.wpIdx = GATE_WPS.length - 1; } }
  /** Starts Mom walking out Cổng Chợ Tết and back home alongside the player. */
  startReturnHome() { if (this.phase !== "returning_home" && this.phase !== "home_done") { this.phase = "returning_home"; this.wpIdx = 0; this.mom.setSpecialHint(false); } }
  /** Updates both woven baskets and Mom's Gate -> La Dong -> Walk-Out -> Return-Home flow. */
  update(dt, playerPose, hideBasket = false, pauseMom = false) {
    const boughtAll = day23State.hasCarp && day23State.hasCrowns && day23State.hasFlowers;
    const activeTrip = day23State.isDay23 && day23State.breakfastDone && !day23State.kitchenAltarDone;
    if (activeTrip && !this.playerCtrl?.isIndoor && !boughtAll && !day23State.momAtMarket) day23State.momAtMarket = true;
    const hand = this.playerCtrl?.vrm?.humanoid?.getRawBoneNode("leftHand"), showPlayer = Boolean(hand && activeTrip && !this.playerCtrl?.isIndoor && !hideBasket);
    this.playerBasket.visible = showPlayer;
    if (showPlayer) {
      hand.getWorldPosition(this._handPos); const yaw = playerPose.yaw || 0;
      this.playerBasket.position.set(this._handPos.x + Math.cos(yaw) * 0.055, this._handPos.y - 0.02, this._handPos.z - Math.sin(yaw) * 0.055);
      this.playerBasket.rotation.set(0, yaw + Math.PI / 2, Math.sin(performance.now() * 0.005) * 0.04); MarketBasketPropBuilder.syncPlayerBasket(this.playerBasket, day23State);
    }
    const showMom = Boolean(activeTrip && !this.playerCtrl?.isIndoor && this.phase !== "home_done");
    this.mom.group.visible = showMom; if (!showMom || pauseMom) { this.syncWalkHint(false); return; }
    if (this.mom.isTalkingFlag) { this.syncWalkHint(false); this.mom.update(dt, playerPose); this.keepBasketLevel(); return; }
    if (!day23State.talkedMomAtMarketGate && this.phase === "idle") this.phase = "wait_front_gate";
    if (this.phase === "wait_front_gate") {
      if (Math.hypot(playerPose.x - this.mom.group.position.x, playerPose.z - this.mom.group.position.z) < 4.2) { this.phase = "to_gate"; this.wpIdx = 0; this.mom.setSpecialHint(false); }
      else { this.mom.setSpecialHint(true); this.mom.turnToward(playerPose.x - this.mom.group.position.x, playerPose.z - this.mom.group.position.z, dt * 5); this.mom.elapsed += dt; this.mom.animateLimbs(false); this.keepBasketLevel(); return; }
    }
    if (day23State.talkedMomAtMarketGate && !boughtAll && this.phase !== "to_stall" && this.phase !== "at_stall") { this.phase = "to_stall"; this.wpIdx = 0; this.mom.setSpecialHint(false); }
    this.syncWalkHint(this.phase === "to_gate" && Math.hypot(playerPose.x - this.mom.group.position.x, playerPose.z - this.mom.group.position.z) < (this.walkHintOn ? 5.0 : 4.5));
    if (this.phase === "to_gate" || this.phase === "to_stall" || this.phase === "returning_home") {
      const list = this.phase === "to_gate" ? GATE_WPS : this.phase === "to_stall" ? STALL_WPS : HOME_WPS, [tx, tz] = list[this.wpIdx];
      const res = NpcObstacleAvoidanceHelper.moveWithAvoidance(this.mom.group.position, tx, tz, 2.25, dt, [playerPose], null, this.playerCtrl?.collisionSystem, 0.36);
      if (!res.arrived) {
        this.mom.group.position.y = Math.max(0.06, this.playerCtrl?.collisionSystem?.getGroundHeight(this.mom.group.position.x, this.mom.group.position.z) ?? 0.06);
        this.mom.turnToward(res.steerX, res.steerZ, dt * 8); this.mom.elapsed += dt; this.mom.animateLimbs(true); this.keepBasketLevel(); return;
      }
      if (this.wpIdx < list.length - 1) { this.wpIdx += 1; this.keepBasketLevel(); return; }
      this.phase = this.phase === "to_gate" ? "at_gate" : this.phase === "to_stall" ? "at_stall" : "home_done";
      if (this.phase === "home_done") { day23State.momReturnedHome = true; this.mom.group.visible = false; return; }
    }
    if (this.phase === "at_gate") { this.mom.setSpecialHint(!day23State.talkedMomAtMarketGate); this.mom.turnToward(playerPose.x - this.mom.group.position.x, playerPose.z - this.mom.group.position.z, dt * 5); }
    else if (this.phase === "at_stall") { this.mom.setSpecialHint(boughtAll); this.mom.turnToward(0, -1, dt * 5); MarketBasketPropBuilder.syncMomBasket(this.momBasket, true); }
    this.mom.elapsed += dt; this.mom.animateLimbs(false); this.keepBasketLevel();
  }
  /** Keeps Mom's left arm angled outward so her basket hangs clear of her Ao Dai. */
  keepBasketLevel() { if (this.mom.limbs?.leftArm) { this.mom.limbs.leftArm.rotation.z = 0.22; this.mom.familyRig?.sync(this.mom); this.momBasket.rotation.x = -this.mom.limbs.leftArm.rotation.x * 0.72; } }
  /** Shows or clears the non-interactive road walking reminder when accompanying Mom to the gate. */
  syncWalkHint(on) { if (on && !this.walkHintOn) { this.walkHintOn = true; this.hud?.show(i18n.pick("🚶 Đang cùng Mẹ xách làn tới Cổng Chợ Tết… Tới cổng rồi hãy nghe Mẹ dặn nhé!", "🚶 Walking with Mom to the Market Gate… Wait till the gate to talk!"), 10); } else if (!on && this.walkHintOn) { this.walkHintOn = false; this.hud?.hide(); } }
  /** Returns the prioritized [F] spot when Mom is near the Market Gate or waiting at the stall. */
  getSpot(playerPose) {
    const nearGate = this.phase === "to_gate" && Math.hypot(this.mom.group.position.x + 39.6, this.mom.group.position.z - 9.2) < 2.4;
    if (!this.mom.group.visible || (this.phase !== "at_gate" && this.phase !== "at_stall" && !nearGate) || Math.hypot(playerPose.x - this.mom.group.position.x, playerPose.z - this.mom.group.position.z) > 4.2) return null;
    const boughtAll = day23State.hasCarp && day23State.hasCrowns && day23State.hasFlowers;
    const label = !day23State.talkedMomAtMarketGate ? i18n.pick("Nghe Mẹ dặn lại trước Cổng Chợ Tết", "Talk to Mom before the Market Gate") : boughtAll ? i18n.pick("Báo Mẹ đã mua đủ lễ & cùng đi ra về", "Tell Mom all 3 items are ready & walk home") : i18n.pick("Trò chuyện với Mẹ bên sạp lá dong", "Chat with Mom at Dong leaf stall");
    return { type: "mom-market", prio: Boolean(!day23State.talkedMomAtMarketGate || boughtAll), x: this.mom.group.position.x, z: this.mom.group.position.z, r: 4.2, label };
  }
  /** Plays Mom's gate reminder, market chat, or walk-home transition after all 3 items are bought. */
  interact(dialogue) {
    const name = this.playerCtrl?.playerName || "con", boughtAll = day23State.hasCarp && day23State.hasCrowns && day23State.hasFlowers; this.mom.setTalking(true); this.playerCtrl?.animState?.triggerBow();
    if (!day23State.talkedMomAtMarketGate) {
      dialogue.startDialogue(Day23StoryDialogues.getMomMarketGateReminder(name), () => {
        this.mom.setTalking(false); this.mom.setSpecialHint(false); day23State.talkedMomAtMarketGate = true; day23State.marketCash = 300000; day23State.emit();
        this.hud?.show(i18n.pick("💵 Mẹ vừa đưa 300.000đ tiền lẻ để đi chợ sắm lễ!", "💵 Mom handed you 300,000 VND for market shopping!"), 100); setTimeout(() => { if (!this.walkHintOn) this.hud?.hide(); }, 2800);
      }); return;
    }
    const line = boughtAll ? { speaker: "Mẹ", text: "Xong đủ ba lễ rồi hả con? Mẹ cũng chọn xong mớ lá dong với đậu xanh rồi, mình cầm đồ về luôn nhé!", enText: "Got all three offerings? I've finished picking Dong leaves and mung beans too—let's head home!" } : { speaker: "Mẹ", text: "Con cứ sang sạp cô Tư lấy cá, sạp bác Năm lấy mũ áo hia với hàng chị Hoa chọn hoa cúc đi, mẹ lựa nốt mấy tập lá dong đã.", enText: "Take your time at Aunt Tu's, Uncle Nam's, and Ms. Hoa's stalls while I pick these Dong leaves." };
    dialogue.startDialogue([line], () => { this.mom.setTalking(false); if (boughtAll) { this.reportedBoughtAll = true; this.startReturnHome(); } });
  }
}
