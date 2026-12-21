import { i18n } from "../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../infrastructure/audio/TetSoundEffectService.js";

/** Captions the brief off-road sound without pausing the player or opening dialogue. */
export function playBanyanRoadCue() {
  const caption = document.createElement("div");
  caption.className = "banyan-road-caption";
  caption.setAttribute("role", "status");
  document.body.appendChild(caption);
  caption.textContent = i18n.pick("Choang! Tiếng bát sứ va vào đá phía gốc đa.", "Clang! Porcelain strikes stone by the banyan.");
  tetSfx.play("banyan_ceramic_impact", 1.25, 100, -.45);
  setTimeout(() => caption.remove(), 3600);
}
