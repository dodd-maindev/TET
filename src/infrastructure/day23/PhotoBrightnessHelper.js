/**
 * Post-processes WebGL Polaroid snapshots onto an offscreen canvas for warm, bright clarity.
 */
export class PhotoBrightnessHelper {
  /** Captures and lifts exposure/warmth on the WebGL canvas, returning a bright JPEG DataURL. */
  static captureBrightDataUrl(rendererDom, quality = 0.88) {
    try {
      const w = rendererDom.width || 1280, h = rendererDom.height || 720;
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d");
      if (!ctx || typeof ctx.drawImage !== "function") return rendererDom.toDataURL("image/jpeg", quality);
      if ("filter" in ctx) ctx.filter = "brightness(1.36) contrast(1.06) saturate(1.12)";
      ctx.drawImage(rendererDom, 0, 0, w, h);
      if ("filter" in ctx) ctx.filter = "none";
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = "rgba(255, 240, 212, 0.10)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      return c.toDataURL("image/jpeg", quality);
    } catch (_) {
      return rendererDom.toDataURL("image/jpeg", quality);
    }
  }
}
