import { day24 } from "../../domain/day24/Day24.js";
import { day23State } from "../../domain/day23/Day23StateService.js";
import { readDialogue } from "../../domain/dialogue/scene.js";
import { tetClockService as clock } from "../TetClockAndFireworkService.js";
export function finish(dialogue,quests){
    const lines=readDialogue("24.tick");
    if(day23State.marketCash>=40000 && !day24.bought){
      lines.push(...readDialogue("24.sparkler",{},action=>{
        if(action!=="buy" || day24.bought || day23State.marketCash<40000)return;
        day23State.marketCash-=40000;day24.bought=true;
        clock.ownedFireworks.set("sparkler",(clock.ownedFireworks.get("sparkler")??0)+1);
      }));
    }
    dialogue.startDialogue([...lines,...readDialogue("24.hearth")],()=>{day24.stage="boil";clock.advanceTo(19*60+30);quests.completeQuest("d24-clock");});
  }
