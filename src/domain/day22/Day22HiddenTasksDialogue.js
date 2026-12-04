/**
 * Bilingual VI/EN story dialogues for Day 22 hidden thoughtfulness tasks (Neighbor, Grandma, Mom dishes).
 */
export class Day22HiddenTasksDialogue {
  /** Hidden #1: Greeting the friendly neighbor along the village road on the way home. */
  static getNeighborLines(name) {
    return [
      {
        speaker: "Bác Hàng Xóm",
        text: `Ôi cháu ${name} mới về tới làng đấy à? Trời tối lạnh thế này, đi đường xa có mệt không cháu?`,
        enText: `Oh, ${name}, you just got back to the village? It's chilly tonight—was the long trip tiring?`,
        choices: [
          {
            label: "Cháu khỏe ạ! Cháu chúc bác năm mới thật nhiều sức khỏe nhé!",
            enLabel: "I'm doing great! Wishing you good health and a joyful Tet!",
            replySpeaker: "Bác Hàng Xóm",
            replyText: "Cháu ngoan quá! Về nhanh đi kẻo ông bà với bố mẹ đang mong cơm nóng ở nhà đấy!",
            enReplyText: "What a thoughtful child! Hurry on home—your family has hot dinner waiting for you!",
          },
          {
            label: "Cháu chào bác, cháu vội về nhà ăn cơm trước ạ!",
            enLabel: "Hello neighbor, I'm hurrying home for dinner!",
            replySpeaker: "Bác Hàng Xóm",
            replyText: "Ừ về ăn cơm nóng với gia đình đi cháu, mai sang nhà bác uống chén trà nhé!",
            enReplyText: "Go enjoy dinner with your family—stop by for tea tomorrow!",
          },
        ],
      },
    ];
  }

  /** Hidden #2: Checking in on Grandma's health after the family welcome. */
  static getGrandmaHeartLines(name) {
    return [
      {
        speaker: "Bà",
        text: `${name} à, ra đây ngồi gần Bà một chút… dạo này trên thành phố cháu ăn uống có điều độ không?`,
        enText: `${name}, come sit close to Grandma for a moment… have you been eating well back in the city?`,
        choices: [
          {
            label: "Cháu ăn uống đủ lắm ạ! Dạo này trời lạnh, lưng Bà có đỡ đau hơn không ạ?",
            enLabel: "I've been eating well! With this cold weather, how is your back feeling, Grandma?",
            replySpeaker: "Bà",
            replyText: "Bà nghe cháu hỏi thăm thế là thấy ấm hết cả người rồi. Có cháu về ăn Tết, Bà khỏe ra ngay ấy mà!",
            enReplyText: "Just hearing you ask warms my heart. Having you home for Tet makes me feel stronger already!",
          },
        ],
      },
    ];
  }

  /** Hidden #4: Offering to help Mom clear and wash the dinner dishes at the kitchen sink. */
  static getMomClearDishesLines(name) {
    return [
      {
        speaker: "Mẹ",
        text: `Ấy, ${name} ra phụ Mẹ mang nốt chồng bát đũa ra chậu rửa đấy à? Con đi đường xa mệt rồi, để Mẹ làm cho!`,
        enText: `Oh, ${name}, are you helping Mom carry the dishes to the sink? You had a long trip—let Mom handle it!`,
        choices: [
          {
            label: "Để con phụ Mẹ dọn cùng cho nhanh, hai mẹ con mình làm chút là xong ngay!",
            enLabel: "Let me help you clear and wash together—we'll finish in no time!",
            replySpeaker: "Mẹ",
            replyText: "Con cái nhà này đi xa về vẫn chu đáo quá! Nào, hai mẹ con mình dọn gọn rồi lên uống trà với Ông Bà nhé.",
            enReplyText: "Still so thoughtful after coming home from afar! Let's tidy up together and join Grandpa & Grandma for tea.",
          },
        ],
      },
    ];
  }

  /** Closing thank-you line from Mom right after the player finishes clearing the 3D dinner table. */
  static getMomClearDoneLines(name) {
    return [
      {
        speaker: "Mẹ",
        text: `Xong xuôi sạch bóng rồi! Cảm ơn ${name} nhé, nào hai mẹ con mình ra phòng khách pha trà biếu Ông Bà thôi.`,
        enText: `All spotless now! Thank you, ${name}—let's head to the living room and pour tea for Grandpa and Grandma.`,
      },
    ];
  }
}
