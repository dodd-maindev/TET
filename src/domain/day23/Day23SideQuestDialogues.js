/**
 * Bilingual (VI/EN) dialogues for Day 23 creative side quests and market stall hints.
 */
export class Day23SideQuestDialogues {
  /** Friendly flower & betel vendor Cu Them at market corner + Grandma gift reaction. */
  static getCuThemLines(name) { return [{ speaker: "Cụ Thêm", text: `Ôi chào cháu ${name}, cháu lễ phép quá! Cụ có bó cúc vàng với lá trầu cánh phượng mới hái ban sớm, biếu Bà Nội thì hợp lắm đấy.`, enText: `What polite manners, ${name}! I picked fresh golden marigolds and phoenix-folded betel leaves at dawn—a lovely gift for your Grandma.` }]; }
  /** Grandma's heartfelt reaction when gifted Cu Them's flowers and betel leaves. */
  static getGrandmaGiftReaction(name) { return [{ speaker: "Bà", text: `Trời ơi, ${name} còn nhớ mua riêng cho Bà bó hoa cúc với trầu têm nữa à? Bà vui quá, lát Bà cắm ngay lên bình bàn trà!`, enText: `Oh my, ${name}, you bought golden marigolds and betel just for Grandma? You made my whole day!` }]; }

  /** Elder Calligrapher (Ong Do) Tet folk riddle with choice of An, Hieu, or Loc scroll. */
  static getOngDoRiddle(name, onPickWord) {
    const mk = (word, label, enLabel, replyText, enReplyText) => ({ label, enLabel, replySpeaker: "Ông Đồ", replyText, enReplyText, onSelect: () => onPickWord(word) });
    return [{
      speaker: "Ông Đồ",
      text: `Chào ${name}! Sân Đình đón xuân, ta đố cháu: "Thịt mỡ, dưa hành, câu đối đỏ / Cây nêu, tràng pháo..." — câu tiếp theo nhắc món bánh gì của Tết Việt?`,
      enText: `Greetings ${name}! At the Communal House: in the famous Tet couplet naming pork, pickled onions, red scrolls, Cay Neu, and firecrackers — what square green cake completes it?`,
      choices: [
        mk("AN", "Bánh chưng xanh! (Cháu xin chữ AN · 平安)", "Green Banh Chung! (May I ask for AN · Peace)", "Giỏi lắm! Chữ AN viết nét vững chãi gửi cháu mang về treo trang trọng trong nhà đón bình an cả năm.", "Brilliant! I've brushed 'AN' (Peace) for you—hang it proudly inside your home!"),
        mk("HIEU", "Bánh chưng xanh! (Cháu xin chữ HIẾU · 孝)", "Green Banh Chung! (May I ask for HIEU · Filial Piety)", "Tuyệt vời! Chữ HIẾU rồng bay phượng múa tặng người con thảo mang về treo gian giữa nhà.", "Wonderful! A dragon-stroke 'HIEU' (Filial Piety) scroll awaits inside your living room!"),
        mk("LOC", "Bánh chưng xanh! (Cháu xin chữ LỘC · 祿)", "Green Banh Chung! (May I ask for LOC · Prosperity)", "Đúng phóc! Chữ LỘC nét son rực rỡ tặng cháu mang về treo tường cầu một năm sung túc!", "Spot on! A vibrant vermilion 'LOC' (Prosperity) scroll is now hung in your home!"),
      ],
    }];
  }

