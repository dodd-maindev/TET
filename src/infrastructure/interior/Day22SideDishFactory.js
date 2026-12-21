import { Craft, ivory, jade } from "./CozyCraft.js";

export function sideDish(id) {
  const c=new Craft().vessel(.113,.031,ivory,jade);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,x=Math.cos(a)*.063,z=-Math.sin(a)*.063;
    if(id==="pork-roll"){
      c.oval(0xe4b992,x,.027,z,.032,.012,.03)
       .oval(0xffdfbd,x,.034,z,.03,.008,.029)
       .oval(0x965a40,x+.008,.042,z,.003,.002,.003);
    } else if(id==="pickles"){
      c.flower(x,.027,z,.027,i%2?0xf28939:0xfbe1ac);
    } else {
      c.oval(i%2?0x619249:0x91b84f,x,.033,z,.036,.018,.024,a)
       .box(0xb4ce6a,x*.58,.038,z*.58,.066,.009,.009,.004,a);
    }
  }
  return c.flower(0,.041,0,.025,0xd74329);
}
