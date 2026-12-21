import { buildStove } from "./StoveModel.js";
import { firelight } from "./Firelight.js";
import * as T from "three";
import { Craft } from "../../infrastructure/interior/CozyCraft.js";
import { parcel,place } from "./KitchenModel.js";
import { PropEntity } from "../../domain/entity/PropEntity.js";

export const fireX=2.25,fireZ=-4.85;
export const traySlot=i=>[.82+(i%2?.13:-.13),.075,i<2?-.14:.14];
export const potSlot=i=>[i%2?.12:-.12,.259,i<2?-.12:.12];
export function hearth(scene,world){
  const root=place(scene,new T.Group(),fireX,.1,fireZ);
  const {logs,bucket,fill,igniter,matchFlame}=buildStove(root);
  const cakes=Array.from({length:4},(_,i)=>place(root,parcel(i),...traySlot(i)));
  const water=place(root,new Craft().oval(0x6fa7b4,0,0,0,.38,.016,.38).build("water"),0,.25,0);
  const flame=place(root,new T.Group(),0,.045,.456);
  for(let i=0;i<13;i++){
    const r=i%2?.036:.047, h=.125+.114*Math.abs(Math.sin(i*3.8));
    const shape=new T.LatheGeometry([[0,0],[r*.9,.017],[r,.042],[r*.65,h*.46],[r*.34,h*.77],[0,h]].map(a=>new T.Vector2(...a)),8);
    const f=place(flame,new T.Mesh(shape,new T.MeshBasicMaterial({color:[0xf7501f,0xff8b1f,0xffd353][i%3]})),
      .168*Math.sin(i*2.45),.015,.065*Math.cos(i*5));
    f.rotation.z=.13*Math.sin(i);
  }
  flame.visible=false;
  const entity=new PropEntity({meshRoot:root,category:"hearth",domain:"outdoor"});
  entity.attachPhysics(world);
  return {root,cakes,water,bucket,fill,logs,igniter,matchFlame,flame,...firelight(root)};
}