  /** Friendly boatman chat before carp release + post-release river cleanup story quest. */
  static getBoatmanEarlyChatLines(name) {
    return [{ speaker: "Bác Lái Đò", text: `Chào ${name}! Con đò nhà Bác neo sẵn bên bến đây, lát cháu thả cá tiễn Ông Táo xong nếu rảnh ghé Bác kể chuyện dòng sông quê mình nhé.`, enText: `Hello ${name}! My wooden sampan is moored by the pier—stop by for a chat after you release the carp!` }];
  }
  /** Boatman asks player to row his sampan around the river and scoop up 6 scattered trash items. */
  static getBoatmanStoryLines(name, onAccept) {
    return [{
      speaker: "Bác Lái Đò",
      text: `Thả cá xong rồi hả ${name}? Dạo này gần Tết có mấy người thiếu ý thức vứt túi nilon, chai nhựa trôi rải rác khắp khúc sông. Cháu mượn đò Bác chèo một vòng quanh sông vớt giúp Bác 6 chỗ rác trôi cho sạch dòng nước nhé?`,
      enText: `Finished releasing your carp, ${name}? Lately folks have tossed plastic bags and bottles drifting all over the river. Would you borrow my sampan and row around to scoop up the 6 floating litter spots?`,
      choices: [
        { label: "🚣 Cháu sẵn sàng! Để cháu ngồi mũi thuyền vớt sạch sông ạ", enLabel: "🚣 Count me in! I'll sit at the bow and scoop the litter", replySpeaker: "Bác Lái Đò", replyText: `Quý hóa quá! Để Bác xuống lái chèo đò, còn cháu ngồi mũi thuyền phía trước vớt rác giúp Bác nhé! Ra đầu cầu gỗ nhấn [F] hai bác cháu lên đò — lái W/A/S/D tới gần rác rồi click chuột vào từng món rác để vươn tay vớt lên giỏ!`, enReplyText: `Bless you! I'll steer & row at the stern while you sit at the bow—press [F] by the pier to board, steer W/A/S/D, then click floating litter to reach out & scoop it!`, onSelect: () => onAccept(true) },
        { label: "Để lát cháu xong việc rồi quay lại giúp Bác nhé", enLabel: "I'll come back once my other chores are done", replySpeaker: "Bác Lái Đò", replyText: "Ừ, cháu cứ thong thả làm việc nhà, xong xuôi ra đây Bác vẫn đợi.", enReplyText: "Take your time—my boat is waiting here whenever you're ready.", onSelect: () => onAccept(false) },
      ],
    }];
  }
  /** River ferryman praise after cleaning floating plastic litter across the river. */
  static getBoatmanCleanRiverLines(name) {
    return [{ speaker: "Bác Lái Đò", text: `Cảm ơn ${name} nhé! Chèo đò một vòng mà mặt sông quê mình lại trong veo lấp lánh đón Tết rồi — công cháu lớn lắm đấy!`, enText: `Thank you, ${name}! One row around the bend and our village river shines spotless for Tet again!` }];
  }

  /** Little neighbor kid's happy reaction when receiving the lost bamboo pinwheel. */
  static getKidPinwheelLines(name) {
    return [{ speaker: "Bé Bi", text: `Oa! Anh/chị ${name} nhặt được chong chóng tre cho em rồi! Em tặng lại anh/chị một chiếc giống hệt cắm ngay trước cổng nhà nhé!`, enText: `Yay! You found my bamboo pinwheel, ${name}! Let me plant a matching spinning one right beside your front gate!` }];
  }

  /** Photographer Bac Pho Nhay greeting with 2 mode choices: Solo or Family escort portrait. */
  static getPhotographerIntroLines(name, spotVi, spotEn, onChooseMode) {
    return [{
      speaker: "Bác Phó Nháy",
      text: `Chào cháu ${name}! Nắng xuân trước ${spotVi} đang độ đẹp rạng ngời — cháu muốn Bác chụp riêng một kiểu hay chụp chung cùng người thân nào?`,
      enText: `Hello ${name}! Morning light at ${spotEn} looks radiant—would you like a solo portrait or a warm photo with family?`,
      choices: [
        { label: "📸 Chụp đơn (1 mình)", enLabel: "📸 Solo portrait", replySpeaker: "Bác Phó Nháy", replyText: `Nhất trí! Cháu bước lên tấm thảm đỏ kia tạo dáng thật tươi nhé, Bác căn góc đẹp ngay đây!`, enReplyText: `Great! Step onto the red carpet and strike a warm smile!`, onSelect: () => onChooseMode("solo") },
        { label: "👨‍👩‍👧 Chụp với người thân", enLabel: "👨‍👩‍👧 Photo with family", replySpeaker: "Bác Phó Nháy", replyText: `Ồ chụp chung với người thân thì ấm áp quá! Vậy con chạy ra gọi người thân rồi nhấn [Q] để người thân đi cùng vào thảm đỏ đây bác chụp cho nhé!`, enReplyText: `How heartwarming! Go over to your relative and press [Q] so they walk with you to the red carpet!`, onSelect: () => onChooseMode("family") },
      ],
    }];
  }

