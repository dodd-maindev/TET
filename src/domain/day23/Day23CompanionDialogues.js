/**
 * Bilingual (VI/EN) dialogues for Be Bi's pinwheel story and Dad's Bamboo / Cay Neu journey.
 */
export class Day23CompanionDialogues {
  /** Little Bi sobbing while explaining a spring gust blew his bamboo pinwheel into the village. */
  static getKidPinwheelCryLines(name) {
    return [
      { speaker: "Bé Bi", text: `Huhu… anh/chị ${name} ơi… Ban nãy gió thổi mạnh quá bay mất cái chong chóng tre ông nội mới vót cho em đi đâu mất rồi…`, enText: `Sniff… ${name}… The wind just blew away the bamboo pinwheel my grandpa made for me…` },
      { speaker: name, text: `Thôi nín đi Bé Bi, để anh/chị đi tìm quanh ngõ xóm mang về trả em nhé!`, enText: `Don't cry, Bi—I'll look around the village lanes and bring it right back!` },
    ];
  }

  /** Little Bi's gentle reminder if talked to again before the player finds the pinwheel. */
  static getKidPinwheelReminderLines(name) {
    return [{ speaker: "Bé Bi", text: `Huhu… cái chong chóng sáu cánh màu sắc ấy chắc chỉ rơi quanh đường làng hay góc sân thôi, anh/chị ${name} tìm giúp em với!`, enText: `Sniff… the 6-blade colorful pinwheel must have landed somewhere along a lane or yard—please keep looking, ${name}!` }];
  }

  /** Dad waiting at home courtyard after carp release to walk together to the Bamboo Grove. */
  static getDadBambooHomeLines(name) {
    return [
      { speaker: "Bố", text: `${name} thả cá ngoài sông về rồi đấy à! Giờ hai bố con mình sang vườn tre đầu xóm chặt một cây tre bánh tẻ về dựng Cây Nêu nhé.`, enText: `Back from releasing the carp, ${name}! Let's walk over to our bamboo grove and pick a straight pole for the Cay Neu.` },
      { speaker: name, text: `Vâng ạ, bố dẫn đường đi, con đi ngay đây!`, enText: `Sure, Dad—lead the way!` },
    ];
  }

  /** Dad inviting the player near the Carp Pond for an optional Father-Child portrait before bamboo. */
  static getDadPondPhotoInviteLines(name, onChoice) {
    return [{
      speaker: "Bố",
      text: `${name} nhìn ra Ao Cá Thủy Đình đằng kia kìa — có Bác Phó Nháy đang ngồi dưới nắng chiều đẹp quá! Hay hai bố con tạt vào chụp một kiểu làm kỷ niệm rồi hẵng sang vườn tre?`,
      enText: `Look over by the Carp Pond Pavilion, ${name}—the Photographer is right there in the afternoon sun! Want to snap a father-child photo before heading to the bamboo?`,
      choices: [
        { label: "Dạ vâng! Ra Ao Cá chụp với Bố một kiểu luôn ạ", enLabel: "Yes Dad! Let's take one by the Carp Pond!", replySpeaker: "Bố", replyText: "Ừ thích quá! Ra cầu đứng vào thảm đỏ cùng bố nào!", enReplyText: "Sounds good! Let's walk onto the red carpet on the bridge!", onSelect: () => onChoice(true) },
        { label: "Thôi sang vườn tre chặt tre trước kẻo muộn ạ Bố", enLabel: "Let's head straight to the Bamboo Grove first", replySpeaker: "Bố", replyText: "Cũng được con ạ, thế đi thẳng sang vườn tre kẻo tối mất!", enReplyText: "Fair enough—let's get our bamboo before it gets dark!", onSelect: () => onChoice(false) },
      ],
    }];
  }

  /** Dad suggesting calling Grandpa, Grandma & Mom inside out to Cây Nêu for a family photo. */
  static getDadCallFamilyForCayNeuLines(name) {
    return [
      { speaker: "Bố", text: `Xong xuôi Cây Nêu cao đẹp rồi kìa ${name}! Con vào nhà gọi Ông, Bà với Mẹ ra đây chụp chung một tấm ảnh cả nhà bên Cây Nêu trước khi trời tối hẳn nhé!`, enText: `Our Cay Neu is up and looking proud, ${name}! Go call Grandpa, Grandma, and Mom outside for a full family photo before night falls!` },
      { speaker: name, text: `Dạ vâng, để con chạy vào gọi Ông, Bà với Mẹ ra ngay ạ!`, enText: `Right away, Dad—I'll call everyone outside!` },
    ];
  }

