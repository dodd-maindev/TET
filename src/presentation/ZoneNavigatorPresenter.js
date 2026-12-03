import { VillageZoneDefinition } from "../domain/VillageZoneDefinition.js";

/**
 * Renders the 3x3 village zone navigator HUD and binds user interactions.
 */
export class ZoneNavigatorPresenter {
  /**
   * Creates the presenter bound to the map application.
   * @param {import("../application/VillageMapApplication.js").VillageMapApplication} application
   */
  constructor(application) {
    this.application = application;
    this.zoneGrid = document.getElementById("zone-grid");
    this.activeZoneLabel = document.getElementById("active-zone-label");
    this.overviewButton = document.getElementById("overview-button");
    this.atmosphereButton = document.getElementById("atmosphere-toggle-button");
    this.zoneButtons = [];
  }

  /**
   * Populates the 3x3 zone grid and attaches click listeners.
   */
  initialize() {
    const zones = VillageZoneDefinition.getAllZones();
    for (const zone of zones) {
      const button = document.createElement("button");
      button.className = "zone-card";
      button.style.background = zone.color;
      button.innerHTML = `<strong>${zone.title}</strong><span>${zone.subtitle}</span>`;
      button.addEventListener("click", () => {
        this.application.focusZone(zone);
        this.setActiveButton(button, `${zone.title} · ${zone.subtitle}`);
      });
      this.zoneGrid.appendChild(button);
      this.zoneButtons.push(button);
    }

    this.overviewButton.addEventListener("click", () => {
      this.application.focusOverview();
      this.setActiveButton(this.overviewButton, "Tổng quan toàn làng");
    });

    this.atmosphereButton.addEventListener("click", () => {
      const isNight = this.application.toggleAtmosphere();
      this.atmosphereButton.textContent = isNight ? "🏮 Đêm Giao Thừa" : "☀️ Nắng Xuân";
    });
  }

  /**
   * Highlights the selected zone or overview button and updates the header subtitle.
   * @param {HTMLElement} activeElement
   * @param {string} labelText
   */
  setActiveButton(activeElement, labelText) {
    this.overviewButton.classList.toggle("active", activeElement === this.overviewButton);
    for (const btn of this.zoneButtons) {
      btn.classList.toggle("active", btn === activeElement);
    }
    this.activeZoneLabel.textContent = labelText;
  }
}
