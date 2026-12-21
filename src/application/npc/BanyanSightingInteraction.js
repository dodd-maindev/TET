import { readDialogue } from "../../domain/dialogue/scene.js";
import { storyState } from "../../domain/StoryState.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../../infrastructure/audio/TetSoundEffectService.js";

export function banyanPrompt(sighting, pose) {
  if (sighting.day === 29 && sighting.activeDay && !sighting.whistled && storyState.whistleParts.size && sighting.near(pose, 16)) {
    return { key: "H", label: i18n.pick("Huýt sáo Chim Về Tổ", "Whistle the homecoming tune") };
  }
  if (!sighting.near(pose, 1.65)) return null;
  if (sighting.day === 22 && !storyState.hasCluePiece("C04", "warm-bowl")) return { key: "F", label: i18n.pick("Xem bát chè trên phiến đá", "Inspect the chè bowl") };
  if (sighting.day === 26 && sighting.ready && !sighting.activeDay && !sighting.finished.has(26)) return { key: "F", label: i18n.pick("Thử chuông bắt ma", "Try the ghost trap bell") };
  if (sighting.day === 29 && sighting.evidence.pinwheel.visible) return { key: "F", label: i18n.pick("Nhặt chong chóng giấy", "Pick up the paper pinwheel") };
  return null;
}

export function interactWithBanyan(sighting, key, pose, dialogue) {
  if (!pose || sighting.prompt(pose)?.key.toLowerCase() !== key) return false;
  if (key === "h") {
    sighting.whistled = true; sighting.elapsed = 0;
    tetSfx.play("banyan_whistle");
    sighting.leftPinwheel = storyState.whistleParts.size >= 3;
    sighting.walkAway();
  } else if (sighting.day === 26) {
    tetSfx.play("banyan_bell", .8, 100, .7);
    sighting.start();
  } else if (sighting.day === 22) {
    storyState.recordCluePiece("C04", "warm-bowl");
    dialogue.startDialogue(readDialogue("22.bowl"));
  } else {
    storyState.keepsakes.add("K07");
    dialogue.startDialogue(readDialogue("22.toy"));
  }
  return true;
}
