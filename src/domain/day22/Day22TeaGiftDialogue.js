import { readDialogue } from "../dialogue/scene.js";

export class Day22TeaGiftDialogue {
  static getTeaIntroLines(name){ return readDialogue("22.tea",{player:name}); }
  static getGrandpaGiftLines(name){ return readDialogue("22.giftGrandpa",{player:name}); }
  static getGrandmaGiftLines(name){ return readDialogue("22.giftGrandma",{player:name}); }
  static getClosingIncenseReminder(name){ return readDialogue("22.incense",{player:name}); }
}
