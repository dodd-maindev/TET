import { Craft, amber, rose, jade, ivory } from "./CozyCraft.js";
import { TableSurface } from "../../application/physics/TableSurface.js";
import { FurnitureEntity } from "../../domain/entity/StructureEntity.js";
import { TABLE_HEIGHT } from "../../domain/TeaRoom.js";

export function furniture(scene,name,x,z,w,h,d,seat=false) {
  const c=new Craft(), dark=0x592d26, walnut=0x894737, light=0xaf6445;
  const crown=seat ? .075 : .052, base=h-crown;
  for(const a of [-1,1]) for(const b of [-1,1]){
    const lx=a*(w/2-.085), lz=b*(d/2-.085);
    c.box(dark,lx,base/2,lz,.098,base,.098,.018)
     .box(light,lx,.048,lz,.108,.038,.108,.012)
     .box(amber,lx,.072,lz,.101,.009,.101);
  }
  c.box(dark,0,base-.084,0,w-.13,.146,d-.13,.02)
   .box(walnut,0,base-.07,0,w-.11,.072,d-.11,.018)
   .box(light,0,base-.018,0,w,.036,d,.014)
   .box(seat?rose:walnut,0,base+crown/2,0,w-(seat ? .022:0),crown,d-(seat ? .022:0),.024);
  for(const s of [-1,1]){
    c.box(amber,0,base-.115,s*(d/2-.063),w-.19,.006,.006)
     .box(amber,s*(w/2-.063),base-.115,0,.006,.006,d-.19);
    const border=seat?0xf19a60:0xda9258;
    c.box(border,0,h-.001,s*(d/2-.047),w-.094,.002,.005)
     .box(border,s*(w/2-.047),h-.001,0,.005,.002,d-.094);
  }
  const mesh=c.build(name);
  mesh.position.set(x,0,z);
  mesh.userData.seatCollider=seat;
  mesh.userData.solidCollider=true;
  new FurnitureEntity({domain:"indoor",meshRoot:mesh,isSeat:seat,furnitureType:name});
  scene.add(mesh);
  if(!seat) return new TableSurface(mesh);
}

export function teaDecor(scene) {
  const surface=furniture(scene,"tea-table",0,-.6,1.86,TABLE_HEIGHT,1.38);
  const put=(c,name,x,z)=>{const m=c.build(name);scene.add(m);surface.place(m,x,z);};
  const tin=new Craft().lathe(0x982f35,[[0,0],[.138,0],[.15,.014],[.15,.057],[.14,.063],[0,.063]])
    .ring(amber,.055,.149,.003).ring(amber,.064,.112,.002);
  tin.flower(0,.065,0,.05,ivory);
  for(let i=0;i<8;i++) tin.flower(.084*Math.cos(i*Math.PI/4),.065,.084*Math.sin(i*Math.PI/4),.014,amber);
  put(tin,"lotus-candy",-.675,-.612);
  const melon=new Craft().vessel(.149,.034).oval(0x396845,0,.143,0,.124,.123,.124);
  for(let i=0;i<10;i++){
    const points=Array.from({length:11},(_,j)=>{
      const a=(j+1)*Math.PI/12, b=i*Math.PI/5+.04*Math.sin(7*a);
      return [.123*Math.sin(a)*Math.cos(b),.143+.122*Math.cos(a),.123*Math.sin(a)*Math.sin(b)];
    });
    melon.line(0x86a44a,points,.005);
  }
  melon.line(jade,[[0,.259,0],[.008,.284,0],[.024,.286,.006]],.005);
  put(melon,"watermelon",.675,-.612);
  const scroll=new Craft().box(rose,0,.003,0,.29,.006,.19)
    .box(amber,0,.007,-.081,.26,.002,.004).flower(-.1,.008,.04,.022,ivory)
    .oval(0x372b2d,.08,.013,-.14,.05,.013,.038);
  for(let i=0;i<3;i++) scroll.line(0x472624,[[-.048,.008,.04-i*.044],[-.014,.008,.045-i*.044],[.035,.008,.026-i*.044]],.005);
  put(scroll,"calligraphy",-.695,-1.032);
  const betel=new Craft().vessel(.135,.028,ivory,jade);
  for(let i=0;i<3;i++) betel.oval(0x508342,(i-1)*.05,.024,.023,.03,.013,.062,(i-1)*.6);
  betel.oval(ivory,-.052,.05,-.054,.038,.042,.038).ring(amber,.08,.026,.004,-.052,-.054);
  put(betel,"betel",.695,-1.052);
}
