import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { Day22FamilyDialogue } from "../../domain/Day22FamilyDialogue.js";

/**
 * Spawns Mom, Dad, Grandma, and Grandpa inside Character Home and coordinates welcome + post-dinner flow.
 */
export class HomeFamilySpawner {
  /** Spawns all 4 family members near the living room & kitchen archway so everyone greets in full view. */
  static spawn(interiorScene) {
    const mom = new NpcCharacterAgent({ id: "mom-in", name: "Mẹ", role: "mom", propType: "ladle", homePos: [4.35, 0, 1.35], greetPos: [1.45, 0, 2.25], optionalVrmUrl: "/models/npc_mom.vrm", scene: interiorScene });
    const grandma = new NpcCharacterAgent({ id: "grandma-in", name: "Bà", role: "grandma", propType: "none", homePos: [1.05, 0, 1.05], greetPos: [0.68, 0, 1.75], scene: interiorScene });
    const grandpa = new NpcCharacterAgent({ id: "grandpa-in", name: "Ông", role: "grandpa", propType: "none", homePos: [-1.05, 0, 1.05], greetPos: [-0.68, 0, 1.75], scene: interiorScene });
    const dad = new NpcCharacterAgent({ id: "dad-in", name: "Bố", role: "dad", propType: "none", homePos: [4.35, 0, 0.45], greetPos: [-1.45, 0, 2.25], optionalVrmUrl: "/models/npc_dad.vrm", scene: interiorScene });
    return [mom, grandma, grandpa, dad];
  }

  /** Runs all 4 family members forward to welcome the player visibly, then starts rotating Tet routines. */
  static playFirstWelcome(indoorNpcs, playerName, dialogue, onFinish = null) {
    indoorNpcs.forEach((n) => n.triggerReunionGreeting());
    setTimeout(() => {
      dialogue.startDialogue(Day22FamilyDialogue.getFirstEntryWelcome(playerName), () => {
        indoorNpcs.forEach((n) => n.setTalking(false));
        onFinish?.();
      });
    }, 1350);
  }

  /** Sends each family member to natural post-dinner positions with matching chore labels & props. */
  static assignPostDinnerTasks(indoorNpcs) {
    indoorNpcs[0]?.assignTask(9.1, -4.75, Math.PI, false, [[8.6, -0.2]], 0.46, { label: "đang dọn dẹp kệ bếp", anim: "wipe", prop: "cloth" });
    indoorNpcs[1]?.assignTask(1.52, -1.25, -Math.PI / 2, true, [[9.65, 0.0], [5.4, 0.0], [4.2, -1.45], [2.55, -2.05], [1.05, -2.05], [1.05, -1.25]], 0.56, { label: "đang ngồi nghỉ uống trà", anim: "sip", prop: "cup" });
    indoorNpcs[2]?.assignTask(-1.52, -1.25, Math.PI / 2, true, [[5.4, 1.2], [4.2, -1.45], [2.55, -2.15], [-1.05, -2.15], [-1.05, -1.25]], 0.56, { label: "đang ngồi nghỉ uống trà", anim: "sip", prop: "cup" });
    indoorNpcs[3]?.assignTask(2.45, -3.55, Math.PI, false, [[5.4, 0.0], [4.2, -1.45], [2.45, -2.2]], 0.46, { label: "đang xem TẾT SUM VẦY trên VTV3", anim: "idle", prop: "none" });
  }
}
