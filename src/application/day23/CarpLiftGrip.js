import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

// Keep the animation on the altar until a hand actually pulls the basin towards the player.
export class CarpLiftGrip {
  target=0;
  progress=0;
  constructor(){
    this.events=new AbortController();
    const on=(name,fn)=>window.addEventListener(name,fn,{signal:this.events.signal});
    on("pointerdown",e=>{
      if(e.button!==0 || this.id!=null)return;
      this.id=e.pointerId;this.y=e.clientY;
    });
    on("pointermove",e=>{
      if(e.pointerId!==this.id)return;
      const dy=e.clientY-this.y;this.y=e.clientY;
      const scale=Math.min(175,window.innerHeight*.32);
      this.target=Math.min(1,Math.max(0,this.target+dy/scale));
    });
    const end=e=>{if(e.pointerId===this.id)this.id=null;};
    on("pointerup",end);on("pointercancel",end);
    on("keydown",e=>{if(e.code==="Space")this.holding=true;});
    on("keyup",e=>{if(e.code==="Space")this.holding=false;});
    on("blur",()=>{this.id=null;this.holding=false;});
  }
  update(dt,hud){
    if(this.holding)this.target=Math.min(1,this.target+dt*.5);
    const rushing=this.target-this.progress>.34;
    if(rushing){
      this.target=this.progress+.18;tetSfx.play("water_slosh");
    }
    this.progress+=Math.max(-dt*.72,Math.min(dt*.72,this.target-this.progress));
    if(this.progress>.999)this.progress=1;
    hud?.show(i18n.pick("Kéo chậm xuống để bưng chậu cá, hoặc giữ phím cách.","Slowly drag down to lift the basin, or hold Space."),100*this.progress);
    return this.progress;
  }
  dispose(){this.events.abort();}
}
