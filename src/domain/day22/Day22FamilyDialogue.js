/**
 * Live-translatable bilingual (VI/EN) Evening 22 Thang Chap dialogues with Mom, Dad, Grandma, and Grandpa.
 */
export class Day22FamilyDialogue {
  /** Opening reunion sequence triggered when Grandma spots the player entering the house at 19h30. */
  static getFirstEntryWelcome(playerName) {
    const n = playerName || "con";
    return [
      { speaker: "Bà", text: `Ơ kìa… ${n}! Về tới nhà rồi đấy à! Ông ơi, bố mẹ nó ơi, con nó vào nhà rồi này!`, enText: `Oh look… ${n}! You're finally home! Grandpa, Mom, Dad — come see who's here!` },
      { speaker: "Mẹ", text: "Ui giờ mới thấy mặt! Đi xe có mệt lắm không con? Mẹ vừa bắc nồi canh măng xuống, nóng hổi luôn đấy!", enText: "There you are! Was the bus ride tiring? I just took the bamboo shoot soup off the stove!" },
      { speaker: "Bố", text: "Haha, đúng lúc mâm cơm vừa dọn xong! Ngồi xuống ăn cho nóng rồi nói chuyện sau.", enText: "Right on time—dinner just hit the table! Sit down and eat while it's hot." },
      { speaker: "Bà", text: "Lại gần đây bà xem nào… sao năm nay trông hơi gầy đi thế hả cháu?", enText: "Come closer… you look a little thinner this year!" },
      { speaker: n, text: "Cháu vẫn khỏe re mà bà!", enText: "I'm doing great, Grandma!" },
      { speaker: "Ông", text: "Công việc trên phố năm nay xuôi chèo mát mái cả chứ cháu?", enText: "Has work in the city gone smoothly this year?" },
      { speaker: n, text: "Dạ cũng ổn ông ạ, mấy hôm nay chỉ ngóng hết việc để bắt xe về nhà thôi.", enText: "Pretty well, Grandpa—I've just been counting down the days to catch the bus home." },
      { speaker: "Mẹ", text: "Thôi đi đường xa bụi bặm, vào bồn bếp rửa tay sạch sẽ rồi ra ăn cơm cùng cả nhà đi con!", enText: "Wash your hands at the kitchen sink first, then come eat dinner with everyone!" },
    ];
  }

  /** Dialogue when greeting Mom while she prepares the evening meal. */
  static getMomDialogue(hasWashedHands, playerName) {
    const n = playerName || "con";
    if (!hasWashedHands) {
      return [
        { speaker: "Mẹ", text: `Rửa tay ở bồn bên góc bếp đi rồi vào ăn cơm ${n} ơi, nguội hết thức ăn bây giờ!`, enText: `Go wash up at the kitchen sink and come eat, ${n}, before everything gets cold!` },
        { speaker: n, text: "Dạ vâng, con đi rửa tay ngay đây mẹ!", enText: "Coming right away, Mom!" },
      ];
    }
    return [{ speaker: "Mẹ", text: "Rửa tay xong rồi thì ngồi vào mâm ăn cơm đi con, ông bà đợi sẵn rồi đấy!", enText: "Hands clean? Come sit down and eat with everyone!" }];
  }

  /** Dialogue with Dad preparing tea and dishes for the evening reunion meal. */
  static getDadDialogue(playerName) {
    const n = playerName || "con";
    return [{
      speaker: "Bố",
      text: `Cả nhà ngóng ${n} từ chiều! Ngồi ăn cơm đi con, mai cúng Ông Táo xong chiều hai bố con mình ra vườn chặt tre dựng Cây Nêu nhé.`,
      enText: `We've waited for you all afternoon, ${n}! Eat up—tomorrow afternoon after the Kitchen Gods ritual, let's cut bamboo for our Cay Neu!`,
      choices: [
        { label: "Hỏi Bố dạo này ở quê chuẩn bị Tết tới đâu rồi", enLabel: "Ask Dad how village Tet prep is going", replySpeaker: "Bố", replyText: "Cũng tươm tất rồi con ạ, ngoài ngõ treo đèn lồng đỏ hết cả rồi, chỉ thiếu người về ăn cơm thôi.", enReplyText: "Coming along nicely—the lanes are all hung with red lanterns, we were just waiting for you." },
        { label: "Khoe với Bố trên xe về ngắm đồng lúa chiều thích lắm", enLabel: "Mention how peaceful the rice fields looked", replySpeaker: "Bố", replyText: "Ừ, cứ nhìn thấy đồng lúa quê mình là biết sắp Tết thật rồi đấy!", enReplyText: "Indeed—seeing the village paddies always means Tet is truly here!" },
      ],
    }];
  }

  /** Dialogue with Grandma in the living room (distinct from first-entry lines). */
  static getGrandmaDialogue(playerName) {
    const n = playerName || "con";
    return [
      { speaker: "Bà", text: `Tối nay ${n} ăn cố vào ba bốn bát cho bõ công mẹ nấu cả chiều nhé!`, enText: `Eat a few extra bowls tonight, ${n}—your mom cooked all afternoon!` },
      { speaker: n, text: "Dạ chắc chắn rồi bà, con đói từ lúc ngồi trên xe cơ!", enText: "Count on it, Grandma—I've been hungry since the bus ride!" },
    ];
  }

  /** Dialogue with Grandpa in the living room (distinct from first-entry lines). */
  static getGrandpaDialogue(playerName) {
    const n = playerName || "con";
    return [{
      speaker: "Ông",
      text: `Ngồi xuống đây với ông chút nào ${n}. Lát ăn cơm xong ra bàn trà ông cháu mình nói chuyện tiếp.`,
      enText: `Come sit a moment, ${n}. After dinner, let's chat over tea at the living-room table.`,
      choices: [
        { label: "Dạ vâng, lát nữa con pha ấm trà sen mời Ông Bà nhé", enLabel: "Sure Grandpa, I'll pour lotus tea for you both later", replySpeaker: "Ông", replyText: "Ừ, quý quá! Đi đâu thì đi, tối 22 cứ về ăn cơm với gia đình là vui nhất rồi.", enReplyText: "Wonderful! Being home together on the 22nd is the greatest joy." },
        { label: "Con có mua hai hộp quà Tết biếu Ông Bà nữa đấy ạ!", enLabel: "I brought two Tet gift boxes for you and Grandma!", replySpeaker: "Ông", replyText: "Haha, vẽ chuyện thế! Ăn cơm xong ra bàn trà rồi khui quà sau nhé.", enReplyText: "Haha, you shouldn't have! Let's eat first and open them over tea!" },
      ],
    }];
  }
}
