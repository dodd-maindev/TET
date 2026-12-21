import { readDialogue } from "../../domain/dialogue/scene.js";
import { kitchenLines } from "../../domain/day24/FamilyLines.js";
import { finish } from "./ClockDialogue.js";
import { startWorldTask } from "./WorldActivity.js";
import { Prep } from "./KitchenTasks.js";
import { WashLeaves } from "./WashLeaves.js";
import { WrapCakes } from "./WrapCakes.js";
import { kitchen } from "./KitchenModel.js";
import { ClockVisit } from "./ClockVisit.js";
const jobs={prep:[Prep,"wash",660],wash:[WashLeaves,"cake",780],cake:[WrapCakes,"visit",1020]};
import { sofaSpot } from "../../domain/TeaRoom.js";
import { day24 } from "../../domain/day24/Day24.js";
import { storyState } from "../../domain/StoryState.js";
import { homeBanter } from "../../domain/day24/HomeBanter.js";
import { pendulum } from "./Day24Props.js";
import { tetClockService as clock } from "../TetClockAndFireworkService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
export class Day24Home {
  constructor(house){
    const {interiorScene,indoorNpcs,roomRefs,interiorCollision}=house;
    this.scene=interiorScene;
    this.bob=pendulum(interiorScene,interiorCollision.physicsWorld);
    this.elapsed=0;
    const props=house.interactions.day23Indoor.props;
    if(props?.root.parent===interiorScene){props.breakfast.visible=false;props.momDongBundle.visible=false;}
    this.table=kitchen(interiorScene,day24.cakes.length);
    this.table.root.visible=!day24.countdown && day24.stage!=="visit";
    this.grandma=indoorNpcs.find(n=>n.role==="grandma");
    this.house=house;
    roomRefs.feastItems.forEach(f=>f.visible=false);
    roomRefs.mainLight.intensity=day24.countdown?15:20;
    for(const n of indoorNpcs){
      n.setSpecialHint(false);n.lockRoutine=false;
      n.group.visible=!(n.role==="dad" && ["find","arriving","clear","offer"].includes(day24.stage));
    }
    const mom=indoorNpcs.find(n=>n.role==="mom");
    if(mom && !day24.countdown){
      mom.lockRoutine=true;
      mom.assignTask(8.15,.78,0,true,[],.46,{anim:"arrange",prop:"none",label:"đang chuẩn bị gói bánh"});
    }
    this.grandma.lockRoutine=true;
    house.routines.enable(indoorNpcs);
    if(day24.countdown) this.grandma.assignTask(-3.08,3.22,-2.28,false,[],.46,{anim:"idle",prop:"none",label:"đứng cạnh đồng hồ"});
    else this.grandma.assignTask(-3.18,2.57,-Math.PI/2,false,[],.46,{anim:"wipe",prop:"cloth",workHeight:1.18,label:"đang lau đồng hồ"});
    this.grandma.setSpecialHint(!["flowers","find","arriving","clear","offer"].includes(day24.stage) && !day24.countdown && !storyState.clues.has("C03"));
  }
  update(dt,p){
    const {npcManager:{dialogue},playerController:ctrl,questManager}=this.house;
    this.elapsed+=dt;
    if(this.table) this.table.root.visible=!day24.countdown && day24.stage!=="visit";
    this.bob.rotation.x=day24.stage==="clock"?0:.18*Math.sin(this.elapsed*Math.PI);
    this.action=null;const {interactions,indoorNpcs,camera,roomRefs}=this.house;
    const ambient=interactions.ambient;
    interactions.syncCursor(ctrl, Boolean(dialogue.isOpen || ctrl.cameraLockedByActivity || ambient.isBusy()));
    if(ambient.isBusy()){ambient.update(dt,camera);return;}
    if(dialogue.isOpen) return;
    if(day24.active && day24.stage==="flowers" && !day24.directionsHeard && ctrl.posture==="stand"){
      day24.directionsHeard=true;return dialogue.startDialogue(readDialogue("24.directions"),()=>{});
    }
    const g=this.grandma.group.position;
    if(jobs[day24.stage] && Math.hypot(p.x-7.7,p.z-1.8)<2.45){
      const stage=day24.stage,[Task,next,minute]=jobs[stage];
      dialogue.setPrompt(questManager.getActiveQuest()?.title);
      this.action=()=>(this.house.startWorldTask??startWorldTask)(ctrl,new Task(this.table,day24),()=>{
        day24.stage=next;clock.advanceTo(minute);
        if(stage==="prep")questManager.completeQuest("d24-prep");
        if(stage==="wash")questManager.completeQuest("d24-wash");
        if(stage==="cake")questManager.completeQuest("d24-cake");
        dialogue.startDialogue(kitchenLines[stage],()=>{});
      });
    } else if(ctrl.posture!=="stand"){
      this.action=()=>ctrl.standUp();
      dialogue.setPrompt(i18n.pick("Đứng dậy","Stand up"));
    } else if(day24.stage==="clock" && Math.hypot(p.x+3.78,p.z-2.57)<2.15){
      dialogue.setPrompt(i18n.pick("Khởi động quả lắc","Start the pendulum"));
      this.action=()=>(this.house.startWorldTask??startWorldTask)(ctrl,new ClockVisit(this.bob),()=>finish(dialogue,questManager));
    } else {
      const dist=q=>Math.hypot(p.x-q.x,p.z-q.z);
      const npc=dist(g)<(day24.countdown?1.5:1.95)?this.grandma:indoorNpcs.find(n=>n.group.visible && dist(n.group.position)<1.5);
      if(npc){
        dialogue.setPrompt(i18n.pick("Trò chuyện với ","Talk to ")+npc.name);
        this.action=()=>{
          npc.beginConversation();
          const stage=day24.stage;
          const clue=!["flowers","find","arriving","clear","offer"].includes(stage) && npc===this.grandma && !day24.countdown && !storyState.clues.has("C03");
          dialogue.startDialogue(homeBanter(npc,stage,this.heardClock,clue),()=>{
            if(clue){storyState.clues.add("C03");npc.setSpecialHint(false);}
            if(npc===this.grandma && stage==="boil")this.heardClock=true;
            npc.endConversation();
          });
        };
        return;
      }
      const spot=ambient.getAmbientSpots(roomRefs).map(s=>sofaSpot(s,indoorNpcs,p.z))
        .filter(s=>s && dist(s)<s.r).sort((a,b)=>dist(a)-dist(b))[0];
      dialogue.setPrompt(spot?.label??null);
      if(spot) this.action=()=>ambient.handleInteract(spot,{interiorScene:this.scene,camera,playerCtrl:ctrl,roomRefs,hud:interactions.hud});
    }
  }
}
