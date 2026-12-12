/**
 * Bilingual VI/EN story dialogues for Day 22 hidden thoughtfulness tasks (Neighbor, Grandma, Mom dishes).
 */
export class Day22HiddenTasksDialogue {
  /** Hidden #1: Greeting the friendly neighbor along the village road on the way home. */
  static getNeighborLines(name) {
    return [
      {
        speaker: "Bác Hàng Xóm",
        text: `Ơ kìa ${name} mới về đấy à cháu? Tối lạnh thế này đi đường có mệt không?`,
        enText: `Oh, ${name}, just got back to the village? Cold night out—was the trip tiring?`,
        choices: [
          {
            label: "Cháu khỏe ạ! Cháu chúc bác chuẩn bị đón Tết thật vui nhé!",
            enLabel: "I'm great! Wishing you a warm and joyful Tet prep!",
            replySpeaker: "Bác Hàng Xóm",
            replyText: "Ừ cháu ngoan quá! Về nhanh đi kẻo ông bà với bố mẹ đang đợi cơm nóng đấy!",
            enReplyText: "Bless you! Hurry on home—your family is waiting for you with hot dinner!",
          },
          {
            label: "Cháu chào bác ạ, cháu vội về ăn cơm tối với nhà đã!",
            enLabel: "Hello neighbor, I'm hurrying home for dinner!",
            replySpeaker: "Bác Hàng Xóm",
            replyText: "Ừ về ăn cơm đi cháu, mai rảnh sang bác uống nước chè nhé!",
            enReplyText: "Go enjoy dinner with your folks—drop by for tea tomorrow!",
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
        text: `${name} à, ngồi xuống đây bà hỏi tí… trên phố ăn uống có đều bữa không đấy cháu?`,
        enText: `${name}, sit beside Grandma a second… have you been eating regular meals in the city?`,
        choices: [
          {
            label: "Cháu ăn uống đầy đủ lắm ạ! Trời lạnh thế này lưng Bà có đỡ đau không ạ?",
            enLabel: "I've been eating well! With this cold weather, how is your back feeling?",
            replySpeaker: "Bà",
            replyText: "Nghe cháu hỏi là bà thấy ấm cả người rồi. Có cháu về ăn Tết, bà tự nhiên thấy khỏe hẳn ra!",
            enReplyText: "Hearing you ask warms me right up. Having you home for Tet already makes me feel better!",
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
        text: `Ấy, ${name} bê hộ mẹ chồng bát ra rửa đấy à? Đi xe mệt rồi để mẹ tự rửa cho!`,
        enText: `Oh, ${name}, carrying the dishes to the sink? You had a long ride—let Mom wash them!`,
        choices: [
          {
            label: "Thôi để con rửa phụ Mẹ một tay, hai mẹ con làm loáng cái là xong!",
            enLabel: "Let me help you rinse and stack—we'll finish in no time!",
            replySpeaker: "Mẹ",
            replyText: "Cái đứa này lúc nào cũng chu đáo! Nào hai mẹ con làm nhanh rồi lên uống trà với ông bà.",
            enReplyText: "Always so helpful! Let's tidy up quick and join Grandpa & Grandma for tea.",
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
        text: `Sạch bong rồi đấy! Cảm ơn ${name} nhé, ra phòng khách pha ấm trà mời ông bà đi con.`,
        enText: `All spotless now! Thanks, ${name}—head to the living room and pour tea for Grandpa & Grandma.`,
      },
    ];
  }
}
