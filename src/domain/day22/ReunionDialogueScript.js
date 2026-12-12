/**
 * Provides the warm Northern Vietnamese evening-22-Thang-Chap reunion dialogue with Bo and Me.
 */
export class ReunionDialogueScript {
  /** Builds the first-homecoming dialogue sequence personalized with the player's name. */
  static buildFirstReunion(playerName) {
    const name = playerName || "con";
    return [
      {
        speaker: "Mẹ",
        text: `Ơ kìa… ${name}! Về tới cổng rồi đấy à! Ông ơi ra xem, cháu nó vừa về tới nơi này!`,
      },
      {
        speaker: "Bố",
        text: `Haha, vừa nghe tiếng xe ngoài đầu làng bố đã đoán kiểu gì cũng là con! Đi đường xa có tắc đường mệt lắm không ${name}?`,
        choices: [
          {
            label: "Con về tới nhà rồi Bố Mẹ ơi! Nhớ nhà quá đi mất!",
            replySpeaker: "Mẹ",
            replyText: `Cái đứa này, đi làm cả năm nhìn gầy đi hẳn! Vào nhà rửa mặt mũi chân tay đi rồi ăn cơm cho nóng, mẹ nấu sẵn canh măng với thịt kho rồi.`,
          },
          {
            label: "Con không mệt đâu ạ, để con phụ Bố Mẹ dọn sân một tay!",
            replySpeaker: "Bố",
            replyText: `Thôi cứ cất đồ nghỉ cho đỡ mệt đã con! Tối nay cả nhà ăn cơm nóng, còn việc sắm Tết để mai 23 hẵng hay.`,
          },
        ],
      },
      {
        speaker: "Mẹ",
        text: `Về kịp tối 22 là quý lắm rồi. Sáng mai 23 làm lễ tiễn Ông Công Ông Táo đấy nhé!`,
      },
      {
        speaker: "Bố",
        text: `Vào nhà chào ông bà trước đi ${name}, xong ăn cơm tối cho nóng kẻo nguội hết canh!`,
      },
    ];
  }

  /** Returns warm repeatable chat lines when talking to Bo or Me outdoors on Day 22 evening. */
  static buildCasualChat(speaker, playerName) {
    const name = playerName || "con";
    if (speaker === "Bố") {
      return [{ speaker: "Bố", text: `Cây đào đầu ngõ năm nay nụ nhiều lắm ${name} ạ, đúng dịp Tết là nở rộ. Con vào nhà với ông bà đi nhé!` }];
    }
    return [{ speaker: "Mẹ", text: `Đói bụng thì vào bàn uống nước ăn tạm miếng chè lam với mứt gừng đi ${name}, mẹ bày sẵn ở nhà rồi đấy!` }];
  }
}
