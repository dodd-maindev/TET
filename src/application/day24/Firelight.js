import * as T from "three";
import { place } from "./KitchenModel.js";

// Share a radial fade for the ember halo on the bricks and the drifting wisps.
function softMap(){
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const d=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
    pixels.set([255,255,255,255*Math.max(0,1-d)**2],i*4);
  }
  const tex=new T.DataTexture(pixels,64,64);tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}
export function firelight(root){
  const map=softMap();
  const halo=place(root,new T.Mesh(new T.PlaneGeometry(3.6,3.2),
    new T.MeshBasicMaterial({map,color:0xff6916,depthWrite:false,transparent:true,blending:T.AdditiveBlending})),0,.014,.37);
  halo.rotation.x=-Math.PI/2;
  const glow=place(root,new T.Sprite(new T.SpriteMaterial({map,color:0xff7717,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false})),0,.13,.56);
  glow.scale.set(.95,.6,1);
  glow.material.opacity=halo.material.opacity=0;
  const steam=Array.from({length:10},()=>place(root,new T.Sprite(new T.SpriteMaterial({
    map,color:0xffedcf,transparent:true,opacity:0,depthWrite:false})),0,.65,0));
  const warm=[];
  root.traverse(o=>{
    if(!o.material?.isMeshStandardMaterial)return;
    o.material=o.material.clone();o.material.emissive.setHex(0xff6813);
    o.material.emissiveIntensity=.028;warm.push(o.material);
  });
  return {steam,light(amount){
    glow.material.opacity=halo.material.opacity=amount;
    for(const m of warm)m.emissiveIntensity=.025+amount*.075;
  }};
}
