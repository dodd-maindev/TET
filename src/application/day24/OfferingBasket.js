import * as T from "three";
import {Craft,amber,ivory} from "../../infrastructure/interior/CozyCraft.js";
import {place} from "./KitchenModel.js";
import {solid} from "./FamilyPlot.js";
import {bloom} from "./GraveModel.js";
import {p,sound} from "./WorldActivity.js";

export function offeringTable(yard){
  const c=new Craft().box(0x874225,0,.56,0,1.75,.09,.9,.02).box(0x612915,0,.47,0,1.63,.13,.79);
  for(const x of [-.72,.72])for(const z of [-.31,.31])c.box(0x632e1f,x,.24,z,.1,.48,.1);
  const table=solid(yard,c,"offerings-table",-1.76,-6.18);
  const basket=new Craft().lathe(0xc58744,[[0,0],[.19,0],[.26,.23],[.245,.23],[.18,.02],[0,.02]]);
  for(let i=1;i<=7;i++)basket.ring(i%2?amber:0x92502a,i*.032,.191+i*.01,.009);
  basket.line(0x995122,[[-.25,.22,0],[-.18,.47,0],[0,.54,0],[.18,.47,0],[.25,.22,0]],.016);
  place(table,basket.build("basket"),.5,.61,0);
  const incense=new Craft().box(0xbb2626,0,0,0,.137,.063,.26)
    .box(amber,0,.03,0,.136,.006,.056);
  for(let i=-3;i<=3;i++)incense.box(0x964229,.017*i,0,0,.013,.016,.53);
  const flowers=new T.Group();
  for(let i=-1;i<=1;i++)place(flowers,bloom(),0,0,0).rotation.z=i*.44;
  flowers.rotation.x=-Math.PI/2;
  const cloth=new Craft().box(0x68b9c0,0,0,0,.23,.065,.32,.026).box(ivory,0,.03,.1,.22,.009,.035);
  table.items=[place(table,flowers,-.57,.685,.23),place(table,incense.build("incense"),-.18,.646,0),
    place(table,cloth.build("cloth"),.075,.646,0)];
  table.home=table.items.map(o=>o.position.clone());
  return table;
}
export class PackBasket {
  restore=true;
  constructor(site){
    this.table=site.table;
    this.look=this.table.position.clone().add(new T.Vector3(0,.65,0));
    this.height=this.look.y;
    this.eye=this.look.clone().add(new T.Vector3(0,1.74,.97));
    this.tip=p("Kéo bó cúc, bó hương và khăn vào làn tre","Drag the flowers, incense and cloth into the basket");
    this.packed=new Set();
  }
  cancel(){
    const t=this.table;
    if(this.drag)this.drag.position.copy(t.home[t.items.indexOf(this.drag)]);
    this.drag=null;
  }
  input(type,hit,ray){
    const t=this.table;
    if(type==="down")this.drag=t.items.find(o=>!this.packed.has(o)&&ray.intersectObject(o,true).length);
    if(!this.drag||!hit)return;
    const x=hit.x-t.position.x,z=hit.z-t.position.z;
    this.drag.position.set(x,.98,z);
    if(type!=="up")return;
    if(Math.hypot(x-.5,z)>.32)return this.cancel();
    const i=t.items.indexOf(this.drag);
    this.drag.rotation.x=[-.38,-.48,0][i];
    this.drag.position.set([.43,.61,.5][i],[.71,.96,.665][i],[.02,.035,0][i]);
    this.packed.add(this.drag);this.drag=null;sound("market_pick");
    this.progress=this.packed.size*100/3;
    if(this.packed.size===3){this.done=true;this.tip=p("Đủ rồi, ghé qua nhà chú Tư thôi.","All packed. Time to check on Uncle Tư.");}
  }
  dispose(commit){
    if(commit)return;
    this.table.items.forEach((o,i)=>{o.position.copy(this.table.home[i]);o.rotation.x=i?0:-Math.PI/2;});
  }
}

export function carryBasket(basket,ctrl){
  const avatar=ctrl.vrm.scene,hand=ctrl.vrm.humanoid?.getRawBoneNode("leftHand");
  basket.visible=!!hand && avatar.visible && !ctrl.isIndoor && !ctrl.worldTask;
  if(!basket.visible)return;
  hand.getWorldPosition(basket.position);
  basket.position.y-=.37;
  basket.rotation.y=avatar.rotation.y+Math.PI/2;
}
