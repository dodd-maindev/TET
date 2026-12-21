import {dadReturnPath} from "../../domain/day24/Cemetery.js";
import {smoulder} from "./IncenseFire.js";
import {inspectStone,greetAtGrave} from "./GraveSearch.js";
import {carryBasket,offeringTable,PackBasket} from "./OfferingBasket.js";
import {day24} from "../../domain/day24/Day24.js";
import {readDialogue} from "../../domain/dialogue/scene.js";
import {tetClockService as clock} from "../TetClockAndFireworkService.js";
import {graveModel} from "./GraveModel.js";
import {GraveTask} from "./GraveTasks.js";

const steps={
  flowers:["gate",465,"Soạn làn đi tảo mộ","Pack the basket"],
  clear:["offer",555,"Cùng Bố dọn mộ","Tend the grave with Dad"],
  offer:["prep",600,"Dâng hoa và thắp hương","Offer flowers and incense"]
};

export class GraveVisit {
  constructor(yard){
    this.yard=yard;
    Object.assign(this,graveModel(yard));
    this.dad=yard.spawn("grave-dad","Bố","dad","dad",this.root.position.x+1.3,this.root.position.z+.33);
    this.dad.group.rotation.y=-1.1;
    this.dad.currentChoreAnim="idle";
    yard.npcs.push(this.dad);
    this.reset();
  }
  reset(){
    const stage=day24.stage, before=["gate","flowers","find","arriving"].includes(stage);
    if(stage==="flowers" && !this.table)this.table=offeringTable(this.yard);
    if(stage==="gate" && this.table && !this.basket){
      this.basket=this.table.getObjectByName("basket");
      this.table.updateMatrixWorld(true);
      for(const item of this.table.items)this.basket.attach(item);
      this.yard.scene.add(this.basket);this.basket.scale.setScalar(.68);
    }
    if(stage==="arriving" && this.basket){
      this.basket.position.copy(this.root.position);
      this.basket.position.x+=1.3;this.basket.position.z+=.70;
      this.basket.rotation.y=0;this.basket.visible=true;
    }
    if(stage==="offer" && this.basket)for(const item of this.table.items)item.visible=false;
    if(stage==="prep" && this.basket){this.basket.removeFromParent();this.basket=null;}
    if(stage==="visit" && this.table){
      this.table.userData.entity.dispose();this.table.removeFromParent();this.table=null;
    }
    for(const obj of [...this.debris,...this.leaves,...this.dust]){
      obj.visible=before || stage==="clear";
      if(obj.name==="weed")obj.position.y=.38;
    }
    for(const obj of [...this.offerings,this.stick])obj.visible=!before && !steps[stage];
    this.last=stage;
  }
  sync(dt=0){
    const stage=day24.stage;
    if(this.last!==stage)this.reset();
    const ctrl=this.yard.playerCtrl,avatar=ctrl.vrm?.scene,player=avatar?.position;
    if(this.basket && ["gate","find"].includes(stage))carryBasket(this.basket,ctrl);
    if(this.stick.visible && !ctrl.worldTask && player?.distanceTo(this.root.position)<12){
      this.smokeAge=(this.smokeAge??1.2)+dt;
      smoulder(this.stick.getObjectByName("ember"),this.smokeAge);
    }
    if(this.returning && this.dad.state!=="walking_task"){
      this.returning=false;this.departed=true;
    }
    if(stage==="gate")this.departed=false;
    this.dad.group.visible=["arriving","clear","offer"].includes(stage) || (stage==="prep" && !this.departed);
    if(stage==="arriving")greetAtGrave(this,player);
    if(this.dad.hasSpecialHint!==(stage==="clear"))this.dad.setSpecialHint(stage==="clear");
  }
  prompt(pos,prompt){
    const stage=day24.stage,step=steps[stage];
    if(stage==="find")return inspectStone(this,pos,prompt);
    if(!step)return false;
    const at=stage==="flowers"?this.table.position:this.root.position;
    if(Math.hypot(pos.x-at.x,pos.z-at.z)>2 || (stage!=="flowers" && pos.z<at.z+1))return false;
    const {dialogue,playerCtrl,play,questManager}=this.yard;
    const talk=(id,after)=>{
      this.dad.beginConversation();
      dialogue.startDialogue(readDialogue(id),()=>{this.dad.endConversation();after?.();});
    };
    const start=()=>play(playerCtrl,stage==="flowers"?new PackBasket(this):new GraveTask(this,stage),()=>{
      if(day24.stage!==stage)return;
      day24.stage=step[0];this.sync();
      clock.advanceTo(step[1]);
      if(stage==="flowers")questManager.completeQuest("d24-flowers");
      else if(stage==="clear")questManager.completeQuest("d24-clear");
      else questManager.completeQuest("d24-offer");
      if(stage==="clear")talk("24.graveClean");
      if(stage==="offer")talk("24.graveEnd",()=>{
        this.returning=true;this.dad.choreYaw=null;
        this.dad.assignTask(0,-1,0,false,dadReturnPath());
      });
    });
    prompt(step[2],step[3],()=>{
      this.yard.action=null;
      if(stage==="clear")talk("24.graveStart",start);else start();
    });
    return true;
  }
}
