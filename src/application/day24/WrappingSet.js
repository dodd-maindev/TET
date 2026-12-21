import * as T from "three";
import { Craft,ivory,amber,blue,jade,rose } from "../../infrastructure/interior/CozyCraft.js";

// A ribbed dong leaf with a pointed tip and lighter underside.
export function dongFlap(index){
  const c=new Craft(),color=[0x24724b,0x386f36,0x418348,0x246644][index];
  const shape=new T.Shape();
  shape.moveTo(-.173,0);shape.lineTo(.173,0);
  shape.bezierCurveTo(.175,.24,.165,.32,.018,.346);
  shape.bezierCurveTo(-.165,.32,-.175,.24,-.173,0);
  c.add(new T.ExtrudeGeometry(shape,{depth:.004,bevelEnabled:false,curveSegments:10}).rotateX(-Math.PI/2),color);
  for(const s of [-1,1]){
    c.line(0x98ad50,[[0,.005*s+.002,0],[.004,.005*s+.002,-.185],[.01,.005*s+.002,-.338]],.003);
    for(let i=0;i<9;i++){
      const z=.008+i*.031,w=.16*(1-(i/10)**3);
      for(const face of [-.001,.005])c.line(0x63904a,
        [[0,face,-z],[w*s*.55,face,-z-.021],[w*s,face,-z-.053]],.0015);
    }
  }
  return c.build("flap");
}
export function porcelain(i){
  const glaze=[blue,jade,rose][i],c=new Craft();
  c.lathe(0xfff6dd,[[0,0],[.076,0],[.078,.013],[.115,.042],[.149,.079],[.158,.09],
    [.156,.096],[.14,.091],[.113,.064],[0,.052]]);
  c.ring(glaze,.096,.153,.004).ring(amber,.093,.141,.002).ring(glaze,.084,.131,.002);
  for(let k=0;k<14;k++){
    const a=k*Math.PI/7;
    c.flower(.145*Math.cos(a),.095,.145*Math.sin(a),.008,glaze);
  }
  return c.build("porcelain");
}
export function mat(){
  const c=new Craft().box(0x77422a,0,.01,0,1,.02,1.02,.03);
  for(let i=0;i<45;i++){
    const x=(i-22)*.021;
    c.box([0xd99e5e,0xd39a5d,0xce9051][i%3],x,.02,0,.0205,.009,.98,.003);
    for(const s of [-1,1])c.add(new T.BoxGeometry(.02,.001,.023),i%2?0xa83429:0x883b25,x,.025,s*.46);
  }
  for(let i=-4;i<=4;i++)c.box(0x9b6935,0,.025,.1*i,.94,.002,.004);
  for(const s of [-1,1]){
    c.box(0xb17338,.484*s,.016,0,.028,.023,1,.008);
    c.box(0xf1c27e,0,.02,.49*s,.97,.014,.012);
  }
  return c.build("bamboo");
}
export function lacquerTray(){
  const c=new Craft().box(0x5c261b,0,.013,0,.56,.026,.68,.018)
    .box(0x932e20,0,.025,0,.53,.013,.65);
  for(const s of [-1,1]){
    c.box(0x632117,.268*s,.035,0,.023,.045,.66,.01)
      .box(0x632117,0,.035,.327*s,.54,.045,.024,.01)
      .box(amber,.268*s,.058,0,.004,.002,.64)
      .box(amber,0,.058,.327*s,.53,.002,.004);
    for(const t of [-1,1])c.flower(.214*s,.032,.271*t,.029,amber);
  }
  c.flower(0,.032,0,.095,amber).ring(amber,.033,.113,.002);
  return c.build("lacquer");
}
export function grains(c,id,r){
  const square=r>.14;
  if(square)c.box(0xffe5b7,0,.009,0,.296,.022,.296,.01);
  else c.oval(id?0xecaa25:0xffe5b7,0,.008,0,r,.018,r);
  for(let j=0;j<220;j++){
    const a=j*2.4,d=r*.94*Math.sqrt(j/220);
    const spread=square?.92/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a))):1;
    const color=id?[0xffc734,0xf1a52d,0xffdd63]:[0xfff9e7,0xfbe0b1,ivory];
    c.add(new T.SphereGeometry(1,5,4).scale(id?.009:.012,.005,.006).rotateY(j*1.404),
      color[j%3],Math.sin(a)*d*spread,square?.022:.027-.011*d*d/r/r,Math.cos(a)*d*spread);
  }
}
