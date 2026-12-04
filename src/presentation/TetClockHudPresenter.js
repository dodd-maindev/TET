import { tetClockService } from "../application/TetClockAndFireworkService.js";
import { i18n } from "../infrastructure/i18n/LocalizationService.js";

/**
 * Renders the AI-framed Tet Clock, Cultural Checkpoint indicator, and Firework Points HUD bar
 * directly below the Minimap, plus a golden +Firework Point celebratory toast.
 */
export class TetClockHudPresenter {
  /** Mounts the clock bar inside #minimap-panel (so it scales cleanly with Minimap on PC & Mobile) and binds updates. */
  constructor() {
    this.minimapPanel = document.getElementById("minimap-panel");
    this.mountDom();
    tetClockService.onChange((snap) => this.render(snap));
    tetClockService.onBonus(({ text }) => this.showBonusToast(text));
    i18n.onChange(() => this.render(tetClockService.getSnapshot()));
    this.render(tetClockService.getSnapshot());
  }

  /** Appends the AI-framed clock bar below the minimap body and creates the bonus toast element. */
  mountDom() {
    if (!this.minimapPanel) return;
    const bar = document.createElement("div");
    bar.id = "tet-clock-bar";
    bar.className = "tet-clock-bar";
    bar.innerHTML = `
      <div class="tcb-top">
        <div class="tcb-time-wrap">
          <img class="tcb-clock-icon" src="/images/ui/icon-tet-clock.png" alt="" />
          <span id="tcb-time" class="tcb-time">19:15</span>
        </div>
        <div class="tcb-points-pill" title="Điểm Pháo Hoa">
          <img class="tcb-fw-icon" src="/images/ui/icon-firework-point.png" alt="" />
          <span id="tcb-points" class="tcb-points">0</span>
        </div>
      </div>
      <div id="tcb-checkpoint" class="tcb-checkpoint hidden"></div>
    `;
    this.minimapPanel.appendChild(bar);
    this.timeEl = document.getElementById("tcb-time");
    this.pointsEl = document.getElementById("tcb-points");
    this.cpEl = document.getElementById("tcb-checkpoint");

    const toast = document.createElement("div");
    toast.id = "firework-bonus-toast";
    toast.className = "firework-bonus-toast";
    toast.innerHTML = `<img src="/images/ui/icon-firework-point.png" alt="" /><span id="fw-toast-text"></span>`;
    document.body.appendChild(toast);
    this.toastEl = toast;
    this.toastTextEl = document.getElementById("fw-toast-text");
  }

  /** Updates clock time, Firework Points counter, and cultural checkpoint badge. */
  render(snap) {
    if (this.timeEl) this.timeEl.textContent = `${snap.periodIcon} ${snap.timeStr}`;
    if (this.pointsEl) this.pointsEl.textContent = String(snap.points);
    const questTimeEl = document.getElementById("quest-time");
    if (questTimeEl) questTimeEl.textContent = snap.timeStr;
    if (!this.cpEl) return;
    if (!snap.cpText) { this.cpEl.classList.add("hidden"); return; }
    this.cpEl.classList.remove("hidden", "ok", "urgent", "late");
    this.cpEl.classList.add(snap.cpState);
    this.cpEl.textContent = `⏳ ${snap.cpText}`;
  }

  /** Displays a warm celebratory golden banner when the player earns Firework Points. */
  showBonusToast(text) {
    if (!this.toastEl || !this.toastTextEl) return;
    this.toastTextEl.textContent = text;
    this.toastEl.classList.add("visible");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl.classList.remove("visible"), 3600);
  }
}
