import { readDialogue } from "../dialogue/scene.js";
import { i18n } from "../../infrastructure/i18n/LocalizationService.js";

const cues = readDialogue("22.bus");
export class IntroSubtitleScript {
  static getSubtitleAt(t) {
    const cue = cues.find(c => t >= c.start && t <= c.end);
    return cue ? i18n.pick(cue.text, cue.enText) : "";
  }
}
