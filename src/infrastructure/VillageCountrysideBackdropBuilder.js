import * as THREE from "three";
import { CountrysideHorizonBuilder } from "./CountrysideHorizonBuilder.js";

const PADDY_TONES = ["#64963c", "#588735", "#74a146"];
const PADDY_SPECS = [
  [-64, -141, 48, 42, 0], [-25, -141, 30, 42, 1], [25, -141, 38, 42, 2], [67, -141, 46, 42, 0],
  [-64, -109, 48, 22, 2], [-77.5, -87, 21, 22, 2], [-46.5, -87, 13, 22, 1], [-25, -98, 30, 44, 0], [25, -98, 38, 44, 1], [67, -98, 46, 44, 2],
  [-17, -120, 18, 86, 1], [9, -120, 18, 86, 0],
  [-125, -127, 74, 70, 1], [-125, -63, 74, 58, 0], [-125, -6, 74, 56, 2],
  [-125, 50, 74, 56, 1], [-125, 118, 74, 80, 0],
  [127, -127, 74, 70, 2], [127, -55, 74, 74, 0],
  [-50, 102, 76, 40, 2], [-62, 140, 52, 36, 1],
];

/** Builds patchwork Vietnamese Spring Rice Paddies with earthen bunds strictly outside the village fence. */
export class VillageCountrysideBackdropBuilder {
  /** Creates a repeating procedural texture of spring rice rows and sunlit water sheen (Node safe). */
  static createRicePaddyTexture(toneIndex) {
    if (typeof document === "undefined") return new THREE.DataTexture(new Uint8Array([102, 150, 62, 255]), 1, 1);
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const ctx = c.getContext("2d"); let s = 91 + toneIndex * 37;
    const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    ctx.fillStyle = PADDY_TONES[toneIndex % PADDY_TONES.length]; ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) {
      ctx.fillStyle = "rgba(44, 78, 28, 0.24)"; ctx.fillRect(0, y, 256, 5);
      ctx.fillStyle = "rgba(182, 218, 120, 0.16)"; ctx.fillRect(0, y + 6, 256, 3);
    }
    for (let i = 0; i < 650; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(148, 198, 86, 0.24)" : "rgba(58, 98, 42, 0.22)";
      ctx.fillRect(rand() * 256, rand() * 256, 3 + rand() * 5, 2 + rand() * 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /** Populates seamless outer rice paddy terraces and the 360-degree misty horizon backdrop. */
  static build(scene) {
    const grp = new THREE.Group(); grp.userData.noCollide = true;
    const bundMat = new THREE.MeshLambertMaterial({ color: 0x7b6343 });
    const baseMats = PADDY_TONES.map((_, idx) => new THREE.MeshLambertMaterial({ map: this.createRicePaddyTexture(idx) }));

    for (const [cx, cz, w, d, t] of PADDY_SPECS) {
      const bund = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), bundMat);
      bund.position.set(cx, 0.045, cz); bund.receiveShadow = true; bund.userData.noCollide = true;
      const cropGeo = new THREE.BoxGeometry(w - 1.6, 0.13, d - 1.6);
      const uv = cropGeo.attributes.uv, rx = Math.max(2, w / 9), rz = Math.max(2, d / 9);
      for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * rz);
      const crop = new THREE.Mesh(cropGeo, baseMats[t % baseMats.length]);
      crop.position.set(cx, 0.065, cz); crop.receiveShadow = true; crop.userData.noCollide = true;
      grp.add(bund, crop);
    }
    addRiceRows(grp);
    scene.add(grp);
    CountrysideHorizonBuilder.build(scene);
  }
}

// Sparse raised blades on the three field edges seen from the cemetery lane.
function addRiceRows(group){
  const vertices=[],colors=[];
  for(let i=0;i<7;i++){
    const a=i*2.4,x=Math.cos(a)*.13,z=Math.sin(a)*.13;
    vertices.push(-z*.19,0,x*.19,z*.19,0,-x*.19,x,.22+.12*Math.sin(i*4),z);
    colors.push(.069,.16,.019,.065,.14,.02,.41,.60,.07);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const positions=[];
  for(let j=0;j<13;j++){
    for(let i=0;i<59;i++){
      positions.push([-68-j*.34,-77-i*.33],[-52+j*.34,-77-i*.33]);
    }
    for(let i=0;i<54;i++)positions.push([-69+i*.34,-99-j*.34]);
  }
  const rice=new THREE.InstancedMesh(g,mat,positions.length),matrix=new THREE.Matrix4();
  positions.forEach(([x,z],i)=>{
    matrix.makeRotationY(i*1.83).setPosition(x,.127,z);
    rice.setMatrixAt(i,matrix);
  });
  rice.userData.noBatch=rice.userData.noCollide=rice.userData.noCastShadow=true;
  group.add(rice);
}
