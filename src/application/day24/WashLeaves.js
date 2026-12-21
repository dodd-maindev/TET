import { TableTask } from "./KitchenTasks.js";
import { blade,place } from "./KitchenModel.js";
import { Craft,blue,ivory } from "../../infrastructure/interior/CozyCraft.js";
import { p,sound } from "./WorldActivity.js";

export class WashLeaves extends TableTask {
  index=0;
  constructor(table){
    super(table);
    place(this.tools,new Craft().vessel(.35,.106,blue,ivory)
      .oval(0x74bfbb,0,.087,0,.33,.009,.33).build("water"),0,0,0);
    this.leaf=place(this.tools,blade(),0,.098,0);
    this.mud=[-.17,-.059,.06,.17].map((x,i)=>place(this.leaf,
      new Craft().oval(0x6e4225,0,0,0,.031,.006,.024).oval(0x875331,.03,0,.009,.013,.005,.014).build("mud"),
      x,.014,i%2?.034:-.033));
    this.cloth=place(this.tools,new Craft().box(ivory,0,.017,0,.108,.034,.079,.012).build("cloth"),0,.12,.2);
    this.hint();
  }
  hint(){this.tip=p("Giữ và chà sạch bùn trên lá Mẹ mua hôm qua","Scrub the mud from Mom’s leaves")+" • "+(this.index+1)+"/4";}
  move(type,x,z){
    if(Math.hypot(x,z)>.34)return;
    this.cloth.position.set(x,.122,z);
    if(type!=="move")return;
    for(const mark of this.mud){
      if(mark.visible && Math.hypot(x-mark.position.x,z-mark.position.z)<.075){
        mark.visible=false;sound("water_wash");
      }
    }
    const left=this.mud.filter(m=>m.visible).length;
    this.progress=(this.index*4+4-left)*6.25;
    if(left)return;
    const clean=place(this.tools,blade(),0,.014*(this.index+1),-.491);
    clean.rotation.y=.025*this.index;
    if(++this.index===4){
      this.tip=p("Bốn phần lá sạch rồi. Cùng Mẹ gói bánh nào!","Leaves washed. Let’s wrap with Mom!");
      this.leaf.visible=false;this.done=true;sound("quest_done");return;
    }
    this.mud.forEach(m=>{m.visible=true;m.position.z*=-1;});this.hint();
  }
}
