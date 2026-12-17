import { SOFA_HEIGHT, TABLE_HEIGHT } from "./TeaRoom.js";
/**
 * Defines 24 rotating Vietnamese Tet daily routines for Grandpa, Grandma, Dad, and Mom (6 each),
 * each paired with its bespoke animation mode, handheld 3D prop, and exact furniture-facing coordinates.
 */
export class FamilyRoutineSchedule {
  /** Returns the ordered list of 6 rotating Tet routines for a given family role. */
  static getRoutinesForRole(role) {
    const map = {
      grandpa: [
        { label: "đang viết câu đối chữ Nho", prop: "brush", anim: "write", x: -1.40, z: -1.10, yaw: Math.PI / 2, seat: true, seatH: SOFA_HEIGHT, room: "living", approach: [-1.10, -1.10] },
        { label: "đang nhâm nhi trà sen nóng", prop: "cup", anim: "sip", x: -1.52, z: -1.25, yaw: Math.PI / 2, seat: true, seatH: SOFA_HEIGHT, room: "living", approach: [-1.05, -1.25] },
        { label: "đang chỉnh bát hương bàn thờ", prop: "none", anim: "arrange", x: 0.0, z: -4.38, yaw: Math.PI, seat: false, room: "living" },
        { label: "đang ngắm & tỉa nụ cành đào", prop: "none", anim: "arrange", x: -2.30, z: -3.46, yaw: -2.35, seat: false, room: "living" },
        { label: "đang xem TẾT SUM VẦY trên VTV3", prop: "cup", anim: "sip", x: 2.35, z: -3.45, yaw: Math.PI, seat: false, room: "living" },
        { label: "đang ngồi đọc báo Xuân", prop: "paper", anim: "read", x: -1.52, z: -0.15, yaw: Math.PI / 2, seat: true, seatH: SOFA_HEIGHT, room: "living", approach: [-1.05, -0.15] },
      ],
      grandma: [
        { label: "đang ngồi têm trầu cánh phượng", prop: "betel", anim: "betel", x: 1.40, z: -1.10, yaw: -Math.PI / 2, seat: true, seatH: SOFA_HEIGHT, room: "living", approach: [1.10, -1.10] },
        { label: "đang xếp mâm ngũ quả bàn thờ", prop: "none", anim: "arrange", x: -0.92, z: -4.38, yaw: Math.PI, seat: false, room: "living" },
        { label: "đang bày mứt Tết & dưa hấu", prop: "none", anim: "arrange", workHeight: TABLE_HEIGHT + 0.05, x: -0.64, z: 0.42, yaw: Math.PI, seat: false, room: "living" },
        { label: "đang lau dọn tủ trà gian giữa", prop: "cloth", anim: "wipe", x: 3.12, z: -2.85, yaw: Math.PI / 2, seat: false, room: "living" },
        { label: "đang quét nhẹ góc gian giữa", prop: "broom", anim: "sweep", x: -2.65, z: 1.35, yaw: -0.6, seat: false, room: "living" },
        { label: "đang ngồi quạt nan nghỉ tay", prop: "fan", anim: "fan", x: 1.52, z: -1.10, yaw: -Math.PI / 2, seat: true, seatH: SOFA_HEIGHT, room: "living", approach: [1.05, -1.10] },
      ],
      dad: [
        { label: "đang chỉnh câu đối đỏ bên bàn thờ", prop: "none", anim: "arrange", x: -1.70, z: -4.35, yaw: Math.PI, seat: false, room: "living" },
        { label: "đang kiểm tra đầu thu TV VTV3", prop: "tool", anim: "repair", x: 2.45, z: -4.15, yaw: Math.PI, seat: false, room: "living" },
        { label: "đang lau & xếp gọn ghế bàn ăn", prop: "cloth", anim: "wipe", workHeight: 0.468, x: 7.25, z: 0.20, yaw: 0, seat: false, room: "kitchen" },
        { label: "đang kiểm tra tủ lạnh đồ Tết", prop: "none", anim: "arrange", x: 9.85, z: -4.65, yaw: Math.PI, seat: false, room: "kitchen" },
        { label: "đang chỉnh dáng cành đào Tết", prop: "none", anim: "arrange", x: -2.30, z: -3.46, yaw: -2.35, seat: false, room: "living" },
        { label: "đang ngồi uống trà nghỉ tay", prop: "cup", anim: "sip", x: 1.52, z: -0.10, yaw: -Math.PI / 2, seat: true, seatH: SOFA_HEIGHT, room: "living", approach: [1.05, -0.10] },
      ],
      mom: [
        { label: "đang khuấy nồi canh măng bếp gas", prop: "ladle", anim: "stir", x: 7.24, z: -4.99, yaw: Math.PI, seat: false, room: "kitchen" },
        { label: "đang rửa rau & tráng bát ở bồn", prop: "bowl", anim: "wash", x: 10.04, z: -2.40, yaw: Math.PI / 2, seat: false, room: "kitchen" },
        { label: "đang soạn bát đũa trên kệ bếp", prop: "bowl", anim: "arrange", workHeight: 0.98, x: 6.15, z: -4.92, yaw: Math.PI, seat: false, room: "kitchen" },
        { label: "đang lấy thực phẩm trong tủ lạnh", prop: "none", anim: "arrange", x: 9.65, z: -4.65, yaw: Math.PI, seat: false, room: "kitchen" },
        { label: "đang châm nước sôi pha trà", prop: "kettle", anim: "pour", x: 0.36, z: -1.61, yaw: 0, seat: false, room: "living" },
        { label: "đang lau sạch mặt bàn ăn", prop: "cloth", anim: "wipe", x: 8.62, z: 0.74, yaw: 0, seat: false, room: "kitchen" },
      ],
    };
    return map[role] || [];
  }
}
