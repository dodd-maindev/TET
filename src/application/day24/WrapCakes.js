import { dongFlap } from "./WrappingSet.js";
import { startTie, pullTie } from "./SecureCake.js";
import * as T from "three";
import { TableTask } from "./KitchenTasks.js";
import { filling,place } from "./KitchenModel.js";
import { Craft } from "../../infrastructure/interior/CozyCraft.js";
import { p,sound } from "./WorldActivity.js";
const centers=[[0,-.306],[.306,0],[0,.306],[-.306,0]];
const clamp=T.MathUtils.clamp;
export class WrapCakes extends TableTask {
  constructor(table,state){
    super(table);this.eye.set(7.735,2.62,2.72);this.look.set(7.735,.83,1.8);
    const aspect=globalThis.innerWidth/globalThis.innerHeight;
    if(aspect<1.55)this.eye.sub(this.look).multiplyScalar(1.55/aspect).add(this.look);
    this.state=state;this.checkpoint=state.cakes.length;this.round();
  }
  dispose(commit){
    if(!commit){
      this.state.cakes.length=this.checkpoint;
      this.table.cakes.forEach((o,i)=>o.visible=i<this.checkpoint);
    }
    super.dispose();
  }
  round(){
    this.pieces=place(this.tools,new T.Group(),0,0,0);
    this.knot=null;this.layers=this.state.cakes.length===3?[0,1,0]:[0,1,2,1,0];
    this.layer=0;this.tied=0;this.folded=0;this.neat=true;
    const c=new Craft().box(0x46752a,0,.006,0,.35,.012,.35);
    for(const s of [-1,1])c.box(0x87502d,s*.19,.065,0,.025,.13,.405).box(0xc1854a,0,.065,s*.19,.36,.13,.025)
      .box(0x3a7234,s*.173,.068,0,.008,.124,.354).box(0x3a7234,0,.068,s*.173,.354,.124,.008);
    place(this.pieces,c.build("mold"),0,0,0);
    this.flaps=centers.map((_,i)=>{
      const pivot=place(this.pieces,new T.Group(),0,0,0);
      pivot.rotation.y=-i*Math.PI/2;
      const hinge=place(pivot,new T.Group(),0,.127,-.173);
      place(hinge,dongFlap(i),0,0,0);
      return hinge;
    });
    this.hint();
  }
  hint(){
    const n=this.state.cakes.length;
    const item=[p("nếp","rice"),p("đậu","beans"),p("thịt","pork")][this.layers[this.layer]];
    const instruction=item?p("Kéo "+item+" từ bát vào tâm khuôn","Drag "+item+" into the mold"):
      this.folded<4?p("Kéo từng mép lá vào giữa","Fold each edge inward")+" "+this.folded+"/4":
      (this.tied?p("Kéo lạt từ dưới lên vòng chỉ đỏ","Pull the tie up to the red loop"):p("Kéo lạt từ trái sang vòng chỉ đỏ","Pull the tie right to the red loop"))+" "+this.tied+"/2";
    this.tip=(n===3?p("Bánh chay","Meatless"):p("Bánh","Cake"))+" "+(n+1)+"/4 · "+instruction;
    this.progress=25*(n+(this.layer+this.folded+this.tied)/(this.layers.length+6));
  }
  input(type,hit,ray){
    if(!hit||this.done)return;
    if(ray?.ray && this.layers[this.layer]==null){
      const y=this.table.root.position.y+.028+(this.knot?.position.y??.127);
      hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-y),new T.Vector3());
      if(!hit)return;
    }
    super.input(type,hit);
  }
  cancel(){
    if(!this.drag)return;
    if(this.drag===this.knot)pullTie(this,this.tied?0:-.229,this.tied?.229:0,false);
    else if(this.drag.isMesh){this.drag.removeFromParent();this.drag.geometry.dispose();}
    else this.drag.rotation.x=0;
    this.drag=null;
  }
  move(type,x,z){
    if(type==="down")return this.grab(x,z);
    if(!this.drag)return;
    const end=type==="up",d=Math.hypot(x,z);
    if(this.drag.isMesh && this.drag!==this.knot){
      this.drag.position.set(x,.21,z);
      if(end && d<.18){
        this.neat &&= d<.123;
        this.drag.position.set(.09*x,.012+.0185*this.layer++,.09*z);sound("xoi_scoop");
      }else if(end){this.drag.removeFromParent();this.drag.geometry.dispose();}
    }else if(this.drag===this.knot){
      pullTie(this,x,z,end);
    }else{
      this.drag.rotation.x=Math.PI*clamp((.33-d)/.23,0,1);
      if(end && d<.156){
        this.drag.rotation.x=Math.PI;this.drag.position.y+=.002*++this.folded;
        this.drag.userData.folded=true;sound("photo_rustle");if(this.folded===4)startTie(this);
      }else if(end)this.drag.rotation.x=0;
    }
    if(end){this.drag=null;if(!this.done)this.hint();}
  }
  grab(x,z){
    const id=this.layers[this.layer];
    if(id!=null && Math.hypot(x+.72,z-(id-1)*.39)<.185)
      this.drag=place(this.pieces,filling(id,id===0?.152:.112),x,.21,z);
    else if(id==null && this.folded<4){
      const i=centers.findIndex(([a,b])=>Math.hypot(x-a,z-b)<.16);
      if(i>=0&&!this.flaps[i].userData.folded)this.drag=this.flaps[i];
    }else if(this.knot && Math.hypot(x-this.knot.position.x,z-this.knot.position.z)<.09)this.drag=this.knot;
  }
}
