import { Day23CayNeuLegendDialogues } from "./Day23CayNeuLegendDialogues.js";

/**
 * Evening Day 23 sunset story lines spoken by Grandpa and Grandma before going to sleep.
 */
export class Day23EveningDialogues {
  /** Grandpa's warm sunset Cay Neu folktale echoing the player's noon wish. */
  static getGrandpaSunsetStory(name, wishKey) {
    return Day23CayNeuLegendDialogues.getLegendLines(name, wishKey);
  }
}
