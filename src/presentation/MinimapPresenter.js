import { VillageZoneDefinition } from "../domain/VillageZoneDefinition.js";
import { FamilyHomeDefinition } from "../domain/FamilyHomeDefinition.js";
import { MinimapRenderer } from "./MinimapRenderer.js";
import { i18n } from "../infrastructure/i18n/LocalizationService.js";
import { tetSfx } from "../infrastructure/audio/TetSoundEffectService.js";

const ZONE_EN = {
  "spring-garden": "Spring Garden · Blossoms", "village-gate": "Village Gate · Arrival", "village-shrine": "Pagoda · Shrine",
  "tet-market": "Tet Market · Shopping", "character-home": "Family Home · Center", "communal-house": "Communal House · Festival",
  "bamboo-grove": "Bamboo Grove · Nature", "carp-pond": "Carp Pond · Release Carp", "river-dock": "River Dock · Boats",
};

/**
 * Connects the interactive Minimap canvas and HUD buttons to VillageMapApplication.
 */
export class MinimapPresenter {
  /** Initializes minimap DOM bindings and data collections. */
  constructor(application) {
    this.application = application;
    this.canvas = document.getElementById("minimap-canvas");
    this.tooltip = document.getElementById("minimap-tooltip");
    this.activeLabel = document.getElementById("active-zone-label");
    this.overviewBtn = document.getElementById("overview-button");
    this.atmosphereBtn = document.getElementById("atmosphere-toggle-button");
    this.collapseBtn = document.getElementById("collapse-minimap-button");
    this.minimapBody = document.getElementById("minimap-body");
    this.renderer = new MinimapRenderer(this.canvas);
    this.zones = VillageZoneDefinition.getAllZones();
    this.homes = FamilyHomeDefinition.getAllHomes();
    this.hoveredItem = null;
    this.selectedId = null;
    this.lastRenderTime = 0;
    this._candidates = null;
    this._isMobileTouch = null;
  }

  /** Builds and caches pin hit-test descriptors for the active UI language. */
  rebuildCandidates() {
    this._candidates = [
      ...this.zones.map((z) => ({ id: z.id, title: i18n.isEn() ? (ZONE_EN[z.id] || z.title) : `${z.title} · ${z.subtitle}`, x: z.target[0], z: z.target[2], zone: z })),
      ...this.homes.map((h) => ({ id: h.id, title: i18n.isEn() ? h.id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : h.title, x: h.x, z: h.z, home: h })),
    ];
    return this._candidates;
  }

  /** Registers mouse hover, click-to-fly, atmosphere toggle, and collapse listeners. */
  initialize() {
    this.canvas.addEventListener("mousemove", (e) => this.handlePointerMove(e));
    this.canvas.addEventListener("mouseleave", () => { this.hoveredItem = null; this.tooltip.classList.add("hidden"); });
    this.canvas.addEventListener("click", (e) => { this.handlePointerMove(e); this.handleClick(); });
    this.canvas.addEventListener("touchstart", (e) => {
      if (!e.changedTouches.length) return;
      e.preventDefault(); e.stopPropagation();
      this.handlePointerMove(e.changedTouches[0]);
      this.handleClick();
    }, { passive: false });
    this.overviewBtn.addEventListener("click", () => {
      tetSfx.play("overview_whoosh"); this.application.focusOverview(); this.selectedId = null;
      this.overviewBtn.classList.add("active"); this.activeLabel.textContent = i18n.t("minimap.title");
    });
    i18n.onChange(() => { this.rebuildCandidates(); if (!this.selectedId) this.activeLabel.textContent = i18n.t("minimap.title"); });
    this.atmosphereBtn.addEventListener("click", () => {
      tetSfx.play("day_night_chime"); const isNight = this.application.toggleAtmosphere();
      this.atmosphereBtn.classList.toggle("active", isNight); this.refreshBackdrop();
    });
    this.collapseBtn.addEventListener("click", () => {
      tetSfx.play("map_rustle"); this.collapseBtn.classList.toggle("active", this.minimapBody.classList.toggle("collapsed"));
    });
  }

  /** Finds the closest zone or family home pin under the cursor (works with any CSS scale) and updates tooltip. */
  handlePointerMove(event) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const mx = ((event.clientX - rect.left) / rect.width) * this.canvas.width;
    const my = ((event.clientY - rect.top) / rect.height) * this.canvas.height;
    const candidates = this._candidates || this.rebuildCandidates();
    let hit = null, bestD = 16;
    for (const c of candidates) {
      const [px, py] = this.renderer.worldToCanvas(c.x, c.z);
      const d = Math.hypot(mx - px, my - py);
      if (d < bestD) { bestD = d; hit = { ...c, px, py }; }
    }
    this.hoveredItem = hit;
    if (hit) {
      this.tooltip.textContent = hit.title;
      this.tooltip.style.left = `${hit.px}px`;
      this.tooltip.style.top = `${hit.py}px`;
      this.tooltip.classList.remove("hidden");
    } else {
      this.tooltip.classList.add("hidden");
    }
  }

  /** Flies the 3D camera to the clicked zone or family homestead. */
  handleClick() {
    if (!this.hoveredItem) return;
    tetSfx.play("map_rustle"); this.selectedId = this.hoveredItem.id;
    this.overviewBtn.classList.remove("active");
    this.activeLabel.textContent = this.hoveredItem.title;
    if (this.hoveredItem.zone) {
      this.application.focusZone(this.hoveredItem.zone);
    } else if (this.hoveredItem.home) {
      const h = this.hoveredItem.home;
      this.application.focusZone({ target: [h.x, 1.5, h.z], cameraOffset: [h.x, 14, h.z - 18] });
    }
  }

  /** Captures and applies the real 3D orthographic aerial view as the minimap backdrop. */
  refreshBackdrop() { this.renderer.setBackdropCanvas(this.application.captureMinimapSnapshot()); }
  /** Re-renders the minimap at a smooth 20 FPS cadence (instant on hover) to save 2D canvas CPU. */
  updateCamera(cameraPos, cameraTarget, playerPose, questTarget) {
    if (this._isMobileTouch === null) this._isMobileTouch = Boolean(document.body?.classList?.contains("is-mobile-touch"));
    const now = performance.now(), minGap = this._isMobileTouch ? 100 : 50;
    if (!this.hoveredItem && now - this.lastRenderTime < minGap) return;
    this.lastRenderTime = now;
    this.renderer.render({
      zones: this.zones, homes: this.homes, hoveredId: this.hoveredItem?.id || null,
      selectedId: this.selectedId, cameraPos, cameraTarget, playerPose, questTarget,
    });
  }
}
