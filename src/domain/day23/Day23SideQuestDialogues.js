/**
 * Bilingual (VI/EN) dialogues for Day 23 creative side quests and market stall hints.
 */
export class Day23SideQuestDialogues {
  /** Friendly betel vendor Cu Them at market corner + Grandma gift reaction. */
  static getCuThemLines(name) { return [{ speaker: "Cụ Thêm", text: `Ôi chào ${name}, lâu lắm mới thấy cháu về! Cụ vừa têm xong mấy cơi trầu cánh phượng với cau tươi ngon lắm, cầm 30 nghìn mua một cơi về biếu Bà Nội nhai cho ấm miệng nhé.`, enText: `Hello ${name}! I just folded fresh phoenix-wing betel and sliced crisp areca nuts—30k VND makes a lovely gift for your Grandma.` }]; }
  /** Grandma's heartfelt reaction when gifted Cu Them's phoenix-folded betel tray. */
  static getGrandmaGiftReaction(name) { return [{ speaker: "Bà", text: `Ôi chao, ${name} còn nhớ mua riêng cho bà cơi trầu têm cánh phượng hàng cụ Thêm cơ à? Trầu cụ ấy têm khéo lắm, để bà bày ra đĩa bàn trà ăn Tết!`, enText: `Oh my, ${name}, you bought Grandma Them's folded betel just for me? Let me set it right on the tea table!` }]; }

  /** Elder Calligrapher (Ong Do) fallback riddle with choice of An, Hieu, or Loc plaque. */
  static getOngDoRiddle(name, onPickWord) {
    const mk = (word, label, enLabel, replyText, enReplyText) => ({ label, enLabel, replySpeaker: "Ông Đồ", replyText, enReplyText, onSelect: () => onPickWord(word) });
    return [{
      speaker: "Ông Đồ",
      text: `Chào ${name}! Sân Đình đón xuân, ta đố cháu câu cũ mà hay: "Thịt mỡ, dưa hành, câu đối đỏ / Cây nêu, tràng pháo..." — câu sau nhắc món bánh gì?`,
      enText: `Greetings ${name}! In the classic Tet couplet naming pork, pickled onions, red scrolls, Cay Neu, and firecrackers — what cake finishes it?`,
      choices: [
        mk("AN", "Bánh chưng xanh! (Xin chữ AN)", "Green Banh Chung! (Ask for AN)", "Giỏi lắm! Ta thảo chữ AN gửi cháu mang về treo gian giữa cho cả nhà bình an.", "Splendid! Here is 'AN' (Peace) for your living room."),
        mk("HIEU", "Bánh chưng xanh! (Xin chữ HIẾU)", "Green Banh Chung! (Ask for HIEU)", "Quý lắm! Chữ HIẾU nét đậm gửi người con thảo mang về treo trong nhà.", "Noble! Here is 'HIEU' (Filial Piety) for your home."),
        mk("LOC", "Bánh chưng xanh! (Xin chữ LỘC)", "Green Banh Chung! (Ask for LOC)", "Đúng phóc! Chữ LỘC nét son rực rỡ tặng cháu mang về đón năm mới sung túc.", "Spot on! A vermilion 'LOC' (Prosperity) plaque for your family!"),
      ],
    }];
  }

