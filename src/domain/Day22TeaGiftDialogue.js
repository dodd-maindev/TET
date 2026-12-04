/**
 * Rich multi-beat Vietnamese Tet dialogues for the living-room tea ceremony and two individual gifts for Grandparents.
 */
export class Day22TeaGiftDialogue {
  /** Beat 1: Heartfelt conversation after pouring hot lotus tea for Grandpa & Grandma. */
  static getTeaIntroLines(playerName) {
    const name = playerName || "con";
    return [
      { speaker: name, text: "Ông bà dùng chén trà sen nóng cho ấm người ạ. Trời cuối năm ngoài hiên bắt đầu trở gió lạnh rồi." },
      { speaker: "Ông", text: "Chà, trà sen thơm quá cháu ơi! Cả năm trời chỉ mong tới tối 22 nghe tiếng ấm nước reo, cả nhà ngồi quây quần thế này." },
      { speaker: "Bà", text: "Uống chậm thôi kẻo nóng nhé cháu. Mà lúc nãy bà thấy cháu xách theo hai gói quà cẩn thận lắm, có chuyện gì vui thế?" },
      { speaker: name, text: "Dạ, năm nay đi làm dành dụm được chút ít, cháu chọn riêng cho Ông một hộp và cho Bà một hộp quà Tết ạ!" },
    ];
  }

  /** Beat 2: Presenting Gift Box #1 (Shan Tuyet ancient tea & warm wool sweater) to Grandpa with player choice. */
  static getGrandpaGiftLines(playerName) {
    const name = playerName || "con";
    return [
      { speaker: name, text: "Cháu biếu Ông hộp trà Shan Tuyết cổ thụ với chiếc áo len dày để sáng sớm Ông ra sân uống trà không bị lạnh ạ." },
      {
        speaker: "Ông",
        text: `Trời đất ơi, ${name} nhớ cả sở thích trà của Ông cơ đấy! Hộp gỗ đẹp quá, mai Ông pha ấm mới đãi mấy cụ hàng xóm mới được!`,
        choices: [
          {
            label: "Dặn Ông giữ ấm cổ mỗi sáng tập thể dục",
            replySpeaker: "Ông",
            replyText: "Haha, ông nghe lời cháu! Có áo cháu mua thì gió mùa Đông Bắc cũng chẳng thấm vào đâu.",
          },
          {
            label: "Hẹn sáng mai cháu ngồi pha trà cùng Ông",
            replySpeaker: "Ông",
            replyText: "Nhất trí luôn! Sáng mai 23 hai ông cháu mình vừa nhâm nhi trà vừa bàn chuyện sắm Tết nhé.",
          },
        ],
      },
    ];
  }

  /** Beat 3: Presenting Gift Box #2 (Crimson silk scarf & lotus seed jam) to Grandma + warm handoff to Altar Incense. */
  static getGrandmaGiftLines(playerName) {
    const name = playerName || "con";
    return [
      { speaker: name, text: "Còn hộp sơn mài đỏ này cháu chọn riêng cho Bà — bên trong có chiếc khăn lụa hoa đào và mứt sen Huế Bà thích ăn nhất ạ." },
      { speaker: "Bà", text: `Ôi ${name} của bà khéo chọn quá! Màu khăn này mặc với áo dài đi lễ chùa mùng Một thì đẹp phải biết...` },
      { speaker: "Bà", text: "Cảm ơn cháu nhiều lắm. Nhưng lần sau đừng tốn kém thế nhé, chỉ cần năm nào cháu cũng bình an về ăn Tết với ông bà là món quà quý nhất rồi." },
    ];
  }

  /** Final wrap-up played strictly after BOTH Grandpa and Grandma have received their individual gifts. */
  static getClosingIncenseReminder(playerName) {
    const name = playerName || "con";
    return [
      { speaker: "Ông", text: `Cả ông lẫn bà đều có quà đẹp thế này, ${name} đúng là đứa cháu tình cảm nhất nhà!` },
      { speaker: "Ông", text: "Thôi uống xong chén trà ấm này, cháu ra bàn thờ gia tiên thắp nén hương báo cáo các cụ là cháu đã về sum vầy nhé!" },
    ];
  }
}
