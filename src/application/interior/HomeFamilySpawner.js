import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { Day22FamilyDialogue } from "../../domain/Day22FamilyDialogue.js";

/**
 * Spawns Mom, Dad, Grandma, and Grandpa inside Character Home and schedules natural evening chores.
 */
export class HomeFamilySpawner {
  /** Spawns Mom & Dad (kitchen) and Grandma & Grandpa (living room) inside the house. */
  static spawn(interiorScene) {
    const mom = new NpcCharacterAgent({ id: "mom-in", name: "Mẹ", role: "mom", propType: "ladle", homePos: [7.5, 0, -4.7], greetPos: [1.8, 0, 1.6], optionalVrmUrl: "/models/npc_mom.vrm", scene: interiorScene });
    const grandma = new NpcCharacterAgent({ id: "grandma-in", name: "Bà", role: "grandma", propType: "none", homePos: [1.05, 0, 0.85], greetPos: [0.75, 0, 1.0], scene: interiorScene });
    const grandpa = new NpcCharacterAgent({ id: "grandpa-in", name: "Ông", role: "grandpa", propType: "none", homePos: [-1.05, 0, 0.85], greetPos: [-0.75, 0, 1.0], scene: interiorScene });
    const dad = new NpcCharacterAgent({ id: "dad-in", name: "Bố", role: "dad", propType: "plate", homePos: [6.2, 0, -4.7], greetPos: [-1.8, 0, 1.6], optionalVrmUrl: "/models/npc_dad.vrm", scene: interiorScene });
    return [mom, grandma, grandpa, dad];
  }

  /** Greets the player on first entry, then sends everyone to realistic pre-dinner tasks (no endless waving). */
  static playFirstWelcome(indoorNpcs, playerName, dialogue) {
    indoorNpcs.forEach((n) => n.triggerReunionGreeting());
    setTimeout(() => {
      dialogue.startDialogue(Day22FamilyDialogue.getFirstEntryWelcome(playerName), () => {
        indoorNpcs.forEach((n) => n.setTalking(false));
        indoorNpcs[0]?.assignTask(7.5, -4.75, Math.PI, false, [[4.2, 0.8], [5.4, -1.0]]);
        indoorNpcs[1]?.assignTask(1.15, -3.15, Math.PI, false, [[2.55, 0.9], [2.55, -2.15]]);
        indoorNpcs[2]?.assignTask(-1.15, -3.15, Math.PI, false, [[-2.55, 0.9], [-2.55, -2.15]]);
        indoorNpcs[3]?.assignTask(6.2, -4.75, Math.PI, false, [[0.0, 1.2], [4.2, 0.5], [5.4, -1.2]]);
      });
    }, 950);
  }

  /** Sends each family member to natural 21:00 post-dinner evening activities via obstacle-free waypoints. */
  static assignPostDinnerTasks(indoorNpcs) {
    indoorNpcs[0]?.assignTask(9.1, -4.75, Math.PI, false, [[8.6, -0.2]]);
    indoorNpcs[1]?.assignTask(1.52, -1.25, -Math.PI / 2, true, [[9.65, 0.0], [5.4, 0.0], [4.2, -1.45], [2.55, -2.05], [1.05, -2.05], [1.05, -1.25]], 0.56);
    indoorNpcs[2]?.assignTask(-1.52, -1.25, Math.PI / 2, true, [[5.4, 1.2], [4.2, -1.45], [2.55, -2.15], [-1.05, -2.15], [-1.05, -1.25]], 0.56);
    if (indoorNpcs[3]) {
      indoorNpcs[3].limbs.prop.visible = false;
      indoorNpcs[3].assignTask(2.6, -4.05, Math.PI, false, [[5.4, 0.0], [4.2, -1.45], [2.6, -2.2]]);
    }
  }
}
