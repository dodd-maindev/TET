import assert from "node:assert/strict";
import * as T from "three";
globalThis.Image=class {};
T.TextureLoader.prototype.load=()=>new T.Texture();
globalThis.localStorage={getItem:()=>null};
globalThis.window={devicePixelRatio:1,addEventListener(){},matchMedia:()=>({matches:false})};
const ctx=new Proxy({}, {get:(t,k)=>k==="measureText"?s=>({width:s.length*10}):k==="getImageData"?()=>({data:new Uint8ClampedArray(1024*1024*4)}):k==="createLinearGradient"||k==="createRadialGradient"?()=>({addColorStop(){}}):()=>{}});
globalThis.document={createElement:()=>({getContext:()=>ctx,addEventListener(){},style:{}})};
const {HouseInteriorSceneBuilder}=await import("../src/infrastructure/interior/HouseInteriorSceneBuilder.js");
const {VillageCollisionSystem}=await import("../src/application/VillageCollisionSystem.js");
const {InteriorNavigation}=await import("../src/application/interior/InteriorNavigation.js");
const {FamilyRoutineSchedule}=await import("../src/domain/FamilyRoutineSchedule.js");
const scene=new T.Scene();HouseInteriorSceneBuilder.build(scene,{id:"character-home"});
const collision=new VillageCollisionSystem();collision.collectFromScene(scene);
const nav=new InteriorNavigation(collision,[],null);
console.log('scene colliders',collision.colliders.length);
for(const role of ['mom','dad','grandma','grandpa'])for(const task of FamilyRoutineSchedule.getRoutinesForRole(role)){
 const target=new T.Vector3(task.x,0,task.z),p=new T.Vector3(0,0,4),owner={};
 let res;
 for(let i=0;i<3000;i++){res=nav.move(p,target,2.2,1/30,owner,{seat:task.seat});if(res.arrived)break;}
 assert.ok(res.arrived,role+" "+task.anim+" unreachable");
 console.log(role,task.anim,res.arrived,p.toArray().map(n=>n.toFixed(2)).join(','),'anchor delta',p.distanceTo(target).toFixed(3));
}

// Check the exact standing endpoints used by Sitting.fbx.
for(const x of [-1.60,1.60])for(const z of [-1.10,-.10]){
 const end=new T.Vector3(x+Math.sign(-x)*.47,0,z),p=new T.Vector3(0,0,4),owner={};let result;
 for(let i=0;i<1200;i++){result=nav.move(p,end,2.15,1/30,owner);if(result.arrived)break;}
 assert.ok(result.arrived,"Alice sofa approach "+x+","+z);
}
console.log("PASS Alice approaches all four sofa places");

const walkers=[
 {group:{visible:true,position:new T.Vector3(-2.8,0,2.5)}},
 {group:{visible:true,position:new T.Vector3(2.8,0,2.5)}}
];
nav.npcs=walkers;
const goals=[walkers[1].group.position.clone(),walkers[0].group.position.clone()];
const done=[false,false];
for(let frame=0;frame<1800&&!done.every(Boolean);frame++){
 for(let i=0;i<2;i++)if(!done[i])done[i]=nav.move(walkers[i].group.position,goals[i],1.8,1/30,walkers[i]).arrived;
 assert.ok(walkers[0].group.position.distanceTo(walkers[1].group.position)>=.45-1e-6,"NPC bodies overlap");
}
assert.ok(done.every(Boolean),"crossing NPCs deadlocked "+walkers.map(n=>n.group.position.toArray().join(",")).join(" / "));
console.log("PASS two NPCs crossing without overlap");

nav.npcs=[];
for (const role of ["grandma","grandpa"]) {
 const tasks=FamilyRoutineSchedule.getRoutinesForRole(role),p=new T.Vector3(tasks[0].x,0,tasks[0].z),owner={departureYaw:tasks[0].yaw};
 for (const task of [...tasks.slice(1),tasks[0]]) {
   nav.routes.delete(owner);
   let result;
   for(let i=0;i<1800;i++){result=nav.move(p,new T.Vector3(task.x,0,task.z),2.2,1/30,owner,{seat:task.seat});if(result.arrived)break;}
   if(task.seat)owner.departureYaw=task.yaw;
   assert.ok(result.arrived,role+" departure to "+task.anim+" failed at "+p.toArray());
 }
}
console.log("PASS grandparents leave seats and complete full routine cycles");

const {NpcCharacterAgent}=await import("../src/application/npc/NpcCharacterAgent.js");
const actors=["mom","grandma","grandpa","dad"].map(role=>{
 const task=FamilyRoutineSchedule.getRoutinesForRole(role)[0];
 const n=new NpcCharacterAgent({id:"test-"+role,name:role,role,homePos:[task.x,0,task.z],greetPos:[0,0,3],scene});
 if(task.seat)n.sitAtTable(task.x,task.z,task.yaw,task.seatH);
 n.interiorNavigation=nav;
 return n;
});
nav.npcs=actors;
nav.player={vrm:{scene:new T.Group()}};
nav.player.vrm.scene.position.set(0,0,4.4);
const destinations=[[1.75,2.50],[-.85,2.95],[.85,2.95],[-1.75,2.50]];
actors.forEach((n,i)=>n.assignTask(...destinations[i],0,false));
for(let frame=0;frame<2400&&actors.some(n=>n.state==="walking_task");frame++){
 for(const n of actors)n.update(1/60,nav.player.vrm.scene.position);
}
assert.ok(actors.every(n=>n.state==="busy"),"welcome blocked "+actors.map(n=>n.role+":"+n.state+":"+n.group.position.toArray()).join(" / "));
const dad=actors[3],before=dad.group.rotation.y;
dad.beginConversation();
const listener=dad.group.position.clone().add(new T.Vector3(2,0,0));
dad.update(.1,listener);
assert.ok(dad.group.rotation.y>before && dad.group.rotation.y<Math.PI/2,"turn must be gradual");
for(let i=0;i<120;i++)dad.update(1/60,listener);
assert.ok(Math.abs(dad.group.rotation.y-Math.PI/2)<.01,"faces player");
dad.setTalking(false);
dad.update(.1,listener);
assert.ok(dad.conversationHeld,"keeps attention while player speaks");
dad.endConversation();
for(let i=0;i<150;i++)dad.update(1/60,listener);
assert.ok(Math.abs(dad.group.rotation.y-before)<.03 && dad.choreYaw==null,"restores chore heading");
console.log("PASS actual NPC welcome, gradual conversation turn, listening and returning to work");
