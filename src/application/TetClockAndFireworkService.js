import { i18n } from "../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../infrastructure/audio/TetSoundEffectService.js";

/**
 * Manages the live in-game Tet Clock, cultural time checkpoints, and the Firework Points currency wallet.
 */
export class TetClockAndFireworkService {
  /** Initializes Day 22 starting clock (19:15), 19:30 cultural checkpoint, and Firework Point state. */
  constructor() {
    this.minutesOfDay = 19 * 60 + 15; // 19:15 on 22nd of Lunar December
    this.secondsPerGameMinute = 3.6;  // Relaxed pacing: 15 game-min = 54 real seconds
    this.accumSec = 0;
    this.isPaused = true;
    this.points = 0;
    this.awardedIds = new Set();
    this.ownedFireworks = new Map();
    this.checkpoint = { targetMin: 19 * 60 + 30, viLabel: "Về nhà ăn cơm", enLabel: "Arrive home" };
    this.listeners = new Set();
    this.bonusListeners = new Set();
  }

  /** Subscribes to clock/points/checkpoint state updates. */
  onChange(fn) { this.listeners.add(fn); }
  /** Subscribes to celebratory +Firework Point award notifications. */
  onBonus(fn) { this.bonusListeners.add(fn); }
  /** Emits current formatted clock, checkpoint, and points snapshot to all UI subscribers. */
  emit() { const snap = this.getSnapshot(); for (const fn of this.listeners) fn(snap); }

  /** Sets whether the clock is paused (auto-paused during cutscenes, dialogues, and loading). */
  setPaused(paused) { this.isPaused = paused; }

  /** Advances the in-game clock smoothly when gameplay is active and unpaused. */
  update(dt) {
    if (this.isPaused) return;
    this.accumSec += dt;
    if (this.accumSec >= this.secondsPerGameMinute) {
      const steps = Math.floor(this.accumSec / this.secondsPerGameMinute);
      this.accumSec -= steps * this.secondsPerGameMinute;
      this.minutesOfDay = Math.min(23 * 60 + 55, this.minutesOfDay + steps);
      this.emit();
    }
  }

  /** Sets the clock forward to at least targetMin and optionally updates the active checkpoint. */
  advanceTo(targetMin, checkpoint = undefined) {
    if (targetMin > this.minutesOfDay) this.minutesOfDay = targetMin;
    if (checkpoint !== undefined) this.checkpoint = checkpoint;
    this.emit();
  }

  /** Resets the clock for a brand-new Tet day (e.g. Morning 23 at 07:30) with its cultural checkpoint. */
  startNewDay(startMin, checkpoint = null) {
    this.minutesOfDay = startMin;
    this.accumSec = 0;
    this.checkpoint = checkpoint;
    this.emit();
  }

  /** Evaluates the active cultural checkpoint; awards Firework Points if completed on or before deadline. */
  completeCheckpoint(bonusId, amount, viReason, enReason) {
    const onTime = this.checkpoint && this.minutesOfDay <= this.checkpoint.targetMin;
    this.checkpoint = null;
    if (onTime) this.awardBonus(bonusId, amount, viReason, enReason);
    else this.emit();
    return onTime;
  }

  /** Awards Firework Points once per unique bonusId and triggers a celebratory HUD notification. */
  awardBonus(bonusId, amount, viReason, enReason) {
    if (this.awardedIds.has(bonusId)) return false;
    this.awardedIds.add(bonusId);
    this.points += amount; tetSfx.play("firework_bonus");
    const text = i18n.pick(`+${amount} Điểm Pháo Hoa · ${viReason}`, `+${amount} Firework Point · ${enReason}`);
    for (const fn of this.bonusListeners) fn({ amount, text });
    this.emit();
    return true;
  }

  /** Purchases one firework item if the player has enough Firework Points. */
  buyFirework(item) {
    if (this.points < item.cost) return false;
    tetSfx.play("firework_bonus");
    this.points -= item.cost;
    this.ownedFireworks.set(item.id, (this.ownedFireworks.get(item.id) || 0) + 1);
    this.emit();
    return true;
  }

  /** Consumes one owned firework item before lighting it in the outdoor village. */
  consumeFirework(itemId) {
    const owned = this.ownedFireworks.get(itemId) || 0;
    if (owned <= 0) return false;
    this.ownedFireworks.set(itemId, owned - 1);
    this.emit();
    return true;
  }

  /** Formats minutes-of-day as HH:MM. */
  static formatTime(totalMin) {
    const h = Math.floor(totalMin / 60) % 24, m = Math.floor(totalMin % 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  /** Returns a UI-ready snapshot of time, period icon, checkpoint status, and Firework Points. */
  getSnapshot() {
    const h = Math.floor(this.minutesOfDay / 60);
    const periodIcon = h < 11 ? "☀️" : h < 17 ? "🌤️" : "🌙";
    let cpText = "", cpState = "none";
    if (this.checkpoint) {
      const rem = this.checkpoint.targetMin - this.minutesOfDay;
      const lbl = i18n.pick(this.checkpoint.viLabel, this.checkpoint.enLabel);
      cpText = i18n.pick(`Trước ${TetClockAndFireworkService.formatTime(this.checkpoint.targetMin)} · ${lbl}`, `By ${TetClockAndFireworkService.formatTime(this.checkpoint.targetMin)} · ${lbl}`);
      cpState = rem < 0 ? "late" : rem <= 3 ? "urgent" : "ok";
    }
    return { timeStr: TetClockAndFireworkService.formatTime(this.minutesOfDay), periodIcon, cpText, cpState, points: this.points };
  }
}

export const tetClockService = new TetClockAndFireworkService();
