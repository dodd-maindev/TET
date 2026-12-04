/**
 * Live-translatable bilingual (VI/EN) Evening 22 Thang Chap dialogues with Mom, Dad, Grandma, and Grandpa.
 */
export class Day22FamilyDialogue {
  /** Opening reunion sequence triggered when Grandma spots the player entering the house at 19h30. */
  static getFirstEntryWelcome(playerName) {
    const n = playerName || "con";
    return [
      { speaker: "Bà", text: `Ơ kìa… ${n}! Cháu về tới nhà rồi đấy à! Ông ơi, bố mẹ nó ơi ra xem cháu về rồi này!`, enText: `Oh look… ${n}! You're finally home! Grandpa, Mom, Dad — come out and see who's here!` },
      { speaker: "Mẹ", text: "Ôi con về rồi đấy à! Mẹ đang nấu dở nồi canh măng trong bếp, nghe bà gọi là chạy ra ngay!", enText: "Oh you made it home! I was stirring the bamboo shoot soup in the kitchen and ran right out!" },
      { speaker: "Bố", text: "Haha, về đúng lúc mâm cơm vừa dọn xong! Đi xe đường dài có mệt lắm không con?", enText: "Haha, right on time for dinner! Was the long bus ride tiring?" },
      { speaker: "Bà", text: "Lại đây bà xem nào… dạo này trông hơi gầy đi đấy cháu!", enText: "Come closer and let me look at you… you look a bit thinner lately!" },
      { speaker: n, text: "Cháu vẫn khỏe re mà bà!", enText: "I'm healthy as ever, Grandma!" },
      { speaker: "Ông", text: "Ở trên thành phố học hành, làm việc có vất vả lắm không cháu?", enText: "Has work and study in the city been tough this year?" },
      { speaker: n, text: "Dạ cũng bình thường ông ạ, chỉ mong mau đến Tết để về với cả nhà.", enText: "It's been alright, Grandpa — I've just been counting down the days to come home for Tet." },
      { speaker: "Mẹ", text: "Thôi đi đường xa mệt rồi, vào rửa tay ở bồn rửa góc bếp bên phải rồi ra ăn cơm nóng cùng cả nhà con nhé!", enText: "You've come a long way — go wash your hands at the kitchen sink on the right, then let's eat warm dinner together!" },
    ];
  }

  /** Dialogue when greeting Mom while she prepares the evening meal. */
  static getMomDialogue(hasWashedHands, playerName) {
    const n = playerName || "con";
    if (!hasWashedHands) {
      return [
        { speaker: "Mẹ", text: `Về tới nhà rồi đấy à ${n}! Rửa tay ở bồn rửa bên góc bếp rồi vào ăn cơm con.`, enText: `So glad you're home, ${n}! Wash your hands at the kitchen sink and come eat.` },
        { speaker: n, text: "Dạ, con đi rửa tay ngay đây mẹ ơi!", enText: "Yes Mom, I'll go wash up right now!" },
      ];
    }
    return [{ speaker: "Mẹ", text: "Rửa tay sạch rồi thì ngồi vào bàn ăn cơm nóng với ông bà và bố đi con!", enText: "Hands all clean? Come sit at the table and enjoy dinner with everyone!" }];
  }

  /** Dialogue with Dad preparing tea and dishes for the evening reunion meal. */
  static getDadDialogue(playerName) {
    const n = playerName || "con";
    return [{
      speaker: "Bố",
      text: `Cả nhà mong ${n} suốt từ chiều! Vào mâm ngồi ăn cơm nóng đi con, mai bố con mình tỉa lại cành đào ngoài sân nhé.`,
      enText: `We've been waiting for you all afternoon, ${n}! Let's eat first, and tomorrow we'll trim the peach blossoms together.`,
      choices: [
        { label: "Hỏi Bố năm nay sắm Tết ở quê có vui không", enLabel: "Ask Dad how Tet preparations are going", replySpeaker: "Bố", replyText: "Vui lắm con ạ! Hàng xóm ai cũng hỏi chừng nào cháu về đấy.", enReplyText: "So lively! All the neighbors kept asking when you'd arrive home." },
        { label: "Khoe với Bố chuyến xe về quê ngắm cảnh rất đẹp", enLabel: "Tell Dad how scenic the bus ride home was", replySpeaker: "Bố", replyText: "Ừ, đường làng mình chiều cuối năm nhìn đồng lúa là thấy Tết về ngay!", enReplyText: "Indeed — seeing the rice paddies at dusk tells you Tet has truly arrived!" },
      ],
    }];
  }

  /** Dialogue with Grandma in the living room. */
  static getGrandmaDialogue(playerName) {
    const n = playerName || "con";
    return [
      { speaker: "Bà", text: `Về rồi đấy à ${n}? Dạo này trông hơi gầy đi đấy nhé! Tối nay ăn thật nhiều vào cho bà vui.`, enText: `You're home, ${n}! You look a little thin — eat plenty tonight to make Grandma happy.` },
      { speaker: n, text: "Cháu vẫn khỏe re mà bà! Tí nữa cháu ăn ba bát cơm luôn!", enText: "I'm super healthy, Grandma! I'll eat three full bowls tonight!" },
    ];
  }

  /** Dialogue with Grandpa in the living room. */
  static getGrandpaDialogue(playerName) {
    const n = playerName || "con";
    return [{
      speaker: "Ông",
      text: `Lại đây ông hỏi thăm nào ${n}. Ở trên thành phố học hành, làm việc có vất vả không cháu?`,
      enText: `Come chat with me, ${n}. Has life in the city been tiring this year?`,
      choices: [
        { label: "Dạ cũng bình thường ông ạ, chỉ nhớ nhà thôi", enLabel: "It's been fine Grandpa, I just missed home", replySpeaker: "Ông", replyText: "Ừ, đi xa thế nào miễn Tết vẫn sum vầy đủ đầy bên nhau là quý nhất rồi.", enReplyText: "No matter how far you go, gathering together for Tet is what matters most." },
        { label: "Con có mang hộp quà Tết biếu Ông Bà nữa ạ!", enLabel: "I brought Tet gift boxes for you and Grandma!", replySpeaker: "Ông", replyText: "Haha, cháu ngoan quá! Ăn cơm xong ra bàn trà rồi mở quà cho vui nhé!", enReplyText: "Haha, how thoughtful! Let's eat dinner first, then open them over hot tea!" },
      ],
    }];
  }
}
