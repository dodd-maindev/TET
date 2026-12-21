import { readDialogue } from "../dialogue/scene.js";

function topic(role,stage,heardClock,missingClue){
  if(stage==="flowers")return "pack";
  if(["find","arriving","clear","offer"].includes(stage))return "graveReminder";
  if(role==="grandma"){
    if(stage==="boil")return heardClock?"potatoes":"memory";
    if(stage==="done")return "press";
    if(stage==="clock")return "clock";
    if(missingClue)return "clue";
    return stage==="gate"?"grain":"corner";
  }
  if(stage==="done")return "tired";
  if(stage==="clock" || stage==="boil"){
    return {grandpa:"chime",dad:"coat",mom:"red"}[role];
  }
  if(["visit","porch"].includes(stage))return role==="grandpa"?"guestGrandpa":"guest";
  return {grandpa:"taste",dad:"night",mom:"cook"}[role];
}

export function homeBanter(npc,stage,heardClock,missingClue){
  return readDialogue("24."+topic(npc.role,stage,heardClock,missingClue),{npc:npc.name});
}
