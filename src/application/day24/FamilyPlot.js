import {monument} from "./GraveStone.js";
import {cemetery,rows,columns} from "../../domain/day24/Cemetery.js";
import {frangipani,border} from "./PlotGarden.js";
import * as T from "three";
import { Craft,ivory } from "../../infrastructure/interior/CozyCraft.js";
import { PropEntity } from "../../domain/entity/PropEntity.js";
import { place } from "./KitchenModel.js";

const slate=0x485861,rim=0xadb3aa,stone=0x788986,tile=0x983c29;
export function solid(yard,craft,name,x,z){
  const col=yard.playerCtrl.collisionSystem;
  const root=place(yard.scene,craft.isMesh?craft.clone():craft.build(name),x,col.getGroundHeight(x,z),z);
  const box=new T.Box3().setFromObject(root);
  yard.scene.userData.interactiveGrass?.range?.clearFootprint(x,z,box.max.x-x+.16,box.max.z-z+.16);
  new PropEntity({meshRoot:root,category:name}).attachPhysics(col.physicsWorld);
  return root;
}
function pillar(){
  const c=new Craft().box(slate,0,.11,0,.48,.22,.48).box(rim,0,.8,0,.34,1.21,.34)
    .box(slate,0,1.37,0,.44,.11,.44).box(tile,0,1.46,0,.51,.09,.51)
    .box(stone,0,.82,.17,.195,.83,.02).oval(ivory,0,1.69,0,.12,.21,.12);
  for(let i=0;i<8;i++)c.oval(rim,.103*Math.sin(i*.785),1.6,.103*Math.cos(i*.785),.07,.12,.07);
  return c;
}
export function familyPlot(yard){
  const {x:cx,z:cz}=cemetery;
  const floor=new Craft(),col=yard.playerCtrl.collisionSystem;
  for(let i=-7;i<=7;i++)for(let j=-13;j<=13;j++)
    floor.add(new T.BoxGeometry(.77,.044,.77),[0xb0997b,0xc1ac8c,0xbca58a][(i*i+j+15)%3],i*.78,0,j*.78);
  const y=col.getGroundHeight(cx,cz);
  place(yard.scene,floor.build("courtyard"),cx,y-.018,cz);
  yard.scene.userData.interactiveGrass?.range?.clearFootprint(cx,cz,6,10.4);
  for(const [x,z,w,d] of [[0,-10.25,11.8,.2],[-5.9,0,.2,20.5],[5.9,0,.2,20.5],[-3.5,10.25,4.8,.2],[3.5,10.25,4.8,.2]]){
    const wall=new Craft().box(0xc6b492,0,.36,0,w,.62,d).box(slate,0,.09,0,w+.06,.18,d+.06)
      .box(tile,0,.71,0,w+.1,.09,d+.1).box(0xb75536,0,.78,0,w,.06,d);
    solid(yard,wall,"enclosure",cx+x,cz+z);
  }
  const bed=solid(yard,border(),"rear-border",cx,cz-9.92);
  const grove=new Craft();
  for(const dx of [-2.49,2.49])frangipani(grove,dx);
  place(bed,grove.build("frangipani"),0,0,0);
  for(const x of [-1.1,1.1])solid(yard,pillar(),"lotus-gate",cx+x,cz+10.25);
  const templates=[0,1,2,3].map(k=>monument(k).build("family-memorial"));
  const labels=new Map();
  const pattern=[[1,2,3,1],[3,2,1,3],[0,1,3,2],[2,3,1,2],[1,2,3,1]];
  return rows.flatMap((z,r)=>columns.map((x,col)=>{
    const kind=pattern[r][col],stone=solid(yard,templates[kind],"family-memorial",x,z);
    stone.userData.motif=kind;
    stone.userData.row=r;
    const title=kind===1?"CỤ ÔNG":"CỤ BÀ";
    if(labels.has(title)){stone.add(labels.get(title).clone());return stone;}
    const canvas=globalThis.document?.createElement?.("canvas");
    if(!canvas?.getContext?.("2d"))return stone;
    canvas.width=512;canvas.height=144;
    const ctx=canvas.getContext("2d");
    ctx.fillStyle="#f3cf87";ctx.textAlign="center";ctx.font="bold 82px Georgia";
    ctx.fillText(title,256,103);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const label=place(stone,new T.Mesh(new T.PlaneGeometry(.56,.158),
      new T.MeshBasicMaterial({map,transparent:true})),0,.72,-.55);
    labels.set(title,label);
    return stone;
  }));
}
