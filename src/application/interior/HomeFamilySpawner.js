import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { Day22FamilyDialogue } from "../../domain/day22/Day22FamilyDialogue.js";

/**
 * Spawns Mom, Dad, Grandma, and Grandpa inside Character Home and choreographs a natural staggered welcome.
 */
export class HomeFamilySpawner {
  /** Spawns every family member naturally doing their evening Tet chores (not waiting at the door). */
  static spawn(interiorScene) {
    const mom = new NpcCharacterAgent({ id: "mom-in", name: "Mẹ", role: "mom", propType: "ladle", homePos: [7.34, 0, -4.82], greetPos: [1.62, 0, 2.10], optionalVrmUrl: "/models/npc_mom.vrm", scene: interiorScene });
    mom.group.rotation.y = Math.PI; mom.currentChoreAnim = "stir"; mom.currentChoreLabel = "đang khuấy nồi canh măng bếp gas";

    const grandma = new NpcCharacterAgent({ id: "grandma-in", name: "Bà", role: "grandma", propType: "betel", homePos: [1.52, 0, -1.18], greetPos: [-0.92, 0, 1.55], scene: interiorScene });
    grandma.sitAtTable(1.52, -1.18, -Math.PI / 2, 0.56); grandma.currentChoreAnim = "betel"; grandma.currentChoreLabel = "đang ngồi têm trầu cánh phượng";

    const grandpa = new NpcCharacterAgent({ id: "grandpa-in", name: "Ông", role: "grandpa", propType: "brush", homePos: [-1.52, 0, -1.18], greetPos: [-1.65, 0, 2.10], scene: interiorScene });
    grandpa.sitAtTable(-1.52, -1.18, Math.PI / 2, 0.56); grandpa.currentChoreAnim = "write"; grandpa.currentChoreLabel = "đang viết câu đối chữ Nho";

    const dad = new NpcCharacterAgent({ id: "dad-in", name: "Bố", role: "dad", propType: "tool", homePos: [2.45, 0, -4.15], greetPos: [0.95, 0, 1.55], optionalVrmUrl: "/models/npc_dad.vrm", scene: interiorScene });
    dad.group.rotation.y = Math.PI; dad.currentChoreAnim = "repair"; dad.currentChoreLabel = "đang kiểm tra đầu thu TV VTV3";
    return [mom, grandma, grandpa, dad];
  }

  /** Natural staggered reunion: Grandma notices first, stands up & calls everyone, then Grandpa/Dad/Mom walk over. */
  static playFirstWelcome(indoorNpcs, playerName, dialogue, onFinish = null) {
    const [mom, grandma, grandpa, dad] = indoorNpcs;
    setTimeout(() => {
      // 1. Grandma spots the player from the living-room sofa, stands up and walks out to greet first
      grandma?.assignTask(-0.92, 1.65, 0.25, false, [[1.12, -1.18], [1.12, 0.95], [0.0, 1.25]]);
    }, 650);
    setTimeout(() => {
      // 2. Grandma calls out excitedly -> Grandpa, Dad, and Mom hear her and walk over from their chores!
      grandpa?.assignTask(-1.65, 2.10, 0.45, false, [[-1.12, -1.18], [-1.12, 1.10]]);
      dad?.assignTask(0.95, 1.60, -0.35, false, [[2.55, -2.15], [2.55, 1.05]]);
      mom?.assignTask(1.62, 2.10, -0.50, false, [[5.45, -1.55], [4.20, 0.65], [2.60, 1.45]]);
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
    indoorNpcs[1]?.assignTask(1.52, -1.25, -Math.PI / 2, true, [[9.65, 0.0], [5.4, 0.0], [4.2, -1.45], [2.55, -2.05], [1.05, -2.05], [1.05, -1.25]], 0.56, { label: "đang ngồi nghỉ uống trà", anim: "sip", prop: "cup" });
    indoorNpcs[2]?.assignTask(-1.52, -1.25, Math.PI / 2, true, [[5.4, 1.2], [4.2, -1.45], [2.55, -2.15], [-1.05, -2.15], [-1.05, -1.25]], 0.56, { label: "đang ngồi nghỉ uống trà", anim: "sip", prop: "cup" });
    indoorNpcs[3]?.assignTask(2.45, -3.55, Math.PI, false, [[5.4, 0.0], [4.2, -1.45], [2.45, -2.2]], 0.46, { label: "đang xem TẾT SUM VẦY trên VTV3", anim: "idle", prop: "none" });
  }
}
