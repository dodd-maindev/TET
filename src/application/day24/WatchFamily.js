import { Craft,amber } from "../../infrastructure/interior/CozyCraft.js";
import { PropEntity } from "../../domain/entity/PropEntity.js";
import { place } from "./KitchenModel.js";
import { watchLines } from "../../domain/day24/FamilyLines.js";
import * as T from "three";
export function seatParents(yard,spawn){
  const {scene,playerCtrl}=yard;
  const makeStool=(name,x,z)=>{
    const c=new Craft().box(0x9c492a,0,.35,0,.42,.07,.42,.02);
    for(const a of [-.15,.15])for(const b of [-.15,.15])c.box(0x673122,a,.16,b,.06,.32,.06);
    c.box(amber,0,.334,.211,.38,.009,.004);
    const stool=place(scene,c.build(name),x,.1,z);
    new PropEntity({meshRoot:stool,category:name}).attachPhysics(playerCtrl.collisionSystem.physicsWorld);
  };
  makeStool("watch-stool-player",2.25,-3.22);
  return [-1,1].map(s=>{
    const x=2.25+s*.76,z=-6.05; makeStool("watch-stool",x,z);
    const who=s<0?"mom":"dad", n=spawn("watch-"+who,s<0?"Mẹ":"Bố",who,who,x,z);
    n.sitAtTable(x,z,-s*.41,.385);n.group.position.y=.1;
    n.entity.syncPosition();yard.npcs.push(n); return n;
  });
}
const eye=new T.Vector3(2.25,1.46,-3.32),look=new T.Vector3(2.25,1.13,-6);
export function reminisce(w,dt){
  if(!w.family)return false;
  for(const n of w.family)n.update(dt,w.eye);
  if(!w.pause && !w.drag && w.simmer>=[5,17,30][w.beat])w.pause="in";
  if(!w.pause)return false;
  const step=w.pause==="in"?dt*1.8:w.pause==="out"?-dt*1.8:0;
  w.pan=T.MathUtils.clamp((w.pan??0)+step,0,1);
  const t=w.pan*w.pan*(3-2*w.pan);
  w.eye.set(2.25,2.64,-2.81).lerp(eye,t);
  w.look.set(2.25,.38,-4.85).lerp(look,t);
  if(w.pause==="in" && w.pan===1){
    w.pause="talk";
    w.dialogue.startDialogue(watchLines[w.beat++],()=>{w.pause="out";});
  }else if(w.pause==="out" && !w.pan)w.pause=null;
  return true;
}
