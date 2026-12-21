import * as T from "three";
import { Craft,amber } from "../../infrastructure/interior/CozyCraft.js";
import { place } from "./KitchenModel.js";

const cream=0xfff6e5,orange=0xf88a26,ink=0x301c23,red=0xbf2733;
function plume(c,color,x,y,z,w,h,d,tilt){
  c.add(new T.SphereGeometry(1,18,12).scale(w,h,d).rotateX(tilt),color,x,y,z);
}
function neck(){
  const c=new Craft();
  const curve=new T.CatmullRomCurve3([[0,-.02,-.06],[0,.076,.006],[0,.19,.042],[0,.3,.021],[0,.392,.045]]
    .map(p=>new T.Vector3(...p)));
  const tube=new T.TubeGeometry(curve,18,1,20,false),pos=tube.attributes.position;
  for(let i=0;i<pos.count;i++){
    const t=Math.floor(i/21)/18,mid=curve.getPointAt(t);
    const v=new T.Vector3().fromBufferAttribute(pos,i).sub(mid).multiplyScalar(.062+.07*(1-t)**4).add(mid);
    pos.setXYZ(i,v.x,v.y,v.z);
  }
  tube.computeVertexNormals();c.add(tube,cream);
  plume(c,cream,0,.392,.059,.132,.131,.145,0);
  plume(c,0xe76420,0,.343,.223,.063,.018,.098,.02);
  plume(c,0x7e3620,0,.354,.227,.068,.01,.098,0);
  plume(c,orange,0,.37,.225,.074,.026,.108,.04);
  plume(c,orange,0,.399,.187,.055,.053,.043,0);
  for(const s of [-1,1]){
    c.oval(ink,s*.112,.41,.129,.024,.031,.025)
      .oval(0xffffff,s*.125,.423,.143,.008,.009,.008)
      .oval(0xf8ab89,s*.122,.375,.088,.006,.012,.026,s*.2)
      .oval(0x963c22,s*.036,.393,.239,.006,.004,.012)
      .line(ink,[[s*.102,.47,.13],[s*.109,.468,.106],[s*.113,.457,.088]],.005);
    plume(c,cream,s*.024,.504,.013,.027,.031,.076,.49);
  }
  c.oval(red,0,.117,.026,.102,.046,.105).ring(amber,.099,.096,.005,0,.026)
    .oval(0xde3430,.084,.105,.085,.042,.04,.048).oval(amber,.103,.083,.116,.022,.024,.013);
  plume(c,red,.09,.05,.024,.038,.034,.091,-.63);
  return c.build("Neck");
}
export function generalGoose(){
  const model=new T.Group(),c=new Craft();
  plume(c,cream,0,.318,-.024,.203,.183,.319,.12);
  plume(c,cream,0,.34,.125,.177,.173,.165,0);
  for(let i=-1;i<=1;i++)plume(c,cream,i*.057,.414,-.284,.056,.047,.147,.49-i*i*.16);
  const body=place(model,c.build("Body"),0,0,0);
  const head=place(body,neck(),0,.381,.154);
  const feet=[],wings=[];
  for(const s of [-1,1]){
    const w=new Craft();
    plume(w,0xe0ded8,0,0,0,.06,.119,.228,.17);
    for(let i=0;i<4;i++)plume(w,i%2?0xf7ebd7:0xfff9ed,s*.035,.083-i*.045,-.094+i*.029,.036,.036,.157,.27);
    plume(w,cream,s*.036,.008,.064,.044,.094,.135,.12);
    wings.push(place(body,w.build("Wing"),s*.175,.336,-.041));
    const f=new Craft().line(orange,[[0,.21,0],[0,.105,-.019],[0,.036,0]],.023)
      .oval(orange,0,.029,.043,.067,.024,.091);
    for(let i=-1;i<=1;i++)f.oval(orange,.032*i,.021,.069,.025,.02,.089,i*.48);
    feet.push(place(model,f.build("Foot"),s*.088,0,-s*.063));
  }
  model.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  return {model,body,head,feet,wings};
}
export function waddle(g,moved,dt){
  const beat=Math.sin(g.time*17);
  g.body.rotation.z=moved?beat*.073:0;
  g.body.position.y=moved?Math.abs(beat)*.024:0;
  const angle=g.feed?1.76+.07*Math.sin(g.time*8):.04*Math.sin(g.time*3);
  g.head.rotation.x=T.MathUtils.damp(g.head.rotation.x,angle,10,dt);
  g.feet.forEach((f,i)=>{
    const s=i?1:-1;
    f.position.y=moved?Math.max(0,s*beat)*.082:0;
    f.position.z=s*(moved?.094*Math.cos(g.time*17):-.063);
    g.wings[i].rotation.z=s*(moved?.42+.32*beat:.035*Math.sin(g.time*3));
  });
}
