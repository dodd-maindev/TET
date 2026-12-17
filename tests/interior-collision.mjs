import assert from "node:assert/strict";
import * as T from "three";
import {VillageCollisionSystem} from "../src/application/VillageCollisionSystem.js";
import {InteriorNavigation} from "../src/application/interior/InteriorNavigation.js";
const scene=new T.Scene();
function box(w,h,d,x,z,seat=false){const m=new T.Mesh(new T.BoxGeometry(w,h,d));m.position.set(x,h/2,z);m.userData.solidCollider=true;m.userData.seatCollider=seat;scene.add(m);return m;}
box(.18,4,4.4,4.2,-4.1);box(.18,4,4.4,4.2,4.1);
const chair=box(.68,.34,1.85,1.68,-.6,true);box(.68,.34,1.85,-1.68,-.6,true);box(1.86,.53,1.38,0,-.6);
const collision=new VillageCollisionSystem();collision.collectFromScene(scene);
assert.ok(collision.colliders.some(c=>c.mesh===chair),"low sofa registered");
const npcs=[],player={vrm:{scene:new T.Group()}};
player.vrm.scene.position.set(0,0,4);
const nav=new InteriorNavigation(collision,npcs,player);
assert.equal(nav.clear(1.68,-.6),false);
assert.equal(nav.clear(4.2,-3),false);
for(const [a,b] of [[[-2,0,-3],[6,0,-3]],[[0,0,3],[0,0,-3]],[[3,0,-.6],[1.40,0,-1.1]]]){
 const p=new T.Vector3(...a),goal=new T.Vector3(...b),owner={group:{position:p,visible:true}};
 const seat=b[0]===1.4;
 let res;
 for(let i=0;i<1800;i++){
   const before=p.clone();res=nav.move(p,goal,2.2,1/60,owner,{seat});
   assert.ok(p.distanceTo(before)<.04);
   const ignore=seat?new Set([nav.support(goal.x,goal.z)]):null;
   assert.ok(nav.clear(p.x,p.z,.20,ignore),"NPC penetrated geometry");
   if(res.arrived)break;
 }
 assert.ok(res.arrived,"route failed "+a+" to "+b);
}
for(const dt of [1/144,1/30,.25,1]){
 let p=new T.Vector3(3,0,-3);
 nav.movePlayer(p,new T.Vector3(15,0,0),dt);
 assert.ok(p.x<=3.91001,"tunnelled through wall");
 p=new T.Vector3(3,0,-.6);
 nav.movePlayer(p,new T.Vector3(-15,0,0),dt);
 assert.ok(p.x>=2.21999,"tunnelled through sofa");
}
const n={group:{visible:true,position:new T.Vector3(0,0,2)}};
npcs.push(n);
const p=new T.Vector3(0,0,4);nav.movePlayer(p,new T.Vector3(0,0,-10),.5);
assert.ok(p.distanceTo(n.group.position)>=.45-1e-6,"player penetrated NPC");
console.log("PASS low furniture, room doorway routing, seated approach, fast-frame sweeps, dynamic body blocking");
