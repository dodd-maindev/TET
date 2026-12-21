import * as T from "three";
import {Craft,ivory,amber} from "../../infrastructure/interior/CozyCraft.js";

// Frangipani and the raised border are part of the rear enclosure.
export function frangipani(c,x){
  for(const s of [-1,1]){
    c.line(0x6f503c,[[x,0,0],[x+.08,1.05,0],[x+s*.38,1.6,0],[x+s*.55,2.22,.04]],.087);
    for(let i=0;i<3;i++){
      const dx=x+s*(.39+i*.28),y=2.6-i*.27,z=.1*Math.sin(i*4);
      c.line(0x8b684d,[[x+s*.37,1.6,0],[dx,1.82,0],[dx,y,z]],.046);
      for(let j=0;j<14;j++){
        const a=j*2.4;
        c.add(new T.SphereGeometry(1,7,5).scale(.115,.032,.318).rotateX(j%3*.42-.29).rotateY(a),
          [0x548046,0x77964b,0x426c40][j%3],dx+Math.sin(a)*.245,y+.06*Math.sin(j),z+Math.cos(a)*.245);
      }
      for(let j=0;j<3;j++){
        const fx=dx+(j-1)*.103,fy=y+.096+.053*(j%2),fz=z+.31;
        for(let k=0;k<5;k++){
          const a=k*Math.PI*.4;
          c.add(new T.SphereGeometry(1,6,4).scale(.046,.025,.018).rotateZ(a),ivory,
            fx+Math.cos(a)*.036,fy+Math.sin(a)*.036,fz);
        }
        c.oval(amber,fx,fy,fz+.012,.026,.026,.014);
      }
    }
  }
}
export function border(){
  const c=new Craft().box(0x796852,0,.13,0,8.2,.26,.58)
    .box(0x565745,0,.265,0,8.12,.012,.5);
  for(let j=-19;j<=19;j++){
    const x=j*.21;
    for(let i=-2;i<=2;i++){
      const angle=j*2.4+i*1.26;
      c.add(new T.SphereGeometry(1,7,4).scale(.07,.17+.05*Math.sin(j+i),.046).rotateZ(.63).rotateY(angle),
        [0x55753e,0x486835,0x789741][(i+j+24)%3],x-.09*Math.cos(angle),.37+.04*Math.cos(j),.11*Math.sin(angle));
    }
  }
  return c;
}
