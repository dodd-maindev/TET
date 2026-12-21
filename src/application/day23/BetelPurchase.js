import { startWorldTask } from "../day24/WorldActivity.js";
import { BetelTray } from "./MarketHandwork.js";
import { day23State as state } from "../../domain/day23/Day23StateService.js";
import { Day23SideQuestDialogues } from "../../domain/day23/Day23SideQuestDialogues.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

export function buyBetel({playerCtrl,npcs,dialogue,hud},name){
  if(state.hasGrandmaFlower)return;
  const notify=msg=>{hud.show(msg,100);setTimeout(()=>hud.hide(),2400);};
  if(state.marketCash<30000)return notify(i18n.pick("Cần 30.000đ để mua cơi trầu.","The tray costs 30,000₫."));
  playerCtrl.animState?.triggerBow();
  npcs.cuThem.setTalking(true);
  dialogue.startDialogue(Day23SideQuestDialogues.getCuThemLines(name),()=>{
    npcs.cuThem.setTalking(false);
    startWorldTask(playerCtrl,new BetelTray(playerCtrl.cameraRig.environment.scene,playerCtrl),()=>{
      if(state.hasGrandmaFlower || state.marketCash<30000)return;
      state.hasGrandmaFlower=true;state.marketCash-=30000;state.emit();
      npcs.cuThem.setSpecialHint(false);
      notify(i18n.pick("Đã gửi Cụ Thêm 30.000đ. Mang cơi trầu về biếu Bà nhé!","Paid 30,000₫. Take the tray home to Grandma!"));
    });
  });
}
