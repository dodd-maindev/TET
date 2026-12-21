import { readDialogue } from "../dialogue/scene.js";

export class ReunionDialogueScript {
  static buildFirstReunion(name){ return readDialogue("22.gate",{player:name}); }
  static buildCasualChat(speaker,name){ return readDialogue(speaker==="Bố"?"22.gateDad":"22.gateMom",{player:name}); }
}
