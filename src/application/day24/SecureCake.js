import * as T from "three";
import { Craft,ivory,amber,rose } from "../../infrastructure/interior/CozyCraft.js";
import { p,sound } from "./WorldActivity.js";
import { place } from "./KitchenModel.js";

function along(g,obj,d){
  obj.position.set(g.tied?0:d,.235,g.tied?-d:0);
}
export function startTie(g){
  const ribbon=new Craft(),tails=new Craft();
  for(const s of [-1,1]){
    ribbon.box(ivory,0,0,s*.078,1,.006,.014,.002);
    tails.line(amber,[[-.024,0,s*.078],[0,.008,s*.05],[0,.004,0]],.005);
  }
  g.band=place(g.pieces,ribbon.build("lạt"),0,0,0);
  g.knot=place(g.pieces,tails.ring(amber,.005,.039,.01).ring(ivory,.011,.036,.003).build("loop"),0,0,0);
  g.goal=place(g.pieces,new Craft().ring(rose,0,.042,.008).ring(ivory,0,.029,.003).build("target"),0,0,0);
  g.band.rotation.y=g.knot.rotation.y=g.tied*Math.PI/2;
  along(g,g.goal,.229);
  pullTie(g,g.tied?0:-.229,g.tied?.229:0,false);
}
export function pullTie(g,x,z,end){
  const a=g.tied?-z:x,b=g.tied?x:z;
  const d=T.MathUtils.clamp(a,-.229,.229);
  along(g,g.knot,d);
  along(g,g.band,(d-.229)/2);
  g.band.position.y=.202+g.tied*.008;
  g.band.scale.x=Math.max(.002,d+.229);
  if(!end)return;
  if(a<.151 || Math.abs(b)>.11){
    pullTie(g,g.tied?0:-.229,g.tied?.229:0,false);return;
  }
  g.neat &&=Math.hypot(a-.229,b)<.067;
  secureCake(g);
}
function secureCake(g){
  sound("gift_slide");
  if(++g.tied===1){
    g.band.scale.x=.36;g.band.position.x=0;g.band.position.y=.193;
    for(const obj of [g.knot,g.goal]){obj.removeFromParent();obj.geometry.dispose();}
    startTie(g);return;
  }
  const i=g.state.cakes.length;
  g.state.cakes.push(g.neat);
  g.table.cakes[i].visible=true;
  g.pieces.removeFromParent();g.pieces.traverse(o=>o.geometry?.dispose());
  if(i<3){g.round();return;}
  g.done=true;g.progress=100;g.square=g.state.cakes.filter(Boolean).length>=3;
  g.tip=p("Đã gói đủ 4 bánh","All four cakes wrapped");
  sound("quest_done");
}
