import { i18n } from "../infrastructure/i18n/LocalizationService.js";

/**
 * Defines bilingual (VI/EN) hierarchical Vietnamese Tet chapters (main quests) and ordered sub-quests.
 */
export class QuestDefinition {
  /** Returns localized ordered sub-quests grouped by chapter (Main Quest -> Sub-Quests). */
  static getInitialQuests() {
    const p = (vi, en) => i18n.pick(vi, en);
    const ch22 = p("Đường Về Nhà · Tối 22 Tháng Chạp", "Homecoming · Night of 22nd Lunar Dec");
    const ch23 = p("Ngày 23 Tháng Chạp · Ông Công Ông Táo", "23rd Lunar Dec · Kitchen Gods Day");
    return [
      {
        id: "enter-home-22", chapterId: "day-22-homecoming", chapterTitle: ch22,
        dayLabel: p("Tối 22 Tháng Chạp · 19:30", "22nd Lunar Dec · 19:30"),
        title: p("Trở về nhà ăn cơm tối", "Return home for family dinner"),
        objective: p("Đi từ Cổng Làng về Nhà Nhân Vật và nhấn [E] bước vào nhà gặp Ông Bà và Bố Mẹ.", "Walk from the Village Gate to your Family Home and press [E] to step inside."),
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "wash-hands", chapterId: "day-22-homecoming", chapterTitle: ch22,
        dayLabel: p("Tối 22 Tháng Chạp · 19:40", "22nd Lunar Dec · 19:40"),
        title: p("Rửa tay trước bữa cơm", "Wash hands before dinner"),
        objective: p("Sang gian bếp bên phải, tới bồn rửa tay nhấn [F] rửa sạch tay.", "Head to the right kitchen wing, approach the sink and press [F] to wash up."),
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "family-dinner", chapterId: "day-22-homecoming", chapterTitle: ch22,
        dayLabel: p("Tối 22 Tháng Chạp · 19:50", "22nd Lunar Dec · 19:50"),
        title: p("Ngồi ăn cơm cùng cả nhà", "Enjoy Tet reunion dinner"),
        objective: p("Đến bàn ăn gian bếp nhấn [F] ngồi xuống gắp thức ăn mời Ông, Bà, Bố, Mẹ.", "Approach the kitchen dining table and press [F] to serve dishes to your family."),
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "tea-gift", chapterId: "day-22-homecoming", chapterTitle: ch22,
        dayLabel: p("Đêm 22 Tháng Chạp · 20:30", "22nd Lunar Dec · 20:30"),
        title: p("Uống trà & tặng quà Ông Bà", "Pour tea & gift Grandparents"),
        objective: p("Ra bàn trà gian giữa nhấn [F] ngồi rót trà nóng và biếu hộp quà Tết cho Ông Bà.", "Walk to the living-room tea table and press [F] to pour tea and present Tet gifts."),
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "light-incense", chapterId: "day-22-homecoming", chapterTitle: ch22,
        dayLabel: p("Đêm 22 Tháng Chạp · 20:45", "22nd Lunar Dec · 20:45"),
        title: p("Thắp hương bàn thờ gia tiên", "Light ancestral incense"),
        objective: p("Ra gian giữa tới bàn thờ gia tiên nhấn [F] thắp 3 nén hương, vái 3 vái báo cáo ông bà tổ tiên.", "Approach the ancestral altar in the living room and press [F] to light 3 incense sticks."),
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "sleep-day-22", chapterId: "day-22-homecoming", chapterTitle: ch22,
        dayLabel: p("Đêm 22 Tháng Chạp · 21:00", "22nd Lunar Dec · 21:00"),
        title: p("Lên phòng nghỉ ngơi", "Rest in your bedroom"),
        objective: p("Sang phòng ngủ bên trái, đến giường nhấn [F] cất đồ, tắt đèn và đi ngủ.", "Go to the left bedroom, approach the bed and press [F] to unpack and sleep."),
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "market-with-mom", chapterId: "day-23-kitchen-god", chapterTitle: ch23,
        dayLabel: p("Sáng 23 Tháng Chạp · 07:30", "23rd Lunar Dec · 07:30"),
        title: p("Đi Chợ Tết cùng Mẹ", "Visit the Tet Market with Mom"),
        objective: p("Ra khỏi nhà đi tới Chợ Tết phía Tây mua lá dong, gạo nếp gói bánh chưng.", "Step outside and head west to the Tet Market to shop for Banh Chung ingredients."),
        target: { x: -56, z: 8 }, autoCompleteRadius: 10.0,
      },
    ];
  }
}
