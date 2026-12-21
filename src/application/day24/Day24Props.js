import * as T from "three";
import { Craft, amber, jade, ivory, rose } from "../../infrastructure/interior/CozyCraft.js";
import { PropEntity } from "../../domain/entity/PropEntity.js";

function place(scene,world,mesh,x,y,z,domain="outdoor"){
  mesh.position.set(x,y,z); scene.add(mesh);
  new PropEntity({meshRoot:mesh,domain,category:mesh.name}).attachPhysics(world);
  return mesh;
}

export function pendulum(scene,world){
  const c=new Craft().box(0x562e23,0,1.06,0,.27,2.12,.66,.04)
    .box(0x372121,.14,1.01,0,.025,1.74,.55)
    .box(amber,.16,1.02,0,.015,1.61,.48)
    .box(0x472926,.17,1.02,0,.02,1.58,.45)
    .box(0x7a4130,0,2.07,0,.36,.13,.73,.035)
    .box(0x7a4130,0,.09,0,.36,.18,.73,.03)
    .oval(ivory,.18,1.56,0,.028,.216,.216);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    c.oval(0x492719,.207,1.56+.178*Math.cos(a),.178*Math.sin(a),.006,.011,.011);
  }
  c.line(0x442215,[[.213,1.675,-.065],[.213,1.56,0],[.213,1.59,.118]],.009);
  const clock=place(scene,world,c.build("pendulum-clock"),-3.78,0,2.57,"indoor");
  const bob=new Craft().box(amber,.199,-.37,0,.012,.74,.016)
    .oval(amber,.199,-.72,0,.035,.108,.108).build("brass-pendulum");
  bob.position.y=1.29;
  clock.add(bob);
  return bob;
}

export function motorbike(scene,collision){
  const c=new Craft(), ink=0x332d30;
  for(const z of [-.56,.56]){
    c.add(new T.TorusGeometry(.23,.049,8,28).rotateY(Math.PI/2),ink,0,.28,z)
      .add(new T.TorusGeometry(.181,.015,6,24).rotateY(Math.PI/2),0xa09482,0,.28,z)
      .line(ink,[[0,.28,z],[0,.49,z*.74],[0,.71,z*.66]],.037);
  }
  c.box(rose,0,.56,-.28,.30,.20,.76,.06).box(ink,0,.707,-.265,.345,.11,.76,.05)
   .box(ink,0,.375,.105,.34,.079,.49,.025)
   .box(rose,0,.651,.382,.304,.52,.166,.055)
   .oval(ivory,0,.95,.467,.115,.096,.074)
   .box(ink,0,.963,.358,.64,.043,.045);
  return place(scene,collision.physicsWorld,c.build("motorbike"),-.79,.1,-5.69);
}
