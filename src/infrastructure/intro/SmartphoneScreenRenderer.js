import * as THREE from "three";

/**
 * Renders a crisp high-resolution MP3 music player UI onto a 3D smartphone CanvasTexture.
 */
export class SmartphoneScreenRenderer {
  /** Initializes the 512x1024 offscreen canvas and Three.js sRGB texture. */
  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = 512;
    this.canvas.height = 1024;
    this.ctx = this.canvas.getContext("2d");
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    this.lastRenderTime = -1;
    this.render(false, 0, 0);
  }

  /** Redraws the MP3 player interface with album art, song info, equalizer, and play state. */
  render(isPlaying, progress, elapsedSeconds) {
    if (elapsedSeconds > 0 && elapsedSeconds - this.lastRenderTime < 0.08) return;
    this.lastRenderTime = elapsedSeconds;
    const ctx = this.ctx;

    const bg = ctx.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, "#451a03"); bg.addColorStop(0.55, "#1c1917"); bg.addColorStop(1, "#09090b");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 1024);

    // Status bar & header
    ctx.fillStyle = "#fde68a"; ctx.font = "600 24px Segoe UI, sans-serif";
    ctx.textAlign = "left"; ctx.fillText("17:45", 34, 52);
    ctx.textAlign = "right"; ctx.fillText("🎧  86%", 478, 52);
    ctx.textAlign = "center"; ctx.fillStyle = "#fca5a5";
    ctx.font = "600 20px Segoe UI, sans-serif"; ctx.fillText("ĐANG PHÁT · MP3", 256, 106);

    // Album cover with warm Tet sunset motif
    const artGrad = ctx.createLinearGradient(64, 140, 448, 524);
    artGrad.addColorStop(0, "#ea580c"); artGrad.addColorStop(0.55, "#b91c1c"); artGrad.addColorStop(1, "#450a0a");
    ctx.fillStyle = artGrad; ctx.fillRect(64, 140, 384, 384);
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 4; ctx.strokeRect(64, 140, 384, 384);

    ctx.fillStyle = "rgba(253, 224, 71, 0.88)";
    ctx.beginPath(); ctx.arc(256, 294, 72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fef3c7"; ctx.font = "bold 40px Segoe UI, sans-serif";
    ctx.fillText("ĐI ĐỂ TRỞ VỀ", 256, 440);
    ctx.font = "600 22px Segoe UI, sans-serif"; ctx.fillStyle = "#fde68a";
    ctx.fillText("TẾT SUM VẦY", 256, 480);

    // Song title, artist, and animated equalizer bars
    ctx.fillStyle = "#fffbeb"; ctx.font = "bold 42px Segoe UI, sans-serif";
    ctx.fillText("Đi Để Trở Về", 256, 604);
    ctx.fillStyle = "#fca5a5"; ctx.font = "500 28px Segoe UI, sans-serif";
    ctx.fillText("Soobin Hoàng Sơn", 256, 650);

    for (let i = 0; i < 9; i += 1) {
      const h = isPlaying ? 12 + Math.abs(Math.sin(elapsedSeconds * 6 + i * 0.9)) * 34 : 8;
      ctx.fillStyle = isPlaying ? "#fbbf24" : "#57534e";
      ctx.fillRect(164 + i * 22, 720 - h, 12, h);
    }

    // Progress bar, timestamps, and playback buttons
    ctx.fillStyle = "#44403c"; ctx.fillRect(54, 760, 404, 10);
    ctx.fillStyle = "#fbbf24"; ctx.fillRect(54, 760, Math.max(8, 404 * progress), 10);
    ctx.beginPath(); ctx.arc(54 + 404 * progress, 765, 11, 0, Math.PI * 2); ctx.fill();

    const curSec = Math.floor(progress * 247);
    ctx.fillStyle = "#d6d3d1"; ctx.font = "500 22px Segoe UI, sans-serif";
    ctx.textAlign = "left"; ctx.fillText(`${Math.floor(curSec / 60)}:${String(curSec % 60).padStart(2, "0")}`, 54, 804);
    ctx.textAlign = "right"; ctx.fillText("4:07", 458, 804);

    ctx.textAlign = "center"; ctx.fillStyle = "#e7e5e4"; ctx.font = "bold 40px Segoe UI, sans-serif";
    ctx.fillText("⏮", 132, 904); ctx.fillText("⏭", 380, 904);
    ctx.fillStyle = isPlaying ? "#f59e0b" : "#dc2626";
    ctx.beginPath(); ctx.arc(256, 890, 54, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fffbeb"; ctx.font = "bold 44px Segoe UI, sans-serif";
    ctx.fillText(isPlaying ? "⏸" : "▶", isPlaying ? 256 : 261, 906);
    this.texture.needsUpdate = true;
  }
}
