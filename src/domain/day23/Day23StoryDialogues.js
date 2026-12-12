import { Day23EveningDialogues } from "./Day23EveningDialogues.js";

/**
 * Bilingual (VI/EN) main-story dialogues for Day 23 (Kitchen Gods Day & Raising the Cay Neu).
 */
export class Day23StoryDialogues {
  /** Morning xoi gac breakfast conversation at the kitchen dining table. */
  static getMorningBreakfastLines(name) {
    return [
      { speaker: "Mẹ", text: `Sáng nay trời tạnh ráo mát mẻ quá ${name} ơi! Ăn xong đĩa xôi gấc nóng rồi hai mẹ con mình xách làn đi chợ sắm lễ nhé.`, enText: `What a crisp morning, ${name}! Let's finish this warm Xoi Gac, grab our baskets, and head to the market.` },
      { speaker: "Mẹ", text: "Mẹ luộc sẵn gà với làm đồ cúng từ tinh mơ rồi, giờ chỉ thiếu cá, mũ áo hia với hoa tươi thôi. Ăn xong con ra cửa đi cùng mẹ nhé.", enText: "I boiled the chicken and cooked the savory dishes at dawn—we only need carp, robes, and fresh flowers now." },
      { speaker: "Ông", text: "Nhớ chọn đúng 3 con cá chép đỏ khỏe, bộ 3 mũ áo hia (2 ông cánh chuồn, 1 bà không cánh) với bó hoa cúc tươi đấy cháu.", enText: "Remember: 3 lively red carp, 3 crown-robe sets (2 winged lords, 1 wingless lady), and fresh yellow chrysanthemums." },
      { speaker: "Bố", text: "Trưa hóa vàng thả cá xong, chiều con sang vườn tre nhà mình với bố chặt cây tre thẳng về dựng Cây Nêu nhé!", enText: "After releasing the carp at noon, let's walk to our family bamboo grove this afternoon to raise the Cay Neu!" },
    ];
  }

  /** Classic affectionate Mom reminder dialogue when stopping right before the Tet Market Gate. */
  static getMomMarketGateReminder(name) {
    return [
      { speaker: "Mẹ", text: `Khoan vào vội ${name} ơi! Biết lúc ăn sáng dặn rồi nhưng đứng ngoài cổng chợ đông người mẹ vẫn phải nhắc lại kẻo mua nhầm...`, enText: `Hold on a second before walking in, ${name}! Even though we talked at breakfast, the market is bustling so let me double-check...` },
      { speaker: "Mẹ", text: "Con cầm tạm 300 nghìn tiền lẻ này đi sắm 3 thứ: 3 con cá chép đỏ ở sạp cô Tư, bộ Mũ Áo Hia (2 ông 1 bà) chỗ bác Năm, với bó cúc vàng tươi hàng chị Hoa nhé.", enText: "Here is 300,000 VND in small bills: pick 3 red carp at Aunt Tu's, the 3 robe sets at Uncle Nam's, and fresh chrysanthemums at Ms. Hoa's." },
      { speaker: "Mẹ", text: "Xong hết thừa bao nhiêu cứ cầm lấy, thích mua thêm gì cho ông bà thì mua. Mẹ tạt sang hàng bà Bảy lấy mớ lá dong với gạo nếp đỗ xanh để mai gói bánh chưng!", enText: "Keep any change to buy something nice if you want. I'll stop by Ms. Bay's for Dong leaves, sticky rice, and mung beans for tomorrow's Banh Chung!" },
    ];
  }

  /** Post-incense wish choice sent with the Kitchen Gods, reminding to burn joss robes outside next. */
  static getWishDialogue(name, onChooseWish) {
    const mk = (id, label, enLabel, replySpeaker, replyText, enReplyText) => ({ label, enLabel, replySpeaker, replyText, enReplyText, onSelect: () => onChooseWish(id) });
    return [{
      speaker: "Mẹ",
      text: `${name} thắp hương xong rồi thì khấn thầm một điều ước đầu năm đi con, rồi lát ra góc sân hóa bộ mũ áo hia trước khi bưng cá đi thả nhé:`,
      enText: `Now make a quiet New Year's wish, ${name}—and right after, remember to burn the paper robes in the yard before taking the carp to the river:`,
      choices: [
        mk("wish_health", "Cầu Ông Bà luôn khỏe mạnh, sống lâu sum vầy bên con cháu", "Wish Grandpa & Grandma good health and many years together", "Mẹ", "Phải đấy con ạ, năm mới chỉ mong ông bà khỏe mạnh đi lại vui vẻ thế này là phúc lớn lắm rồi. Giờ con ra sân hóa vàng nhé!", "Amen to that—having your grandparents healthy is the biggest blessing. Now step outside to burn the paper offerings!"),
        mk("wish_peace", "Cầu Bố Mẹ năm mới bình an, đỡ vất vả lo toan", "Wish Mom & Dad a peaceful year with fewer worries", "Mẹ", "Nghe con nói mà bố mẹ thấy nhẹ cả người! Thôi tuần hương sắp tàn rồi, con mang bộ mũ áo hia ra chậu ngoài sân hóa cho kịp giờ trưa.", "Hearing you say that eases every worry! The incense is nearly done—bring the paper robes to the courtyard brazier now."),
        mk("wish_harmony", "Cầu cả nhà lúc nào cũng thuận hòa, bữa cơm luôn ấm tiếng cười", "Wish our whole family harmony and warm meals together", "Mẹ", "Đúng ý mẹ nhất đấy! Cả nhà cứ thương yêu nhau là Tết tròn đầy rồi. Giờ ra góc sân hóa vàng xong rồi mang cá ra sông thả con nhé.", "That means everything to me! Now burn the paper robes in the yard first, then bring the carp to the river."),
      ],
    }];
  }

  /** Dad greeting when choosing the ideal bamboo culm at the family Bamboo Grove. */
  static getBambooPickedLines(name) {
    return [
      { speaker: "Bố", text: `Khéo chọn đấy ${name}! Cây tre bánh tẻ vườn nhà này dóng đều, thân thẳng tắp lại còn nguyên chùm lá xanh trên ngọn — dựng Cây Nêu là đẹp nhất.`, enText: `Great eye, ${name}! This prime bamboo from our grove is straight with a full green crown—ideal for our Cay Neu.` },
      { speaker: "Bố", text: "Nào con đứng sau lưng bố đỡ hộ đầu ngọn lên vai để hai bố con khiêng về sân dựng kẻo tối!", enText: "Step behind me and lift the tip onto your shoulder so we can carry it home together before dusk!" },
    ];
  }

  /** Delegates Day 23 evening story lines to Day23EveningDialogues. */
  static getGrandpaSunsetStory(name, wishKey) {
    return Day23EveningDialogues.getGrandpaSunsetStory(name, wishKey);
  }
}
