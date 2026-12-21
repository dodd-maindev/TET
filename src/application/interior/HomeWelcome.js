import { Day22FamilyDialogue } from "../../domain/day22/Day22FamilyDialogue.js";

const ELDER_MARKS = [["grandma", .78, 2.10], ["grandpa", -.78, 2.10]];
const PARENT_MARKS = [["dad", -1.85, 1.95], ["mom", 1.85, 1.95]];

/** Gives the elders a clear route into the foreground before the parents join them. */
export class HomeWelcome {
  constructor(family, player, dialogue, onFinish) {
    this.family = family;
    this.player = player;
    this.dialogue = dialogue;
    this.onFinish = onFinish;
    this.elapsed = 0;
    this.waiting = this.walkToMarks(ELDER_MARKS);
  }

  walkToMarks(marks) {
    return marks.map(([role, x, z]) => {
      const npc = this.family.find((member) => member.role === role);
      const p = this.player.vrm.scene.position;
      const yaw = Math.atan2(p.x - x, p.z - z);
      npc.endConversation();
      npc.assignTask(x, z, yaw);
      return { npc, x, z, yaw };
    });
  }

  update(dt) {
    if (this.opened) return;
    this.elapsed += dt;
    const ready = this.waiting.every(({ npc, x, z, yaw }) => {
      const p = npc.group.position;
      const angle = npc.group.rotation.y - yaw;
      return npc.state !== "walking_task" && Math.hypot(p.x - x, p.z - z) < .08
        && Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) < .12;
    });
    if (!ready && this.elapsed < 6) return;
    this.walkToMarks(PARENT_MARKS);
    this.opened = true;
    this.dialogue.startDialogue(Day22FamilyDialogue.getFirstEntryWelcome(this.player.playerName), () => {
      this.family.forEach((npc) => npc.endConversation());
      this.family.find((npc) => npc.role === "grandma")?.setSpecialHint(true);
      this.onFinish();
    });
  }
}
