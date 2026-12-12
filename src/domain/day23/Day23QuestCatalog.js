import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { day23State } from "./Day23StateService.js";

/**
 * Defines all 7 ordered bilingual sub-quests for Day 23 (23rd Lunar Dec · Kitchen Gods Day).
 */
export class Day23QuestCatalog {
  /** Returns ordered Day 23 sub-quests with dynamic waypoint targeting and zero auto-complete. */
  static getQuests() {
    const p = (vi, en) => i18n.pick(vi, en);
    const ch23 = p("Ngày 23 Tháng Chạp · Ông Công Ông Táo", "23rd Lunar Dec · Kitchen Gods Day");
    const cayNeuTarget = day23State.familyCalledForCayNeu ? { x: 3.2, z: -10.2 } : day23State.cayNeuErected ? { x: 0, z: -0.5 } : day23State.bambooDelivered ? { x: 4.2, z: -10.2 } : day23State.dadBambooMet ? { x: -46.8, z: 48.5 } : { x: -1.6, z: -9.2 };
    return [
      {
        id: "d23-morning-family", chapterId: "day-23-kitchen-god", chapterTitle: ch23,
        dayLabel: p("Sáng 23 Tháng Chạp · 07:30", "23rd Lunar Dec · 07:30"),
        title: p("Đón nắng sớm & ăn sáng xôi gấc", "Morning sunrise & red sticky rice"),
        objective: p("Ra bàn ăn gian bếp nhấn [F] dùng bữa sáng xôi gấc và nghe Mẹ dặn lịch đi chợ.", "Walk to the kitchen dining table and press [F] for red sticky rice breakfast."),
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "market-with-mom", chapterId: "day-23-kitchen-god", chapterTitle: ch23,
        dayLabel: p("Sáng 23 Tháng Chạp · 08:15", "23rd Lunar Dec · 08:15"),
        title: p("Cùng Mẹ xách làn đi Chợ Tết sắm lễ", "Walk to Tet Market with Mom & shop 3 offerings"),
        objective: day23State.talkedMomAtMarketGate
          ? p("Vào Chợ Tết chọn đúng Cá Chép Đỏ, Bộ Mũ Áo Hia (2 ông 1 bà) và Hoa Cúc đại đóa vàng tươi trong lúc Mẹ mua lá dong.", "Shop Red Carp, 3 Ceremonial Crowns & Robes, and fresh golden chrysanthemums while Mom picks Dong leaves.")
          : p("Bước ra sân cùng Mẹ xách làn đi tới Cổng Chợ Tết phía Tây và nghe Mẹ dặn dò trước khi vào chợ.", "Step outside with Mom carrying market baskets to the West Market Gate and listen to her reminder."),
        target: day23State.talkedMomAtMarketGate ? { x: -56.0, z: 8.0 } : { x: -39.6, z: 9.2 }, autoCompleteRadius: 0,
      },
      {
        id: "d23-scrub-stove", chapterId: "day-23-kitchen-god", chapterTitle: ch23,
        dayLabel: p("Sáng 23 Tháng Chạp · 09:30", "23rd Lunar Dec · 09:30"),
        title: p("Lau sạch bóng bếp lửa trước giờ cúng", "Scrub kitchen stove spotless"),
        objective: p("Về gian bếp, đứng trước bếp gas nhấn [F] lau sạch hết các vết dầu mỡ.", "Return inside to the gas stove and press [F] to wipe all grease spots clean."),
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "d23-kitchen-altar", chapterId: "day-23-kitchen-god", chapterTitle: ch23,
        dayLabel: p("Trưa 23 Tháng Chạp · 10:15", "23rd Lunar Dec · 10:15"),
        title: p("Bày mâm lễ & thắp hương Táo Quân", "Arrange offering tray & light incense"),
        objective: p("Ngồi vào bàn ăn gian bếp nhấn [F] xếp cỗ & lễ vật lên mâm rồi bê lên Ban Thờ Gia Tiên thắp hương.", "Sit at the kitchen table, press [F] to arrange offerings on the tray, carry to the Altar and pray."),
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "d23-burn-joss", chapterId: "day-23-kitchen-god", chapterTitle: ch23,
        dayLabel: p("Trưa 23 Tháng Chạp · 10:45", "23rd Lunar Dec · 10:45"),
        title: p("Hóa vàng bộ Mũ Áo Hia tiễn Táo Quân", "Burn paper robes for the Kitchen Gods"),
        objective: p("Ra chậu hóa vàng ngoài góc sân nhấn [F] hóa bộ Mũ Áo Hia trước khi bưng cá ra sông thả.", "Step to the courtyard brazier and press [F] to burn the paper robes before taking the carp."),
        target: { x: 3.65, z: -5.25 }, autoCompleteRadius: 0,
      },
      {
        id: "d23-release-carp", chapterId: "day-23-kitchen-god", chapterTitle: ch23,
        dayLabel: p("Trưa 23 Tháng Chạp · 11:00", "23rd Lunar Dec · 11:00"),
        title: p("Bưng chậu cá chép ra Bến Sông thả trước 12:00", "Carry carp basin to River Dock by noon"),
        objective: p("Vào Ban Thờ bưng chậu cá chép đỏ mang ra Bến Sông Đông Nam nhấn [F] thả cá trước giờ Ngọ.", "Lift the brass carp basin from the Altar and press [F] at the River Dock to release 3 red carp before noon."),
        target: { x: 43.6, z: 53.4 }, autoCompleteRadius: 0,
      },
      {
        id: "d23-bamboo-cay-neu", chapterId: "day-23-kitchen-god", chapterTitle: ch23,
        dayLabel: p("Chiều 23 Tháng Chạp · 14:30", "23rd Lunar Dec · 14:30"),
        title: p("Chọn tre & dựng Cây Nêu trước sân", "Select bamboo & raise Tet Cay Neu pole"),
        objective: day23State.familyCalledForCayNeu
          ? p("Ra sân chụp ảnh đại gia đình bên Cây Nêu & ngồi ghế đá nghe Ông kể Sự Tích Cây Nêu Ngày Tết.", "Pose for the family Cay Neu photo & gather at the stone tea table for Grandpa's story.")
          : day23State.cayNeuErected
            ? p("Vào nhà gọi Ông, Bà và Mẹ [F] ra sân chụp ảnh gia đình bên Cây Nêu vừa dựng!", "Step inside and call Grandpa, Grandma & Mom [F] out to the Cay Neu!")
            : day23State.bambooDelivered
              ? p("Cùng Bố trước sân nhà nhấn [F] bày mâm cúng, treo khánh phướn & dựng Cây Nêu.", "In front of home, press [F] to pray, decorate & hoist the Cay Neu with Dad.")
              : day23State.bambooSelected
                ? p("Cùng Bố vác cây tre xanh về trước sân nhà chuẩn bị dựng Cây Nêu.", "Carry the green bamboo culm back to the home courtyard with Dad.")
                : day23State.dadBambooMet
                  ? p("Cùng Bố sang Rừng Tre Tây Nam nhấn [F] chọn cây tre bánh tẻ thẳng đẹp nhất (ghé Ao Cá chụp ảnh cùng Bố nếu thích).", "Walk with Dad to Bamboo Grove (optional Carp Pond photo along the way) and press [F].")
                  : p("Về trước sân nhà gặp Bố [F] rồi hai bố con cùng đi sang Rừng Tre Tây Nam chọn tre dựng Cây Nêu.", "Meet Dad [F] at the front courtyard to walk together to the Southwest Bamboo Grove."),
        target: cayNeuTarget, autoCompleteRadius: 0,
      },
      {
        id: "d23-evening-rest", chapterId: "day-23-kitchen-god", chapterTitle: ch23,
        dayLabel: p("Tối 23 Tháng Chạp · 18:30", "23rd Lunar Dec · 18:30"),
        title: p("Vào phòng ngủ nghỉ ngơi kết thúc Ngày 23", "Rest in bedroom to finish Day 23"),
        objective: p("Bước vào nhà sang phòng ngủ nhấn [F] đặt ảnh gia đình & đi ngủ đón sáng 24 Tháng Chạp.", "Head into your bedroom and press [F] to rest for the 24th of Lunar December."),
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
    ];
  }
}
