/**
 * Bilingual (VI/EN) dialogues for Be Bi's pinwheel story and Dad's Bamboo / Cay Neu journey.
 */
export class Day23CompanionDialogues {
  /** Little Bi sobbing while explaining a spring gust blew his bamboo pinwheel into the village. */
  static getKidPinwheelCryLines(name) {
    return [
      { speaker: "Bé Bi", text: `Huhu… anh/chị ${name} ơi… Ban nãy gió xuân thổi mạnh quá cuốn mất chiếc chong chóng tre Ông nội vót tặng em bay đi đâu khắp trong làng rồi…`, enText: `Sniff… ${name}… A strong spring gust just blew my grandpa-made bamboo pinwheel away somewhere in the village…` },
      { speaker: name, text: `Bé Bi nín đi nào, để anh/chị đi tìm quanh khắp Làng Tết mang chiếc chong chóng tre về lại cho em nhé!`, enText: `Don't cry, Little Bi—I'll search around the Tet Village and bring your bamboo pinwheel right back!` },
    ];
  }

  /** Little Bi's gentle reminder if talked to again before the player finds the pinwheel. */
  static getKidPinwheelReminderLines(name) {
    return [{ speaker: "Bé Bi", text: `Huhu… chong chóng sáu cánh màu sắc Ông vót chắc rơi quanh đâu đó ven đường hoặc góc sân trong Làng Tết ạ, anh/chị ${name} tìm giúp em với nha!`, enText: `Sniff… the 6-blade colorful pinwheel must have landed somewhere along a village lane or yard—please keep looking, ${name}!` }];
  }

  /** Dad waiting at home courtyard after carp release to walk together to the Bamboo Grove. */
  static getDadBambooHomeLines(name) {
    return [
      { speaker: "Bố", text: `${name} thả cá chép ngoài bến sông về rồi đấy à! Giờ hai bố con mình cùng đi bộ sang Rừng Tre Tây Nam chọn cây tre bánh tẻ thẳng đẹp nhất về dựng Cây Nêu đón Tết nhé!`, enText: `Back from releasing the carp, ${name}! Let's walk together from home to the Southwest Bamboo Grove and pick the straightest green culm for our Tet Cay Neu!` },
      { speaker: name, text: `Vâng ạ! Bố đi cùng con sang Rừng Tre Tây Nam nhé Bố!`, enText: `Yes, Dad! Let's head to the Southwest Bamboo Grove together!` },
    ];
  }

  /** Dad inviting the player near the Carp Pond for an optional Father-Child portrait before bamboo. */
  static getDadPondPhotoInviteLines(name, onChoice) {
    return [{
      speaker: "Bố",
      text: `${name} ơi, nhìn ra Ao Cá Thủy Đình đằng kia kìa — có Bác Phó Nháy đang dựng máy ảnh dưới nắng chiều đẹp quá! Hay hai bố con mình ghé qua làm một tấm ảnh kỷ niệm riêng rồi hẵng sang Rừng Tre nhé?`,
      enText: `${name}, look over by the Carp Pond Pavilion—the Photographer has his camera set up in this golden light! Want to take a father-child portrait first before heading to the Bamboo Grove?`,
      choices: [
        { label: "Dạ vâng! Hai bố con mình ra Ao Cá chụp một tấm riêng nhé Bố", enLabel: "Yes Dad! Let's take a portrait at the Carp Pond!", replySpeaker: "Bố", replyText: "Tuyệt quá! Ra thảm đỏ ngay Thủy Đình đứng chụp cùng Bố nào!", enReplyText: "Wonderful! Let's step onto the red carpet by the Pavilion!", onSelect: () => onChoice(true) },
        { label: "Con muốn sang Rừng Tre chọn tre dựng Cây Nêu trước đã ạ", enLabel: "Let's head straight to the Bamboo Grove first", replySpeaker: "Bố", replyText: "Cũng được con ạ, thế hai bố con mình đi thẳng sang Rừng Tre Tây Nam kẻo muộn nắng chiều!", enReplyText: "Fair enough—let's keep walking straight to the Bamboo Grove!", onSelect: () => onChoice(false) },
      ],
    }];
  }

  /** Dad suggesting calling Grandpa, Grandma & Mom inside out to Cây Nêu for a family photo. */
  static getDadCallFamilyForCayNeuLines(name) {
    return [
      { speaker: "Bố", text: `Cây Nêu cao vút đỏ thắm giữa nắng chiều rồi kìa ${name}! Dựng Nêu ngày Tết là niềm vui chung cả nhà — con chạy vào nhà gọi Ông, Bà và Mẹ cùng ra đây chụp một tấm ảnh đại gia đình bên Cây Nêu nhé!`, enText: `Our Cay Neu shines tall against the afternoon sun, ${name}! Go inside and invite Grandpa, Grandma, and Mom out here so we can take a full family portrait beside the Cay Neu!` },
      { speaker: name, text: `Dạ vâng! Để con chạy ngay vào nhà mời Ông, Bà và Mẹ ra sân cùng Bố ạ!`, enText: `Right away, Dad! I'll go inside and call Grandpa, Grandma, and Mom out!` },
    ];
  }

