import { readDialogue } from "../dialogue/scene.js";

export class Day22FamilyDialogue {
  static getFirstEntryWelcome(name){ return readDialogue("22.welcome",{player:name}); }
  static getMomDialogue(washed,name){ return readDialogue(washed?"22.afterWash":"22.beforeWash",{player:name}); }
  static getDadDialogue(name){ return readDialogue("22.dad",{player:name}); }
  static getGrandmaDialogue(name){ return readDialogue("22.grandma",{player:name}); }
  static getGrandpaDialogue(name){ return readDialogue("22.grandpa",{player:name}); }
}
