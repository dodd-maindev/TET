import {burningTip} from "./IncenseFire.js";
import * as T from "three";
import { Craft,amber,ivory,jade } from "../../infrastructure/interior/CozyCraft.js";
import {familyPlot} from "./FamilyPlot.js";
import { place } from "./KitchenModel.js";

export function bloom(){
  const c=new Craft().box(0x458040,0,.22,0,.012,.44,.012);
  for(const s of [-1,1])c.oval(0x59994a,.05*s,.25+s*.05,0,.069,.012,.032,s*.45);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    c.oval(i%2?0xffc531:0xffdf55,.052*Math.cos(a),.45,-.052*Math.sin(a),.05,.026,.019,a);
  }
  return c.oval(0xe59220,0,.455,0,.037,.045,.037).build("chrysanthemum");
}
const plots=new WeakMap();
export function graveModel(yard){
  if(plots.has(yard.scene))return plots.get(yard.scene);
  const stones=familyPlot(yard),root=stones.find(o=>o.userData.motif===0);
  const vase=place(root,new Craft().lathe(jade,[[.07,0],[.12,.12],[.065,.23],[.08,.26],[.06,.26],[.05,.2]])
    .ring(amber,.26,.073,.008).build("vase"),-.44,.38,-.27);
  const bowl=place(root,new Craft().vessel(.124,.125,ivory,jade).oval(0x9b7958,0,.11,0,.11,.008,.11)
    .build("incense-pot"),0,.38,-.29);
  const debris=[[-.53,.15],[-.36,.68],[.52,.42],[.49,-.18]].map(([x,z],i)=>{
    const plant=new Craft();
    for(let j=-2;j<=2;j++)plant.add(new T.SphereGeometry(1,7,5).scale(.018,.134,.029).rotateZ(-j*.48),
      j%2?0x84983e:0x527039,j*.049,.078,.031*Math.cos(j*2));
    return place(root,plant.build("weed"),x,.38,z);
  });
  const leaves=[[-.24,.18],[.22,.32],[.03,.66],[-.14,.42],[.34,.74]].map(([x,z],i)=>
    place(root,new Craft().oval(i%2?0xa45d25:0xd59a41,0,0,0,.098,.012,.046,i*.9).build("dry-leaf"),x,.4,z));
  const dust=Array.from({length:9},(_,i)=>place(root,new Craft().oval(0x7a8054,0,0,0,.107,.003,.067,i)
    .build("moss"),(i%3-1)*.28,.384,.1+Math.floor(i/3)*.26));
  const offerings=[-1,0,1].map(i=>{
    const f=place(root,bloom(),-.44-i*.036,.51,-.27);
    f.rotation.z=-i*.46;return f;
  });
  const stick=place(root,new Craft().box(0x952722,0,.085,0,.018,.17,.018)
    .box(0x673932,0,.286,0,.021,.25,.021).build("incense"),0,.49,-.29);
  burningTip(stick);
  for(const item of [...offerings,stick])item.visible=false;
  const plot={root,stones,debris,leaves,dust,vase,bowl,offerings,stick};
  plots.set(yard.scene,plot);
  return plot;
}
