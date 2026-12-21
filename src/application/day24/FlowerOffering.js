import {flicker,smoulder} from "./IncenseFire.js";
import {p,sound} from "./WorldActivity.js";

export class FlowerOffering {
  elapsed=0;
  lit=false;
  update(dt){
    if(!this.flame)return;
    this.elapsed+=dt;
    flicker(this.flame,this.elapsed);
    if(!this.lit)return;
    const age=this.elapsed-this.ignited;
    if(this.done)this.site.smokeAge=age;
    else if(this.drag)this.orient(age);
    smoulder(this.done?this.site.stick.getObjectByName("ember"):this.glow,age);
  }
  orient(age){
    const u=Math.min(1,age/.38),a=-Math.PI/2*(1-u*u*(3-2*u));
    this.incense.rotation.x=a;
    this.incense.position.set(this.x,.54+.03*u,this.z-.411*Math.sin(a));
    this.glow.rotation.x=-a;
  }
  offer(type,x,z,pick,ray){
    const {offerings,stick}=this.site;
    if(type==="down"){
      this.drag=pick(this.count<3?this.bunch:[this.incense]);
      if(!this.drag && this.count===3 && Math.abs(x+.26)<.065 && z>.21 && z<.78)this.drag=this.incense;
      if(!this.drag)return;
      this.from=this.drag.position.clone();
    }
    if(!this.drag)return;
    const flower=this.count<3;
    const aim=flower ? .64 : this.lit ? .50 : .49;
    if(ray?.ray){
      const r=ray.ray,b=this.site.root.position;
      const t=(b.y+aim-r.origin.y)/r.direction.y;
      x=r.origin.x+t*r.direction.x-b.x;z=r.origin.z+t*r.direction.z-b.z;
    }
    this.drag.position.set(x,.78,z);
    this.drag.rotation.x=flower?0:-Math.PI/2;
    if(!flower && !this.lit && Math.hypot(x-.42,z+.28)<.19){
      this.lit=true;this.ignited=this.elapsed;sound("ui_click");
      this.tip=p("Hương bén rồi. Kéo vào bát hương ở giữa","It’s lit. Drag it to the incense pot in the middle");
    }
    if(!flower){
      this.x=x;this.z=z;this.orient(this.lit?this.elapsed-this.ignited:0);
      this.glow.visible=this.lit;
    }
    if(type!=="up")return;
    if(flower && Math.hypot(x+.44,z+.27)<.23){
      offerings[this.bunch.indexOf(this.drag)].visible=true;
      this.drag.visible=false;this.drag=null;
      sound("brush_stroke");this.advance(4);
      if(this.count===3)this.tip=p("Kéo nén hương đến ngọn đèn bên phải để châm","Drag the incense to the oil lamp on the right");
    }else if(!flower && this.lit && Math.hypot(x,z+.29)<.21){
      stick.visible=true;this.site.smokeAge=this.elapsed-this.ignited;
      smoulder(stick.getObjectByName("ember"),this.site.smokeAge);this.incense.visible=false;this.drag=null;
      sound("ui_click");this.advance(4);
    }else this.cancel();
  }
}
