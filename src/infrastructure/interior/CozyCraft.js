import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const ivory = 0xffefd2, jade = 0x32746a, blue = 0x335579, amber = 0xeab760, rose = 0xba4141;
const glaze = new T.MeshStandardMaterial({ vertexColors: true, roughness: .54, side: T.DoubleSide });

/** Bake small painted details into one draw per movable object. Dimensions in metres. */
export class Craft {
  parts = [];
  add(geometry, hex, x=0, y=0, z=0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute("uv");
    const color = new T.Color(hex), rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i=0; i<rgb.length; i+=3) color.toArray(rgb, i);
    g.setAttribute("color", new T.BufferAttribute(rgb,3));
    g.translate(x,y,z);
    this.parts.push(g);
    return this;
  }
  box(c,x,y,z,w,h,d,r=.005,angle=0) {
    return this.add(new RoundedBoxGeometry(w,h,d,1,r).rotateY(angle),c,x,y,z);
  }
  oval(c,x,y,z,w,h,d,a=0) {
    return this.add(new T.SphereGeometry(1,10,7).scale(w,h,d).rotateY(a),c,x,y,z);
  }
  ring(c,y,r,t,x=0,z=0) {
    return this.add(new T.TorusGeometry(r,t,5,32).rotateX(Math.PI/2),c,x,y,z);
  }
  lathe(c,profile,x=0,z=0) {
    return this.add(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32),c,x,0,z);
  }
  line(c,points,r) {
    const path = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return this.add(new T.TubeGeometry(path,12,r,5,false),c);
  }
  flower(x,y,z,size,c=rose) {
    for(let i=0;i<5;i++){
      const a=i*2*Math.PI/5;
      this.oval(c,x+Math.cos(a)*size*.52,y,z-Math.sin(a)*size*.52,size*.48,.0016,size*.32,a);
    }
    return this.oval(amber,x,y+.001,z,size*.25,.002,size*.25);
  }
  vessel(r,h,c=ivory,trim=blue) {
    this.lathe(c,[[0,0],[r*.54,0],[r*.56,.008],[r*.72,h*.28],[r*.9,h*.62],[r,h],[r-.007,h],[r*.84,h*.65],[r*.64,h*.32],[0,h*.3]]);
    return this.ring(trim,h,r-.003,.003).ring(amber,h*.62,r*.9,.0018);
  }
  build(name) {
    const mesh=new T.Mesh(mergeGeometries(this.parts),glaze);
    mesh.name=name;
    return mesh;
  }
}
