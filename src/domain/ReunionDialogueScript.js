/**
 * Provides the warm Vietnamese afternoon-22-Thang-Chap reunion dialogue with Ba and Me.
 */
export class ReunionDialogueScript {
  /** Builds the first-homecoming dialogue sequence personalized with the player's name. */
  static buildFirstReunion(playerName) {
    const name = playerName || "con";
    return [
      {
        speaker: "Mẹ",
        text: `Ơ kìa… ${name}! Con về tới nhà rồi đấy à! Ông ơi ra mà xem, con nó về tới sân rồi này!`,
      },
      {
        speaker: "Ba",
        text: `Haha, vừa nghe tiếng xe ngoài đầu làng ba đã đoán là con! Đường sá cuối năm có đông lắm không ${name}?`,
        choices: [
          {
            label: "Con về rồi đây Ba Mẹ ơi! Nhớ nhà quá chừng!",
            replySpeaker: "Mẹ",
            replyText: `Cái đứa này, đi làm xa cả năm nhìn gầy đi hẳn! Vào nhà nghỉ ngơi đi, mẹ hầm sẵn nồi canh măng với thịt kho rồi.`,
          },
          {
            label: "Để con phụ Ba Mẹ dọn sân sắm Tết một tay nhé!",
            replySpeaker: "Ba",
            replyText: `Thôi cứ cất đồ nghỉ cho đỡ mệt đã con! Chiều nay cả nhà mình quây quần ăn bữa cơm đoàn tụ thật ấm cúng.`,
          },
        ],
      },
      {
        speaker: "Mẹ",
        text: `Con về kịp chiều 22 tháng Chạp là quý lắm rồi. Sáng mai 23 là ngày tiễn Ông Công Ông Táo đấy nhé!`,
      },
      {
        speaker: "Ba",
        text: `Con cứ đi dạo quanh làng thăm ông bà, cô chú cho khuây khỏa, mai hai ba con mình ra Ao Cá thả cá chép sớm nha ${name}!`,
      },
    ];
  }

  /** Returns warm repeatable chat lines when talking to Ba or Me after the first reunion. */
  static buildCasualChat(speaker, playerName) {
    const name = playerName || "con";
    if (speaker === "Ba") {
      return [{ speaker: "Ba", text: `Cây mai với cây đào năm nay nở đúng dịp lắm ${name} ạ. Con cứ dạo quanh làng thăm họ hàng đi nhé!` }];
    }
    return [{ speaker: "Mẹ", text: `Có đói bụng thì vào bếp lấy bánh chưng với mứt gừng ăn nha ${name}, mẹ để sẵn trên bàn đó!` }];
  }
}
