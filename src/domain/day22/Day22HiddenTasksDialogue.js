import { readDialogue } from "../dialogue/scene.js";

export class Day22HiddenTasksDialogue {
  static getNeighborLines(name){ return readDialogue("22.neighbor",{player:name}); }
  static getGrandmaHeartLines(name){ return readDialogue("22.grandmaHeart",{player:name}); }
  static getMomClearDishesLines(name){ return readDialogue("22.clearTable",{player:name}); }
  static getMomClearDoneLines(name){ return readDialogue("22.dishesDone",{player:name}); }
}
