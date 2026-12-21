import { findPassingPocket, stepPassingPocket } from "./InteriorRightOfWay.js";
import { sweptInteriorClear } from "./InteriorSweptClearance.js";
import { findGroundRoute } from "../npc/GroundRoutePlanner.js";
import { Vector3, Box3 } from "three";
import { NpcSmoothLocomotionHelper } from "../npc/NpcSmoothLocomotionHelper.js";
import { interiorBodies, crowdBlocks, needsDetour, stationaryAhead } from "./InteriorCrowdObstacles.js";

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
      const circle = c.isCircle ? { x: c.cx, z: c.cz, r: c.circleRadius } : null;
      return { box: b, circle, seat: c.mesh?.userData.seatCollider };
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
    this.syncBoxes();
    if (b.x < -10.85+r || b.x > 10.85-r || b.z < -6.1+r || b.z > 6.1-r) return false;
    return sweptInteriorClear(this.boxes, a, b, r, ignore);
  }
  lineFree(a,b,r=.20,ignore=null,owner=null) {
    if (!this.line(a,b,r,ignore)) return false;
    const bodies = owner ? interiorBodies(this, owner, r) : [];
    const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.035));
    for(let i=1;i<=n;i++){const px=a.x+(b.x-a.x)*i/n,pz=a.z+(b.z-a.z)*i/n;if(crowdBlocks(bodies,px,pz,a))return false;}
    return true;
  }
  replanAroundBodies(pos,goal,r,ignore,bodies) {
    this.syncBoxes();
    if (crowdBlocks(bodies, goal.x, goal.z)) return [];
    const temporary = bodies.map(body => ({
      circle: { x: body.x, z: body.z,
        r: Math.max(0, Math.min(body.radius + .04, Math.hypot(pos.x - body.x, pos.z - body.z) - .005) - r) },
    }));
    const count = this.boxes.length;
    this.boxes.push(...temporary);
    try { return this.path(pos, goal, r, ignore); }
    finally { this.boxes.length = count; }
  }
  path(start,end,r=.20,ignore=null) {
    return findGroundRoute(start, end, (x,z) => this.clear(x,z,r,ignore), (a,b) => this.line(a,b,r,ignore));
  }
  blocked(x,z,owner,r) {
    return crowdBlocks(interiorBodies(this, owner, r), x, z);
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
    const bodies = interiorBodies(this, owner, r);
    const canStep = (x, z) => this.line(pos, { x, z }, r, ignore) && !crowdBlocks(bodies, x, z, pos);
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
      // Finish the exit before re-enabling the seat collider (clearance is only 2 mm).
      if(pos.distanceTo(route.exit)<1e-6){
        ignore.delete(route.departure);route.exit=null;route.departure=null;owner.departureYaw=null;route.points=[];
      }
    }
    if(route.approach && pos.distanceTo(route.approach)<.00001 && !route.exit){
      // Face the table while still in the aisle, then back onto the seat.
      if (owner.turnToward && Math.cos(owner.group.rotation.y - dockYaw) < Math.cos(.09)) {
        NpcSmoothLocomotionHelper.syncVelocityAfterCollision(owner, 0, 0, dt);
        return {arrived:false, pivoting:true, moved:0, steerX:Math.sin(dockYaw), steerZ:Math.cos(dockYaw)};
      }
      route.docking=true;route.points=[target.clone()];route.approach=null;
    }
    if(route.docking && to)ignore.add(to);
    let goal=route.exit || route.approach || target;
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

    if (route.yielding) {
      const sx = pos.x, sz = pos.z;
      const result = stepPassingPocket(route.yielding, pos, owner.group?.rotation.y ?? 0, speed, dt, canStep);
      NpcSmoothLocomotionHelper.syncVelocityAfterCollision(owner, pos.x - sx, pos.z - sz, dt);
      if (result) return result;
      route.yielding = null;
      route.points = [];
      route.issued = false;
    }
    if (!route.exit && !route.docking && bodies.some(({controller}) => {
      const retreat = this.routes.get(controller)?.yielding;
      return retreat?.blocker === owner && retreat.points.length;
    })) {
      // Keep the retreat lane clear until the other walker has stepped aside.
      route.points = [];
      route.issued = false;
      NpcSmoothLocomotionHelper.syncVelocityAfterCollision(owner, 0, 0, dt);
      return {arrived:false, steerX:0, steerZ:0, moved:0};
    }
    const atObstruction = () => {
      route.wait = (route.wait || 0) + dt;
      if (route.wait < .28 || route.exit || route.docking) return;
      route.wait = 0;
      // Claim a passing side before both walkers plan the same detour.
      route.yielding = findPassingPocket(this, owner, pos, route.points[0] || goal, bodies, r, ignore);
      if (!route.yielding) {
        const detour = this.replanAroundBodies(pos, goal, r, ignore, bodies);
        if (detour.length) route.points = detour;
      }
    };

    if (!route.points.length && !route.exit && !route.issued) {
      route.points = this.replanAroundBodies(pos, goal, r, ignore, bodies);
      if (!route.points.length) route.points = this.path(pos, goal, r, ignore);
      route.issued = true;
    }
    if(!route.points.length){
      if(pos.distanceTo(goal)<.004)return {arrived:!route.exit && !route.approach,steerX:0,steerZ:0};
      route.retry=(route.retry||0)+dt;
      if(route.retry>.5){route.issued=false;route.retry=0;}
      return {arrived:false,steerX:0,steerZ:0};
    }
    if (stationaryAhead(bodies, pos, route.points[0])) {
      route.stationaryRetry = (route.stationaryRetry ?? 0) - dt;
      if (route.stationaryRetry <= 0 && !route.exit && !route.docking) {
        const detour = this.replanAroundBodies(pos, goal, r, ignore, bodies);
        if (detour.length) route.points = detour;
        route.stationaryRetry = .35;
      }
      if (stationaryAhead(bodies, pos, route.points[0])) {
        NpcSmoothLocomotionHelper.syncVelocityAfterCollision(owner, 0, 0, dt);
        return { arrived: false, steerX: 0, steerZ: 0, moved: 0, waitingForClearance: true };
      }
    } else route.stationaryRetry = 0;
    if (!route.exit && !route.docking && needsDetour(route, pos, dt)) {
      const detour = this.replanAroundBodies(pos, goal, r, ignore, bodies);
      if (detour.length) route.points = detour;
    }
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
      // Only the lineFree shortcut above may skip a bend. Even a few cm
      // of early turning can put the next segment through a table corner.
      const next = route.points[0], tx = next.x, tz = next.z;
      const dx=tx-pos.x,dz=tz-pos.z,dGoal=Math.hypot(goal.x-pos.x,goal.z-pos.z);
      if(Math.hypot(dx,dz)<1e-6){route.points.shift();}
      else{
        const vel=NpcSmoothLocomotionHelper.stepCurvedVelocity(owner,dx,dz,speed,dt,dGoal,true);
        if(vel.pivoting)return {arrived:false,steerX:vel.aimX,steerZ:vel.aimZ,turnAngle,pivoting:true,moved:0};
        let rem=Math.min(vel.speed*dt,speed*dt,.3),vx=vel.vx/Math.max(1e-5,vel.speed),vz=vel.vz/Math.max(1e-5,vel.speed),turnX=vel.aimX,turnZ=vel.aimZ;
        while(rem>0 && route.points.length){
          const cdx=tx-pos.x,cdz=tz-pos.z,cd=Math.hypot(cdx,cdz);
          if (cd < 1e-6) { route.points.shift(); break; }
          const step = Math.min(.04, rem, cd);
          let x = pos.x + vx * step, z = pos.z + vz * step;
          // Preserve visibility of the waypoint during curved steering.
          // Close the final centimetres along the validated segment.
          if (cd < .18 || vx * cdx + vz * cdz <= 0 || !canStep(x,z)
              || !this.line({x,z}, next, r, ignore)) {
            x = pos.x + cdx / cd * step;
            z = pos.z + cdz / cd * step;
            if (!canStep(x,z)) {
              atObstruction();
              if (pos.x === sx && pos.z === sz) { turnX = 0; turnZ = 0; }
              break;
            }
            turnX = cdx / cd; turnZ = cdz / cd;
          }
          route.wait=0;pos.x=x;pos.z=z;rem-=step;
        }
        const md=Math.hypot(pos.x-sx,pos.z-sz);
        NpcSmoothLocomotionHelper.syncVelocityAfterCollision(owner,pos.x-sx,pos.z-sz,dt);
        return {arrived:!route.points.length && !route.exit && !route.approach,steerX:turnX,steerZ:turnZ,turnAngle,pivoting:false,moved:md};
      }
      return {arrived:!route.points.length && !route.exit && !route.approach,steerX:0,steerZ:0,turnAngle,pivoting:false,moved:0};
    }
    const backing = route.docking && owner.turnToward;
    let remaining=Math.min((backing ? Math.min(speed, .85) : speed)*dt,.3);
    while(remaining>0 && route.points.length){
      if(route.points.length>1 && !route.exit && !route.docking && Math.hypot(route.points[0].x-pos.x,route.points[0].z-pos.z)<.48 && this.lineFree(pos,route.points[1],r,ignore,owner)){route.points.shift();continue;}
      const next = route.points[0], dx = next.x-pos.x, dz = next.z-pos.z, d = Math.hypot(dx,dz);
      if (d < 1e-6) { route.points.shift(); continue; }
      const step = Math.min(.04,remaining,d), x = pos.x+dx/d*step, z = pos.z+dz/d*step;
      if (!canStep(x,z)) { atObstruction(); break; }
      route.wait=0;
      pos.x=x;pos.z=z;remaining-=step;
    }
    const moved = Math.hypot(pos.x-sx,pos.z-sz);
    return {arrived:!route.points.length && !route.exit && !route.approach, moved,
      steerX:backing ? Math.sin(dockYaw) : pos.x-sx, steerZ:backing ? Math.cos(dockYaw) : pos.z-sz,turnAngle};
  }
  movePlayer(pos,velocity,dt){
    this.syncBoxes();
    const r=.20,n=Math.max(1,Math.ceil(velocity.length()*dt/.04)),dx=velocity.x*dt/n,dz=velocity.z*dt/n;
    const bodies = interiorBodies(this, this.player, r);
    for(let i=0;i<n;i++){
      if(this.clear(pos.x+dx,pos.z,r)&&!crowdBlocks(bodies,pos.x+dx,pos.z,pos))pos.x+=dx;
      if(this.clear(pos.x,pos.z+dz,r)&&!crowdBlocks(bodies,pos.x,pos.z+dz,pos))pos.z+=dz;
    }
  }
}
