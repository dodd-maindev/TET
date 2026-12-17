import assert from "node:assert/strict";
import fs from "node:fs";
import * as T from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {CozyFamilyRig} from "../src/infrastructure/npc/CozyFamilyRig.js";
for(const [file,role,scale] of [["Grandma","grandma",.86],["Me","mom",.94]]){
 const bytes=fs.readFileSync("public/models/"+file+"Cozy.glb");
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),"");
 const limbs=Object.fromEntries("head leftArm leftElbow rightArm rightElbow leftLeg leftKnee rightLeg rightKnee leftGrip rightGrip".split(" ").map(k=>[k,new T.Group()]));
 const group=new T.Group();group.add(scene);
 const rig=new CozyFamilyRig(scene,limbs,false);scene.scale.setScalar(scale);
 const npc={role,group,limbs,stylizedRoot:new T.Group(),elapsed:0,state:"busy",currentChoreAnim:"idle",seatHeight:.44,interiorNavigation:{boxes:[]}};
 assert.ok(rig.cloth.panels.length>0);
 let maxMotion=0;
 const t0=performance.now();
 for(let i=0;i<180;i++){
  npc.elapsed+=1/60;group.position.x=.15*Math.sin(i*.04);
  npc.isSeated=i>=60&&i<120;
  limbs.leftLeg.rotation.x=limbs.rightLeg.rotation.x=npc.isSeated?-1.3:0;
  limbs.leftKnee.rotation.x=limbs.rightKnee.rotation.x=npc.isSeated?1.3:0;
  rig.sync(npc);
  for(const p of rig.cloth.panels)for(const n of p.nodes){
   assert.ok(Number.isFinite(n.p.x+n.p.y+n.p.z),"finite cloth");
   if(n.mass){assert.ok(n.p.y>=.024-1e-6);maxMotion=Math.max(maxMotion,n.p.distanceTo(n.target));}
   else assert.ok(n.p.distanceTo(n.target)<.00001,"waist pinned");
  }
 }
 assert.ok(maxMotion>.001,"cloth actually simulated");
 console.log(role,"particles",rig.cloth.panels.reduce((s,p)=>s+p.nodes.length,0),"ms/frame",((performance.now()-t0)/180).toFixed(2),"motion",maxMotion.toFixed(3));
}
