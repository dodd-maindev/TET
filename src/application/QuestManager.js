import {cemeteryGuide} from "../domain/day24/Cemetery.js";
import { QuestDefinition } from "../domain/QuestDefinition.js";
import { day23State } from "../domain/day23/Day23StateService.js";
import { QuestWaypointBeacon } from "../infrastructure/QuestWaypointBeacon.js";
import { i18n } from "../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../infrastructure/audio/TetSoundEffectService.js";

/**
 * Orchestrates active Tet quest progression, 3D waypoint guidance beacon, and distance tracking.
 */
export class QuestManager {
  /** Initializes the quest chain, 3D beacon in the village scene, and HUD presenter. */
  constructor(scene, panelPresenter) {
    this.quests = QuestDefinition.getInitialQuests();
    this.currentIndex = 0;
    this.presenter = panelPresenter;
    this.beacon = new QuestWaypointBeacon(scene);
    this.syncActiveQuest();
    const refresh = () => { this.quests = QuestDefinition.getInitialQuests(); this.syncActiveQuest(); };
    i18n.onChange(refresh);
    day23State.onChange(refresh);
  }

  /** Returns the currently active quest object or null if all quests are complete. */
  getActiveQuest() {
    return this.currentIndex < this.quests.length ? this.quests[this.currentIndex] : null;
  }

  /** Returns the active quest's world { x, z } waypoint target for minimap guidance. */
  getActiveTarget() {
    return this.beacon.target;
  }

  /** Updates HUD (main chapter + sub-quest checklist) and 3D beacon to match active quest. */
  syncActiveQuest() {
    const quest = this.getActiveQuest();
    this.presenter.renderQuest(quest, this.quests, this.currentIndex);
    this.beacon.setTarget(quest?.target || null);
  }

  /** Marks the specified quest complete (advancing even if earlier optional steps were skipped). */
  completeQuest(questId) {
    const idx = this.quests.findIndex((q) => q.id === questId);
    if (idx < this.currentIndex) return;
    tetSfx.play("quest_done");
    this.presenter.showCompletedToast(this.quests[idx].title);
    this.currentIndex = idx + 1;
    this.syncActiveQuest();
  }

  /** Animates the ground dashed trail, updates distance HUD, and checks proximity-based quest completion. */
  update(dt, playerPose, isIndoor = false) {
    const active = this.getActiveQuest();
    if(active && playerPose && !isIndoor){
      const goal=cemeteryGuide(active.id,playerPose,active.target);
      if(goal!==this.beacon.target)this.beacon.setTarget(goal);
    }
    this.beacon.update(dt, isIndoor ? null : playerPose);
    if (!active || !playerPose) { this.presenter.setDistance(null, isIndoor); return; }
    if (isIndoor) { this.presenter.setDistance(0, true); return; }

    const dist = Math.hypot(playerPose.x - active.target.x, playerPose.z - active.target.z);
    const waypoint=this.getActiveTarget();
    this.presenter.setDistance(waypoint?Math.hypot(playerPose.x-waypoint.x,playerPose.z-waypoint.z):null,false);
    if (active.autoCompleteRadius > 0 && dist <= active.autoCompleteRadius) {
      this.completeQuest(active.id);
    }
  }
}
