import { Group,Vector3,Raycaster } from "three";
import { generalGoose,waddle } from "./GeneralGoose.js";
import { WildlifeEntity } from "../../domain/entity/WildlifeEntity.js";
import { day24 } from "../../domain/day24/Day24.js";
import { Craft, amber } from "../../infrastructure/interior/CozyCraft.js";

export const gate=new Vector3(26.5,0,18);
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export class GoosePatrol {
  constructor(scene,collision) {
    this.collision=collision;
    this.root=new Group();
    this.root.position.copy(gate);
    scene.add(this.root);
    this.roads=scene.userData.roadGroup;
    this.down=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,1);
    this.root.position.y=this.surface(gate);
    Object.assign(this,generalGoose());this.root.add(this.model);
    this.entity=new WildlifeEntity({species:"goose",medium:"ground",meshRoot:this.root,radius:.36});
    this.entity.attachPhysics(collision.physicsWorld);
    this.grain=new Craft();
    for(let i=0;i<28;i++) this.grain.oval(amber,Math.cos(i)*i*.008,.009,Math.sin(i)*i*.008,.016,.008,.008,i);
    this.grain=this.grain.build("grain"); scene.add(this.grain);this.grain.visible=false;
    this.time=0;this.chase=0;this.feed=0;this.started=false;
  }
  // Painted lanes sit above the collision plane and are marked noCollide.
  surface({x,z}){
    const base=this.collision.getGroundHeight(x,z);
    if(!this.roads)return base;
    this.down.ray.origin.set(x,base+.5,z);
    return Math.max(base,this.down.intersectObject(this.roads,true)[0]?.point.y??base);
  }
  separate(ctrl){
    const gp=this.root.position, pos=ctrl.vrm.scene.position, d=distance(gp,pos);
    if(d<.75 && d>.0001){
      pos.x=gp.x+(pos.x-gp.x)*.75/d;pos.z=gp.z+(pos.z-gp.z)*.75/d;
      ctrl.collisionSystem.resolvePosition(pos,.36);
    }
  }
  scatter(){
    this.feed=10;
    this.grain.visible=true;
    const a=this.root.position,b=this.grain.position;
    if(distance(a,b)>.05)this.root.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
    b.copy(a).add(new Vector3(0,.014,.47).applyQuaternion(this.root.quaternion));
    b.y=this.surface(b)+.012;
  }
  update(dt,p){
    this.time+=dt;
    const a=this.root.position;
    if(day24.stage==="gate" && !this.started && distance(p,gate)<4.6){
      this.started=true;this.chase=15; day24.gooseState="chasing";
    }
    this.feed=Math.max(0,this.feed-dt);
    this.grain.visible=this.feed>0;
    this.chase=Math.max(0,this.chase-dt);
    day24.gooseState=this.feed?"distracted":this.chase?"chasing":"guarded";
    const target=this.chase && distance(p,gate)<12?p:gate;
    const gap=distance(a,target), stop=target===p ? .79 : .04;
    const step=Math.min(dt*(this.chase?4.6:1.65),.16,Math.max(0,gap-stop));
    let moved=false;
    if(step>0 && !this.feed){
      const heading=Math.atan2(target.x-a.x,target.z-a.z);
      for(const offset of [0,.65,-.65,1.25,-1.25]){
        const angle=heading+offset;
        const b=new Vector3(a.x+step*Math.sin(angle),0,a.z+step*Math.cos(angle));
        this.collision.physicsWorld.resolveStaticPosition(b,.406,false);
        if(distance(a,b)>step+.001 || distance(b,target)>=gap-.0001 || distance(b,p)<Math.min(.76,distance(a,p)) || Math.hypot(b.x-25,b.z-16.5)<.82) continue;
        a.copy(b);a.y=this.surface(a);
        this.root.rotation.y=angle;moved=true;break;
      }
    }
    if(this.chase && !this.feed && distance(p,a)<1.05) day24.lostSlipper=true;
    waddle(this,moved,dt);
    if(moved) this.entity.syncBoundsFromMesh(.4);
  }
}
