import { readDialogue } from "../dialogue/scene.js";

export class OngDoRiddleCatalog {
  static getWordChoiceLine(name,choose){ return readDialogue("23.word",{player:name},choose); }
  static getRiddles(player){ return readDialogue("23.riddles",{player}); }
}
