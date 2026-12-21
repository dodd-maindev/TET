import { readDialogue } from "../dialogue/scene.js";

export class Day23SideQuestDialogues {
  static getCuThemLines(name){ return readDialogue("23.betel",{player:name}); }
  static getGrandmaGiftReaction(name){ return readDialogue("23.giveBetel",{player:name}); }
  static getBoatmanEarlyChatLines(name){ return readDialogue("23.boatEarly",{player:name}); }
  static getBoatmanStoryLines(name,choose){ return readDialogue("23.boat",{player:name},choose); }
  static getBoatmanCleanRiverLines(name){ return readDialogue("23.riverClean",{player:name}); }
  static getKidPinwheelLines(name){ return readDialogue("23.returnToy",{player:name}); }
  static getPhotographerIntroLines(name,spotVi,spotEn,choose,hour=9){ return readDialogue("23.photo",{player:name,spotVi,spotEn,light:hour<11?"Nắng sớm":hour<17?"Nắng chiều":"Ánh đèn lồng",lightEn:hour<11?"Morning light":hour<17?"Afternoon light":"Lantern light"},choose); }
  static getEscortInviteLines(name,npc){ return readDialogue("23.escort",{player:name,npc,self:["Ông","Bà"].includes(npc)?"cháu":"con"}); }
  static getPhotographerPrintChoiceLines(name,choose,isDad=false){ return readDialogue(isDad?"23.printDad":"23.printMom",{player:name},choose); }
  static getPhotographerOutroLines(name,count){ return readDialogue(count>=3?"23.albumFull":"23.album",{player:name}); }
}
