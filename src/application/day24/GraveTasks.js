import {oilLamp} from "./IncenseFire.js";
import { FlowerOffering } from "./FlowerOffering.js";
import * as T from "three";
import {p,sound} from "./WorldActivity.js";
import {Craft} from "../../infrastructure/interior/CozyCraft.js";
import {place} from "./KitchenModel.js";

export class GraveTask extends FlowerOffering {
  constructor(site,stage){
    super();this.site=site;this.stage=stage;this.count=0;this.progress=0;
    const base=site.root;
    this.height=base.position.y+.39;
    this.look=base.position.clone().add(new T.Vector3(0,.38,.05));
    this.eye=this.look.clone().add(new T.Vector3(0,2.12,1.66));
    this.tools=new T.Group();base.add(this.tools);
    if(stage==="clear"){
      this.tip=p("Kéo từng bụi cỏ lên, rồi nhặt lá khô","Pull each weed upward, then pick up the dry leaves");
      this.cloth=place(this.tools,new Craft().box(0x68b9c0,0,0,0,.24,.04,.17,.015).build("cloth"),0,.42,.79);
      this.cloth.visible=false;
    }
    if(stage==="offer"){
      this.tip=p("Kéo từng bông cúc vào miệng lọ xanh","Drag each flower into the green vase");
      this.bunch=site.offerings.map((f,i)=>{
        const copy=place(this.tools,f.clone(),.20+i*.16,.43,.66);
        copy.visible=true;copy.rotation.set(-Math.PI/2,0,0);return copy;
      });
      this.flame=oilLamp(this.tools);
      this.incense=place(this.tools,site.stick.clone(),-.26,.41,.70);
      this.glow=this.incense.getObjectByName("ember");
      this.glow.visible=false;this.incense.visible=true;this.incense.rotation.x=-Math.PI/2;
    }
  }
  input(type,hit,ray){
    if(this.done || !hit)return;
    const {root,debris,leaves,dust}=this.site;
    const x=hit.x-root.position.x,z=hit.z-root.position.z;
    const pick=list=>ray.intersectObjects(list.filter(o=>o.visible),false)[0]?.object;
    if(this.stage==="offer")return this.offer(type,x,z,pick,ray);
    if(type==="down"){
      if(this.count<4){this.weed=pick(debris);this.start=z;}
      else if(this.count<9){
        const leaf=pick(leaves);if(!leaf)return;
        leaf.visible=false;sound("broom_sweep");this.advance(18);
        if(this.count===9){this.cloth.visible=true;this.tip=p("Giữ chuột và lau các vệt rêu trên đá","Hold and wipe the moss off the stone");}
      }else this.wiping=true;
    }
    if(this.weed){
      this.weed.position.y=.38+Math.max(0,Math.min(.18,this.start-z));
      if(this.start-z>.15){
        this.weed.visible=false;this.weed=null;sound("broom_sweep");this.advance(18);
        if(this.count===4)this.tip=p("Nhặt hết lá khô trên mặt đá","Pick up the dry leaves");
      }
    }
    if(this.wiping){
      this.cloth.position.set(T.MathUtils.clamp(x,-.56,.56),.418,T.MathUtils.clamp(z,-.02,.81));
      for(const d of dust)if(d.visible && Math.hypot(x-d.position.x,z-d.position.z)<.15){
        d.visible=false;sound("stove_scrub");this.advance(18);
      }
    }
    if(type==="up")this.cancel();
  }
  advance(total){
    this.progress=100*++this.count/total;
    if(this.count===total){this.done=true;this.tip=p("Hoàn tất","Finished");}
  }
  cancel(){
    if(this.weed)this.weed.position.y=.38;
    this.weed=null;this.wiping=false;
    if(this.drag){this.drag.position.copy(this.from);this.drag.rotation.x=-Math.PI/2;
      if(this.lit)this.glow.rotation.x=Math.PI/2;}
    this.drag=null;
  }
  dispose(commit){
    this.tools.removeFromParent();
    this.cloth?.geometry.dispose();
    this.tools.getObjectByName("lamp")?.geometry.dispose();
    if(!commit)this.site.reset();
  }
}
