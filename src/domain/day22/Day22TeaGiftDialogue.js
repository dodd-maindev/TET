/**
 * Live-translatable bilingual (VI/EN) dialogues for the living-room tea ceremony and two individual Tet gifts.
 */
export class Day22TeaGiftDialogue {
  /** Beat 1: Heartfelt conversation after pouring hot lotus tea for Grandpa & Grandma. */
  static getTeaIntroLines(playerName) {
    const n = playerName || "con";
    return [
      { speaker: n, text: "Ông bà dùng chén trà sen nóng cho ấm người ạ. Trời cuối năm ngoài hiên bắt đầu trở gió lạnh rồi.", enText: "Please enjoy this hot lotus tea, Grandpa and Grandma. The late-year breeze outside is getting chilly." },
      { speaker: "Ông", text: "Chà, trà sen thơm quá cháu ơi! Cả năm trời chỉ mong tới tối 22 nghe tiếng ấm nước reo, cả nhà ngồi quây quần thế này.", enText: "Ah, what fragrant lotus tea! All year I wait for the night of the 22nd, sitting together like this." },
      { speaker: "Bà", text: "Uống chậm thôi kẻo nóng nhé cháu. Mà lúc nãy bà thấy cháu xách theo hai gói quà cẩn thận lắm, có chuyện gì vui thế?", enText: "Sip slowly, dear, it's hot. I noticed you carefully carrying two gift boxes earlier — what's inside?" },
      { speaker: n, text: "Dạ, năm nay đi làm dành dụm được chút ít, cháu chọn riêng cho Ông một hộp và cho Bà một hộp quà Tết ạ!", enText: "I saved up a little this year and picked out one Tet gift box for Grandpa and one for Grandma!" },
    ];
  }

  /** Beat 2: Presenting Gift Box #1 (Shan Tuyet ancient tea & warm wool sweater) to Grandpa with player choice. */
  static getGrandpaGiftLines(playerName) {
    const n = playerName || "con";
    return [
      { speaker: n, text: "Cháu biếu Ông hộp trà Shan Tuyết cổ thụ với chiếc áo len dày để sáng sớm Ông ra sân uống trà không bị lạnh ạ.", enText: "This box is for you, Grandpa — ancient Shan Tuyet tea and a warm wool sweater for your chilly morning tea in the yard." },
      {
        speaker: "Ông",
        text: `Trời đất ơi, ${n} nhớ cả sở thích trà của Ông cơ đấy! Hộp gỗ đẹp quá, mai Ông pha ấm mới đãi mấy cụ hàng xóm mới được!`,
        enText: `Oh my, ${n}, you even remembered my favorite tea! What a fine wooden box — I'll brew a fresh pot for the neighbors tomorrow!`,
        choices: [
          { label: "Dặn Ông giữ ấm cổ mỗi sáng tập thể dục", enLabel: "Remind Grandpa to keep warm on morning walks", replySpeaker: "Ông", replyText: "Haha, ông nghe lời cháu! Có áo cháu mua thì gió mùa Đông Bắc cũng chẳng thấm vào đâu.", enReplyText: "Haha, I'll listen to you! With this sweater, the winter wind won't bother me at all." },
          { label: "Hẹn sáng mai cháu ngồi pha trà cùng Ông", enLabel: "Promise to brew tea with Grandpa tomorrow morning", replySpeaker: "Ông", replyText: "Nhất trí luôn! Sáng mai 23 hai ông cháu mình vừa nhâm nhi trà vừa bàn chuyện sắm Tết nhé.", enReplyText: "Deal! Tomorrow morning on the 23rd, we'll sip tea together and plan our Tet shopping." },
        ],
      },
    ];
  }

  /** Beat 3: Presenting Gift Box #2 (Crimson silk scarf & lotus seed jam) to Grandma. */
  static getGrandmaGiftLines(playerName) {
    const n = playerName || "con";
    return [
      { speaker: n, text: "Còn hộp sơn mài đỏ này cháu chọn riêng cho Bà — bên trong có chiếc khăn lụa hoa đào và mứt sen Huế Bà thích ăn nhất ạ.", enText: "And this crimson lacquer box is for you, Grandma — a peach-blossom silk scarf and Hue lotus seed jam, your favorite!" },
      { speaker: "Bà", text: `Ôi ${n} của bà khéo chọn quá! Màu khăn này mặc với áo dài đi lễ chùa mùng Một thì đẹp phải biết...`, enText: `Oh ${n}, you have such a thoughtful eye! This scarf will look wonderful with my Ao Dai at the temple on New Year's Day...` },
      { speaker: "Bà", text: "Cảm ơn cháu nhiều lắm. Nhưng lần sau đừng tốn kém thế nhé, chỉ cần năm nào cháu cũng bình an về ăn Tết với ông bà là món quà quý nhất rồi.", enText: "Thank you so much, dear. Don't spend too much next time — having you home safe every Tet is already the greatest gift." },
    ];
  }

  /** Final wrap-up played strictly after BOTH Grandpa and Grandma have received their individual gifts. */
  static getClosingIncenseReminder(playerName) {
    const n = playerName || "con";
    return [
      { speaker: "Ông", text: `Cả ông lẫn bà đều có quà đẹp thế này, ${n} đúng là đứa cháu tình cảm nhất nhà!`, enText: `Both of us got such thoughtful gifts — ${n}, you truly have the warmest heart in the family!` },
      { speaker: "Ông", text: "Thôi uống xong chén trà ấm này, cháu ra bàn thờ gia tiên thắp nén hương báo cáo các cụ là cháu đã về sum vầy nhé!", enText: "Now that we've had our warm tea, go light incense at the ancestral altar to let our ancestors know you're safely home!" },
    ];
  }
}
