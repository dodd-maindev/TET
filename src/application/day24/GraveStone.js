import * as T from "three";
import {Craft,amber,ivory,jade} from "../../infrastructure/interior/CozyCraft.js";
const slate=0x485861,rim=0xadb3aa,stone=0x788986,tile=0x983c29;
export function monument(kind){
  const i=kind===3?0:kind;
  const c=new Craft().box(slate,0,.08,0,1.56,.16,2.04,.03)
    .box(stone,0,.23,0,1.42,.15,1.88).box(rim,0,.34,0,1.5,.08,1.96,.016)
    .box(slate,0,.98,-.73,1.02,1.2,.26,.025).box(rim,0,.47,-.71,1.2,.18,.41,.025)
    .box(amber,0,1,-.59,.75,.83,.025).box(0x24373c,0,1,-.57,.72,.8,.025)
    .box(rim,0,1.51,-.73,1.19,.115,.41).box(slate,0,1.59,-.73,1.32,.06,.59);
  for(const s of [-1,1]){
    c.box(stone,.475*s,1,-.57,.132,.95,.14,.016).box(rim,.475*s,1.39,-.57,.167,.085,.19)
      .box(rim,.475*s,.61,-.57,.167,.085,.19).box(rim,.475*s,1,-.5,.05,.59,.01);
    c.line(tile,[[0,1.78,-.73],[.48*s,1.78,-.73],[.62*s,1.83,-.73]],.04);
  }
  for(let j=-8;j<=8;j++){
    const x=j*.078,h=1.6+.065*(j/8)**4;
    c.line(j%2?tile:0xc55b36,[[x,h,-1],[x,h+.12,-.73],[x,h,-.46]],.049);
  }
  for(let j=0;j<(i===0?12:i===1?5:0);j++){
    if(!kind && j===2)continue;
    const a=i===0?j*Math.PI/6:Math.PI/2+(j-2)*.61;
    c.add(new T.SphereGeometry(1,9,6).scale(.109,i?.049:.033,.015).rotateZ(a),amber,
      .124*Math.cos(a),(i?.945:1.09)+.124*Math.sin(a),-.537);
  }
  if(i===0)c.oval(amber,0,1.09,-.53,.059,.059,.02);
  if(i===2)for(let j=-1;j<=1;j++)c.line(amber,[[0,.9,-.53],[j*.1,1.08,-.53],[j*.15,1.21,-.53]],.012)
    .add(new T.SphereGeometry(1,8,6).scale(.036,.093,.012).rotateZ(-j*.81),amber,j*.16,1.2,-.53);
  for(let j=-1;j<=1;j++)c.box(slate,j*.42,.23,.94,.35,.098,.012).oval(rim,j*.42,.23,.95,.044,.04,.01);
  if(kind){
    c.lathe(kind===2?0x547c8a:jade,[[.07,.38],[.12,.5],[.065,.61],[.08,.64],[.05,.62]],-.44,-.27)
      .ring(amber,.64,.073,.008,-.44,-.27);
    for(let j=0;j<5;j++){
      const x=.43*Math.sin(j*4+kind),z=.13+j*.16;
      c.oval(j%2?0xb27837:0xd4a652,x,.391,z,.098,.011,.042,j+kind);
    }
    if(kind===3)for(const x of [-.54,.42])for(let j=-2;j<=2;j++)
      c.add(new T.SphereGeometry(1,7,5).scale(.02,.13,.027).rotateZ(-j*.48),
        j%2?0x84983e:0x527039,x+j*.049,.458,.37+x*.5+.031*Math.cos(j*2));
  }
  if(kind)c.lathe(ivory,[[.07,.38],[.12,.49],[0,.49]]).ring(jade,.49,.115,.01).oval(0xa68b63,0,.5,0,.106,.018,.106);
  return c;
}
