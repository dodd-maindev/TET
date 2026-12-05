/**
 * Heartfelt ~10-beat Grandpa storytelling dialogue adapting the full Vietnamese folktale
 * "Su Tich Cay Neu Ngay Tet" at the 5-seat courtyard granite tea table.
 */
export class Day23CayNeuLegendDialogues {
  /** Returns bilingual Grandpa & Grandma lines telling the Legend of the Tet Cay Neu. */
  static getLegendLines(name, wishKey) {
    const wish = {
      wish_health: "Nhất là lời cháu cầu Ông Bà sống lâu khỏe mạnh trưa nay, nghe mà ấm cả lòng.",
      wish_peace: "Cả lời cháu cầu Bố Mẹ một năm bình an, vơi bớt nhọc nhằn trưa nay nữa.",
      wish_harmony: "Cả lời cháu cầu bếp lửa đại gia đình quanh năm thuận hòa nữa đấy.",
    }[wishKey] || "Cả tấm lòng hiếu thảo cháu gửi theo Ông Táo trưa nay nữa.";
    const wishEn = {
      wish_health: "especially your noon wish for our health and longevity—it deeply touched us.",
      wish_peace: "especially your noon wish for your parents' peace and lighter worries.",
      wish_harmony: "especially your noon wish for lifelong family harmony around the hearth.",
    }[wishKey] || "and the heartfelt wish you sent skyward at noon.";
    return [
      { speaker: "Ông", text: `Nghe tiếng khánh đất ngoài Cây Nêu leng keng trong nắng chiều vui tai quá ${name} nhỉ! Cả nhà quây quần bên chén trà nóng, Ông kể cho cháu nghe trọn vẹn Sự Tích Cây Nêu Ngày Tết nhé.`, enText: `Hear that terracotta chime ringing atop our Cay Neu, ${name}! With hot tea around the stone table, let me tell you the Legend of the Tet Cay Neu.` },
      { speaker: "Ông", text: "Ngày xưa ấy, Quỷ chiếm hết ruộng đất, bắt loài Người làm rẽ rồi đặt lệ oái oăm: 'Ăn ngọn cho gốc'. Đến mùa lúa, Quỷ lấy sạch bông thóc vàng, để mặc Người chỉ còn trơ gốc rạ xơ xác.", enText: "Long ago, Demons seized all farmland and forced humans into a cruel rule: 'We take the top, you keep the roots.' After rice harvest, humans were left with only bare straw." },
      { speaker: "Ông", text: "Thấy thế, Phật từ phương Tây bèn mách Người chuyển sang trồng khoai lang. Quỷ chủ quan giữ lệ cũ 'ăn ngọn cho gốc' nên chỉ ôm về mớ dây lá nhạt nhẽo, còn Người gánh khoai củ đầy ăm ắp!", enText: "Seeing their plight, Buddha advised humans to plant sweet potatoes instead. Bound by their own 'top-for-us' rule, the Demons got only bitter vines while humans carried home heaps of tubers!" },
      { speaker: "Ông", text: "Quỷ tức lắm, bèn đổi sang 'ăn gốc cho ngọn' thì Phật lại bảo trồng lúa; Quỷ cay cú đòi 'ăn cả gốc lẫn ngọn' thì Phật trao giống cây ngô trổ bắp giữa thân, giúp Người thu từng cót ngô vàng ươm.", enText: "Furious, the Demons switched to 'roots for us,' so humans planted rice; when Demons demanded 'both roots and tops,' Buddha gave them corn yielding golden ears right along the stalk." },
      { speaker: "Ông", text: "Quỷ giận dữ đòi thu hồi sạch đất. Phật bảo Người xin mua một khoảnh nhỏ vừa bằng bóng chiếc áo cà sa treo trên ngọn tre. Nghĩ chẳng đáng là bao, Quỷ gật đầu ký giao ước ngay tắp lự.", enText: "Outsmarted, the Demons took back all fields. Buddha told humans to buy just a tiny patch beneath the shadow of a monk's robe hung on bamboo. Thinking it trivial, the Demons agreed." },
      { speaker: "Ông", text: "Nào ngờ khi cây tre trồng xuống, Phật tung áo cà sa bay rộng rồi hóa phép cho cây tre vươn cao vút tận trời xanh. Bóng áo che phủ kín mặt đất, đẩy lùi bọn Quỷ tháo chạy ra tận Biển Đông!", enText: "Once planted, Buddha cast the robe wide and made the bamboo shoot sky-high—its shadow blanketed the whole land, driving the Demons all the way out to the Eastern Sea!" },
      { speaker: "Ông", text: "Quỷ kéo bầy ác thú phục thù, dùng do thám rồi ném hoa quả, oản chuối, cơm nắm trứng luộc vào ta. Người nhặt làm lương ăn, rồi dùng máu chó, tỏi giã, vôi bột với lá dứa đánh tan khiến Quỷ chạy biệt.", enText: "The Demons counterattacked with beasts, hurling fruits, bananas, rice balls, and boiled eggs—which became food for humans, who drove them back with garlic, white lime, and pandan leaves." },
      { speaker: "Ông", text: "Trước lúc rút đi, Quỷ rập đầu khóc xin Phật thương tình cho mỗi năm dịp Tết về đất liền hai ba ngày thăm mộ tổ tiên. Phật mới hứa cho phép.", enText: "Before retreating, the weeping Demons begged Buddha for two or three days each Lunar New Year to visit ancestral graves, and Buddha mercifully agreed." },
      { speaker: "Ông", text: "Bởi vậy cứ Tết về, nhà nhà dựng Cây Nêu treo khánh đất, phướn đỏ, cành đa lá dứa và rắc vòng vôi mũi tên hướng Đông giữ bình an. Ca dao vẫn truyền: 'Cành đa lá dứa treo cao / Vôi bột rắc ngõ chớ trêu mọi nhà / Quỷ vào thì Quỷ lại ra / Cành đa lá dứa thì ta cứa mồm.'", enText: "Ever since, families raise a Tet Cay Neu with terracotta chimes, pandan leaves, and white lime arrows pointing East: 'High hang banyan and pandan leaves / White lime keeps mischief from our eaves!'" },
      { speaker: "Bà", text: `Chuyện Ông kể sâu sắc quá! ${wish} Chiều 23 sum vầy đủ đầy thế này là quý nhất. Tối nay cháu vào phòng nghỉ sớm lấy sức mai 24 tảo mộ & gói bánh chưng nhé!`, enText: `What a timeless tale! And ${wishEn} Having all five of us together this evening is the greatest Tet blessing—rest early tonight for tomorrow's graves & Banh Chung!` },
    ];
  }
}
