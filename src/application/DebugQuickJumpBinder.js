import { debugKitchen, debugGrave } from "./DebugKitchen.js";
import { day23State } from "../domain/day23/Day23StateService.js";
import { tetClockService } from "./TetClockAndFireworkService.js";
import { DebugQuickJumpHelper } from "./DebugQuickJumpHelper.js";
import { DebugIndoorJumpHelper } from "./DebugIndoorJumpHelper.js";
import { jumpBanyan } from "./DebugBanyanJump.js";

const DEBUG_BUTTONS = [
  ["debug-skip-village-button", "⚡ [DEBUG] Vào thẳng Cổng Làng"],
  ["debug-skip-home-button", "🏠 [DEBUG] Vào thẳng Trong Nhà"],
  ["debug-skip-day23-button", "🌅 [DEBUG] Vào thẳng Sáng 23"],
  ["debug-skip-altar-button", "🍡 [DEBUG] Bày Mâm Cỗ · Cúng Táo Quân"],
  ["debug-skip-carp-button", "🐟 [DEBUG] Vào thẳng Bến Sông · Thả Cá"],
  ["debug-skip-bamboo-button", "🎍 [DEBUG] Vào thẳng Vườn Tre · Dựng Cây Nêu"],
  ["debug-skip-firework-button", "🎆 [DEBUG] Sân Đêm · Test 4 Pháo Hoa"],
  ["debug-skip-sleep23-button", "🌙 [DEBUG] Đi Ngủ Cuối Ngày 23"],
  ["debug-kitchen","[DEBUG] 24 · Bếp nhà"], ["debug-boil","[DEBUG] 24 · Canh bánh"],
  ["debug-grave","🕯️ [DEBUG] 24 · Ra thẳng Mộ (Thắp hương)"],
  ["debug-day24","[DEBUG] Sáng 24 · Ngỗng Tướng Quân"],
  ["debug-banyan-26", "[DEBUG] Gốc đa · Chuông Ngày 26"],
  ["debug-banyan-29", "[DEBUG] Gốc đa · Hoàng hôn Ngày 29"],
];

/**
 * Wires dev-only title-screen quick-jump buttons (tree-shaken out of production Vercel builds).
 */
export class DebugQuickJumpBinder {
  /** Injects the dev-only quick-jump button grid into the title screen if not yet present. */
  static mountButtons() {
    const host = document.getElementById("intro-title-screen");
    if (!host || host.querySelector(".debug-skip-grid")) return;
    const grid = document.createElement("div");
    grid.className = "debug-skip-grid";
    for (const [id, label] of DEBUG_BUTTONS) {
      const btn = document.createElement("button");
      btn.id = id; btn.type = "button"; btn.className = "debug-skip-button"; btn.textContent = label;
      grid.appendChild(btn);
    }
    host.appendChild(grid);
  }

  /** Mounts and binds click listeners for all quick-jump buttons exclusively in local dev mode. */
  static bindAll(ctx) {
    if (!import.meta.env?.DEV) return;
    this.mountButtons();
    const bind = (id, fn) => {
      document.getElementById(id)?.addEventListener("click", () => {
        if (!ctx.tryEnter()) return;
        fn(ctx);
      });
    };
    bind("debug-skip-village-button", (c) => this.jumpVillageOrHome(c, false));
    bind("debug-skip-home-button", (c) => this.jumpVillageOrHome(c, true));
    bind("debug-skip-day23-button", (c) => this.jumpDay23(c));
    bind("debug-skip-altar-button", (c) => DebugIndoorJumpHelper.jumpToAltarOffering(c));
    bind("debug-skip-carp-button", (c) => DebugQuickJumpHelper.jumpToCarpRelease(c));
    bind("debug-skip-bamboo-button", (c) => DebugQuickJumpHelper.jumpToBambooGrove(c));
    bind("debug-skip-firework-button", (c) => DebugQuickJumpHelper.jumpToFireworkTestYard(c));
    bind("debug-skip-sleep23-button", (c) => DebugIndoorJumpHelper.jumpToDay23Sleep(c));
    bind("debug-kitchen", c=>debugKitchen(c,false)); bind("debug-boil", c=>debugKitchen(c,true)); bind("debug-grave", c=>debugGrave(c));
    bind("debug-day24", c => DebugIndoorJumpHelper.jumpToDay24(c));
    for (const day of [26, 29]) bind(`debug-banyan-${day}`, (c) => jumpBanyan(c, day));
  }

  /** Jumps past intro/flyover directly to the Village Gate or inside Character Home. */
  static async jumpVillageOrHome({ application, introController, ensureVillageReady, loadingScreen, minimap, cinemaHud, tetHud, villageMusic, viewportGuard, FullscreenService }, enterHome) {
    const name = document.getElementById("player-name-input")?.value?.trim() || "ALICE";
    FullscreenService.requestFullscreen(); viewportGuard.markGameStarted(); application.setPlayerName(name);
    const title = enterHome ? "🏠 [DEBUG] Vào thẳng Trong Nhà..." : "⚡ [DEBUG] Vào thẳng Cổng Làng...";
    await loadingScreen.runTransition(title, "Bỏ qua toàn bộ Intro & Flyover", async () => {
      introController.skipIntro(); await ensureVillageReady();
      application.setAtmosphere(true); minimap.refreshBackdrop(); cinemaHud.setCinematicMode(false); tetHud.setVisible(true);
      application.playerController?.cameraRig?.setMode("third", application.playerController?.vrm?.scene);
    });
    villageMusic.start();
    if (enterHome) {
      const homePortal = application.interiorController?.portals?.find((p) => p.id === "character-home");
      if (homePortal) await application.interiorController.enterHouse(homePortal);
    }
    application.playerController?.cameraRig?.requestLock();
  }

  /** Jumps directly to Morning Day 23 waking up in the bedroom ready for breakfast & market. */
  static async jumpDay23({ application, introController, ensureVillageReady, loadingScreen, minimap, cinemaHud, tetHud, villageMusic, viewportGuard, FullscreenService }) {
    const name = document.getElementById("player-name-input")?.value?.trim() || "ALICE";
    FullscreenService.requestFullscreen(); viewportGuard.markGameStarted(); application.setPlayerName(name);
    await loadingScreen.runTransition("🌅 [DEBUG] Vào thẳng Sáng 23...", "Khởi tạo ngày 23 Tháng Chạp · Tiễn Ông Công Ông Táo", async () => {
      introController.skipIntro(); await ensureVillageReady(); day23State.activateDay23();
      application.day23Coordinator?.ensureInitialized(); application.questManager?.completeQuest("sleep-day-22");
      tetClockService.startNewDay(7 * 60 + 30, { targetMin: 12 * 60, viLabel: "Thả cá Ông Táo", enLabel: "Release Carp" });
      application.setAtmosphere(false); minimap.refreshBackdrop(); cinemaHud.setCinematicMode(false); tetHud.setVisible(true);
      application.playerController?.cameraRig?.setMode("third", application.playerController?.vrm?.scene);
    });
    villageMusic.start("/music/chapter/day_22/Tet Homecoming.mp3", null, 1800);
    const homePortal = application.interiorController?.portals?.find((p) => p.id === "character-home");
    if (homePortal) await application.interiorController.enterHouse(homePortal, true, true);
    application.playerController?.cameraRig?.requestLock();
  }
}
