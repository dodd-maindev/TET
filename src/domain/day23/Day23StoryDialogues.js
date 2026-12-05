import { Day23EveningDialogues } from "./Day23EveningDialogues.js";

/**
 * Bilingual (VI/EN) main-story dialogues for Day 23 (Kitchen Gods Day & Raising the Cay Neu).
 */
export class Day23StoryDialogues {
  /** Morning xoi gac breakfast conversation at the kitchen dining table. */
  static getMorningBreakfastLines(name) {
    return [
      { speaker: "Mẹ", text: `Sáng nay nắng đẹp quá ${name} ơi! Cả nhà ăn đĩa xôi gấc nóng rồi hai Mẹ con mình mỗi người xách một chiếc làn ra Chợ Tết sắm lễ nhé.`, enText: `What a crisp sunny morning, ${name}! Let's enjoy this warm Xoi Gac, then grab a woven basket each and walk to the Tet Market together.` },
      { speaker: "Mẹ", text: "Ăn xong con ra cửa nhé, Mẹ lấy sẵn hai chiếc làn đợi ngoài cửa để Bố với Ông Bà ở nhà thu dọn rồi trưa cùng bày mâm lễ.", enText: "After breakfast meet me by the front door with our baskets—Dad, Grandpa, and Grandma will look after home until we return." },
      { speaker: "Ông", text: "Nhớ chọn đúng 3 chú cá chép đỏ khỏe, bộ 3 mũ áo hia (2 ông có cánh chuồn, 1 bà không cánh) với hoa cúc trầu cau tươi đấy cháu nhé.", enText: "Remember to pick 3 lively red carp, 3 crown-robe-boot sets (2 winged lords, 1 wingless lady), plus fresh chrysanthemums and phoenix betel." },
      { speaker: "Bố", text: "Trưa thả cá xong, chiều con ra Rừng Tre Tây Nam chọn với Bố một cây tre bánh tẻ thật thẳng về dựng Cây Nêu đón Tết!", enText: "After releasing the carp at noon, meet me at the Bamboo Grove this afternoon to pick a straight bamboo pole for our Cay Neu!" },
    ];
  }

  /** Classic affectionate Mom reminder dialogue when stopping right before the Tet Market Gate. */
  static getMomMarketGateReminder(name) {
    return [
      { speaker: "Mẹ", text: `Khoan vào vội ${name} ơi, dừng lại trước cổng chợ Mẹ dặn thêm câu này! Biết là lúc nãy ăn xôi ở nhà dặn rồi, cơ mà đến cổng chợ đông người Mẹ cứ phải nhắc lại lần nữa cho khỏi nhầm...`, enText: `Hold on a second before stepping inside, ${name}! I know we talked about this at breakfast, yet standing at this bustling gate I just have to remind you once more...` },
      { speaker: "Mẹ", text: "Con nhớ mua đủ 3 lễ nha: một là chậu ĐỦ 3 chú cá chép đỏ bơi khỏe ở Sạp Cô Tư; hai là đủ bộ Mũ Áo Hia (2 Ông có cánh chuồn + 1 Bà không cánh) ở Sạp Bác Năm; ba là mâm Hoa Cúc đại đóa tươi kèm Trầu têm cánh phượng ở Sạp Chị Hoa!", enText: "Pick the 3 exact offerings: 3 healthy red carp at Aunt Tu's, a full Crown-Robe-Boot set (2 winged Lords + 1 Lady) at Uncle Nam's, and fresh chrysanthemums with phoenix betel at Ms. Hoa's!" },
      { speaker: "Mẹ", text: "Xách chắc cái làn nhé! Mẹ sang Sạp Bà Bảy cuối dãy chọn thêm ít lá dong bánh tẻ, gạo nếp cái hoa vàng với đỗ xanh để mai gói bánh chưng — con mua đủ 3 món thì hai mẹ con mình về bếp luôn!", enText: "Keep tight hold of your basket! I'll browse Ms. Bay's stall over there for fresh Dong leaves, sweet sticky rice, and mung beans for Banh Chung—once you've got all 3 items we'll head straight home!" },
    ];
  }

  /** Post-incense wish choice sent with the Kitchen Gods to the Jade Emperor. */
  static getWishDialogue(name, onChooseWish) {
    const mk = (id, label, enLabel, replySpeaker, replyText, enReplyText) => ({ label, enLabel, replySpeaker, replyText, enReplyText, onSelect: () => onChooseWish(id) });
    return [{
      speaker: "Mẹ",
      text: `${name} thắp hương thành tâm quá. Con hãy gửi một điều ước đầu năm theo Ông Táo lên trời nhé:`,
      enText: `That was so heartfelt, ${name}. Send one New Year's wish upward with the Kitchen Gods:`,
      choices: [
        mk("wish_health", "Cầu Ông Bà nội luôn mạnh khỏe, sống lâu sum vầy bên con cháu", "Wish Grandpa & Grandma vibrant health and longevity together", "Ông", "Quý hóa quá cháu ơi! Tấm lòng hiếu thảo của cháu chắc chắn Ông Táo sẽ tấu trình lên Ngọc Hoàng!", "Bless your filial heart! The Kitchen Gods will surely carry that heartfelt wish skyward!"),
        mk("wish_peace", "Cầu Bố Mẹ một năm mới bình an, bớt vất vả lo toan", "Wish Mom & Dad a peaceful year with lighter worries", "Bố", "Nghe con nói câu ấy là Bố Mẹ thấy bao nhiêu vất vả cả năm tan biến hết rồi.", "Hearing you say that melts away every hardship Mom and I faced all year."),
        mk("wish_harmony", "Cầu đại gia đình quanh năm thuận hòa, bếp lửa lúc nào cũng ấm", "Wish our whole family harmony and a kitchen hearth forever warm", "Mẹ", "Đúng ý Mẹ nhất đấy! Nhà mình cứ thuận hòa, bữa cơm nào cũng rộn tiếng cười là Tết tròn đầy rồi.", "Nothing makes me happier! Harmony and laughter at every meal is the fullest Tet."),
      ],
    }];
  }

  /** Dad greeting when choosing the ideal bamboo culm at Bamboo Grove. */
  static getBambooPickedLines(name) {
    return [
      { speaker: "Bố", text: `Chuẩn không cần chỉnh ${name} ạ! Cây tre bánh tẻ này dóng đều, thân thẳng tắp lại còn nguyên chùm lá xanh trên ngọn — dựng Cây Nêu trừ tà đón lộc là nhất.`, enText: `Spot-on choice, ${name}! This prime green bamboo is straight with even nodes and a full leafy crown—perfect for raising our Cay Neu!` },
      { speaker: "Bố", text: "Cây tre bánh tẻ thẳng đẹp quá! Con lại gần sau lưng Bố đỡ đuôi tre lên vai cùng Bố khiêng về sân dựng Cây Nêu nhé!", enText: "What a straight prime bamboo! Step behind me to lift the tail onto your shoulder so we can carry it home together!" },
    ];
  }

  /** Delegates Day 23 evening story lines to Day23EveningDialogues. */
  static getGrandpaSunsetStory(name, wishKey) {
    return Day23EveningDialogues.getGrandpaSunsetStory(name, wishKey);
  }
}