  /** Warm indoor reply from Mom & Grandpa when called outside to the newly hoisted Cay Neu. */
  static getCallFamilyInsideLines(name) {
    return [
      { speaker: name, text: `Ông, Bà, Mẹ ơi! Bố với con vừa dựng xong Cây Nêu ngoài sân đẹp lắm rồi, cả nhà cùng ra chụp một tấm ảnh kỷ niệm rồi ngồi ghế đá nghe Ông kể chuyện nhé!`, enText: `Grandpa, Grandma, Mom! Dad and I just finished raising our Cay Neu outside—come join us for a family portrait and Grandpa's story!` },
      { speaker: "Mẹ", text: "Ôi thích quá! Mẹ dọn dẹp xong rồi đây, cả nhà mình cùng ra sân bên Cây Nêu chụp ảnh nào!", enText: "How lovely! Let's all step outside beside the Cay Neu right now!" },
      { speaker: "Ông", text: "Ra chụp xong tấm ảnh gia đình, cả nhà quây quần ngồi bộ ghế đá ngoài sân Ông kể cho nghe trọn vẹn Sự Tích Cây Nêu Ngày Tết!", enText: "After our photo, let's gather around the courtyard stone table so I can tell the Legend of the Tet Cay Neu!" },
    ];
  }

  /** Dad suggesting a commemorative portrait beside the newly hoisted sunset Cay Neu. */
  static getDadCayNeuPhotoLines(name) { return this.getDadCallFamilyForCayNeuLines(name); }
  /** Dad's closing note after the sunset portrait. */
  static getDadCayNeuPhotoOutroLines(name) {
    return [{ speaker: "Bố", text: `Tấm ảnh bên Cây Nêu đẹp quá ${name} à! Cả nhà mình vào bàn đá nghe Ông kể chuyện Tết nhé.`, enText: `What a wonderful Cay Neu photo, ${name}! Let's gather at the stone table for Grandpa's story.` }];
  }

  /** Photographer offering to develop/print the 5-person Cay Neu family photo while family walks to seats. */
  static getCayNeuFamilyPrintChoiceLines(name, onChoice) {
    return [{
      speaker: "Bác Phó Nháy",
      text: `Tấm ảnh đại gia đình 5 người bên Cây Nêu nắng chiều nét căng luôn ${name} ơi! Trong lúc Ông Bà với Bố Mẹ vào ghế đá uống trà, cháu có muốn bác rửa lồng khung tấm ảnh gia đình này để mang về trưng Tết không?`,
      enText: `That 5-person family portrait beside the Cay Neu came out razor-sharp, ${name}! While your family walks over to the stone tea table, would you like me to print and frame this family photo for Tet?`,
      choices: [
        { label: "Dạ có ạ! Bác rửa lồng khung tấm ảnh đại gia đình giúp cháu nhé!", enLabel: "Yes please! Print and frame our family photo!", replySpeaker: "Bác Phó Nháy", replyText: "Nhất trí luôn! Bác rửa ngay giấy ảnh bóng đẹp lồng khung gỗ rồi gửi cháu mang về đặt trên bàn học trong phòng ngủ làm kỷ niệm — cháu vào ghế đá ngồi nghe Ông kể chuyện đi nhé!", enReplyText: "Right away! I'll print and frame it in glossy finish for your bedroom desk as a keepsake — head over to the stone tea table for Grandpa's story!", onSelect: () => onChoice(true) },
        { label: "Bác lưu bản đẹp vào Album kỷ niệm giúp cháu là quý lắm rồi ạ!", enLabel: "Saving it cleanly to my Album is already wonderful!", replySpeaker: "Bác Phó Nháy", replyText: "Bác đã cất gọn vào Album Tết của cháu rồi đấy! Cháu mau đi bộ vào sân ngồi ghế đá cùng Ông Bà, Bố Mẹ đi nhé!", enReplyText: "Saved cleanly to your Tet Album! Go walk into the courtyard and sit with your family!", onSelect: () => onChoice(false) },
      ],
    }];
  }

  /** Dad reminding the player to keep walking while carrying the heavy bamboo culm home. */
  static getDadBambooWaitLines(name) {
    return [{
      speaker: "Bố",
      text: `${name} ơi, hai bố con đang vác chung cây tre về nhà mà — đi tiếp thôi con kẻo trời sắp tối mất rồi!`,
      enText: `${name}, we're carrying this bamboo culm home together—let's keep walking before it gets dark!`,
      choices: [{ label: "Dạ vâng, con đi ngay đây ạ Bố!", enLabel: "Coming right away, Dad!", replySpeaker: "Bố", replyText: "Ừ, hai bố con mình bước đều về sân nhé!", enReplyText: "Good, let's keep a steady pace home!" }],
    }];
  }
}
