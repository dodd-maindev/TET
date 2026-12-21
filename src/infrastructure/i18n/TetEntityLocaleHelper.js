/**
 * Translates all NPC names, house portal titles, and live Vietnamese chores cleanly into English.
 */
export class TetEntityLocaleHelper {
  static NPC_EN = {
    "Ông": "Grandpa", "Bà": "Grandma", "Bố": "Dad", "Ba": "Dad", "Mẹ": "Mom",
    "Bác Phó Nháy": "Photographer", "Cô Tư": "Aunt Tu", "Bác Năm": "Uncle Nam",
    "Chị Hoa": "Ms. Hoa", "Bà Bảy": "Mrs. Bay", "Cụ Thêm": "Grandma Them",
    "Bác Lái Đò": "Boatman", "Ông Đồ": "Calligrapher", "Bé Bi": "Little Bi",
    "Bác Hàng Xóm": "Neighbor Uncle", "Cô Chợ": "Market Vendor",
    "Dẫn chuyện": "Narrator", "Bạn": "You", "Bác Cả": "Eldest Uncle",
  };

  static PORTAL_EN = {
    "character-home": "Family Home",
    "grandparents": "Grandparents' House",
    "eldest-uncle": "Eldest Uncle's House",
    "second-uncle": "Second Uncle's House",
    "third-aunt": "Third Aunt's House",
    "fourth-uncle": "Fourth Uncle's House",
    "best-friend": "Best Friend's House",
  };

  static CHORE_EN = {
    "đang viết câu đối chữ Nho": "brushing red Tet couplets",
    "đang nhâm nhi trà sen nóng": "sipping warm lotus tea",
    "đang chỉnh bát hương bàn thờ": "tending the ancestral incense bowl",
    "đang ngắm & tỉa nụ cành đào": "trimming peach blossom buds",
    "đang xem TẾT SUM VẦY trên VTV3": "watching the Tet Reunion Gala on VTV3",
    "đang ngồi đọc báo Xuân": "reading the Spring newspaper",
    "đang ngồi têm trầu cánh phượng": "folding phoenix-wing betel leaves",
    "đang têm trầu cánh phượng": "folding betel leaves",
    "đang xếp mâm ngũ quả bàn thờ": "arranging the five-fruit altar tray",
    "đang bày mứt Tết & dưa hấu": "setting out candied fruit and watermelon",
    "đang lau dọn tủ trà gian giữa": "wiping the living-room tea cabinet",
    "đang quét nhẹ góc gian giữa": "sweeping the living room floor",
    "đang ngồi quạt nan nghỉ tay": "resting with a bamboo hand fan",
    "đang chỉnh câu đối đỏ bên bàn thờ": "straightening the crimson couplets",
    "đang kiểm tra đầu thu TV VTV3": "tuning the VTV3 television receiver",
    "đang lau & xếp gọn ghế bàn ăn": "wiping and tidying the dining chairs",
    "đang kiểm tra tủ lạnh đồ Tết": "checking Tet groceries in the fridge",
    "đang chỉnh dáng cành đào Tết": "shaping the Tet peach branch",
    "đang ngồi uống trà nghỉ tay": "taking a tea break",
    "đang ngồi uống trà": "sitting and sipping tea",
    "đang ngồi nghỉ uống trà": "resting over warm tea",
    "đang khuấy nồi canh măng bếp gas": "stirring bamboo shoot soup on the stove",
    "đang rửa rau & tráng bát ở bồn": "rinsing greens and bowls at the sink",
    "đang soạn bát đũa trên kệ bếp": "arranging bowls on the kitchen counter",
    "đang lấy thực phẩm trong tủ lạnh": "gathering ingredients from the fridge",
    "đang châm nước sôi pha trà": "brewing fresh hot tea",
    "đang lau sạch mặt bàn ăn": "wiping down the dining table",
    "đang tất bật dọn bát đũa ra chậu rửa": "clearing dishes to the kitchen sink",
    "đang dọn xôi gấc bữa sáng": "serving red sticky rice for breakfast",
    "đang ăn sáng xôi gấc": "enjoying red sticky rice breakfast",
    "đang ăn cơm tối": "having Tet reunion dinner",
    "đang sửa soạn đón Tết": "getting the house ready for Tet",
    "đang chuẩn bị đồ bày mâm bên bàn ăn": "preparing offerings by the dining table",
    "đang soạn đĩa mâm cỗ Tết": "arranging Tet feast platters",
    "đang sắp xếp gian bếp sạch sẽ": "keeping the kitchen spotless",
    "đang xách làn đợi con ở cửa": "waiting by the door with market baskets",
    "đang đi bộ ra cửa": "walking toward the front door",
    "đang thảo chữ Nho": "brushing Tet calligraphy",
    "đang nghỉ tay sau khi rửa xong bát đũa": "resting after washing all the dishes",
  };

  /** Returns the English NPC display name or the original name when not mapped. */
  static localizeNpcName(name = "") { return this.NPC_EN[name] || name; }

  /** Returns the English house portal title by portal id, falling back to the Vietnamese title. */
  static localizePortalTitle(id, viTitle = "") { return this.PORTAL_EN[id] || viTitle; }

  /** Translates a live Vietnamese chore label cleanly into English with zero mixed text. */
  static localizeChore(viChore = "") { return this.CHORE_EN[viChore] || "tidying up around the house for Tet"; }
}
