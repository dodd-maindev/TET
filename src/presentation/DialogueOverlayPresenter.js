import { setSpeechLine } from "../domain/DialogueSpeech.js";
import { i18n } from "../infrastructure/i18n/LocalizationService.js";
import { TetEntityLocaleHelper } from "../infrastructure/i18n/TetEntityLocaleHelper.js";
import { tetSfx } from "../infrastructure/audio/TetSoundEffectService.js";

/**
 * Manages the Tet NPC interaction prompt pill and live-translatable multi-line interactive dialogue overlay.
 */
export class DialogueOverlayPresenter {
  /** Binds dialogue DOM elements and keyboard/pointer advance listeners. */
  constructor() {
    this.promptEl = document.getElementById("interact-prompt");
    this.promptKeyEl = this.promptEl?.querySelector(".interact-key");
    this.promptTextEl = document.getElementById("interact-prompt-text");
    this.boxEl = document.getElementById("dialogue-box");
    this.speakerEl = document.getElementById("dialogue-speaker");
    this.textEl = document.getElementById("dialogue-text");
    this.choicesEl = document.getElementById("dialogue-choices");
    this.tapHintEl = document.getElementById("dialogue-tap-hint");
    this.isOpen = false; this.allowMovement = false; this.openedAt = 0; this.queue = [];
    this.onFinishCallback = null; this.speakerListeners = new Set();

    i18n.onChange(() => { if (this.isOpen) this.renderCurrentLine(); });
    window.addEventListener("pointerdown", (e) => {
      if (!this.isOpen || this.choicesEl.childElementCount > 0 || performance.now() - this.openedAt < 220) return;
      if (e.target.closest?.(".dialogue-choice-btn, .tet-action-bar, .tet-quick-drawer, .minimap-panel, .quest-panel, .lang-pill")) return;
      this.advance();
    });
    window.addEventListener("keydown", (e) => {
      if (!this.isOpen) return;
      if ((e.key === "Enter" || e.key === " ") && this.choicesEl.childElementCount === 0) { e.preventDefault(); this.advance(); }
    });
  }

  /** Shows or hides the lower-center interaction prompt pill with an optional key badge. */
  setPrompt(label, keyCap = "F") {
    if (!this.promptEl) return;
    const hidden = !label || this.isOpen;
    const sig = hidden ? "" : `${keyCap}|${label}`;
    if (this._lastPromptSig === sig) return;
    this._lastPromptSig = sig;
    if (hidden) { this.promptEl.classList.add("hidden"); return; }
    if (this.promptKeyEl) this.promptKeyEl.textContent = keyCap;
    this.promptTextEl.textContent = label; this.promptEl.classList.remove("hidden");
  }
  /** Opens an interactive dialogue sequence, optionally allowing live WASD/joystick movement. */
  startDialogue(lines, onFinish, opts = null) {
    if (!lines?.length) return;
    this.isOpen = true; this.allowMovement = Boolean(opts?.allowMovement);
    this.openedAt = performance.now(); this.queue = [...lines]; this.onFinishCallback = onFinish;
    this.setPrompt(null); document.body.classList.toggle("is-dialogue-open", !this.allowMovement);
    if (!this.allowMovement && document.pointerLockElement) document.exitPointerLock?.();
    this.boxEl.classList.remove("hidden"); this.renderCurrentLine();
  }
  /** Registers a listener notified with the active speaker name (or null on close). */
  onSpeakerChange(listener) { this.speakerListeners.add(listener); }
  /** Notifies all registered speaker listeners about the currently speaking character. */
  emitSpeaker(speaker) {
    setSpeechLine(speaker, this.textEl.textContent);
    for (const fn of this.speakerListeners) fn(speaker);
  }

  /** Displays the active dialogue entry (live-translated VI/EN) and optional reply choice buttons. */
  renderCurrentLine() {
    const line = this.queue[0];
    if (!line) { this.close(); return; }
    const en = i18n.isEn();
    this.speakerEl.textContent = en ? TetEntityLocaleHelper.localizeNpcName(line.speaker) : line.speaker;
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
          tetSfx.play("ui_choice");
          choice.onSelect?.(); this.queue.shift();
          if (choice.replyText) this.queue.unshift({ speaker: choice.replySpeaker, text: choice.replyText, enText: choice.enReplyText });
          this.renderCurrentLine();
        });
        this.choicesEl.appendChild(btn);
      }
    } else if (this.tapHintEl) this.tapHintEl.style.display = "block";
  }

  /** Advances to the next dialogue line or closes when complete. */
  advance() { if (this.isOpen) { tetSfx.play("ui_click"); this.queue.shift(); this.renderCurrentLine(); } }

  /** Closes the dialogue box and invokes the completion callback. */
  close() {
    this.isOpen = false; this.allowMovement = false;
    document.body.classList.remove("is-dialogue-open");
    this.boxEl.classList.add("hidden"); this.emitSpeaker(null);
    const cb = this.onFinishCallback; this.onFinishCallback = null; cb?.();
  }
}
