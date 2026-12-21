import * as T from "three";
import { p,sound } from "./WorldActivity.js";
export class ClockVisit {
  eye=new T.Vector3(-1.45,1.23,2.59);
  look=new T.Vector3(-3.59,1.04,2.57);
  tip=p("Kéo quả lắc bằng đồng sang bên rồi thả","Pull the brass pendulum to one side and release");
  constructor(bob){this.bob=bob;this.time=0;this.progress=0;}
  input(type,hit,ray,ndc){
    if(this.swing)return;
    if(type==="down"){
      this.bob.updateWorldMatrix(true,true);
      if(ray.intersectObject(this.bob).length)this.start=ndc.x;
      return;
    }
    if(this.start==null)return;
    const a=T.MathUtils.clamp((ndc.x-this.start)*1.9,-.26,.26);
    this.bob.rotation.x=a;
    if(type==="up"){
      this.start=null;
      if(Math.abs(a)<.14)return;
      this.swing=a;this.tip=p("Tích… tắc…","Tick… tock…");sound("lamp_click");
    }
  }
  update(dt){
    if(!this.swing)return;
    const last=Math.floor(this.time*2);
    this.time+=dt;this.bob.rotation.x=this.swing*Math.cos(this.time*Math.PI*2);
    if(this.time>=2&&!this.done){this.done=true;sound("banyan_bell");}
    else if(!this.done&&last!==Math.floor(this.time*2))sound("lamp_click");
    this.progress=Math.min(100,50*this.time);
  }
}
