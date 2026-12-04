import { i18n } from "../infrastructure/i18n/LocalizationService.js";

const SPEAKER_EN = { "Bà": "Grandma", "Ông": "Grandpa", "Mẹ": "Mom", "Bố": "Dad", "Ba": "Dad" };

/**
 * Manages the Tet NPC interaction prompt pill and live-translatable multi-line interactive dialogue overlay.
 */
export class DialogueOverlayPresenter {
  /** Binds dialogue DOM elements and keyboard advance listener. */
  constructor() {
    this.promptEl = document.getElementById("interact-prompt");
    this.promptTextEl = document.getElementById("interact-prompt-text");
    this.boxEl = document.getElementById("dialogue-box");
    this.speakerEl = document.getElementById("dialogue-speaker");
    this.textEl = document.getElementById("dialogue-text");
    this.choicesEl = document.getElementById("dialogue-choices");
    this.tapHintEl = document.getElementById("dialogue-tap-hint");
    this.isOpen = false;
    this.openedAt = 0;
    this.queue = [];
    this.onFinishCallback = null;
    this.speakerListeners = new Set();

    i18n.onChange(() => { if (this.isOpen) this.renderCurrentLine(); });
    window.addEventListener("pointerdown", (e) => {
      if (!this.isOpen || this.choicesEl.childElementCount > 0) return;
      if (performance.now() - this.openedAt < 220) return;
      if (e.target.closest?.(".dialogue-choice-btn, .tet-action-bar, .tet-quick-drawer, .minimap-panel, .quest-panel, .lang-pill")) return;
      this.advance();
    });
    window.addEventListener("keydown", (e) => {
      if (!this.isOpen) return;
      if ((e.key === "Enter" || e.key === " ") && this.choicesEl.childElementCount === 0) {
        e.preventDefault();
        this.advance();
      }
    });
  }

  /** Shows or hides the lower-center [F] interaction prompt pill. */
  setPrompt(label) {
    if (!this.promptEl) return;
    if (!label || this.isOpen) { this.promptEl.classList.add("hidden"); return; }
    this.promptTextEl.textContent = label;
    this.promptEl.classList.remove("hidden");
  }

  /** Opens an interactive dialogue sequence, freeing the mouse cursor if Pointer Lock is active. */
  startDialogue(lines, onFinish) {
    if (!lines?.length) return;
    this.isOpen = true;
    this.openedAt = performance.now();
    this.queue = [...lines];
    this.onFinishCallback = onFinish;
    this.setPrompt(null);
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.boxEl.classList.remove("hidden");
    this.renderCurrentLine();
  }

  /** Registers a listener notified with the active speaker name (or null on close). */
  onSpeakerChange(listener) { this.speakerListeners.add(listener); }
  /** Notifies all registered speaker listeners about the currently speaking character. */
  emitSpeaker(speaker) { for (const fn of this.speakerListeners) fn(speaker); }

  /** Displays the active dialogue entry (live-translated VI/EN) and optional reply choice buttons. */
  renderCurrentLine() {
    const line = this.queue[0];
    if (!line) { this.close(); return; }
    const en = i18n.isEn();
    this.speakerEl.textContent = en ? (SPEAKER_EN[line.speaker] || line.speaker) : line.speaker;
    this.textEl.textContent = en && line.enText ? line.enText : line.text;
    this.emitSpeaker(line.speaker);
    this.choicesEl.innerHTML = "";

    if (line.choices?.length) {
      if (this.tapHintEl) this.tapHintEl.style.display = "none";
      for (const choice of line.choices) {
        const btn = document.createElement("button");
        btn.className = "dialogue-choice-btn";
        btn.textContent = `💬 ${en && choice.enLabel ? choice.enLabel : choice.label}`;
        btn.addEventListener("click", () => {
          this.queue.shift();
          if (choice.replyText) this.queue.unshift({ speaker: choice.replySpeaker, text: choice.replyText, enText: choice.enReplyText });
          this.renderCurrentLine();
        });
        this.choicesEl.appendChild(btn);
      }
    } else {
      if (this.tapHintEl) this.tapHintEl.style.display = "block";
    }
  }

  /** Advances to the next dialogue line or closes when complete. */
  advance() {
    if (!this.isOpen) return;
    this.queue.shift();
    this.renderCurrentLine();
  }

  /** Closes the dialogue box and invokes the completion callback. */
  close() {
    this.isOpen = false;
    this.boxEl.classList.add("hidden");
    this.emitSpeaker(null);
    const cb = this.onFinishCallback;
    this.onFinishCallback = null;
    cb?.();
  }
}