  /** Warm invitation lines spoken when pressing [Q] near a family member before photo escort. */
  static getEscortInviteLines(playerName, npcName) {
    return [
      { speaker: playerName, text: `${npcName} ơi, Bác Phó Nháy đang đợi ngoài thảm đỏ kìa! ${npcName} đi cùng con ra chụp một kiểu ảnh Tết làm kỷ niệm nhé!`, enText: `${npcName}, the photographer is waiting at the red carpet! Let's go take a Tet portrait together!` },
      { speaker: npcName, text: `Ừ, thích quá! Để ${npcName} đi theo con ra ngay nhé, con dẫn đường đi!`, enText: `Oh, how lovely! Lead the way—I'll walk right behind you to the red carpet!` },
    ];
  }

  /** Asks Mom or Dad & Player whether to print and frame their Day 23 portrait for the bedside cabinet. */
  static getPhotographerPrintChoiceLines(name, onChoosePrint, isDad = false) {
    const pair = isDad ? "bố con" : "mẹ con", who = isDad ? "Bố" : "Mẹ";
    const yesVi = isDad ? `Quý quá Bác ạ! ${name} cất cẩn thận vào túi áo nhé — tối về đặt lên tủ đầu giường rồi hai bố con mình ra Vườn Tre thôi!` : `Quý quá Bác ạ! ${name} cất cẩn thận tấm ảnh vào làn nhé — tối về đặt lên bàn đầu giường cạnh bức ảnh cũ cho ấm nhà!`;
    const noVi = isDad ? "Ừ thế cũng vui rồi! Chúc hai bố con đi chọn tre dựng Cây Nêu thật may mắn nhé!" : "Ừ thế cũng vui rồi! Chúc hai mẹ con sắm Tết thật an khang, nhớ ghé 2 điểm kia nữa nhé!";
    const yesEn = isDad ? `Wonderful! Keep it safe, ${name}—tonight we'll place it on your bedside cabinet, and now let's head to the Bamboo Grove!` : `How lovely! Tuck our framed photo safely into your basket, ${name}—tonight we'll place it beside our old family picture!`;
    const noEn = isDad ? "Keeping it in your Bag Album is great too! Have fun picking a straight bamboo pole together!" : "Saving the digital keepsake is wonderful too! Enjoy your Tet shopping!";
    return [{
      speaker: "Bác Phó Nháy", text: `Ảnh hai ${pair} ${name} cười rạng rỡ đẹp quá! Hai ${pair} có muốn Bác rửa lồng khung ngay một tấm mang về đặt đầu giường không?`,
      enText: `What a radiant smile from both of you, ${name}! Would you like me to print and frame a copy right away to carry home?`,
      choices: [
        { label: `Có ạ! Rửa giúp hai ${pair} một tấm lồng khung nhé!`, enLabel: "Yes please! Print & frame it for us!", replySpeaker: who, replyText: yesVi, enReplyText: yesEn, onSelect: () => onChoosePrint(true) },
        { label: "Không ạ, lưu xem trong Album Ba lô là vui rồi!", enLabel: "No thanks, saving in our Bag Album is plenty!", replySpeaker: "Bác Phó Nháy", replyText: noVi, enReplyText: noEn, onSelect: () => onChoosePrint(false) },
      ],
    }];
  }
  /** Photographer closing compliment after saving the captured portrait to Album. */
  static getPhotographerOutroLines(name, count) {
    if (count >= 3) {
      return [{ speaker: "Bác Phó Nháy", text: `Xuất sắc ${name} ơi! Đủ trọn bộ 3 tấm ảnh 23 Tháng Chạp ở Cổng Làng, Chợ Tết với Thủy Đình rồi — mở Ba lô ngắm lại bất cứ lúc nào nhé!`, enText: `Magnificent, ${name}! That completes all 3 Day 23 Tet Village portraits—open your Bag anytime to admire the full keepsake album!` }];
    }
    return [{ speaker: "Bác Phó Nháy", text: `Ảnh nét căng luôn ${name} nhé! Bác đã cất vào Album trong Ba lô rồi — nhớ ghé ${3 - count} điểm còn lại quanh làng Bác chụp nốt cho đủ bộ xuân!`, enText: `Sharp as gold, ${name}! I tucked it into your Bag Album—find me at the remaining ${3 - count} village landmarks to finish the set!` }];
  }
}