  /** Warm indoor reply from Mom & Grandpa when called outside to the newly hoisted Cay Neu. */
  static getCallFamilyInsideLines(name) {
    return [
      { speaker: name, text: `Ông, Bà, Mẹ ơi! Bố với con dựng xong Cây Nêu ngoài sân rồi đẹp lắm, cả nhà ra chụp tấm ảnh rồi ngồi uống nước nghe Ông kể chuyện nhé!`, enText: `Grandpa, Grandma, Mom! Dad and I just raised the Cay Neu outside—come join us for a photo and tea!` },
      { speaker: "Mẹ", text: "Xong rồi đấy à! Mẹ lau nốt cái tay là ra ngay đây, cả nhà ra đứng bên Cây Nêu nào!", enText: "Finished already? Let me dry my hands and head right out beside the Cay Neu!" },
      { speaker: "Ông", text: "Chụp xong tấm ảnh, cả nhà quây quần ra bàn đá uống chén trà nóng rồi ông kể cho nghe Sự Tích Cây Nêu!", enText: "After the photo, let's sit around the granite tea table so I can tell the Legend of the Cay Neu!" },
    ];
  }

  /** Dad suggesting a commemorative portrait beside the newly hoisted sunset Cay Neu. */
  static getDadCayNeuPhotoLines(name) { return this.getDadCallFamilyForCayNeuLines(name); }
  /** Dad's closing note after the sunset portrait. */
  static getDadCayNeuPhotoOutroLines(name) {
    return [{ speaker: "Bố", text: `Ảnh cả nhà bên Cây Nêu đẹp quá ${name} ơi! Vào bàn đá uống nước nghe ông kể chuyện thôi.`, enText: `What a great Cay Neu shot, ${name}! Let's join Grandpa at the stone table.` }];
  }

  /** Photographer offering to print the 5-person photo in an envelope (20k) to frame at home. */
  static getCayNeuFamilyPrintChoiceLines(name, onChoice) {
    return [{
      speaker: "Bác Phó Nháy",
      text: `Tấm ảnh cả nhà 5 người bên Cây Nêu nét căng luôn ${name} ơi! Bác in ngay bản giấy bỏ phong bì cầm về lồng vào khung trên bàn học (20 nghìn) nhé?`,
      enText: `That 5-person family photo by the Cay Neu came out crisp, ${name}! Want me to print a glossy copy in an envelope (20k VND) to frame on your bedroom desk tonight?`,
      choices: [
        { label: "Dạ có ạ! Gửi Bác 20 nghìn in giúp cháu tấm ảnh gia đình nhé!", enLabel: "Yes please! Here's 20k—print our family photo!", replySpeaker: "Bác Phó Nháy", replyText: "Của cháu đây, cầm phong bì kẻo nhàu nhé — tối về đặt vào khung gỗ trên bàn là đẹp hết ý! Cháu vào bàn đá với ông bà đi.", enReplyText: "Here's your photo envelope—pop it into your desk frame tonight! Go sit with your family now.", onSelect: () => onChoice(true) },
        { label: "Thôi cháu lưu trong Album điện thoại cũng tiện rồi ạ!", enLabel: "Saving it in the Album is plenty for me!", replySpeaker: "Bác Phó Nháy", replyText: "Ừ bác cất vào Album Tết của cháu rồi đấy! Vào uống trà với gia đình đi nhé.", enReplyText: "Saved cleanly to your Tet Album! Go enjoy tea with your family.", onSelect: () => onChoice(false) },
      ],
    }];
  }

  /** Dad reminding the player to keep walking while carrying the heavy bamboo culm home. */
  static getDadBambooWaitLines(name) {
    return [{
      speaker: "Bố",
      text: `${name} ơi, đang vác cây tre trên vai mà đứng lại thế — đi đều chân về sân kẻo tối mất con!`,
      enText: `${name}, we've got a heavy bamboo pole on our shoulders—let's keep walking before it gets dark!`,
      choices: [{ label: "Dạ vâng, con đi ngay đây ạ Bố!", enLabel: "Coming right away, Dad!", replySpeaker: "Bố", replyText: "Ừ cố tý nữa về tới sân rồi!", enReplyText: "Good, almost back home now!" }],
    }];
  }
}
