import { FullscreenService } from "../infrastructure/FullscreenService.js";
import { i18n } from "../infrastructure/i18n/LocalizationService.js";

/**
 * Monitors mobile orientation and fullscreen state, automatically re-syncing WebGL viewport dimensions
 * and prompting the player to return to Landscape + Fullscreen whenever they rotate or exit fullscreen.
 */
export class MobileViewportGuard {
  /** Mounts the guard overlay on touch devices and binds orientation/fullscreen listeners. */
  constructor(application) {
    this.application = application;
    this.hasStarted = false;
    this.isMobile = FullscreenService.isTouchDevice();
    this.supportsFs = Boolean(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);

    const onViewportChange = () => {
      this.application?.handleResize();
      setTimeout(() => this.application?.handleResize(), 200);
      setTimeout(() => this.application?.handleResize(), 520);
      if (this.isMobile) this.evaluate();
    };
    window.addEventListener("orientationchange", onViewportChange);
    document.addEventListener("fullscreenchange", onViewportChange);
    document.addEventListener("webkitfullscreenchange", onViewportChange);
    window.addEventListener("resize", () => { if (this.isMobile) this.evaluate(); });

    if (!this.isMobile) return;
    this.mountOverlay();
    i18n.onChange(() => this.evaluate());
    this.evaluate();
  }

  /** Marks gameplay as started so exiting fullscreen triggers the recovery prompt cleanly. */
  markGameStarted() {
    this.hasStarted = true;
    if (this.isMobile) setTimeout(() => this.evaluate(), 300);
  }

  /** Creates the Tet-themed portrait/fullscreen recovery overlay DOM. */
  mountOverlay() {
    const el = document.createElement("div");
    el.id = "mobile-viewport-guard";
    el.className = "mobile-viewport-guard hidden";
    el.innerHTML = `
      <div class="mvg-card">
        <div id="mvg-icon" class="mvg-icon">📱↻</div>
        <h3 id="mvg-title" class="mvg-title"></h3>
        <p id="mvg-desc" class="mvg-desc"></p>
        <button type="button" id="mvg-resume-btn" class="mvg-resume-btn"></button>
      </div>
    `;
    document.body.appendChild(el);
    this.overlay = el;
    this.iconEl = document.getElementById("mvg-icon");
    this.titleEl = document.getElementById("mvg-title");
    this.descEl = document.getElementById("mvg-desc");
    this.btnEl = document.getElementById("mvg-resume-btn");
    this.btnEl.addEventListener("click", async () => {
      await FullscreenService.requestFullscreen();
      this.application?.handleResize();
      setTimeout(() => { this.application?.handleResize(); this.evaluate(); }, 220);
      setTimeout(() => this.application?.handleResize(), 520);
    });
  }

  /** Shows or hides the recovery overlay depending on portrait orientation or exited fullscreen. */
  evaluate() {
    if (!this.overlay) return;
    const isPortrait = window.innerHeight > window.innerWidth;
    const lostFullscreen = this.hasStarted && this.supportsFs && !FullscreenService.isFullscreen();
    const shouldBlock = isPortrait || lostFullscreen;
    this.overlay.classList.toggle("hidden", !shouldBlock);
    if (!shouldBlock) return;

    if (isPortrait) {
      this.iconEl.textContent = "📱↻";
      this.titleEl.textContent = i18n.pick("Vui lòng xoay ngang điện thoại", "Please Rotate Your Phone");
      this.descEl.textContent = i18n.pick(
        "Trò chơi Làng Tết 3D được tối ưu cho màn hình ngang toàn màn hình. Hãy xoay ngang máy và nhấn nút bên dưới để tiếp tục!",
        "Tet Village 3D is designed for landscape fullscreen play. Rotate your phone horizontally and tap below to resume!"
      );
      this.btnEl.textContent = i18n.pick("⛶ Xoay ngang & Mở toàn màn hình", "⛶ Landscape & Fullscreen");
    } else {
      this.iconEl.textContent = "⛶";
      this.titleEl.textContent = i18n.pick("Đã thoát chế độ toàn màn hình", "Exited Fullscreen Mode");
      this.descEl.textContent = i18n.pick(
        "Để khung hình 3D và cụm phím cảm ứng không bị lệch, hãy bật lại toàn màn hình để chơi tiếp nhé!",
        "Re-enter fullscreen so the 3D viewport and touch controls stay perfectly aligned!"
      );
      this.btnEl.textContent = i18n.pick("⛶ Quay lại Toàn màn hình", "⛶ Return to Fullscreen");
    }
  }
}
