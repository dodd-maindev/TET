import { Day23EveningDialogues } from "./Day23EveningDialogues.js";
import { readDialogue } from "../dialogue/scene.js";

export class Day23StoryDialogues {
  static getMorningBreakfastLines(name){ return readDialogue("23.breakfast",{player:name}); }
  static getMomMarketGateReminder(name){ return readDialogue("23.market",{player:name}); }
  static getWishDialogue(name,choose){ return readDialogue("23.wish",{player:name},choose); }
  static getBambooPickedLines(name){ return readDialogue("23.bamboo",{player:name}); }
  static getGrandpaSunsetStory(name,key){ return Day23EveningDialogues.getGrandpaSunsetStory(name,key); }
}
