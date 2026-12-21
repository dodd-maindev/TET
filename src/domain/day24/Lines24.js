import { readDialogue } from "../dialogue/scene.js";

export function wrapping(player,pick){
  return [
    ...readDialogue("24.visit"),
    ...readDialogue(pick.square?"24.square":"24.loose"),
    ...readDialogue("24.work",{player},answer=>pick.answer=answer),
  ];
}
export function neighborLines(lostSlipper){
  return [...readDialogue(lostSlipper?"24.slipper":"24.goose"),...readDialogue("24.neighbor")];
}
export const porchLines=readDialogue("24.porch");
export const bikeLines=readDialogue("24.byBike");