  /** Friendly boatman chat before carp release + post-release river cleanup story quest. */
  static getBoatmanEarlyChatLines(name) {
    return [{ speaker: "Bác Lái Đò", text: `Chào ${name}! Đò bác neo sẵn bên cầu gỗ đây, lát thả cá Ông Táo xong rảnh ghé bác nói chuyện sông nước nhé.`, enText: `Morning ${name}! My boat is moored by the pier—stop by for a chat once you release your carp!` }];
  }
  /** Boatman asks player to ride his sampan bow and help scoop 6 scattered litter items. */
  static getBoatmanStoryLines(name, onAccept) {
    return [{
      speaker: "Bác Lái Đò",
      text: `Thả cá xong rồi hả ${name}? Mấy hôm nay người ta vứt túi bóng, chai nhựa trôi khắp khúc sông nhìn sót ruột quá. Cháu lên đò cùng bác đi một vòng vớt hộ bác 6 chỗ rác kia cho sạch sông đón Tết nhé?`,
      enText: `Finished releasing the carp, ${name}? Folk tossed plastic bags and bottles drifting across the river—care to hop aboard with me and scoop up those 6 litter spots?`,
      choices: [
        { label: "🚣 Dạ vâng! Cháu ngồi mũi đò vớt rác cùng Bác ạ", enLabel: "🚣 Count me in! I'll scoop from the bow", replySpeaker: "Bác Lái Đò", replyText: `Thế thì quý quá! Để bác cầm lái chèo, cháu ngồi đầu mũi vớt mấy bọc nilon trôi hộ bác nhé. Ra cầu gỗ lên thuyền nào!`, enReplyText: `Bless you! I'll row at the stern while you sit at the bow and scoop the litter—head to the pier!`, onSelect: () => onAccept(true) },
        { label: "Để lát cháu làm nốt việc nhà rồi quay lại giúp Bác nhé", enLabel: "I'll come back once chores are done", replySpeaker: "Bác Lái Đò", replyText: "Ừ cứ thong thả làm việc nhà đi, lúc nào xong ra đây bác vẫn đợi.", enReplyText: "Take your time—my boat is waiting whenever you're ready.", onSelect: () => onAccept(false) },
      ],
    }];
  }
  /** River ferryman praise after cleaning floating plastic litter across the river. */
  static getBoatmanCleanRiverLines(name) {
    return [{ speaker: "Bác Lái Đò", text: `Cảm ơn ${name} nhé! Lượn có một vòng mà khúc sông lại sạch bong trong vắt rồi — mát lòng mát dạ quá!`, enText: `Thank you, ${name}! One quick loop and the river shines spotless again!` }];
  }

  /** Little neighbor kid's happy reaction when receiving the lost bamboo pinwheel. */
  static getKidPinwheelLines(name) {
    return [{ speaker: "Bé Bi", text: `Ơ đúng cái chong chóng của em rồi! Cảm ơn anh/chị ${name} nhiều! Ở nhà ông nội em còn vót dư một cái nữa, lát em chạy sang cắm trước cổng nhà anh/chị cho vui nhé!`, enText: `That's my pinwheel! Thank you, ${name}! My grandpa carved a spare one at home—I'll run over and plant it by your front gate later!` }];
  }

  /** Photographer Bac Pho Nhay greeting with natural time-of-day wording & Solo/Family mode. */
  static getPhotographerIntroLines(name, spotVi, spotEn, onChooseMode, hour = 9) {
    const lightVi = hour < 11 ? "Nắng sớm" : hour < 17 ? "Nắng chiều" : "Ánh đèn lồng tối";
    const lightEn = hour < 11 ? "Morning light" : hour < 17 ? "Afternoon light" : "Warm lantern glow";
    return [{
      speaker: "Bác Phó Nháy",
      text: `Chào ${name}! ${lightVi} ở ${spotVi} đang đẹp quá — cháu muốn chụp một mình hay rủ người thân đứng chung cho vui?`,
      enText: `Hello ${name}! ${lightEn} at ${spotEn} looks lovely—would you like a solo shot or a portrait with family?`,
      choices: [
        { label: "📸 Chụp riêng một mình", enLabel: "📸 Solo portrait", replySpeaker: "Bác Phó Nháy", replyText: `Nhất trí! Cháu bước lên thảm đỏ đứng tạo dáng đi, bác bấm máy ngay cho!`, enReplyText: `Great! Step onto the red carpet and strike a pose!`, onSelect: () => onChooseMode("solo") },
        { label: "👨‍👩‍👧 Chụp chung với người thân", enLabel: "👨‍👩‍👧 Photo with family", replySpeaker: "Bác Phó Nháy", replyText: `Chụp cùng người thân là chuẩn nhất rồi! Cháu chạy ra rủ người thân dắt nhau lên thảm đỏ bác chụp giúp cho.`, enReplyText: `Even better! Go invite your relative to walk over to the red carpet together!`, onSelect: () => onChooseMode("family") },
      ],
    }];
  }

