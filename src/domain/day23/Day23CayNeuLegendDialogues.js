/**
 * Heartfelt ~10-beat Grandpa storytelling dialogue adapting the full Vietnamese folktale
 * "Su Tich Cay Neu Ngay Tet" at the 5-seat courtyard granite tea table.
 */
export class Day23CayNeuLegendDialogues {
  /** Returns bilingual Grandpa & Grandma lines telling the Legend of the Tet Cay Neu. */
  static getLegendLines(name, wishKey) {
    const wish = {
      wish_health: "Nhất là lúc trưa nghe mẹ kể cháu cầu ông bà khỏe mạnh, nghe mà mát ruột lắm.",
      wish_peace: "Nghe cháu cầu bố mẹ năm mới bớt vất vả lo toan mà cả nhà đều cảm động.",
      wish_harmony: "Nghe cháu cầu cả nhà luôn thuận hòa ấm bữa cơm trưa nay mà ông bà mừng lắm.",
    }[wishKey] || "Cả tấm lòng thơm thảo cháu khấn trưa nay nữa.";
    const wishEn = {
      wish_health: "especially hearing you wished for our health and longevity at noon.",
      wish_peace: "especially wishing your parents peace and lighter worries this year.",
      wish_harmony: "especially wishing our home lasting warmth and harmony around every meal.",
    }[wishKey] || "and your thoughtful noon wish for the whole family.";
    return [
      { speaker: "Ông", text: `Gió chiều thổi nghe tiếng khánh đất trên Cây Nêu leng keng vui tai quá ${name} nhỉ! Ngồi uống chén trà nóng, ông kể cho nghe Sự Tích Cây Nêu Ngày Tết nhé.`, enText: `Hear that terracotta chime ringing on our Cay Neu in the evening breeze, ${name}? Sip some hot tea and listen to how the Tet Cay Neu began.` },
      { speaker: "Ông", text: "Chuyện kể ngày xưa Quỷ chiếm sạch ruộng đất, bắt loài Người làm thuê rồi ra lệ oái oăm: 'Ăn ngọn cho gốc'. Đến vụ lúa, Quỷ gặt hết bông thóc vàng, để lại cho Người toàn gốc rạ.", enText: "Long ago, Demons seized all farmland and forced humans into a cruel rule: 'We take the top, you keep the roots.' At harvest, Demons took all rice grain and left bare stubble." },
      { speaker: "Ông", text: "Thấy thế, Phật mới mách Người chuyển sang trồng khoai lang. Quỷ quen giữ lệ cũ 'ăn ngọn cho gốc' nên chỉ ôm về mớ dây lá, còn Người gánh khoai củ đầy ăm ắp!", enText: "Seeing that, Buddha told humans to grow sweet potatoes instead. Bound by their own 'top-for-us' rule, Demons took bitter vines while humans hauled baskets of tubers!" },
      { speaker: "Ông", text: "Quỷ tức quá đổi sang 'ăn gốc cho ngọn' thì Người lại trồng lúa; Quỷ cay cú đòi 'ăn cả gốc lẫn ngọn' thì Phật cho giống cây ngô trổ bắp giữa thân, Người vẫn thu từng cót ngô vàng.", enText: "Furious, Demons switched to 'roots for us,' so humans planted rice; when Demons demanded 'both roots and tops,' corn yielded golden ears right along the middle of the stalk." },
      { speaker: "Ông", text: "Quỷ giận dữ đòi thu hết ruộng. Phật bảo Người xin mua một khoảnh nhỏ đúng bằng bóng chiếc áo cà sa treo trên ngọn tre. Tưởng chẳng đáng gì, Quỷ gật đầu ký luôn.", enText: "Outsmarted, Demons demanded every field back. Buddha told humans to buy just one tiny plot beneath the shadow of a robe hung atop bamboo. Thinking it trivial, Demons agreed." },
      { speaker: "Ông", text: "Ai ngờ trồng cây tre xuống, Phật tung áo cà sa bay rộng rồi làm phép cho tre vươn cao vút. Bóng áo che phủ kín cả mặt đất, đẩy lũ Quỷ chạy dạt ra tận Biển Đông!", enText: "Once planted, the bamboo shot skyward and the robe's shadow covered the whole land, driving the Demons all the way out to the Eastern Sea!" },
      { speaker: "Ông", text: "Sau Quỷ kéo bầy ác thú quay lại phá, ném hoa quả, cơm nắm trứng luộc vào ta. Người nhặt làm lương ăn rồi dùng tỏi giã, vôi bột với lá dứa đánh đuổi chúng chạy biệt.", enText: "When Demons counterattacked, humans used crushed garlic, white lime, and pandan leaves to scatter them for good." },
      { speaker: "Ông", text: "Trước lúc rút đi, Quỷ khóc lóc xin Phật mỗi năm dịp Tết cho về đất liền hai ba ngày thăm mộ tổ tiên. Phật thương tình mới gật đầu cho phép.", enText: "Before retreating, weeping Demons begged Buddha for two or three days each Lunar New Year to visit ancestral graves, and Buddha mercifully agreed." },
      { speaker: "Ông", text: "Bởi vậy cứ 23 tháng Chạp, nhà nhà dựng Cây Nêu treo khánh đất, phướn đỏ, cành đa lá dứa và rắc vòng vôi mũi tên hướng Đông giữ bình an. Ca dao vẫn truyền: 'Cành đa lá dứa treo cao / Vôi bột rắc ngõ chớ trêu mọi nhà.'", enText: "Ever since the 23rd, families raise a Cay Neu with chimes, banners, pandan leaves, and white lime arrows pointing East to keep homes peaceful." },
      { speaker: "Bà", text: `Chuyện ông kể lúc nào cũng hay! ${wish} Tối nay vào phòng nghỉ sớm đi cháu, lấy sức mai 24 nhà mình đi tảo mộ rồi chuẩn bị gói bánh chưng nhé.`, enText: `What a timeless tale! And ${wishEn} Get some rest early tonight—tomorrow on the 24th we'll tend the family graves and prep for Banh Chung!` },
    ];
  }
}
