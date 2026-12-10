import { i18n } from "../infrastructure/i18n/LocalizationService.js";

/**
 * Presents the bilingual Vietnamese Tet parchment Quest Tracker HUD (Main Quest -> Sub-Quest checklist).
 */
export class QuestPanelPresenter {
  /** Binds the quest tracker DOM elements and collapse toggle button. */
  constructor() {
    this.panel = document.getElementById("quest-panel");
    this.dayEl = document.getElementById("quest-day");
    this.timeEl = document.getElementById("quest-time");
    this.titleEl = document.getElementById("quest-title");
    this.sublistEl = document.getElementById("quest-sublist");
    this.objectiveEl = document.getElementById("quest-objective");
    this.distanceEl = document.getElementById("quest-distance");
    this.toggleBtn = document.getElementById("quest-toggle-button");
    this.toastEl = document.getElementById("quest-toast");
    this.toastTimer = null;
    this.toggleBtn?.addEventListener("click", () => this.panel?.classList.toggle("collapsed"));
  }

  /** Shows or hides the quest panel (hidden during intro cutscene). */
  setVisible(isVisible) { if (this.panel) this.panel.classList.toggle("hidden", !isVisible); }

  /** Renders the active main chapter, its sub-quest checklist (done/active/upcoming), and objective. */
  renderQuest(quest, allQuests = [], currentIndex = 0) {
    if (!this.panel) return;
    if (!quest) {
      this.dayEl.textContent = i18n.pick("Tết Sum Vầy", "Happy Tet Reunion");
      if (this.timeEl) this.timeEl.textContent = i18n.pick("Hoàn thành", "Completed");
      this.titleEl.textContent = i18n.pick("◆ Tự do khám phá Làng Tết", "◆ Free Explore Tet Village");
      if (this.sublistEl) this.sublistEl.innerHTML = "";
      this.objectiveEl.textContent = i18n.pick("Bạn đã hoàn thành tất cả nhiệm vụ hiện tại!", "You have completed all current quests!");
      this.distanceEl.textContent = i18n.pick("✓ Xong", "✓ Done");
      return;
    }
    const [dayPart, timePart] = quest.dayLabel.split("·").map((s) => s.trim());
    this.dayEl.textContent = dayPart || quest.dayLabel;
    if (this.timeEl) this.timeEl.textContent = timePart || "";
    this.titleEl.textContent = `◆ ${quest.chapterTitle || quest.title}`;
    this.objectiveEl.textContent = quest.objective;

    if (this.sublistEl) {
      const chapterSteps = allQuests.map((q, idx) => ({ q, idx })).filter(({ q }) => q.chapterId === quest.chapterId);
      this.sublistEl.innerHTML = chapterSteps.map(({ q, idx }) => {
        const cls = idx < currentIndex ? "done" : idx === currentIndex ? "active" : "pending";
        const icon = idx < currentIndex ? "✓" : idx === currentIndex ? "◆" : "○";
        return `<li class="quest-subitem ${cls}"><span class="q-mark">${icon}</span><span>${q.title}</span></li>`;
      }).join("");
    }
  }

  /** Updates the live distance readout in meters toward the active quest waypoint only when changed. */
  setDistance(meters, isIndoor = false) {
    if (!this.distanceEl) return;
    const text = isIndoor ? i18n.t("hud.inHouse") : (meters == null ? i18n.pick("✓ Xong", "✓ Done") : `🧭 ${Math.round(meters)}m`);
    if (this._lastDistText === text) return;
    this._lastDistText = text;
    this.distanceEl.textContent = text;
  }

  /** Briefly shows a celebratory golden banner when a sub-quest is completed. */
  showCompletedToast(title) {
    if (!this.toastEl) return;
    this.toastEl.textContent = `${i18n.pick("✨ Hoàn thành:", "✨ Completed:")} ${title}`;
    this.toastEl.classList.add("visible");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl.classList.remove("visible"), 3200);
  }
}
