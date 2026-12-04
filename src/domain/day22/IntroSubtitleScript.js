/**
 * Stores the unhurried ~2m35s Vietnamese narrative & driver dialogue script for the bus ride intro.
 */
export class IntroSubtitleScript {
  /** Returns the active subtitle string for the given elapsed seconds. */
  static getSubtitleAt(t) {
    const cues = [
      [1.0, 9.0, "Cả một năm bôn ba nơi phố thị… cuối cùng cũng đến chiều 22 tháng Chạp."],
      [11.0, 18.5, "Chuyến xe cuối chiều đưa những người con xa quê trở về nhà…"],
      [20.0, 23.2, "Bác Tài: \"Lên xe đi cháu ơi! Về quê ăn Tết hả cháu?\""],
      [23.4, 26.2, "Bạn: \"Dạ vâng bác! Cả năm nay cháu mới được về nhà ạ.\""],
      [26.5, 30.8, "Bác Tài: \"Haha, chuyến cuối chiều 22 ai cũng nôn nao cả! Cháu ra ghế trống bên cửa sổ ngồi cho thoáng nhé!\""],
      [32.0, 39.0, "Bước dọc lối đi quen thuộc, chọn chỗ ngồi bên khung cửa sổ…"],
      [41.5, 48.5, "Đeo tai nghe lên, bật bài nhạc quen thuộc."],
      [49.5, 58.0, "Mở điện thoại lên… \"Đi Để Trở Về\" — giai điệu của những chuyến xe cuối năm."],
      [59.5, 67.0, "Nhắm mắt lại một chút… để lòng lắng xuống sau một năm dài bộn bề."],
      [71.5, 84.0, "Phố xá đã lùi lại phía sau, nhường chỗ cho cánh đồng lúa và gió chiều cuối năm."],
      [89.0, 104.0, "Ngoài kia nắng hoàng hôn nhuộm vàng những dãy núi xa xa trên con đường dẫn về quê…"],
      [110.0, 126.0, "Đi thật xa để trở về… về với mâm cơm nóng và tiếng cười của cả gia đình."],
      [131.0, 137.0, "Bác Tài: \"Tới cổng làng rồi cháu ơi, của cháu hết 20k! Nhớ cầm kỹ hành lý nhé, chúc gia đình ăn Tết vui vẻ!\""],
      [137.3, 143.8, "Bạn: \"Dạ cháu gửi bác 20k ạ! Cháu cảm ơn bác nhiều, chúc bác và gia đình năm mới ăn Tết thật vui vẻ, bình an ạ!\""],
      [144.5, 153.5, "Đã về tới đầu làng… Chào mừng về nhà ăn Tết!"],
    ];
    const found = cues.find(([s, e]) => t >= s && t <= e);
    return found ? found[2] : "";
  }
}
