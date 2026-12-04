import { i18n } from "../infrastructure/i18n/LocalizationService.js";

/**
 * Defines the 4 official Vietnamese Tet New Year's Eve firework tiers purchasable with Firework Points.
 */
export class FireworkCatalog {
  /** Returns all 4 firework items localized to the active VI/EN language. */
  static getAll() {
    return [
      {
        id: "sparkler",
        cost: 2,
        earlyUse: true,
        icon: "/images/ui/fw-sparkler.png",
        name: i18n.pick("Pháo bông cầm tay", "Handheld Sparklers"),
        desc: i18n.pick("Đốt vui bất cứ tối nào ở sân nhà", "Light any evening in the courtyard"),
      },
      {
        id: "fountain",
        cost: 5,
        earlyUse: false,
        icon: "/images/ui/fw-fountain.png",
        name: i18n.pick("Giàn phun viên 25 ống", "25-Tube Fountain Box"),
        desc: i18n.pick("Bắn tầm thấp rực rỡ Đêm Giao Thừa", "Dazzling low-burst New Year's Eve fountain"),
      },
      {
        id: "chrysanthemum",
        cost: 10,
        earlyUse: false,
        icon: "/images/ui/fw-chrysanthemum.png",
        name: i18n.pick("Giàn Hoa Cúc Vàng – Đỏ", "Golden Chrysanthemum Cake"),
        desc: i18n.pick("Pháo tầm trung bung cánh hoa cúc Đêm 30", "Mid-sky chrysanthemum bursts on Eve"),
      },
      {
        id: "grand-finale",
        cost: 18,
        earlyUse: false,
        icon: "/images/ui/fw-grand-finale.png",
        name: i18n.pick("Đại Pháo Hoa Xuân An Khang", "Grand New Year's Finale"),
        desc: i18n.pick("Màn đại pháo hoa rợp trời Làng Tết 00:00", "Grand sky-filling finale at 00:00"),
      },
    ];
  }
}
