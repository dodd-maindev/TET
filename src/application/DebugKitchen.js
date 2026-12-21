import { DebugIndoorJumpHelper } from "./DebugIndoorJumpHelper.js";
import { DebugQuickJumpHelper } from "./DebugQuickJumpHelper.js";
import { grave } from "../domain/day24/Cemetery.js";
import { day24 } from "../domain/day24/Day24.js";
import { day23State } from "../domain/day23/Day23StateService.js";
import { tetClockService } from "./TetClockAndFireworkService.js";

export function debugKitchen(ctx,night){
  const app=ctx.application;
  const setupState=()=>{
    day23State.marketCash=140000;
    day24.begin();day24.stage="gate";day24.neighbor();day24.stage="prep";
    if(night){day24.stage="boil";day24.countdown=true;day24.cakes=[true,true,true,true];}
    app.questManager.completeQuest(night?"d24-clock":"d24-offer");
    tetClockService.startNewDay(night?1170:600);
  };
  if(night)return DebugQuickJumpHelper.runDay23Jump(ctx,"Đêm 24","Canh nồi bánh chưng",()=>{
    setupState();
    const pc=app.playerController;
    pc.vrm.scene.position.set(2.3,.1,-3.35);pc.cameraRig.setMode("third",pc.vrm.scene);pc.cameraRig.yaw=0;
  }).then(()=>app.setAtmosphere(true));
  return DebugIndoorJumpHelper.enterHomeChapter(ctx,{title:"Sáng 24",subtitle:"Gói bánh tại nhà",isNight:false,
    setupState,afterEnter:pc=>{pc.vrm.scene.position.set(6.86,0,3.1);pc.cameraRig.yaw=0;}
  });
}

/** Jumps directly in front of the Day 24 family grave at the flower & incense offering stage. */
export function debugGrave(ctx){
  const app=ctx.application;
  return DebugQuickJumpHelper.runDay23Jump(ctx,"🕯️ [DEBUG] 24 · Ra thẳng Mộ · Thắp hương","Sáng 24 Tháng Chạp · Đứng trước mộ sẵn sàng dâng hoa & thắp hương",()=>{
    day23State.marketCash=140000;
    day24.begin();day24.stage="gate";day24.neighbor();day24.stage="offer";
    app.questManager?.completeQuest("d24-clear");
    tetClockService.startNewDay(555);
    const pc=app.playerController;
    if(!pc?.vrm)return;
    pc.isIndoor=false;pc.posture="stand";pc.cameraLockedByActivity=false;
    pc.vrm.scene.position.set(grave.x,0,grave.z);pc.vrm.scene.rotation.set(0,Math.PI,0);
    pc.cameraRig?.setMode("third",pc.vrm.scene);
    if(pc.cameraRig){pc.cameraRig.yaw=0;pc.cameraRig.pitch=-0.14;}
  });
}
