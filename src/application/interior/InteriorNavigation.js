import { Vector3, Box3 } from "three";
import { NpcSmoothLocomotionHelper } from "../npc/NpcSmoothLocomotionHelper.js";

// Static furniture shares its bounds with movement and pathfinding.
// Seated contacts may exempt only their supporting seat, never walls.
export class InteriorNavigation {
  constructor(collision, npcs, player) {
    this.collision = collision;
    this.physicsWorld = collision?.physicsWorld || null;
    this.npcs = npcs;
    this.player = player;
    this._staticVersion = -1;
    this.boxes = null;
    this.routes = new WeakMap();
    this.syncBoxes();
  }
  syncBoxes() {
    const ver = this.physicsWorld?.staticVersion ?? 0;
    if (this._staticVersion === ver && this.boxes) return;
    this._staticVersion = ver;
    const cols = this.physicsWorld ? this.physicsWorld.staticColliders : (this.collision?.colliders || []);
    this.boxes = cols.map(c => {
      const b = c.isCircle ? new Box3(new Vector3(c.cx-c.circleRadius,0,c.cz-c.circleRadius),new Vector3(c.cx+c.circleRadius,2,c.cz+c.circleRadius))
        : c.localBox.clone().applyMatrix4(c.matrixWorld);
      return { box: b, seat: c.mesh?.userData.seatCollider };
    });
    this.routes = new WeakMap();
  }
  support(x,z) {
    this.syncBoxes();
    return this.boxes.find(b=>b.seat && x>=b.box.min.x-.12 && x<=b.box.max.x+.12 && z>=b.box.min.z-.12 && z<=b.box.max.z+.12);
  }
  clear(x,z,r=.20,ignore=null) {
    this.syncBoxes();
    if(x < -10.85+r || x > 10.85-r || z < -6.1+r || z > 6.1-r)return false;
    return !this.boxes.some(b=>{
      if(ignore?.has(b))return false;
      if(b.circle)return Math.hypot(x-b.circle.x,z-b.circle.z)<r+b.circle.r-0.00001;
      const q=b.box,dx=x-Math.max(q.min.x,Math.min(q.max.x,x)),dz=z-Math.max(q.min.z,Math.min(q.max.z,z));
      return dx*dx+dz*dz < r*r-1e-8;
    });
  }
  line(a,b,r=.20,ignore=null) {
    const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.035));
    for(let i=1;i<=n;i++)if(!this.clear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,r,ignore))return false;
    return true;
  }
  lineFree(a,b,r=.20,ignore=null,owner=null) {
    const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.035));
    for(let i=1;i<=n;i++){const px=a.x+(b.x-a.x)*i/n,pz=a.z+(b.z-a.z)*i/n;if(!this.clear(px,pz,r,ignore)||(owner&&this.blocked(px,pz,owner,r)))return false;}
    return true;
  }
  escapeBlocked(pos,dirX,dirZ,step,r,ignore,owner) {
    const axes=Math.abs(dirX)>=Math.abs(dirZ)?[[Math.sign(dirX),0,dirX],[0,Math.sign(dirZ),dirZ]]:[[0,Math.sign(dirZ),dirZ],[Math.sign(dirX),0,dirX]];
    for(const [ax,az,mag] of axes)if(Math.abs(mag)>.15){
      const nx=pos.x+ax*step,nz=pos.z+az*step;
      if(this.clear(nx,nz,r,ignore)&&!this.blocked(nx,nz,owner,r))return {x:nx,z:nz,dx:ax,dz:az};
    }
    for(const deg of [45,-45,85,-85,120,-120]){
      const rad=deg*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad),ex=dirX*c-dirZ*s,ez=dirX*s+dirZ*c;
      const nx=pos.x+ex*step,nz=pos.z+ez*step;
      if(this.clear(nx,nz,r,ignore)&&!this.blocked(nx,nz,owner,r))return {x:nx,z:nz,dx:ex,dz:ez};
    }
    return null;
  }
  replanAroundBodies(pos,goal,owner,r,ignore) {
    this.syncBoxes();
    const temporary=[],add=p=>temporary.push({circle:{x:p.x,z:p.z,r:Math.min(.34,Math.max(.24,Math.hypot(pos.x-p.x,pos.z-p.z)-r-.02))}});
    for(const n of this.npcs)if(n!==owner&&n.group.visible)add(n.group.position);
    if(owner!==this.player&&this.player?.vrm)add(this.player.vrm.scene.position);
    const count=this.boxes.length;this.boxes.push(...temporary);
    const detour=this.path(pos,goal,r,ignore);this.boxes.length=count;
    return detour;
  }
  path(start,end,r=.20,ignore=null) {
    if(!this.clear(end.x,end.z,r,ignore))return [];
    if(this.line(start,end,r,ignore))return [end.clone()];
    // Preserve narrow aisle access even when the grid does not sample
    // the aisle centre. Connect cardinal approaches to the exact goal.
    const terminals=[end.clone()];
    for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]])for(let d=.18;d<=2.2;d+=.18){
      const p=new Vector3(end.x+x*d,0,end.z+z*d);
      if(!this.line(end,p,r,ignore))break;
      terminals.push(p);
    }
    for(const p of terminals)if(this.line(start,p,r,ignore))return [p,end.clone()];
    const step=.18, nodes=[], open=[], seen=new Map();
    const key=(x,z)=>x+","+z;
    const add=(x,z,g,parent)=>{
      const k=key(x,z),old=seen.get(k);
      if(old && old.g<=g)return;
      const p=new Vector3(start.x+x*step,0,start.z+z*step);
      if(!this.clear(p.x,p.z,r,ignore) || (parent && !this.line(parent.p,p,r,ignore)))return;
      const node={x,z,p,g,f:g+Math.hypot(p.x-end.x,p.z-end.z),parent};
      seen.set(k,node);open.push(node);
    };
    add(0,0,0,null);
    let last=null,terminal=null;
    while(open.length && nodes.length<12000){
      let best=0;for(let i=1;i<open.length;i++)if(open[i].f<open[best].f)best=i;
      const n=open.splice(best,1)[0];
      if(n.closed)continue;n.closed=true;nodes.push(n);
      terminal=terminals.find(p=>n.p.distanceTo(p)<.3 && this.line(n.p,p,r,ignore));
      if(terminal){last=n;break;}
      for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])add(n.x+x,n.z+z,n.g+step*Math.hypot(x,z),n);
    }
    if(!last)return [];
    const route=[terminal,end.clone()];while(last.parent){route.unshift(last.p);last=last.parent;}
    const out=[];let origin=start;
    for(let i=0;i<route.length;){let j=route.length-1;while(j>i&&!this.line(origin,route[j],r,ignore))j--;out.push(route[j]);origin=route[j];i=j+1;}
    return out;
  }
  blocked(x,z,owner,r) {
    const ownerId = owner?.entity?.id || owner?.id || (owner === this.player ? "player" : null);
    if (owner !== this.player && this.physicsWorld?.isPointBlockedByHumanOrSlot(x, z, ownerId, r, { checkSlots: false })) return true;
    const others=this.npcs.filter(n=>n!==owner&&n.group.visible&&n.state!=="indoor");
    for(const n of others)if(Math.hypot(x-n.group.position.x,z-n.group.position.z)<r+.25)return true;
    const p=this.player?.vrm?.scene.position;
    const playerBusy = this.player?.posture === "busy_3d" || this.player?.entity?.getEffectiveBusy?.();
    if(owner!==this.player && p && Math.hypot(x-p.x,z-p.z)<r+(playerBusy?.48:.25))return true;
    return false;
  }
  seatApproach(point, support, yaw, radius) {
    const q=support.box,cands=[0,Math.PI,Math.PI/2,-Math.PI/2].map(off=>{
      const dx=Math.sin(yaw+off),dz=Math.cos(yaw+off);
      const tx=Math.abs(dx)>.001 ? ((dx>0?q.max.x+radius+.002:q.min.x-radius-.002)-point.x)/dx : Infinity;
      const tz=Math.abs(dz)>.001 ? ((dz>0?q.max.z+radius+.002:q.min.z-radius-.002)-point.z)/dz : Infinity;
      return new Vector3(point.x+dx*Math.min(tx,tz),0,point.z+dz*Math.min(tx,tz));
    });
    return cands.find(c=>this.clear(c.x,c.z,radius)) || cands[0];
  }

  move(pos,target,speed,dt,owner,{seat=false}={}) {
    this.syncBoxes();
    const r=.20,ignore=new Set();
    const ownerId = owner?.entity?.id || owner?.id || null;
    if (owner !== this.player && this.physicsWorld?.slots?.isNearReservedSpot(target.x, target.z, ownerId, 0.20)) {
      NpcSmoothLocomotionHelper.syncVelocityAfterCollision(owner, 0, 0, dt);
      return { arrived: false, abortedByReservation: true, steerX: 0, steerZ: 0, moved: 0 };
    }
    let route=this.routes.get(owner);
    const to=seat?this.support(target.x,target.z):null;
    const departing=this.support(pos.x,pos.z);
    const from=owner.departureYaw != null ? departing : null;
    const dockYaw=owner.taskYaw ?? (target.x>0?-Math.PI/2:Math.PI/2);
    const approach=to?this.seatApproach(target,to,dockYaw,r):null;
    if(!route || route.target.distanceToSquared(target)>.0001 || route.seat!==seat){
      const exit=from?this.seatApproach(pos,from,owner.departureYaw,r):null;
      route={target:target.clone(),seat,exit,departure:from,approach,docking:false,points:[]};
      this.routes.set(owner,route);
      if(exit)route.points=[exit];
    }
    if(route.exit){
      ignore.add(route.departure);
      if(pos.distanceTo(route.exit)<.004){
        ignore.delete(route.departure);route.exit=null;route.departure=null;owner.departureYaw=null;route.points=[];
      }
    }
    if(route.approach && pos.distanceTo(route.approach)<.004 && !route.exit){
      route.docking=true;route.points=[target.clone()];route.approach=null;
    }
    if(route.docking && to)ignore.add(to);
    let goal=route.exit || route.approach || target;
    if(!route.points.length && !route.exit)route.points=this.path(pos,goal,r,ignore);

    // Invalid chore anchors stop at the closest reachable contact point.
    if(!this.clear(goal.x,goal.z,r,ignore)){
      let best=null;
      for(let rad=.06;rad<=.66&&!best;rad+=.06)for(let i=0;i<24;i++){
        const p=new Vector3(target.x+Math.sin(i*Math.PI/12)*rad,0,target.z+Math.cos(i*Math.PI/12)*rad);
        if(this.clear(p.x,p.z,r,ignore)&&(!best||p.distanceTo(pos)<best.distanceTo(pos)))best=p;
      }
      if(!best)return {arrived:false,steerX:0,steerZ:0};
      if(route.exit && goal===route.exit)route.exit=best;
      else if(route.approach && goal===route.approach)route.approach=best;
      goal=best;
    }

    if(!route.points.length){
      if(pos.distanceTo(goal)<.004)return {arrived:!route.exit && !route.approach,steerX:0,steerZ:0};
      route.retry=(route.retry||0)+dt;
      if(route.retry>.5){route.points=this.path(pos,goal,r,ignore);route.retry=0;}
      return {arrived:false,steerX:0,steerZ:0};
    }
    // Directional, time-bounded right of way prevents walkers from deadlocking.
    const p0=route.points[0],tdx=p0.x-pos.x,tdz=p0.z-pos.z,td=Math.hypot(tdx,tdz)||1,toX=tdx/td,toZ=tdz/td;
    const priority=this.npcs.indexOf(owner);
    const blockedAhead=priority>0 && this.npcs.slice(0,priority).some(n => {
      if(!n.group.visible||n.isSeated||n.conversationHeld||n.isTalkingFlag||!this.routes.get(n)?.points.length||(n._currentWalkSpeed??0)<=.15)return false;
      const ox=n.group.position.x-pos.x,oz=n.group.position.z-pos.z,od=Math.hypot(ox,oz);
      return od<.75 && od>1e-4 && (ox*toX+oz*toZ)/od>.25;
    });
    if(blockedAhead && (route.yieldWait||0)<.70){route.yieldWait=(route.yieldWait||0)+dt;return {arrived:false,steerX:0,steerZ:0};}
    if(!blockedAhead)route.yieldWait=0;
    let turnAngle=0;
    if(route.points.length>1 && !route.exit && !route.docking){
      const p0=route.points[0],p1=route.points[1],d0=Math.hypot(p0.x-pos.x,p0.z-pos.z);
      if(d0<.56 && this.lineFree(pos,p1,r,ignore,owner))route.points.shift();
      else if(d0<.85 && d0>1e-4){
        const l1=Math.hypot(p1.x-p0.x,p1.z-p0.z);
        if(l1>1e-4)turnAngle=Math.acos(Math.max(-1,Math.min(1,((p0.x-pos.x)/d0)*((p1.x-p0.x)/l1)+((p0.z-pos.z)/d0)*((p1.z-p0.z)/l1))));
      }
    }
    const sx=pos.x,sz=pos.z;
    if(owner?.group?.rotation && !route.exit && !route.docking && route.points.length){
      const next=route.points[0];let tx=next.x,tz=next.z;
      const dNext=Math.hypot(next.x-pos.x,next.z-pos.z);
      if(route.points.length>1 && dNext<.72){
        const p1=route.points[1],l1=Math.hypot(p1.x-next.x,p1.z-next.z);
        if(l1>.01)for(const dAhead of [.62,.40,.22]){
          const lx=next.x+(p1.x-next.x)/l1*Math.min(dAhead,l1),lz=next.z+(p1.z-next.z)/l1*Math.min(dAhead,l1);
          if(this.lineFree(pos,{x:lx,z:lz},r,ignore,owner)){tx=lx;tz=lz;break;}
        }
      }
      const dx=tx-pos.x,dz=tz-pos.z,dGoal=Math.hypot(goal.x-pos.x,goal.z-pos.z);
      if(Math.hypot(dx,dz)<.001){route.points.shift();}
      else{
        const vel=NpcSmoothLocomotionHelper.stepCurvedVelocity(owner,dx,dz,speed,dt,dGoal,true);
        if(vel.pivoting)return {arrived:false,steerX:vel.aimX,steerZ:vel.aimZ,turnAngle,pivoting:true,moved:0};
        let rem=Math.min(vel.speed*dt,speed*dt,.3),vx=vel.vx/Math.max(1e-5,vel.speed),vz=vel.vz/Math.max(1e-5,vel.speed),turnX=vel.aimX,turnZ=vel.aimZ;
        while(rem>0 && route.points.length){
          const cdx=tx-pos.x,cdz=tz-pos.z,cd=Math.hypot(cdx,cdz);
          if(cd<(route.points.length>1?.08:.002)){route.points.shift();break;}
          const dock=route.points.length===1 && cd<.18,step=Math.min(.04,rem,route.points.length===1?cd:rem);
          let ux=dock?cdx/cd:vx,uz=dock?cdz/cd:vz,x=pos.x+ux*step,z=pos.z+uz*step;
          if(!this.clear(x,z,r,ignore)||this.blocked(x,z,owner,r)){
            x=pos.x+(cdx/cd)*Math.min(step,cd);z=pos.z+(cdz/cd)*Math.min(step,cd);
            if(!this.clear(x,z,r,ignore)||this.blocked(x,z,owner,r)){
              const esc=this.escapeBlocked(pos,cdx/cd,cdz/cd,Math.min(step,cd),r,ignore,owner);
              if(esc){x=esc.x;z=esc.z;turnX=esc.dx;turnZ=esc.dz;}
              else{
                route.wait=(route.wait||0)+dt;
                if(route.wait>.55){
                  const detour=this.replanAroundBodies(pos,goal,owner,r,ignore);
                  if(detour.length)route.points=detour;
                  route.wait=0;
                }
                break;
              }
            } else {turnX=cdx/cd;turnZ=cdz/cd;}
          }
          route.wait=0;pos.x=x;pos.z=z;rem-=step;
        }
        const md=Math.hypot(pos.x-sx,pos.z-sz);
        NpcSmoothLocomotionHelper.syncVelocityAfterCollision(owner,pos.x-sx,pos.z-sz,dt);
        return {arrived:!route.points.length && !route.exit && !route.approach,steerX:turnX,steerZ:turnZ,turnAngle,pivoting:false,moved:md};
      }
      return {arrived:!route.points.length && !route.exit && !route.approach,steerX:0,steerZ:0,turnAngle,pivoting:false,moved:0};
    }
    let remaining=Math.min(speed*dt,.3);
    while(remaining>0 && route.points.length){
      if(route.points.length>1 && !route.exit && !route.docking && Math.hypot(route.points[0].x-pos.x,route.points[0].z-pos.z)<.48 && this.lineFree(pos,route.points[1],r,ignore,owner)){route.points.shift();continue;}
      const next=route.points[0];let tx=next.x,tz=next.z;
      const dNext=Math.hypot(next.x-pos.x,next.z-pos.z);
      if(route.points.length>1 && !route.exit && !route.docking && dNext<.52){
        const p1=route.points[1],l1=Math.hypot(p1.x-next.x,p1.z-next.z);
        if(l1>.01){
          const lx=next.x+(p1.x-next.x)/l1*Math.min(.32,l1),lz=next.z+(p1.z-next.z)/l1*Math.min(.32,l1);
          if(this.lineFree(pos,{x:lx,z:lz},r,ignore,owner)){tx=lx;tz=lz;}
        }
      }
      const dx=tx-pos.x,dz=tz-pos.z,d=Math.hypot(dx,dz);
      if(d<.001){route.points.shift();continue;}
      let step=Math.min(.04,remaining,d),x=pos.x+dx/d*step,z=pos.z+dz/d*step;
      if(!this.clear(x,z,r,ignore)||this.blocked(x,z,owner,r)){
        const esc=!route.exit&&!route.docking?this.escapeBlocked(pos,dx/d,dz/d,step,r,ignore,owner):null;
        if(esc){x=esc.x;z=esc.z;}
        else{
          route.wait=(route.wait||0)+dt;
          if(route.wait>.55 && !route.exit && !route.docking){
            const detour=this.replanAroundBodies(pos,goal,owner,r,ignore);
            if(detour.length)route.points=detour;
            route.wait=0;
          }
          break;
        }
      }
      route.wait=0;
      pos.x=x;pos.z=z;remaining-=step;
    }
    return {arrived:!route.points.length && !route.exit && !route.approach,steerX:pos.x-sx,steerZ:pos.z-sz,turnAngle};
  }
  movePlayer(pos,velocity,dt){
    this.syncBoxes();
    const r=.20,n=Math.max(1,Math.ceil(velocity.length()*dt/.04)),dx=velocity.x*dt/n,dz=velocity.z*dt/n;
    for(let i=0;i<n;i++){
      if(this.clear(pos.x+dx,pos.z,r)&&!this.blocked(pos.x+dx,pos.z,this.player,r))pos.x+=dx;
      if(this.clear(pos.x,pos.z+dz,r)&&!this.blocked(pos.x,pos.z+dz,this.player,r))pos.z+=dz;
    }
  }
}
