import { FamilyRoutineController } from "../interior/FamilyRoutineController.js";
import { MarketBasketPropBuilder } from "../../infrastructure/day23/MarketBasketPropBuilder.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Coordinates indoor-to-front-door on-foot walks (Cay Neu exit + Mom's market departure)
 * and keeps Day 23 indoor speech bubbles strictly synced to active interactive stories.
 */
export class Day23IndoorFamilyExitHelper {
  /** Updates Day 23 indoor "..." hint bubbles so only NPCs with an active event display one. */
  static syncIndoorHints(indoorNpcs = []) {
    const [mom, grandma, grandpa, dad] = indoorNpcs;
    const callReady = Boolean(day23State.cayNeuErected && !day23State.familyCalledForCayNeu);
    const gmGift = Boolean(day23State.hasGrandmaFlower && !day23State.grandmaFlowerGiven);
    mom?.setSpecialHint(callReady && Boolean(mom.group?.visible));
    grandma?.setSpecialHint((callReady || gmGift) && Boolean(grandma.group?.visible));
    grandpa?.setSpecialHint(callReady && Boolean(grandpa.group?.visible));
    dad?.setSpecialHint(false);
  }

  /** Stands Mom up from breakfast, equips her woven basket, and walks her straight out the front door. */
  static startMomMarketExit(mom, basketRef, hud = null) {
    if (!mom) return basketRef;
    if (!basketRef && mom.limbs?.leftArm) {
      basketRef = MarketBasketPropBuilder.createBasket("rattan");
      basketRef.position.set(0.038, -0.43, 0.02);
      basketRef.rotation.y = Math.PI / 2;
      mom.limbs.leftArm.add(basketRef);
    }
    if (basketRef) basketRef.visible = true;
    mom.lockRoutine = true;
    mom.setSpecialHint(false);
    mom._exitingForMarket = true;
    const fromKitchen = mom.group.position.x > 4.2;
    const via = FamilyRoutineController.buildSafePath(mom.group.position.x, mom.group.position.z, { room: "living", x: 0, z: 4.25 });
    if (fromKitchen) via.push([2.55, 1.15]);
    via.push([0, 4.25]);
    mom.assignTask(0, 5.55, 0, false, via, 0.46, { label: "đang đi bộ ra cửa", anim: "idle", prop: "none" });
    hud?.show?.(i18n.pick("🧺 Mẹ đã xách làn đi bộ ra cửa sân đón con! Nhấn [E] ra ngoài cùng Mẹ đi Chợ Tết nhé!", "🧺 Mom walked outside with her basket! Step outside [E] to head to the Tet Market with her!"), 100);
    setTimeout(() => hud?.hide?.(), 4200);
    return basketRef;
  }

  /** Stands up seated family members and routes them obstacle-free out the front door for Cay Neu. */
  static startWalkOut(indoorNpcs = [], hud = null) {
    const targets = indoorNpcs.filter((n) => n?.group?.visible && n.role !== "dad");
    targets.forEach((npc, idx) => {
      npc.lockRoutine = true;
      npc._exitingForCayNeu = true;
      npc.setSpecialHint(false);
      const sx = [-0.55, 0, 0.55][idx % 3], fromKitchen = npc.group.position.x > 4.2;
      const via = FamilyRoutineController.buildSafePath(npc.group.position.x, npc.group.position.z, { room: "living", x: sx, z: 4.25 });
      if (fromKitchen) via.push([2.55, 1.15]);
      via.push([sx, 4.25]);
      npc.assignTask(0, 5.55, 0, false, via, 0.46, { label: "đang đi bộ ra cửa", anim: "idle", prop: "none" });
    });
    hud?.show?.(i18n.pick("🚶 Ông, Bà và Mẹ đang đứng dậy đi bộ ra cửa! Bạn ra cửa nhấn [E] bước ra sân cùng cả nhà nhé!", "🚶 Grandpa, Grandma & Mom are walking to the door! Step outside [E] to join them!"), 100);
    setTimeout(() => hud?.hide?.(), 3800);
  }

  /** Hides exiting family NPCs cleanly once they walk across the indoor front threshold. */
  static update(indoorNpcs = []) {
    for (const npc of indoorNpcs) {
      if (!npc?.group?.visible || (!npc._exitingForCayNeu && !npc._exitingForMarket)) continue;
      if (npc.group.position.z >= 5.05 || (npc.state !== "walking_task" && npc.group.position.z >= 4.0)) {
        const wasMarket = npc._exitingForMarket;
        npc._exitingForCayNeu = false;
        npc._exitingForMarket = false;
        npc.group.visible = false;
        if (wasMarket) { day23State.momAtMarket = true; tetSfx.play("door_close"); }
      }
    }
  }
}
