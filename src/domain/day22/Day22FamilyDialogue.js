/**
 * Stores the heartfelt Evening 22 Thang Chap (19h-20h) dialogues with Me, Ba (Grandma), and Ong (Grandpa).
 */
export class Day22FamilyDialogue {
  /** Opening reunion sequence triggered automatically when the player first enters the house at 19h30. */
  static getFirstEntryWelcome(playerName) {
    const name = playerName || "con";
    return [
      { speaker: "Bà", text: `Ơ kìa… ${name}! Cháu về tới nhà rồi đấy à! Ông ơi, bố mẹ nó ơi ra xem cháu về rồi này!` },
      { speaker: "Mẹ", text: `Ôi con về rồi đấy à! Mẹ đang nấu dở nồi canh măng trong bếp, nghe bà gọi là chạy ra ngay!` },
      { speaker: "Bố", text: `Haha, về đúng lúc mâm cơm vừa dọn xong! Đi xe đường dài có mệt lắm không con?` },
      { speaker: "Bà", text: "Lại đây bà xem nào… dạo này trông hơi gầy đi đấy cháu!" },
      { speaker: name, text: "Cháu vẫn khỏe re mà bà!" },
      { speaker: "Ông", text: "Ở trên thành phố học hành, làm việc có vất vả lắm không cháu?" },
      { speaker: name, text: "Dạ cũng bình thường ông ạ, chỉ mong mau đến Tết để về với cả nhà." },
      { speaker: "Mẹ", text: "Thôi đi đường xa mệt rồi, vào rửa tay ở bồn rửa góc bếp bên phải rồi ra ăn cơm nóng cùng cả nhà con nhé!" },
    ];
  }

  /** Dialogue when greeting Mom while she prepares the evening meal. */
  static getMomDialogue(hasWashedHands, playerName) {
    const name = playerName || "con";
    if (!hasWashedHands) {
      return [
        { speaker: "Mẹ", text: `Về tới nhà rồi đấy à ${name}! Rửa tay ở bồn rửa bên góc bếp rồi vào ăn cơm con.` },
        { speaker: name, text: "Dạ, con đi rửa tay ngay đây mẹ ơi!" },
      ];
    }
    return [
      { speaker: "Mẹ", text: `Rửa tay sạch rồi thì ngồi vào bàn ăn cơm nóng với ông bà và bố đi con!` },
    ];
  }

  /** Dialogue with Dad preparing tea and dishes for the evening reunion meal. */
  static getDadDialogue(playerName) {
    const name = playerName || "con";
    return [
      {
        speaker: "Bố",
        text: `Cả nhà mong ${name} suốt từ chiều! Vào mâm ngồi ăn cơm nóng đi con, mai bố con mình tỉa lại cành đào ngoài sân nhé.`,
        choices: [
          { label: "Hỏi Bố năm nay sắm Tết ở quê có vui không", replySpeaker: "Bố", replyText: "Vui lắm con ạ! Hàng xóm ai cũng hỏi chừng nào cháu về đấy." },
          { label: "Khoe với Bố chuyến xe về quê ngắm cảnh rất đẹp", replySpeaker: "Bố", replyText: "Ừ, đường làng mình chiều cuối năm nhìn đồng lúa là thấy Tết về ngay!" },
        ],
      },
    ];
  }

  /** Dialogue with Grandma sitting in the living room watching TV / drinking tea. */
  static getGrandmaDialogue(playerName) {
    const name = playerName || "cháu";
    return [
      { speaker: "Bà", text: `Về rồi đấy à cháu? Dạo này gầy đi đấy!` },
      { speaker: name, text: "Cháu vẫn thế mà bà!" },
      {
        speaker: "Bà",
        text: "Đi xa cả năm trời ăn uống có đầy đủ không? Lại đây kể bà nghe chuyện trên phố nào.",
        choices: [
          { label: "Hỏi thăm sức khỏe của Bà dạo này", replySpeaker: "Bà", replyText: "Bà vẫn khỏe lắm! Cứ thấy con cháu về đông đủ ngày Tết là bà vui hết cả người." },
          { label: "Kể chuyện phố xá cuối năm đông vui", replySpeaker: "Bà", replyText: "Thành phố đông vui thật đấy, nhưng vẫn không ấm bằng mâm cơm tất niên ở quê mình đâu cháu ạ." },
        ],
      },
    ];
  }

  /** Dialogue with Grandpa sipping tea in the living room. */
  static getGrandpaDialogue(playerName) {
    const name = playerName || "cháu";
    return [
      { speaker: "Ông", text: "Ở trên đấy học hành, làm việc có vất vả không?" },
      { speaker: name, text: "Dạ cũng bình thường ông ạ." },
      {
        speaker: "Ông",
        text: "Tết nhất rồi cứ gác hết lo toan lại nhé, về nhà nghỉ ngơi cho thoải mái.",
        choices: [
          { label: "Kể về chuyện học hành / công việc năm qua", replySpeaker: "Ông", replyText: "Cháu chịu khó thế là ông mừng lắm! Năm mới cố gắng hơn nữa nhưng nhớ giữ gìn sức khỏe đấy." },
          { label: "Hỏi thăm Ông chuẩn bị Tết đến đâu rồi", replySpeaker: "Ông", replyText: "Ông với ba cháu vừa lau dọn bàn thờ xong, chỉ đợi cháu về là cả nhà quây quần ăn cơm thôi!" },
        ],
      },
    ];
  }
}
