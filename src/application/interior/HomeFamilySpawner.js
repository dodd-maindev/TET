import { SOFA_HEIGHT } from "../../domain/TeaRoom.js";
import { FamilyRoutineSchedule } from "../../domain/FamilyRoutineSchedule.js";
import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { Day22FamilyDialogue } from "../../domain/day22/Day22FamilyDialogue.js";

/**
 * Spawns Mom, Dad, Grandma, and Grandpa inside Character Home and choreographs a natural staggered welcome.
 */
export class HomeFamilySpawner {
  /** Spawns every family member naturally doing their evening Tet chores (not waiting at the door). */
  static spawn(interiorScene) {
    const [momTask] = FamilyRoutineSchedule.getRoutinesForRole("mom");
    const mom = new NpcCharacterAgent({ id: "mom-in", name: "Mẹ", role: "mom", propType: "ladle", homePos: [momTask.x, 0, momTask.z], greetPos: [1.42, 0, 2.30], avatar: "cozy-family", scene: interiorScene });
    mom.group.rotation.y = momTask.yaw;
    mom.currentChoreAnim = momTask.anim; mom.currentChoreLabel = momTask.label;

    const [grandmaTask] = FamilyRoutineSchedule.getRoutinesForRole("grandma");
    const grandma = new NpcCharacterAgent({ id: "grandma-in", avatar: "cozy-family", name: "Bà", role: "grandma", propType: "betel", homePos: [grandmaTask.x, 0, grandmaTask.z], greetPos: [-0.72, 0, 1.95], scene: interiorScene });
    grandma.sitAtTable(grandmaTask.x, grandmaTask.z, grandmaTask.yaw, grandmaTask.seatH);
    grandma.currentChoreAnim = grandmaTask.anim; grandma.currentChoreLabel = grandmaTask.label;

    const [grandpaTask] = FamilyRoutineSchedule.getRoutinesForRole("grandpa");
    const grandpa = new NpcCharacterAgent({ id: "grandpa-in", avatar: "cozy-family", name: "Ông", role: "grandpa", propType: "brush", homePos: [grandpaTask.x, 0, grandpaTask.z], greetPos: [-1.42, 0, 2.30], scene: interiorScene });
    grandpa.sitAtTable(grandpaTask.x, grandpaTask.z, grandpaTask.yaw, grandpaTask.seatH);
    grandpa.currentChoreAnim = grandpaTask.anim; grandpa.currentChoreLabel = grandpaTask.label;

    const dad = new NpcCharacterAgent({ id: "dad-in", name: "Bố", role: "dad", propType: "tool", homePos: [2.45, 0, -4.15], greetPos: [0.72, 0, 1.95], avatar: "cozy-family", scene: interiorScene });
    dad.group.rotation.y = Math.PI; dad.currentChoreAnim = "repair"; dad.currentChoreLabel = "đang kiểm tra đầu thu TV VTV3";
    return [mom, grandma, grandpa, dad];
  }

  /** Natural staggered reunion: Grandma notices first, stands up & calls everyone, then Grandpa/Dad/Mom walk over. */
  static playFirstWelcome(indoorNpcs, playerName, dialogue, onFinish = null) {
    const [mom, grandma, grandpa, dad] = indoorNpcs;
    setTimeout(() => {
      if (!indoorNpcs.every((n) => n?.group?.parent)) return;
      // 1. Grandma spots the player from the living-room sofa, stands up and walks out to greet first
      grandma?.assignTask(-0.72, 1.95, 0.29, false, [[1.12, grandma.group.position.z], [1.12, 0.95], [0.0, 1.25]]);
    }, 650);
    setTimeout(() => {
      if (!indoorNpcs.every((n) => n?.group?.parent)) return;
      // 2. Grandpa & Dad step forward to mirror the left/right inner & outer arc before Mom arrives
      grandpa?.assignTask(-1.42, 2.30, 0.59, false, [[-1.12, grandpa.group.position.z], [-1.12, 1.10]]);
      dad?.assignTask(0.72, 1.95, -0.29, false, [[2.55, -2.15], [2.55, 1.05]]);
    }, 1200);
    setTimeout(() => {
      if (!indoorNpcs.every((n) => n?.group?.parent)) return;
      // 3. Mom arrives from the kitchen onto the right outer arc as the reunion dialogue opens
      mom?.assignTask(1.42, 2.30, -0.59, false, [[5.45, -1.55], [4.20, 0.65], [2.60, 1.45]]);
      dialogue.startDialogue(Day22FamilyDialogue.getFirstEntryWelcome(playerName), () => {
        indoorNpcs.forEach((n) => n.setTalking(false));
        grandma?.setSpecialHint(true);
        onFinish?.();
      });
    }, 1850);
  }

  /** Sends Mom to bustle over to the sink with dirty dishes (golden "..." hint), and family to relax. */
  static assignPostDinnerTasks(indoorNpcs) {
    indoorNpcs[0]?.assignTask(9.95, -2.35, Math.PI / 2, false, [[8.35, 0.35], [9.45, -1.10]], 0.46, { label: "đang tất bật dọn bát đũa ra chậu rửa", anim: "wash", prop: "bowl" });
    indoorNpcs[0]?.setSpecialHint(true);
    indoorNpcs[1]?.assignTask(1.52, -1.25, -Math.PI / 2, true, [[9.65, 0.0], [5.4, 0.0], [4.2, -1.45], [2.55, -2.05], [1.05, -2.05], [1.05, -1.25]], SOFA_HEIGHT, { label: "đang ngồi nghỉ uống trà", anim: "sip", prop: "cup" });
    indoorNpcs[2]?.assignTask(-1.52, -1.25, Math.PI / 2, true, [[5.4, 1.2], [4.2, -1.45], [2.55, -2.15], [-1.05, -2.15], [-1.05, -1.25]], SOFA_HEIGHT, { label: "đang ngồi nghỉ uống trà", anim: "sip", prop: "cup" });
    indoorNpcs[3]?.assignTask(2.45, -3.55, Math.PI, false, [[5.4, 0.0], [4.2, -1.45], [2.45, -2.2]], 0.46, { label: "đang xem TẾT SUM VẦY trên VTV3", anim: "idle", prop: "none" });
  }
}
