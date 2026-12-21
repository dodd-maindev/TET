import { readDialogue } from "../dialogue/scene.js";
export class Day23CayNeuLegendDialogues {
  static getLegendLines(player,wishKey){
    const end=["wish_health","wish_peace","wish_harmony"].includes(wishKey)?wishKey:"noWish";
    return [...readDialogue("23.legend",{player}),...readDialogue("23."+end),...readDialogue("23.goodNight",{player})];
  }
}
