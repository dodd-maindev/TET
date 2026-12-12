import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Stores the bilingual (VI/EN) unhurried narrative & countryside bus driver dialogue script for Day 22 intro.
 */
export class IntroSubtitleScript {
  /** Returns the active localized subtitle string for the given elapsed seconds. */
  static getSubtitleAt(t) {
    const cues = [
      [1.0, 9.0, "Thế là hết một năm đi làm xa… cuối cùng cũng đến chiều 22 tháng Chạp để về nhà.", "At last, a whole year working away is behind me… it's finally the afternoon of the 22nd."],
      [11.0, 18.5, "Chuyến xe tuyến chiều muộn lăn bánh rời phố, chở theo toàn người vội về quê ăn Tết…", "The late-afternoon bus pulls out of the city, packed with folks eager to get home for Tet…"],
      [20.0, 23.2, "Bác Tài: \"Lên nhanh cháu ơi! Về quê ăn Tết à?\"", "Driver: \"Hop on quick! Heading home for Tet?\""],
      [23.4, 26.2, "Bạn: \"Vâng ạ! Cháu về kịp tối nay ăn cơm với gia đình bác ạ.\"", "You: \"Yes sir! Just trying to make it home for dinner tonight.\""],
      [26.5, 30.8, "Bác Tài: \"Ừ, chuyến muộn ai cũng ngóng nhà cả! Cháu ra hàng ghế cuối cạnh cửa sổ ngồi cho thoáng.\"", "Driver: \"Right, everyone's rushing home! Grab that open window seat in the back.\""],
      [32.0, 39.0, "Xách túi đi dọc lối xe quen thuộc, ngồi tựa lưng vào ghế cạnh khung cửa sổ…", "Walking down the familiar aisle, settling into the window seat…"],
      [41.5, 48.5, "Đeo tai nghe lên, bật bản nhạc vẫn hay nghe mỗi dịp cuối năm.", "Putting on my earphones, playing that familiar year-end tune."],
      [49.5, 58.0, "\"Đi Để Trở Về\" — nghe câu hát quen mà tự nhiên thấy nhẹ hẳn người.", "\"Đi Để Trở Về\" — just hearing the melody makes everything feel lighter."],
      [59.5, 67.0, "Nhắm mắt nghỉ một lát cho đỡ say xe… chút nữa thôi là về tới đầu làng rồi.", "Closing my eyes for a bit… just a little longer until we reach the village gate."],
      [71.5, 84.0, "Nhà cao tầng khuất dần sau lưng, ngoài kia chỉ còn đồng ruộng với trời chuyển sẩm tối.", "City towers fade behind us, giving way to open rice paddies under a deepening dusk sky."],
      [89.0, 104.0, "Nắng chiều tắt hẳn sau rặng núi, dọc đường quê bắt đầu lên đèn vàng ấm áp…", "Evening light fades behind the hills as warm village lamps begin to glow along the road…"],
      [110.0, 126.0, "Càng gần về nhà càng thấy nôn nao… giờ này chắc cả nhà đang đợi mâm cơm nóng rồi.", "The closer we get to home, the warmer my heart feels… dinner must be waiting by now."],
      [131.0, 137.0, "Bác Tài: \"Tới cổng làng rồi đấy cháu ơi! Của cháu hết 80 nghìn, nhớ kiểm tra lại đồ nhé!\"", "Driver: \"Here's your village gate! That's 80k VND—don't forget your bags!\""],
      [137.3, 143.8, "Bạn: \"Dạ cháu gửi bác tiền xe ạ! Cháu cảm ơn bác, chúc bác với gia đình ăn Tết vui vẻ!\"", "You: \"Here's the fare, sir! Thank you so much—wishing you and your family a happy Tet!\""],
      [144.5, 153.5, "Xuống xe rồi… gió đồng se lạnh quen thuộc. Mình đã về tới nhà.", "Stepping off into the crisp country night air… I'm finally home."],
    ];
    const found = cues.find(([s, e]) => t >= s && t <= e);
    return found ? (i18n.isEn() ? found[3] : found[2]) : "";
  }
}
