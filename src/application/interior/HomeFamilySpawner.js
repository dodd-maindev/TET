import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { Day22FamilyDialogue } from "../../domain/Day22FamilyDialogue.js";

/**
 * Spawns Mom, Dad, Grandma, and Grandpa inside Character Home and schedules natural evening chores.
 */
export class HomeFamilySpawner {
  /** Spawns Mom & Dad (kitchen) and Grandma & Grandpa (living room) inside the house. */
  static spawn(interiorScene) {
    const mom = new NpcCharacterAgent({ id: "mom-in", name: "Mẹ", role: "mom", propType: "ladle", homePos: [7.5, 0, -4.7], greetPos: [1.8, 0, 1.6], optionalVrmUrl: "/models/npc_mom.vrm", scene: interiorScene });
    const grandma = new NpcCharacterAgent({ id: "grandma-in", name: "Bà", role: "grandma", propType: "none", homePos: [1.68, 0, -0.15], greetPos: [0.75, 0, 1.0], scene: interiorScene });
    const grandpa = new NpcCharacterAgent({ id: "grandpa-in", name: "Ông", role: "grandpa", propType: "none", homePos: [1.68, 0, -1.05], greetPos: [-0.75, 0, 1.0], scene: interiorScene });
    const dad = new NpcCharacterAgent({ id: "dad-in", name: "Bố", role: "dad", propType: "plate", homePos: [6.2, 0, -4.7], greetPos: [-1.8, 0, 1.6], optionalVrmUrl: "/models/npc_dad.vrm", scene: interiorScene });
    return [mom, grandma, grandpa, dad];
  }

  /** Greets the player on first entry, then sends everyone to realistic pre-dinner tasks (no endless waving). */
  static playFirstWelcome(indoorNpcs, playerName, dialogue) {
    indoorNpcs.forEach((n) => n.triggerReunionGreeting());
    setTimeout(() => {
      indoorNpcs.forEach((n) => n.setTalking(true));
      dialogue.startDialogue(Day22FamilyDialogue.getFirstEntryWelcome(playerName), () => {
        indoorNpcs.forEach((n) => n.setTalking(false));
        indoorNpcs[0]?.assignTask(7.5, -4.75, Math.PI, false);       // Me stirs soup pot at stove
        indoorNpcs[1]?.assignTask(1.15, -3.15, Math.PI, false);      // Ba tidies Tet fruit tray near altar
        indoorNpcs[2]?.assignTask(-1.15, -3.15, Math.PI, false);     // Ong tends incense near altar
        indoorNpcs[3]?.assignTask(6.2, -4.75, Math.PI, false);       // Bo arranges bowls at counter
      });
    }, 950);
  }

  /** Sends each family member to natural 21:00 post-dinner evening activities after the meal. */
  static assignPostDinnerTasks(indoorNpcs) {
    indoorNpcs[0]?.assignTask(9.1, -4.75, Math.PI, false);       // Me tidies kitchen counter & dishes
    indoorNpcs[1]?.assignTask(1.68, -1.25, -Math.PI / 2, true);  // Ba sits at upper end of right sofa
    indoorNpcs[2]?.assignTask(-1.68, -1.25, Math.PI / 2, true);  // Ong sits at upper end of left sofa
    if (indoorNpcs[3]) {
      indoorNpcs[3].limbs.prop.visible = false;
      indoorNpcs[3].assignTask(2.6, -4.05, Math.PI, false);      // Bo checks Tet TV / ancestral altar area
    }
  }
}
