/**
 * Live-translatable bilingual (VI/EN) dialogues for the living-room tea ceremony and two individual Tet gifts.
 */
export class Day22TeaGiftDialogue {
  /** Beat 1: Heartfelt conversation after pouring hot lotus tea for Grandpa & Grandma. */
  static getTeaIntroLines(playerName) {
    const n = playerName || "con";
    return [
      { speaker: n, text: "Ông bà uống chén trà nóng cho ấm người ạ. Đêm ngoài hiên bắt đầu trở gió lạnh rồi.", enText: "Here's hot tea for you both. The night air outside is getting chilly." },
      { speaker: "Ông", text: "Chà, trà sen thơm thế! Cả năm ông chỉ mong tới tối 22 ngồi nhâm nhi chén trà thế này với con cháu.", enText: "Ah, fragrant lotus tea! I wait all year for this quiet evening with family." },
      { speaker: "Bà", text: "Uống từ từ kẻo bỏng lưỡi nhé cháu. Mà lúc nãy vào nhà bà thấy cháu xách theo hai hộp quà đỏ, tặng ai thế?", enText: "Sip slowly, dear, it's hot. I noticed you carrying two red gift boxes earlier—who are they for?" },
      { speaker: n, text: "Dạ năm nay đi làm có ít tiền thưởng, cháu mua biếu Ông một hộp với biếu Bà một hộp ạ!", enText: "I saved part of my year-end bonus and picked one Tet box each for Grandpa and Grandma!" },
    ];
  }

  /** Beat 2: Presenting Gift Box #1 (Shan Tuyet ancient tea & warm wool sweater) to Grandpa with player choice. */
  static getGrandpaGiftLines(playerName) {
    const n = playerName || "con";
    return [
      { speaker: n, text: "Cháu biếu Ông hộp trà Shan Tuyết với chiếc áo len dày để sáng sớm Ông ra sân uống trà đỡ lạnh.", enText: "For you, Grandpa—Shan Tuyet tea and a warm wool sweater for your chilly mornings outside." },
      {
        speaker: "Ông",
        text: `Úi giời ơi, ${n} khéo thế! Nhớ cả loại trà ông thích cơ à! Mai ông pha ấm mới mời mấy ông hàng xóm sang uống cùng.`,
        enText: `My goodness, ${n}—you even remembered my favorite tea! I'll brew a fresh pot for the neighbors tomorrow.`,
        choices: [
          { label: "Dặn Ông nhớ mặc ấm mỗi sáng ra sân", enLabel: "Remind Grandpa to bundle up every morning", replySpeaker: "Ông", replyText: "Ừ ông nhớ rồi! Có áo len cháu mua thì gió mùa Đông Bắc chẳng ăn thua gì.", enReplyText: "I will! With this thick sweater, the cold winter wind won't touch me." },
          { label: "Hẹn sáng mai ăn sáng xong con ngồi uống trà với Ông", enLabel: "Promise to sip tea with Grandpa tomorrow", replySpeaker: "Ông", replyText: "Nhất trí luôn! Sáng mai 23 ăn xôi xong hai ông cháu mình ngồi làm ấm trà nhé.", enReplyText: "Deal! Right after morning breakfast tomorrow, we'll share a pot." },
        ],
      },
    ];
  }

  /** Beat 3: Presenting Gift Box #2 (Crimson silk scarf & lotus seed jam) to Grandma. */
  static getGrandmaGiftLines(playerName) {
    const n = playerName || "con";
    return [
      { speaker: n, text: "Còn hộp này cháu biếu Bà—bên trong có chiếc khăn lụa với ít mứt sen Bà thích ăn nhất đấy ạ.", enText: "And this box is for you, Grandma—a silk scarf and lotus seed jam, your favorite." },
      { speaker: "Bà", text: `Ôi ${n} khéo chọn màu khăn thế! Để mùng Một đi lễ chùa bà quàng với áo dài thì đẹp phải biết...`, enText: `Oh ${n}, what a lovely color! It'll go beautifully with my Ao Dai at the temple on New Year's Day...` },
      { speaker: "Bà", text: "Thôi cảm ơn cháu nhiều, nhưng năm sau đừng tốn tiền nữa nhé, cháu về nhà bình an với ông bà là quý nhất rồi.", enText: "Thank you, dear—next year don't spend so much, just coming home safely is plenty." },
    ];
  }

  /** Final wrap-up played strictly after BOTH Grandpa and Grandma have received their individual gifts. */
  static getClosingIncenseReminder(playerName) {
    const n = playerName || "con";
    return [
      { speaker: "Ông", text: `Cả ông lẫn bà đều có quà đẹp thế này, ${n} đúng là có hiếu nhất nhà!`, enText: `Both of us spoiled with gifts—${n}, you really have the kindest heart!` },
      { speaker: "Ông", text: "Uống nốt chén trà đi rồi ra bàn thờ thắp nén hương báo cáo các cụ là cháu đã về ăn Tết nhé!", enText: "Finish your tea, then light incense at the ancestral altar to let our ancestors know you're home!" },
    ];
  }
}