  /** Warm invitation lines using accurate Vietnamese kinship pronouns (cháu vs con). */
  static getEscortInviteLines(playerName, npcName) {
    const self = (npcName === "Ông" || npcName === "Bà") ? "cháu" : "con";
    return [
      { speaker: playerName, text: `${npcName} ơi, Bác Phó Nháy đang dựng máy ngoài kia kìa! ${npcName} đi cùng ${self} ra chụp chung một kiểu ảnh Tết nhé!`, enText: `${npcName}, the photographer is waiting nearby! Come take a Tet portrait with me!` },
      { speaker: npcName, text: `Ừ thích quá! ${self.charAt(0).toUpperCase() + self.slice(1)} dẫn đường đi, ${npcName} đi theo ngay đây!`, enText: `I'd love to! Lead the way—I'm right behind you!` },
    ];
  }

  /** Offers instant mini-printed paper photo in an envelope (20k) to frame at home tonight. */
  static getPhotographerPrintChoiceLines(name, onChoosePrint, isDad = false) {
    const pair = isDad ? "bố con" : "mẹ con", who = isDad ? "Bố" : "Mẹ";
    const yesVi = isDad ? `Được đấy bác ạ! Đây gửi bác 20 nghìn, ${name} cất phong bì ảnh vào túi áo cẩn thận rồi tối về lồng vào khung trên bàn học nhé!` : `Quý quá bác ạ! Đây gửi bác 20 nghìn, ${name} bỏ phong bì ảnh vào làn cẩn thận rồi tối về lồng khung để đầu giường!`;
    const noVi = isDad ? "Ừ thế cũng tiện rồi! Thôi hai bố con mình sang vườn tre chặt cây nêu kẻo muộn." : "Ừ thế cũng gọn! Thôi hai mẹ con mình đi sắm nốt lễ rồi về.";
    const yesEn = isDad ? `Great idea! Here's 20k—keep that photo envelope safe in your pocket, ${name}, and frame it on your desk tonight!` : `Lovely! Here's 20k—tuck the photo envelope safely in your basket, ${name}, and we'll frame it tonight!`;
    const noEn = isDad ? "Keeping it in the Album is great too! Now let's head to our bamboo grove!" : "Keeping the digital copy is great too! Let's finish our shopping.";
    return [{
      speaker: "Bác Phó Nháy", text: `Ảnh hai ${pair} ${name} lên màu đẹp lắm! Máy bác có in ảnh giấy bỏ phong bì luôn tại chỗ (20 nghìn một tấm), hai ${pair} có muốn in cầm về không?`,
      enText: `Look how nice you two came out, ${name}! My instant printer can print a glossy copy in an envelope right now (20k VND)—want one to carry home?`,
      choices: [
        { label: `Có ạ! Gửi bác 20 nghìn in giúp hai ${pair} một tấm nhé!`, enLabel: "Yes please! Print one in an envelope for 20k!", replySpeaker: who, replyText: yesVi, enReplyText: yesEn, onSelect: () => onChoosePrint(true) },
        { label: "Thôi ạ, cháu lưu trong Album xem trên điện thoại được rồi!", enLabel: "No thanks, saving it in the Album is enough!", replySpeaker: who, replyText: noVi, enReplyText: noEn, onSelect: () => onChoosePrint(false) },
      ],
    }];
  }
  /** Photographer closing compliment after saving the captured portrait to Album. */
  static getPhotographerOutroLines(name, count) {
    if (count >= 3) {
      return [{ speaker: "Bác Phó Nháy", text: `Đủ trọn bộ ảnh 23 Tháng Chạp từ Chợ Tết, Ao Cá tới Cây Nêu sân nhà rồi đấy ${name}! Mở Ba lô xem lại bất cứ lúc nào nhé.`, enText: `That completes your Day 23 set from Market to Pond and Cay Neu, ${name}! Check your Bag Album anytime.` }];
    }
    return [{ speaker: "Bác Phó Nháy", text: `Ảnh nét lắm ${name} ạ, bác gửi bản mềm vào Album rồi! Lát bác dọn máy sang điểm khác, rảnh lại ghé chụp tiếp nhé.`, enText: `Crisp shot, ${name}—saved to your Album! Come find me at my next spot later today.` }];
  }
}
