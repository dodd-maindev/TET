import * as T from "three";
import { Craft,amber,ivory,rose } from "../../infrastructure/interior/CozyCraft.js";
import { p,sound } from "../day24/WorldActivity.js";
import { place } from "../day24/KitchenModel.js";
import { Day23VillagePropsFactory } from "../../infrastructure/day23/Day23VillagePropsFactory.js";

export class SpinToy {
  restore=true;speed=0;progress=0;
  tip=p("Vuốt ngang mép cánh cho chong chóng quay ba vòng","Flick a blade to spin the pinwheel three turns");
  constructor(scene,bi){
    this.toy=Day23VillagePropsFactory.makePinwheel(1);
    this.look=bi.group.position.clone().add(new T.Vector3(.36,.93,.44));
    this.eye=this.look.clone().add(new T.Vector3(0,.03,.89));
    this.toy.position.copy(this.look);this.toy.position.y-=.28;scene.add(this.toy);
  }
  input(type,hit,ray){
    const pt=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-this.look.z-.04),new T.Vector3());
    if(!pt)return;
    pt.sub(this.look);
    if(type==="down"&&pt.length()<.23)this.last=pt;
    if(type==="move"&&this.last){
      const impulse=this.last.x*pt.y-this.last.y*pt.x;
      this.speed=T.MathUtils.clamp(this.speed+impulse*560,-18,18);this.last=pt;
    }
    if(type==="up")this.last=null;
  }
  update(dt){
    this.toy.userData.rotor.rotation.z+=this.speed*dt;
    const old=this.progress;
    this.progress=Math.min(100,old+Math.abs(this.speed*dt)*100/(Math.PI*6));
    this.speed*=Math.exp(-dt*.76);
    if(old<100&&this.progress===100){this.done=true;this.tip=p("Đưa lại cho Bi","Return it to Bi");sound("wind_chime");}
  }
  dispose(){this.toy.removeFromParent();this.toy.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}
}

export class BetelTray {
  restore=true;progress=0;index=0;
  constructor(scene,ctrl){
    const pos=ctrl.vrm.scene.position;
    this.root=place(scene,new T.Group(),pos.x,pos.y+.94,pos.z);
    this.height=this.root.position.y+.045;
    this.look=this.root.position.clone();this.eye=this.look.clone().add(new T.Vector3(0,.95,.52));
    place(this.root,new Craft().lathe(rose,[[0,0],[.307,0],[.32,.048],[.3,.048],[.284,.018],[0,.018]])
      .ring(amber,.048,.31,.008).build("betel"),0,0,0);
    this.pieces=Array.from({length:6},(_,i)=>{
      const a=i*Math.PI/3;
      const c=i%2?new Craft().oval(0x82a844,0,0,0,.061,.043,.075).oval(ivory,0,.027,0,.047,.024,.06)
        .oval(0xaa5034,0,.047,0,.026,.01,.037):
        new Craft().oval(0x357f34,0,0,0,.055,.034,.087).box(amber,0,0,0,.113,.069,.012);
      return place(this.root,c.build(i%2?"areca":"betel-leaf"),Math.sin(a)*.207,.063,Math.cos(a)*.207);
    });
    this.hint();
  }
  hint(){this.tip=p("Kéo "+(this.index%2?"cau":"trầu")+" vào giữa cơi","Drag "+(this.index%2?"areca":"betel")+" into the center")+" · "+this.index+"/6";}
  input(type,hit,ray){
    if(type==="down"){
      const o=ray.intersectObjects(this.pieces,false)[0]?.object;
      if(o&&!o.userData.packed&&this.pieces.indexOf(o)%2===this.index%2){this.drag=o;this.old=o.position.clone();}
    }
    if(!this.drag||!hit)return;
    const q=hit.clone().sub(this.root.position);q.y=.143;
    if(type==="move")this.drag.position.copy(q);
    if(type==="up"){
      if(Math.hypot(q.x,q.z)<.14){
        const a=this.index*Math.PI/3;
        this.drag.position.set(Math.sin(a)*.16,.074,Math.cos(a)*.16);
        this.drag.rotation.y=a;this.drag.userData.packed=true;
        this.progress=++this.index*100/6;this.hint();sound("dish_clink");
        if(this.index===6){this.done=true;this.tip=p("Mua cơi trầu biếu Bà · 30.000đ","Buy Grandma’s tray · 30,000₫");}
      }else this.drag.position.copy(this.old);
      this.drag=null;
    }
  }
  dispose(){this.root.removeFromParent();this.root.traverse(o=>o.geometry?.dispose());}
}
