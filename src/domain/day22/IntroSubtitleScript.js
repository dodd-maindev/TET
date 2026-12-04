import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

/**
 * Stores the bilingual (VI/EN) unhurried ~2m35s narrative & Bus 103A driver dialogue script for Day 22 intro.
 */
export class IntroSubtitleScript {
  /** Returns the active localized subtitle string for the given elapsed seconds. */
  static getSubtitleAt(t) {
    const cues = [
      [1.0, 9.0, "Cả một năm bôn ba nơi phố thị… cuối cùng cũng đến chiều 22 tháng Chạp.", "A whole year away in the busy city… at last, it's the afternoon of the 22nd of Lunar December."],
      [11.0, 18.5, "Chuyến xe cuối chiều đưa những người con xa quê trở về nhà…", "The late-afternoon bus carries weary travelers back home for Tet…"],
      [20.0, 23.2, "Bác Tài: \"Lên xe đi cháu ơi! Về quê ăn Tết hả cháu?\"", "Driver: \"Hop on, kid! Heading home to celebrate Tet?\""],
      [23.4, 26.2, "Bạn: \"Dạ vâng bác! Cả năm nay cháu mới được về nhà ạ.\"", "You: \"Yes sir! It's been a whole year since I was last home.\""],
      [26.5, 30.8, "Bác Tài: \"Haha, chuyến cuối chiều 22 ai cũng nôn nao cả! Cháu ra ghế trống bên cửa sổ ngồi cho thoáng nhé!\"", "Driver: \"Haha, everyone's eager on the 22nd! Take that open window seat in the back!\""],
      [32.0, 39.0, "Bước dọc lối đi quen thuộc, chọn chỗ ngồi bên khung cửa sổ…", "Walking down the familiar aisle, settling into the seat by the window…"],
      [41.5, 48.5, "Đeo tai nghe lên, bật bài nhạc quen thuộc.", "Slipping on my earphones, playing that familiar homecoming melody."],
      [49.5, 58.0, "Mở điện thoại lên… \"Đi Để Trở Về\" — giai điệu của những chuyến xe cuối năm.", "Unlocking my phone… \"Đi Để Trở Về\" — the soundtrack of every year-end ride home."],
      [59.5, 67.0, "Nhắm mắt lại một chút… để lòng lắng xuống sau một năm dài bộn bề.", "Closing my eyes for a moment… letting a long, restless year finally settle."],
      [71.5, 84.0, "Phố xá đã lùi lại phía sau, nhường chỗ cho cánh đồng lúa và gió chiều cuối năm.", "City skyscrapers fade behind, giving way to rice paddies and the cool year-end breeze."],
      [89.0, 104.0, "Ngoài kia nắng hoàng hôn nhuộm vàng những dãy núi xa xa trên con đường dẫn về quê…", "Outside, golden sunset light paints the distant hills along the road home…"],
      [110.0, 126.0, "Đi thật xa để trở về… về với mâm cơm nóng và tiếng cười của cả gia đình.", "Travel far just to come back… to a warm family dinner and familiar laughter."],
      [131.0, 137.0, "Bác Tài: \"Tới cổng làng rồi cháu ơi, của cháu hết 20k! Nhớ cầm kỹ hành lý nhé, chúc gia đình ăn Tết vui vẻ!\"", "Driver: \"We're at the village gate, kid — that'll be 20k! Grab your luggage and have a wonderful Tet!\""],
      [137.3, 143.8, "Bạn: \"Dạ cháu gửi bác 20k ạ! Cháu cảm ơn bác nhiều, chúc bác và gia đình năm mới ăn Tết thật vui vẻ, bình an ạ!\"", "You: \"Here's 20k, sir! Thank you so much — wishing you and your family a joyful, peaceful New Year!\""],
      [144.5, 153.5, "Đã về tới đầu làng… Chào mừng về nhà ăn Tết!", "Back at the village gate at last… Welcome home for Tet!"],
    ];
    const found = cues.find(([s, e]) => t >= s && t <= e);
    return found ? (i18n.isEn() ? found[3] : found[2]) : "";
  }
}
