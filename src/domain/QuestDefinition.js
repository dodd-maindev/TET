/**
 * Defines hierarchical Vietnamese Tet chapters (main quests) and their ordered sub-quests.
 */
export class QuestDefinition {
  /** Returns ordered sub-quests grouped by chapter (Main Quest -> Sub-Quests). */
  static getInitialQuests() {
    return [
      {
        id: "enter-home-22",
        chapterId: "day-22-homecoming",
        chapterTitle: "Đường Về Nhà · Tối 22 Tháng Chạp",
        dayLabel: "Tối 22 Tháng Chạp · 19:30",
        title: "Trở về nhà ăn cơm tối",
        objective: "Đi từ Cổng Làng về Nhà Nhân Vật và nhấn [E] bước vào nhà gặp Ông Bà và Bố Mẹ.",
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "wash-hands",
        chapterId: "day-22-homecoming",
        chapterTitle: "Đường Về Nhà · Tối 22 Tháng Chạp",
        dayLabel: "Tối 22 Tháng Chạp · 19:40",
        title: "Rửa tay trước bữa cơm",
        objective: "Sang gian bếp bên phải, tới bồn rửa tay nhấn [F] rửa sạch tay.",
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "family-dinner",
        chapterId: "day-22-homecoming",
        chapterTitle: "Đường Về Nhà · Tối 22 Tháng Chạp",
        dayLabel: "Tối 22 Tháng Chạp · 19:50",
        title: "Ngồi ăn cơm cùng cả nhà",
        objective: "Đến bàn ăn gian bếp nhấn [F] ngồi xuống gắp thức ăn mời Ông, Bà, Bố, Mẹ.",
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "tea-gift",
        chapterId: "day-22-homecoming",
        chapterTitle: "Đường Về Nhà · Tối 22 Tháng Chạp",
        dayLabel: "Đêm 22 Tháng Chạp · 20:30",
        title: "Uống trà & tặng quà Ông Bà",
        objective: "Ra bàn trà gian giữa nhấn [F] ngồi rót trà nóng và biếu hộp quà Tết cho Ông Bà.",
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "light-incense",
        chapterId: "day-22-homecoming",
        chapterTitle: "Đường Về Nhà · Tối 22 Tháng Chạp",
        dayLabel: "Đêm 22 Tháng Chạp · 20:45",
        title: "Thắp hương bàn thờ gia tiên",
        objective: "Ra gian giữa tới bàn thờ gia tiên nhấn [F] thắp 3 nén hương, vái 3 vái báo cáo ông bà tổ tiên.",
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "sleep-day-22",
        chapterId: "day-22-homecoming",
        chapterTitle: "Đường Về Nhà · Tối 22 Tháng Chạp",
        dayLabel: "Đêm 22 Tháng Chạp · 21:00",
        title: "Lên phòng nghỉ ngơi",
        objective: "Sang phòng ngủ bên trái, đến giường nhấn [F] cất đồ, tắt đèn và đi ngủ.",
        target: { x: 0, z: -0.5 }, autoCompleteRadius: 0,
      },
      {
        id: "market-with-mom",
        chapterId: "day-23-kitchen-god",
        chapterTitle: "Ngày 23 Tháng Chạp · Ông Công Ông Táo",
        dayLabel: "Sáng 23 Tháng Chạp · 07:30",
        title: "Đi Chợ Tết cùng Mẹ",
        objective: "Ra khỏi nhà đi tới Chợ Tết phía Tây mua lá dong, gạo nếp gói bánh chưng.",
        target: { x: -56, z: 8 }, autoCompleteRadius: 10.0,
      },
    ];
  }
}
