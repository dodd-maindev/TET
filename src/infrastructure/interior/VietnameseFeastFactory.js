import * as T from "three";
import { Craft, amber, rose, jade, blue, ivory } from "./CozyCraft.js";
import { DinnerFeastConfig } from "../../domain/day22/DinnerFeastConfig.js";
import { sideDish } from "./Day22SideDishFactory.js";

function mainDish(id) {
  const c = new Craft();
  if (id==="soup") {
    c.vessel(.175,.093).lathe(0xe69c46,[[0,.076],[.154,.076],[.154,.08],[0,.08]]);
    for (let i=0;i<7;i++) {
      const a=i*.898,x=.098*Math.sin(a),z=.098*Math.cos(a);
      c.box(0xffdf91,x,.083,z,.055,.012,.021,.006,a)
       .ring(0x578143,.082,.01,.003,x*.55,z*.55);
    }
    c.flower(0,.082,0,.032,0xea6a32);
  } else if(id==="pork") {
    c.vessel(.149,.078,0x974530,0x623129).lathe(0x963a17,[[0,.06],[.131,.06],[.13,.067],[0,.067]]);
    for(const x of [-.055,.005,.065]) {
      c.box(0xad4928,x,.079,-.045,.055,.038,.057,.008,x*2)
       .box(0xf3b684,x,.097,-.045,.05,.01,.048,.005,x*2)
       .box(0xa33f22,x,.103,-.045,.047,.007,.044,.004,x*2);
    }
    for(const x of [-.05,.05]) c.oval(ivory,x,.071,.044,.043,.025,.038).oval(0xfba62c,x,.091,.044,.024,.01,.022);
    c.oval(jade,0,.097,.005,.033,.004,.012,.7);
  } else if(id==="nem") {
    c.vessel(.155,.035);
    for(let i=0;i<9;i++){
      const a=i*.699;
      c.oval(i%2?0x7d9f47:0x94b858,.093*Math.cos(a),.028,-.093*Math.sin(a),.044,.012,.036,a);
    }
    for(let i=-2;i<=2;i++){
      const x=i*.043;
      c.add(new T.CylinderGeometry(.02,.02,.143,12).rotateX(Math.PI/2),i%2?0xe59a40:0xf2b251,x,.056,0)
       .oval(0xffd589,x,.056,.072,.019,.019,.003).oval(0x9e5434,x,.056,.075,.012,.012,.002);
      for(let j=0;j<4;j++) c.oval(0xc17930,x+.007*Math.sin(i+j),.075,.03*j-.043,.004,.002,.005);
    }
  } else if(id==="banh") {
    c.vessel(.149,.034).box(0x537536,0,.049,0,.184,.068,.184,.016);
    for(const v of [-.044,.044]) {
      c.box(ivory,v,.084,0,.008,.004,.182).box(ivory,0,.087,v,.182,.004,.008);
      for(const s of [-1,1]) c.box(ivory,v,.05,s*.092,.008,.064,.003).box(ivory,s*.092,.05,v,.003,.064,.008);
    }
    c.flower(0,.085,0,.026,rose);
  } else return sideDish(id);
  return c;
}

export function placeSetting(rice=true) {
  const c=new Craft().vessel(.083,.071).ring(blue,.012,.049,.002);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    c.oval(jade,.067*Math.cos(a),.033,-.067*Math.sin(a),.003,.009,.005,a);
  }
  if(rice) {
    c.oval(ivory,0,.059,0,.073,.024,.073);
    for(let i=0;i<24;i++){
      const a=i*2.4, r=.061*Math.sqrt(i/24);
      c.oval(0xfffaf1,r*Math.cos(a),.082-.012*i/24,r*Math.sin(a),.008,.003,.004,a);
    }
  }
  for (const x of [.111,.128]) {
    c.add(new T.CylinderGeometry(.003,.005,.218,8).rotateX(Math.PI/2),0x6b3528,x,.005,0)
     .box(amber,x,.005,-.078,.009,.009,.008);
  }
  return c;
}

export class VietnameseFeastFactory {
  static populateTable(scene,surface) {
    const g=new T.Group();
    g.position.set(7.7,.74,1.8);
    scene.add(g);
    const put=(c,{id,x,z})=>{
      const mesh=c.build(id);
      g.add(mesh);
      return surface.place(mesh,x,z);
    };
    const dishes=DinnerFeastConfig.getDishes().map(d=>put(mainDish(d.id),d));
    const settings=[...DinnerFeastConfig.getBowls(),{id:"player",x:7.7,z:2.29},{id:"extra",x:6.89,z:2.24}];
    return [...dishes,...settings.map(b=>put(placeSetting(b.id!=="extra"),b))];
  }
}
