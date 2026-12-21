const STORAGE_KEY = "tet_graphics_quality";

/** Valid selectable graphics preset modes (auto resolves dynamically to low/medium/high). */
export const GRAPHICS_MODES = ["auto", "low", "medium", "high"];

/** Returns balanced rendering parameters for a resolved quality tier and device form factor. */
export function getPresetConfig(tier, isMob = false) {
  if (tier === "low") {
    return {
      tier: "low", maxDpr: isMob ? 1.25 : 1.0, minDpr: isMob ? 1.0 : 0.85, shadows: false, shadowAutoUpdate: false,
      shadowType: "pcf", shadowSize: 1024, shadowExt: 34, viewRadius: isMob ? 52 : 66, cameraFar: isMob ? 88 : 112, glbCullScale: isMob ? 0.52 : 0.65,
      grassDensity: isMob ? 0.30 : 0.45, grassFade: isMob ? [14, 21] : [20, 32], anisotropy: 1, envMul: 0.85, postFx: false,
    };
  }
  if (tier === "high") {
    return {
      tier: "high", maxDpr: 2.0, minDpr: 1.5, shadows: true, shadowAutoUpdate: true,
      shadowType: "soft", shadowSize: 2048, shadowExt: 34, viewRadius: isMob ? 85 : 108, cameraFar: isMob ? 145 : 180, glbCullScale: 1.30,
      grassDensity: 1.0, grassFade: [48, 70], anisotropy: 8, envMul: 1.28, postFx: !isMob,
    };
  }
  return {
    tier: "medium", maxDpr: isMob ? 1.65 : 1.5, minDpr: isMob ? 1.5 : 1.0, shadows: true,
    shadowAutoUpdate: false, shadowType: "pcf", shadowSize: isMob ? 1024 : 2048,
    shadowExt: isMob ? 34 : 56, viewRadius: isMob ? 68 : 86, cameraFar: isMob ? 115 : 145, glbCullScale: isMob ? 0.78 : 1.0,
    grassDensity: isMob ? 0.55 : 1.0, grassFade: isMob ? [18, 28] : [34, 50], anisotropy: isMob ? 1 : 2, envMul: 1.0, postFx: false,
  };
}

/**
 * Persists graphics quality preferences and classifies GPU hardware for Auto mode.
 */
export class GraphicsQualityConfig {
  /** Loads persisted preset mode from localStorage (defaults to "auto"). */
  static loadSavedMode() {
    try {
      const saved = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      return GRAPHICS_MODES.includes(saved) ? saved : "auto";
    } catch {
      return "auto";
    }
  }

  /** Persists the selected graphics quality mode safely to localStorage. */
  static saveMode(mode) {
    if (!GRAPHICS_MODES.includes(mode)) return;
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, mode);
    } catch { /* silent when storage unavailable */ }
  }

  /** Returns a concise active WebGL GPU renderer name (strips ANGLE wrapper noise). */
  static getGpuRendererName(renderer) {
    try {
      const gl = renderer?.getContext?.();
      const dbg = gl?.getExtension?.("WEBGL_debug_renderer_info");
      const raw = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
      const angle = raw.match(/ANGLE\s*\([^,]+,\s*([^,(]+)/i);
      return (angle ? angle[1] : raw).replace(/Direct3D.*|vs_\d+.*|ps_\d+.*/gi, "").trim();
    } catch { return ""; }
  }

  /** Inspects WebGL renderer string and hardware threads to pick low, medium, or high. */
  static detectRecommendedTier(renderer, isTouchMobile = false) {
    if (isTouchMobile) return "medium";
    const threads = typeof navigator !== "undefined" ? (navigator.hardwareConcurrency || 8) : 8;
    const gpu = this.getGpuRendererName(renderer);
    if (/swiftshader|llvmpipe|software|microsoft basic|intel\(r\) hd|intel uhd/i.test(gpu) || threads <= 4) {
      return "low";
    }
    if (/\b(rtx|gtx\s*(10|16|20|30|40|50)|radeon rx|apple m[2-9]\s*(pro|max|ultra))\b/i.test(gpu)) {
      return "high";
    }
    return "medium";
  }
}
