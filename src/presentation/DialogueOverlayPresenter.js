/**
 * Manages the Tet NPC interaction prompt pill and multi-line interactive dialogue overlay.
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
    this.nextBtn = document.getElementById("dialogue-next-button");
    this.isOpen = false;
    this.queue = [];
    this.onFinishCallback = null;
    this.speakerListeners = new Set();

    this.nextBtn?.addEventListener("click", () => this.advance());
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

  /** Displays the active dialogue entry and optional reply choice buttons. */
  renderCurrentLine() {
    const line = this.queue[0];
    if (!line) { this.close(); return; }
    this.speakerEl.textContent = line.speaker;
    this.textEl.textContent = line.text;
    this.emitSpeaker(line.speaker);
    this.choicesEl.innerHTML = "";

    if (line.choices?.length) {
      this.nextBtn.style.display = "none";
      for (const choice of line.choices) {
        const btn = document.createElement("button");
        btn.className = "dialogue-choice-btn";
        btn.textContent = `💬 ${choice.label}`;
        btn.addEventListener("click", () => {
          this.queue.shift();
          if (choice.replyText) this.queue.unshift({ speaker: choice.replySpeaker, text: choice.replyText });
          this.renderCurrentLine();
        });
        this.choicesEl.appendChild(btn);
      }
    } else {
      this.nextBtn.style.display = "inline-block";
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
