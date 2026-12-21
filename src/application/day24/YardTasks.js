import * as T from "three";
import { p,sound } from "./WorldActivity.js";
import { porchLines,bikeLines } from "../../domain/day24/Lines24.js";
import { Craft,amber } from "../../infrastructure/interior/CozyCraft.js";
import { place } from "./KitchenModel.js";

export class ScatterGrain {
  restore=true;
  constructor(goose,ctrl){
    this.goose=goose;
    this.origin=ctrl.vrm.scene.position.clone().add(new T.Vector3(0,1,0));
    this.look=goose.root.position.clone();
    this.height=this.look.y;
    const d=this.origin.clone().sub(this.look).setY(0).normalize();
    this.eye=this.look.clone().addScaledVector(d,2.85);this.eye.y+=3.25;
    this.marker=place(goose.root.parent,new Craft().ring(amber,.025,.31,.018).build("aim"),...this.look.toArray());
    this.tip=p("Nhắm xuống sân gần chân Tướng Quân rồi thả thóc","Aim near the goose’s feet and release");
  }
  input(type,hit){
    if(!hit||this.flight)return;
    this.marker.position.copy(hit);
    if(type!=="up")return;
    if(hit.distanceTo(this.look)>.61){
      this.tip=p("Xa quá! Thả sát chân ngỗng hơn.","Too far! Aim closer to its feet.");return;
    }
    this.flight=.001;this.goose.grain.visible=true;sound("broom_sweep");
  }
  update(dt){
    if(!this.flight||this.done)return;
    this.flight=Math.min(1,this.flight+dt*1.7);
    const f=this.flight,g=this.goose.grain;
    g.position.lerpVectors(this.origin,this.marker.position,f);g.position.y+=Math.sin(Math.PI*f)*.6;
    if(f===1){this.done=true;this.tip=p("Có 10 giây để nhìn qua khe cổng!","Ten seconds to peek!");sound("market_pick");}
  }
  dispose(){this.marker.removeFromParent();this.marker.geometry.dispose();this.goose.grain.visible=false;}
}

export class Listen {
  index=0;progress=0;
  eye=new T.Vector3(.05,1.63,-4.5);
  look=new T.Vector3(1.35,1.38,-1.55);
  tip=p("Giữ chuột hoặc chạm vào người đang đứng ngoài hiên","Hold on the visitor on the porch");
  constructor(npc,dialogue){this.npc=npc;this.dialogue=dialogue;}
  input(type,hit,ray){
    if(this.dialogue.isOpen || this.done)return;
    const center=this.npc.group.position.clone();center.y+=1;
    this.listening=type!=="up" && (this.index>0||ray.ray.distanceToPoint(center)<.98);
  }
  cancel(){this.listening=false;}
  update(dt){
    if(this.done || this.dialogue.isOpen)return;
    this.progress=T.MathUtils.clamp(this.progress+dt*(this.listening?85:-20),0,100);
    if(this.progress<100)return;
    this.listening=false;
    sound("photo_rustle");
    this.dialogue.startDialogue([porchLines[this.index++]],()=>{
      this.progress=0;
      if(this.index<porchLines.length){this.tip=p("Giữ để nghe tiếp trong nhà","Hold to listen inside");return;}
      this.eye.set(-.1,1.58,-3.38);this.look.set(-1.76,1.23,-6.18);
      this.dialogue.startDialogue(bikeLines,()=>{
        this.done=true;this.progress=100;this.tip=p("Vào nhà xem đồng hồ","Check the clock inside");
      });
    });
  }
}
