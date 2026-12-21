import { readDialogue } from "../dialogue/scene.js";

export class Day23CompanionDialogues {
  static getKidPinwheelCryLines(name){ return readDialogue("23.lost",{player:name}); }
  static getKidPinwheelReminderLines(name){ return readDialogue("23.search",{player:name}); }
  static getDadBambooHomeLines(name){ return readDialogue("23.grove",{player:name}); }
  static getDadPondPhotoInviteLines(name,choose){ return readDialogue("23.pond",{player:name},choose); }
  static getDadCallFamilyForCayNeuLines(name){ return readDialogue("23.invite",{player:name}); }
  static getCallFamilyInsideLines(name){ return readDialogue("23.call",{player:name}); }
  static getDadCayNeuPhotoOutroLines(name){ return readDialogue("23.familyPhoto",{player:name}); }
  static getCayNeuFamilyPrintChoiceLines(name,choose){ return readDialogue("23.familyPrint",{player:name},choose); }
  static getDadBambooWaitLines(name){ return readDialogue("23.carry",{player:name}); }
}
