import * as T from "three";
import { Craft,amber,ivory,blue } from "../../infrastructure/interior/CozyCraft.js";
import { place } from "./KitchenModel.js";
import { buildIgniter } from "./HearthIgniteHelper.js";

export function buildStove(root){
  const c=new Craft(),iron=0x393438;
  // Two courses of fired brick around a recessed ash bed. Leave the front open.
  c.box(0x644538,0,.013,.1,.94,.026,1.12,.012)
    .box(0x352526,0,.032,.09,.71,.014,.65);
  for(let row=0;row<2;row++)for(let i=0;i<12;i++){
    const a=(i+row*.15)*Math.PI/6;
    if(Math.cos(a)>.78)continue;
    c.box([0xa44a31,0xc6603a,0x92402d,0xb45132][(i+row)%4],.386*Math.sin(a),.07+row*.087,.386*Math.cos(a),.193,.086,.148,.012,a);
  }
  for(let i=0;i<19;i++)c.oval(i%2?0x54423e:0x79635a,.27*Math.sin(i*7),.043,.39+.16*Math.cos(i*4),.041,.014,.025,i);
  c.ring(iron,.207,.359,.017)
    .lathe(iron,[[0,.21],[.338,.21],[.37,.224],[.388,.28],[.427,.631],[.412,.637],[.366,.241],[0,.241]])
    .ring(0xcbc4b2,.638,.423,.014).ring(0x897365,.607,.424,.005)
    .ring(0x716159,.316,.394,.007);
  for(const s of [-1,1]){
    c.line(iron,[[s*.407,.545,-.097],[s*.515,.565,-.105],[s*.515,.565,.105],[s*.407,.545,.097]],.021);
    for(const z of [-.092,.092])c.oval(amber,s*.405,.545,z,.017,.022,.021);
    c.box(0x7b4223,-.835,.027,.307+s*.236,.61,.054,.034,.009);
  }
  for(let i=-2;i<=2;i++)c.box(i%2?0xae6234:0xbb7540,.84,.043,i*.119,.564,.06,.116,.008);
  for(const s of [-1,1])c.box(0x824320,.84+s*.285,.067,0,.022,.086,.6);
  place(root,c.build("brick-hearth"),0,0,0);
  const bucket=place(root,new Craft().lathe(blue,[[0,0],[.149,0],[.2,.25],[.188,.25],[.14,.02],[0,.02]])
    .ring(ivory,.25,.198,.009).ring(ivory,.062,.166,.006)
    .line(amber,[[0,.21,-.19],[0,.412,-.116],[0,.425,.116],[0,.21,.19]],.009)
    .box(0x744630,0,.441,0,.035,.035,.16,.012).build("enamel-pail"),-.84,0,-.23);
  const fill=place(bucket,new Craft().oval(0x77c8da,0,0,0,.182,.006,.182).build("pail-water"),0,.22,0);
  const wood=new Craft().add(new T.CylinderGeometry(.048,.05,.55,9).rotateZ(Math.PI/2),0x814120);
  for(const s of [-1,1]){
    wood.add(new T.CylinderGeometry(.041,.041,.005,9).rotateZ(Math.PI/2),0xe7ad62,s*.276,0,0);
    wood.add(new T.TorusGeometry(.023,.002,4,12).rotateY(Math.PI/2),0xb47844,s*.279,0,0);
    wood.line(0xb26a33,[[-.23,.039,s*.022],[.06,.043,s*.019],[.21,.039,s*.02]],.004);
  }
  const stick=wood.build("split-log");
  const logs=Array.from({length:4},(_,i)=>{
    const o=place(root,stick.clone(),-.835,.058,.142+i*.11);
    o.userData.home=o.position.clone();return o;
  });
  const {igniter,matchFlame}=buildIgniter(root);
  return {bucket,fill,logs,igniter,matchFlame};
}
