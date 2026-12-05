import { i18n } from "../infrastructure/i18n/LocalizationService.js";

/**
 * Displays an interactive Polaroid keepsake card overlay after Bác Phó Nháy Tâm snaps
 * a Day 23 souvenir portrait, allowing immediate Album storage on [F], Enter, or click.
 */
export class Day23PolaroidModalPresenter {
  /** Shows the captured portrait Polaroid card and triggers onClose when dismissed. */
  static show({ dataUrl, spot, count, onClose }) {
    document.getElementById("tet-polaroid-modal")?.remove();
    const wrap = document.createElement("div");
    wrap.id = "tet-polaroid-modal";
    Object.assign(wrap.style, {
      position: "fixed", inset: "0", zIndex: "96", display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(22, 10, 6, 0.64)", backdropFilter: "blur(4px)", fontFamily: '"Times New Roman", "Segoe UI", serif',
    });

    const card = document.createElement("div");
    Object.assign(card.style, {
      background: "#fffdf5", border: "3px solid #f59e0b", borderRadius: "12px", padding: "16px 16px 18px",
      maxWidth: "430px", width: "90%", boxShadow: "0 22px 48px rgba(0,0,0,0.55)", textAlign: "center",
      transform: "rotate(-1.2deg) scale(0.94)", transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1)",
    });

    const title = i18n.pick(spot.vi, spot.en);
    const subtitle = i18n.pick(`Kỷ niệm 23 Tháng Chạp · Tấm ${count}/3`, `23rd Lunar Dec Keepsake · Photo ${count}/3`);
    const btnLabel = i18n.pick("📥 Cất vào Album Ba lô [F]", "📥 Save to Bag Album [F]");
    card.innerHTML = `
      <div style="border-radius:6px;overflow:hidden;border:1px solid #d6d3d1;background:#1c1917;">
        <img src="${dataUrl}" alt="${title}" style="width:100%;display:block;aspect-ratio:16/9;object-fit:cover;" />
      </div>
      <div style="margin:12px 0 4px;font-size:18px;font-weight:700;color:#991b1b;">📸 ${title}</div>
      <div style="margin-bottom:14px;font-size:13px;color:#78350f;">${subtitle}</div>
      <button id="polaroid-save-btn" type="button" style="cursor:pointer;background:linear-gradient(135deg,#b91c1c,#991b1b);color:#fef08a;border:1.5px solid #facc15;border-radius:999px;padding:9px 22px;font-weight:700;font-size:14px;">${btnLabel}</button>
    `;
    wrap.appendChild(card); document.body.appendChild(wrap);
    requestAnimationFrame(() => { card.style.transform = "rotate(0deg) scale(1)"; });

    const openedAt = performance.now();
    const dismiss = () => {
      window.removeEventListener("keydown", keyFn);
      wrap.remove(); onClose?.();
    };
    const keyFn = (e) => {
      if (performance.now() - openedAt < 260) return;
      const k = e.key.toLowerCase();
      if (k === "f" || k === "enter" || k === " " || k === "escape") { e.preventDefault(); dismiss(); }
    };
    document.getElementById("polaroid-save-btn")?.addEventListener("click", dismiss);
    window.addEventListener("keydown", keyFn);
  }

  /** Plays soft mechanical shutter click audio and a golden-white screen flash overlay. */
  static triggerFlashAndShutter() {
    const fl = document.createElement("div");
    Object.assign(fl.style, { position: "fixed", inset: "0", background: "#fffbeb", opacity: "0.85", pointerEvents: "none", zIndex: "99", transition: "opacity 0.45s ease" });
    document.body.appendChild(fl);
    requestAnimationFrame(() => { fl.style.opacity = "0"; });
    setTimeout(() => fl.remove(), 500);
    try {
      const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(920, c.currentTime); o.frequency.exponentialRampToValueAtTime(180, c.currentTime + 0.06);
      g.gain.setValueAtTime(0.08, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.07);
      o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.08);
    } catch (_) {}
  }
}
