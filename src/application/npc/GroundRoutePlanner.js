import { Vector3 } from "three";

/** Finds a walkable route through a bounded area using the caller’s collision queries. */
export function findGroundRoute(start, end, isClear, line) {
  if(!isClear(end.x,end.z))return [];
  if(line(start,end))return [end.clone()];
  // Preserve narrow aisle access even when the grid does not sample
  // the aisle centre. Connect cardinal approaches to the exact goal.
  const terminals=[end.clone()];
  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]])for(let d=.18;d<=2.2;d+=.18){
    const p=new Vector3(end.x+x*d,0,end.z+z*d);
    if(!line(end,p))break;
    terminals.push(p);
  }
  for(const p of terminals)if(line(start,p))return [p,end.clone()];
  const step=.18, nodes=[], open=[], seen=new Map();
  const key=(x,z)=>x+","+z;
  const add=(x,z,g,parent)=>{
    const k=key(x,z),old=seen.get(k);
    if(old && old.g<=g)return;
    const p=new Vector3(start.x+x*step,0,start.z+z*step);
    if(!isClear(p.x,p.z) || (parent && !line(parent.p,p)))return;
    const node={x,z,p,g,f:g+Math.hypot(p.x-end.x,p.z-end.z),parent};
    seen.set(k,node);open.push(node);
  };
  add(0,0,0,null);
  let last=null,terminal=null;
  while(open.length && nodes.length<12000){
    let best=0;for(let i=1;i<open.length;i++)if(open[i].f<open[best].f)best=i;
    const n=open.splice(best,1)[0];
    if(n.closed)continue;n.closed=true;nodes.push(n);
    terminal=terminals.find(p=>n.p.distanceTo(p)<.3 && line(n.p,p));
    if(terminal){last=n;break;}
    for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])add(n.x+x,n.z+z,n.g+step*Math.hypot(x,z),n);
  }
  if(!last)return [];
  const route=[terminal,end.clone()];while(last.parent){route.unshift(last.p);last=last.parent;}
  const out=[];let origin=start;
  for(let i=0;i<route.length;){let j=route.length-1;while(j>i&&!line(origin,route[j]))j--;out.push(route[j]);origin=route[j];i=j+1;}
  return out;
}
