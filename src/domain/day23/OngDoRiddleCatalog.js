/**
 * Defines 3 progressive bilingual Vietnamese Tet riddles for Ong Do (each with 1 right answer
 * and 2 plausible distractors) followed by the red Hoanh Phi calligraphy word selection.
 */
export class OngDoRiddleCatalog {
  /** Returns the 3 ordered Tet folk riddles; all 3 must be answered correctly to unlock calligraphy. */
  static getRiddles(name = "con") {
    return [
      {
        text: `Chào ${name}! Thử câu 1 xem cháu nhớ cổ truyền không nhé: "Thịt mỡ, dưa hành, câu đối đỏ / Cây nêu, tràng pháo..." — câu sau nhắc món bánh vuông xanh nào?`,
        enText: `Greetings ${name}! Riddle 1/3: In the classic Tet couplet naming pork, pickled onions, red scrolls, Cay Neu, and firecrackers — which square green cake completes it?`,
        hintVi: "Chưa đúng rồi cháu ơi! Nhớ tới chiếc bánh lá dong gói đậu xanh thịt mỡ hình vuông ngày Tết nào!",
        hintEn: "Not quite! Think of the square leaf-wrapped sticky rice cake cooked every Lunar New Year!",
        options: [
          { vi: "Bánh chưng xanh", en: "Square Green Banh Chung", ok: true },
          { vi: "Bánh trôi nước", en: "Floating Sweet Rice Balls", ok: false },
          { vi: "Bánh dẻo nướng", en: "Mid-Autumn Mooncake", ok: false },
        ],
      },
      {
        text: `Khá lắm! Tới câu 2/3 nhé ${name}: Vào trưa 23 Tháng Chạp, người Việt mình thường phóng sinh loài cá nào để tiễn Ông Công Ông Táo chầu Trời?`,
        enText: `Well done! Riddle 2/3, ${name}: On the noon of the 23rd of Lunar December, which fish is released into rivers as the Kitchen Gods' steed to Heaven?`,
        hintVi: "Nghĩ lại xem! Trưa nay cháu vừa thả cá gì màu đỏ au óng ánh ngoài bến sông ấy nhỉ?",
        hintEn: "Think closely! Which shimmering red fish carries the Kitchen Gods skyward on the 23rd?",
        options: [
          { vi: "Cá rô đồng", en: "Field Climbing Perch", ok: false },
          { vi: "Cá chép đỏ", en: "Red Carp", ok: true },
          { vi: "Cá quả nướng", en: "Grilled Snakehead Fish", ok: false },
        ],
      },
      {
        text: `Giỏi! Câu cuối 3/3 rồi: Chiều 23 Tháng Chạp, trước sân đình hay sân nhà người Việt thường dựng cây gì cao vút treo khánh phướn trừ tà đón xuân?`,
        enText: `One more! Riddle 3/3: On the afternoon of the 23rd, what tall bamboo pole hung with chimes and crimson banners is raised before Vietnamese courtyards?`,
        hintVi: "Gần đúng rồi! Cây làm từ thân tre bánh tẻ dựng trước sân chiều 23 ấy cháu!",
        hintEn: "Almost! Think of the tall bamboo Tet pole erected in the courtyard on the 23rd!",
        options: [
          { vi: "Cây Xoan trước ngõ", en: "Chinaberry Alley Tree", ok: false },
          { vi: "Cây Đa đầu làng", en: "Village Gate Banyan Tree", ok: false },
          { vi: "Cây Nêu ngày Tết", en: "Tet Bamboo Cay Neu Pole", ok: true },
        ],
      },
    ];
  }

  /** Returns the post-quiz calligraphy word selection (only unlocked after passing all 3 riddles). */
  static getWordChoiceLine(name, onPickWord) {
    const mk = (word, label, enLabel, replyText, enReplyText) => ({ label, enLabel, replySpeaker: "Ông Đồ", replyText, enReplyText, onSelect: () => onPickWord(word) });
    return [{
      speaker: "Ông Đồ",
      text: `Xuất sắc lắm ${name}, 3/3 câu đều đáp trôi chảy! Giờ cháu chọn một chữ cát tường để ta mài mực thảo lên tấm Hoành Phi đỏ tặng cháu mang về treo giữa nhà nhé:`,
      enText: `Splendid, ${name}—3 out of 3! Now choose an auspicious Vietnamese blessing for me to brush onto a crimson Hoanh Phi plaque for your home:`,
      choices: [
        mk("AN", "Xin chữ AN (Bình An)", "Ask for AN (Peace & Serenity)", "Hay lắm! Để ta chấm bút mài son thảo ngay chữ BÌNH AN lên tấm hoành phi đỏ cho cháu!", "Wonderful! Watch as I brush 'AN · Peace' onto crimson lacquer for your home!"),
        mk("HIEU", "Xin chữ HIẾU (Hiếu Thảo)", "Ask for HIEU (Filial Piety)", "Quý hóa lắm! Người con trọng đạo hiếu ắt gia đạo an vui — xem ta thảo chữ HIẾU tặng cháu!", "Noble choice! Watch as I brush 'HIEU · Filial Piety' onto your crimson plaque!"),
        mk("LOC", "Xin chữ LỘC (Phúc Lộc)", "Ask for LOC (Spring Prosperity)", "Tuyệt vời! Nét son rực rỡ thảo chữ PHÚC LỘC gửi cháu mang về treo gian giữa đón năm mới!", "Marvelous! Watch as I brush 'LOC · Prosperity' onto the crimson lacquer plaque!"),
      ],
    }];
  }
}
