// Coordinates shared by the countryside, quest targets and the family visit.
export const cemetery={x:-60,z:-87.5};
export const entrance={x:cemetery.x,z:cemetery.z+10.25};
export const rows=[-79.7,-83.7,-87.7,-91.7,-95.7];
export const columns=[-4.4,-1.75,1.75,4.4].map(dx=>cemetery.x+dx);
export const grave={x:columns[0],z:rows[2]+1.7};
export const mapExtent=105;
export const cemeteryLane=[
  [-4,-66],[-7,-70],[-16,-72],[-33,-72],[-48,-72],
  [-56,-73],[-59,-76],[entrance.x,entrance.z]
];

// Project onto the nearest accessible strip, so crossing a field corner
// cannot snap the player sideways back to the gate.
const strips=[
  [-85,85,-61.5,81],[-15.5,7.5,-72.5,-60],
  [-66.7,-4,-75.6,-68.7],[-66.7,-53.3,-97.7,-72]
];
export function clampCountryside(p){
  let best=Infinity,bx=p.x,bz=p.z;
  for(const [left,right,top,bottom] of strips){
    const x=Math.max(left,Math.min(right,p.x)),z=Math.max(top,Math.min(bottom,p.z));
    const d=(p.x-x)**2+(p.z-z)**2;
    if(!d)return;
    if(d<best){best=d;bx=x;bz=z;}
  }
  p.x=bx;p.z=bz;
}

// Each leg has a shared turn point for both directions. Advance before
// reaching a bend to keep the trail visible while approaching it.
const point=(x,z)=>({x,z});
const outward=[point(25,15),point(14,11),point(12,-13),point(-.3,-12),
  point(-2,-46),point(-4,-57),point(-4,-66),point(-10,-71.5),
  point(-57,-72.5),point(entrance.x,entrance.z+1.6),
  point(entrance.x,entrance.z-1.4)];
const junction=point(entrance.x,grave.z);
const home=[junction,...outward.slice(3).reverse()];
export function dadReturnPath(){return home.map(({x,z})=>[x,z]);}
function next(points,p,target){
  let best=Infinity,goal=target;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz)));
    const d=(a.x+dx*t-p.x)**2+(a.z+dz*t-p.z)**2;
    if(d>best)continue;
    best=d;
    goal=Math.hypot(b.x-p.x,b.z-p.z)<1.25?points[i+1]??target:b;
  }
  return goal;
}
export function cemeteryGuide(id,p,target){
  if(id==="d24-prep" && p.z<-14){
    if(p.z<entrance.z && Math.abs(p.x-entrance.x)>.55)return junction;
    return next(home,p,target);
  }
  if(id==="d24-find" || id==="d24-clear" || id==="d24-offer"){
    if(p.z<entrance.z && Math.abs(p.x-entrance.x)<6){
      if(id==="d24-find")return null;
      return Math.abs(p.z-grave.z)>1.1?junction:target;
    }
    return next(outward,p,target);
  }
  return target;
}
