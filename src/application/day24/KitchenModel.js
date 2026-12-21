import {porcelain,mat,lacquerTray,grains} from "./WrappingSet.js";
import * as T from "three";
import { Craft, ivory, amber, rose } from "../../infrastructure/interior/CozyCraft.js";
export const place=(parent,obj,x,y,z)=>{obj.position.set(x,y,z);parent.add(obj);return obj;};
export function parcel(i){
  const leaf=i===3?0x628d37:0x427939;
  const c=new Craft().box(leaf,0,.055,0,.214,.11,.214,.012);
  for(let j=-4;j<=4;j++)c.box(0x639342,0,.1101,j*.021,.193,.001,.002);
  c.line(0x87ad53,[[-.098,.111,.093],[0,.112,.012],[.096,.111,-.092]],.002);
  for(const s of [-1,1]){
    c.box(ivory,.046*s,.056,0,.007,.114,.217,.002);
    c.box(ivory,0,.056,.046*s,.217,.116,.007,.002);
  }
  return c.flower(0,.117,0,.025,i===3?ivory:rose).build("banh-chung-"+i);
}
export function filling(i,r){
  const c=new Craft();
  if(i===2){
    for(const a of [-1,0,1]){
      const x=a*.052;
      c.box(0xc75b42,x,.014,0,.048,.028,.152,.009)
        .box(0xffc5a6,x-.011,.026,0,.013,.005,.143,.003)
        .line(0xffe4bc,[[x+.004,.028,-.067],[x+.013,.029,.012],[x+.008,.029,.067]],.003);
      for(let k=0;k<7;k++)c.oval(k%3?0x6c381e:0xa47333,x+.016*Math.cos(k*4+a),.031,k*.019-.056,.003,.002,.003);
    }
  } else grains(c,i,r);
  return c.build(["nep","dau","thit"][i]);
}
export function blade(){
  const c=new Craft().oval(0x467529,0,.005,0,.265,.006,.097).box(0xb3ca61,0,.011,0,.518,.004,.005);
  for(let i=-7;i<8;i++)for(const s of [-1,1]){
    const x=i*.028;
    c.line(0x80a946,[[x,.011,0],[x+.022,.011,s*.03],[x+.04,.009,s*.068*Math.sqrt(1-x*x/.05)]],.001);
  }
  return c.build("la-dong");
}
export function kitchen(scene,count){
  const root=place(scene,new T.Group(),7.7,.744,1.8);
  root.name="kitchen24";
  const bowls=[0,1,2].map(i=>{
    const b=place(root,porcelain(i),-.72,0,(i-1)*.39);
    place(b,filling(i,.124),0,.068,0);return b;
  });
  place(root,mat(),0,0,0);
  const tray=place(root,lacquerTray(),.772,0,0);
  tray.scale.x=.93;
  const cakes=Array.from({length:4},(_,i)=>place(tray,parcel(i),i%2?.13:-.13,.033,i<2?-.15:.15));
  cakes.forEach((o,i)=>o.visible=i<count);
  return {root,bowls,cakes};
}
