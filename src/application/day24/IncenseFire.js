import * as T from "three";
import {Craft,amber} from "../../infrastructure/interior/CozyCraft.js";
import {place} from "./KitchenModel.js";

const drop=new T.LatheGeometry([[0,0],[.024,.011],[.034,.046],[.027,.086],[.012,.12],[0,.176]]
  .map(([x,y])=>new T.Vector2(x,y)),12);
const sphere=new T.SphereGeometry(1,10,8);
const light=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,
  depthWrite:false,blending:T.AdditiveBlending});
const shell=light(0xff5b0b,.95),heart=light(0xffdf64),aura=light(0xff6b0d,.16);
const coal=new T.MeshBasicMaterial({color:0xff5214});
const smoke=Array.from({length:9},(_,i)=>new T.MeshBasicMaterial({
  color:0xfff6e3,transparent:true,depthWrite:false,opacity:.62*(1-i/10)}));

function flame(parent,y,size){
  const fire=place(parent,new T.Group(),0,y,0);
  const outer=place(fire,new T.Mesh(drop,shell),0,0,0);
  outer.renderOrder=2;
  const core=place(fire,new T.Mesh(drop,heart),0,0,.006);
  core.scale.set(.62,.7,.62);core.renderOrder=3;
  place(fire,new T.Mesh(sphere,aura),0,.06,0).scale.set(.087,.12,.087);
  fire.scale.setScalar(size);
  return fire;
}
export function oilLamp(parent){
  const base=new Craft().vessel(.088,.065,0xab261d,amber)
    .oval(0xd08023,0,.062,0,.079,.008,.079).ring(amber,.009,.05,.006)
    .box(0x302018,0,.078,0,.015,.05,.015);
  const lamp=place(parent,base.build("lamp"),.42,.38,-.28);
  return flame(lamp,.091,1);
}
export function flicker(fire,t){
  fire.rotation.z=.14*Math.sin(t*12)+.07*Math.sin(t*19);
  fire.scale.y=fire.scale.x*(1+.09*Math.sin(t*17));
}
export function burningTip(stick){
  const tip=place(stick,new T.Group(),0,.411,0);
  tip.name="ember";
  place(tip,new T.Mesh(sphere,coal),0,0,0).scale.set(.015,.024,.015);
  place(tip,new T.Mesh(sphere,aura),0,.01,0).scale.set(.043,.05,.043);
  flame(tip,.003,.65).name="spark";
  const plume=place(tip,new T.Group(),0,.019,0);
  plume.name="plume";
  for(const m of smoke)plume.add(new T.Mesh(sphere,m));
  smoulder(tip,0);
  return tip;
}
export function smoulder(tip,t){
  const fire=tip.getObjectByName("spark");
  fire.visible=t<1.1;
  if(fire.visible)flicker(fire,t);
  tip.getObjectByName("plume").children.forEach((o,i)=>{
    const y=i*.026;
    o.position.set(.26*y*Math.sin(4*t-i*.62),y,.08*y*Math.cos(3*t-i*.39));
    const w=.01+i*.002;
    o.scale.set(w,.022,w);
  });
}
