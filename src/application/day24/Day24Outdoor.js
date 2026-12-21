import { GraveVisit } from "./GraveVisit.js";
import { readDialogue } from "../../domain/dialogue/scene.js";
import { seatParents } from "./WatchFamily.js";
import { startWorldTask } from "./WorldActivity.js";
import { Listen,ScatterGrain } from "./YardTasks.js";
import { hearth,fireX,fireZ } from "./Hearth.js";
import { startWatch } from "./NightWatch.js";
import { NpcCharacterAgent } from "../npc/NpcCharacterAgent.js";
import { DynamicBodyCollisionResolver } from "../DynamicBodyCollisionResolver.js";
import { day24 } from "../../domain/day24/Day24.js";
import { wrapping, neighborLines } from "../../domain/day24/Lines24.js";
import { tetClockService as clock } from "../TetClockAndFireworkService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { GoosePatrol, distance, gate } from "./GoosePatrol.js";
import { motorbike } from "./Day24Props.js";
export class Day24Outdoor {
  constructor(manager){
    const {scene,playerCtrl,dialogue,questManager,day23}=manager;
    Object.assign(this,{scene,playerCtrl,dialogue,questManager});
    this.play=manager.startWorldTask??startWorldTask;
    this.loadingScreen=manager.loadingScreen;const collision=playerCtrl.collisionSystem;
    day23?.marketCrowd?.setCrowdVisible(false);
    const previous=[...manager.npcs,...Object.values(day23?.npcs??{}),day23?.momCompanion?.mom,day23?.dadCompanion?.dad];
    for(const n of previous) if(n) n.group.visible=false;
    const spawn=(id,name,role,cozyModel,x,z,propType="none")=>{
      const pos=[x,collision.getGroundHeight(x,z),z];
      const n=new NpcCharacterAgent({id,name,role,cozyModel,avatar:"cozy-family",scene,homePos:pos,greetPos:pos,propType});
      n.entity.domain="outdoor"; n.entity.attachPhysics(collision.physicsWorld);
      return n;
    };
    this.spawn=spawn;
    this.neighbor=spawn("neighbor24","Bác Hàng Xóm","grandpa","neighbor",25,16.5,"broom");
    this.neighbor.currentChoreAnim="sweep";
    this.uncle=spawn("thinh","Bác Cả","dad","bac_ca",-1.76,-6.18);
    this.scholar=spawn("scholar24","Ông Đồ","grandpa","grandpa",-1.17,-2.37,"paper");
    this.dealer=spawn("dealer","Lái buôn","dad","lai_buon",1.35,-1.65,"paper");
    this.npcs=[this.neighbor,this.uncle,this.scholar,this.dealer];
    this.uncle.group.rotation.y=.73;
    this.dealer.group.rotation.y=Math.PI;
    this.goose=new GoosePatrol(scene,collision);
    this.grave=new GraveVisit(this);
    this.fire=hearth(scene,collision.physicsWorld);
    this.updateCast();
    dialogue.onSpeakerChange(s=>this.npcs.forEach(n=>n.setTalking(n.group.visible && n.name===s)));
  }
  skipTime(vi,en,advance){
    const change=()=>{advance();this.updateCast();};
    if(!this.loadingScreen) return change();
    return this.loadingScreen.runTransition(i18n.pick(vi,en),i18n.pick("24 Tháng Chạp","24th Lunar December"),change);
  }
  updateCast(dt=0){
    this.grave.sync(dt);
    const dusk=["visit","porch"].includes(day24.stage);
    if(dusk && !this.bike) this.bike=motorbike(this.scene,this.playerCtrl.collisionSystem);
    this.uncle.group.visible=this.scholar.group.visible=dusk;
    if(!dusk && this.bike){this.bike.userData.entity.dispose();this.bike.removeFromParent();this.bike=null;}
    if(day24.stage==="boil" && !this.family)this.family=seatParents(this,this.spawn);
    this.dealer.group.visible=day24.stage==="porch";
    this.neighbor.setSpecialHint(day24.stage==="gate");
    this.uncle.setSpecialHint(day24.stage==="visit");
  }
  update(dt,p){
    this.updateCast(dt);
    const ctrl=this.playerCtrl;
    for(const npc of this.npcs) if(npc.group.visible && (npc.state==="walking_task" || distance(npc.group.position,p)<35)) npc.update(dt,p);
    DynamicBodyCollisionResolver.resolvePlayerAgainstNpcs(ctrl.vrm.scene.position,ctrl.velocity,this.npcs,.72,ctrl);
    if(this.dialogue.isOpen || ctrl.worldTask) return;
    this.goose.update(dt,p);
    this.goose.separate(ctrl);
    this.action=null;
    const near=(npc,r)=>distance(p,npc.group.position)<r;
    const prompt=(vi,en,fn)=>{this.action=fn;this.dialogue.setPrompt(i18n.pick(vi,en));};
    if(day24.stage==="boil" && Math.hypot(p.x-fireX,p.z-fireZ)<2.5)
      return prompt("Canh nồi bánh đến sáng","Watch the pot overnight",()=>startWatch(this));
    if(ctrl.posture!=="stand") return prompt("Đứng dậy","Stand up",()=>ctrl.standUp());
    if(this.grave.prompt(p,prompt))return;
    if(day24.stage==="gate" && this.goose.chase && !this.goose.feed)
      return prompt("Ném thóc đánh lạc hướng ngỗng","Scatter grain",()=>this.play(ctrl,new ScatterGrain(this.goose,ctrl),()=>this.goose.scatter()));
    if(day24.stage==="gate" && this.goose.feed && distance(p,gate)<1.45)
      return prompt("Nhìn qua khe cổng","Peek through the gate",()=>this.dialogue.startDialogue(readDialogue("24.peek"),()=>{}));
    if(day24.stage==="gate" && this.goose.started && near(this.neighbor,2.75)) return prompt("Hỏi bác cầm chổi","Talk to the neighbor",()=>this.talkNeighbor());
    if(day24.stage==="visit" && near(this.uncle,2.2)) return prompt("Mời Bác Cả xem mẻ bánh","Show Uncle the cakes",()=>this.visit());
    if(day24.stage==="done" && Math.hypot(p.x-2.25,p.z+3.22)<1.6) return prompt("Ngồi ghế cạnh bếp lửa","Sit by the hearth",()=>ctrl.setPosture("sit",[2.25,0.1,-3.22],Math.PI,[2.0,2.5,-3.45,-2.99]));
    if(day24.stage==="porch" && Math.hypot(p.x,p.z+3)<4.1){
      return prompt("Ghé sát cửa nghe chuyện","Listen through the door",()=>this.play(ctrl,new Listen(this.dealer,this.dialogue),()=>this.skipTime("Tối đến","Nightfall",()=>{day24.overhear();clock.advanceTo(19*60);this.questManager.completeQuest("d24-porch");})));
    }
    this.dialogue.setPrompt(null);
  }
  talkNeighbor(){
    this.dialogue.startDialogue(neighborLines(day24.lostSlipper),()=>{this.goose.chase=0;day24.neighbor();clock.advanceTo(8*60);this.questManager.completeQuest("d24-goose");});
  }
  visit(){
    const pick={square:day24.cakes.filter(Boolean).length>=3};
    this.dialogue.startDialogue(wrapping(this.playerCtrl.playerName||"Con",pick),()=>this.skipTime("Chiều muộn","Late afternoon",()=>{
      day24.wrap(pick.square,pick.answer);clock.advanceTo(17*60+20);
      this.questManager.completeQuest("d24-visit");
    }));
  }
}
