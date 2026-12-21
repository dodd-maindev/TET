import {day24} from "../../domain/day24/Day24.js";
import {entrance,grave} from "../../domain/day24/Cemetery.js";
import {readDialogue} from "../../domain/dialogue/scene.js";
import {tetClockService as clock} from "../TetClockAndFireworkService.js";

export function inspectStone(site,pos,prompt){
  const stone=site.stones.find(o=>Math.abs(pos.x-o.position.x)<1.12 &&
    pos.z>o.position.z+1 && pos.z<o.position.z+2.75);
  if(!stone)return false;
  const {yard,dad}=site;
  prompt("Xem hoa văn trên bia","Examine the carving",()=>{
    yard.action=null;
    const id=["24.found","24.lotus","24.bamboo","24.unbroken"][stone.userData.motif];
    yard.dialogue.startDialogue(readDialogue(id),()=>{
      if(stone!==site.root || day24.stage!=="find")return;
      day24.stage="arriving";
      dad.group.position.set(entrance.x,0,entrance.z+2.2);
      dad.group.rotation.y=Math.PI;
      dad.assignTask(grave.x+1.55,grave.z,-Math.PI/2,false,[[entrance.x,grave.z]]);
      site.sync();
    });
  });
  return true;
}

export function greetAtGrave(site,player){
  const {dad,yard}=site;
  if(dad.state==="walking_task" || yard.dialogue.isOpen || yard.playerCtrl.worldTask)return;
  if(!player || player.distanceTo(dad.group.position)>3.4)return;
  day24.stage="clear";clock.advanceTo(510);
  yard.questManager.completeQuest("d24-find");
  dad.beginConversation();
  yard.dialogue.startDialogue(readDialogue("24.praise"),()=>dad.endConversation());
}
