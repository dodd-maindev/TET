import {entrance,grave} from "./Cemetery.js";
import { storyState as story } from "../StoryState.js";
import { day23State } from "../day23/Day23StateService.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

export const day24 = {
  stage: "flowers", cakes:[], watch:0, gooseState:"guarded", lostSlipper:false, rumors:false, countdown:false, bought:false,
  get active(){return story.day===24;},
  begin(){
    story.day=24; story.chapter=2;
    this.directionsHeard=false;this.stage="flowers"; this.cakes=[]; this.watch=0; this.gooseState="guarded";
    this.lostSlipper=this.rumors=this.countdown=this.bought=false;
    day23State.isDay23=false;
    day23State.emit();
  },
  neighbor(){
    if(this.stage!=="gate") return;
    this.rumors=true;
    story.recordCluePiece("C14","a");
    this.stage="find";
  },
  wrap(square,answer){
    if(this.stage!=="visit") return;
    if(answer==="truth"){story.trySpeakCount++;story.addTrust("bacCa");}
    if(answer==="hide") story.hideCount++;
    if(square){day23State.marketCash+=20000;story.addTrust("bacCa");}
    story.keepsakes.add("banh-chung");
    story.recordCluePiece("C05","a");
    story.recordCluePiece("C05","b");
    this.stage="porch";
  },
  overhear(){
    if(this.stage!=="porch") return;
    story.recordCluePiece("C05","c");
    this.countdown=true; story.CLOCK_COUNTDOWN=true;
    this.stage="clock";
  },
};
export function quests24(){
  const p=(vi,en)=>i18n.pick(vi,en);
  const rows=[
    ["d24-flowers",-1.76,-6.18,p("Soạn làn đi tảo mộ","Pack for the visit"),p("Ra sân nhà [E], đến bàn gỗ [F] xếp hoa cúc, hương và khăn vào làn.","Go outside [E]. Pack the flowers, incense and cloth at the wooden table [F].")],
    ["d24-goose",26.5,18,p("Ghé cổng nhà Chú Tư","Visit Uncle Tư’s gate"),p("Theo đường đến cổng. Dùng [F] ném thóc khi ngỗng đuổi, rồi hỏi bác cầm chổi.","Scatter grain [F] during the chase and speak to the neighbor.")],
    ["d24-find",entrance.x,entrance.z,p("Tìm mộ cụ bà","Find Great-Grandma’s grave"),p("Ra cổng làng rẽ trái. Ông dặn đếm đến hàng ba bên trái từ cổng sen. Bố bảo tìm bông cúc mẻ một cánh [F].","Turn left outside the village. From the lotus gate, check row three on the left [F] for a chrysanthemum missing a petal.")],
    ["d24-clear",grave.x,grave.z,p("Cùng Bố dọn mộ các cụ","Tend the family grave with Dad"),p("Đến trước bia đá cạnh Bố [F]. Nhổ cỏ, gom lá khô rồi lau sạch mặt đá.","Meet Dad in front of the stone marker [F]. Pull weeds, gather leaves and wipe down the stone.")],
    ["d24-offer",grave.x,grave.z,p("Dâng hoa và thắp hương","Offer flowers and incense"),p("Trước mộ [F], cắm hoa vào lọ, châm hương rồi cắm vào bát hương.","At the grave [F], arrange the flowers, light the incense and place it in the burner.")],
    ["d24-prep",0,-1,p("Cùng Mẹ chuẩn bị nhân","Prepare ingredients"),p("Về nhà [E], đến bàn ăn bên bếp [F] vo nếp, đãi đậu, cắt thịt.","Go home [E]. At the kitchen table [F], wash rice and beans, then slice pork.")],
    ["d24-wash",0,-1,p("Rửa lá dong","Wash the leaves"),p("Nhấn [F] ở bàn bếp, chà sạch lá Mẹ mua hôm qua.","At the kitchen table [F], scrub yesterday’s leaves.")],
    ["d24-cake",0,-1,p("Gói bốn bánh chưng","Wrap four cakes"),p("Tại bàn [F], gói ba bánh thịt và một bánh chay.","At the table [F], wrap three pork cakes and one meatless cake.")],
    ["d24-visit",-.8,-5.7,p("Bác Cả ghé chơi","Uncle visits"),p("Ra sân nhà [E]. Gặp Bác Cả cạnh xe máy [F].","Go out [E] and meet Uncle beside his bike [F].")],
    ["d24-porch",0,-2,p("Tiếng người ngoài hiên","Voices on the porch"),p("Đến sát cửa nhà nhấn [F] để nghe chuyện.","Press [F] near the door to listen.")],
    ["d24-clock",0,-1,p("Đồng hồ của Ông","Grandpa’s clock"),p("Vào nhà [E], đến đồng hồ cạnh vách trái gian giữa [F].","Enter [E] and inspect the clock on the left wall [F].")],
    ["d24-boil",2.45,-4.6,p("Thức canh nồi bánh","Keep the night watch"),p("Ra sân, tới nồi bánh [F]. Xếp bánh, châm nước, canh lửa tới sáng.","Head outside [F]. Load the pot, top up water and tend the fire until dawn.")],
  ];
  return rows.map(([id,x,z,title,objective])=>({id,title,objective,chapterId:"day-24",chapterTitle:p("Nồi bánh đêm đông · Ngày 24","The Night Watch · Day 24"),dayLabel:p("24 Tháng Chạp","24th Lunar Dec"),target:{x,z},autoCompleteRadius:0}));
}
