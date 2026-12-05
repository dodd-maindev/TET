import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";

const CABINET_SLOTS = [
  { pos: [-5.40, 0.70, -4.08], rotY: 0.06 },
  { pos: [-5.08, 0.70, -4.18], rotY: -0.05 },
  { pos: [-4.76, 0.70, -4.14], rotY: -0.15 },
];

/**
 * Builds and dynamically refreshes up to 3 gold-and-crimson framed Day 23 portraits resting
 * beside the old family photo across the widened 4-slot bedroom cabinet.
 */
export class Day23NightstandPhotoHelper {
  /** Populates 3 Day 23 photo frames on the cabinet and syncs initial textures & visibility. */
  static build(scene, gold) {
    const matTrim = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 });
    const frames = CABINET_SLOTS.map((slot) => {
      const f = this.createFrame(slot, gold, matTrim);
      scene.add(f);
      return f;
    });
    const primary = frames[0];
    primary.userData.allFrames = frames;
    this.refresh(primary);
    return primary;
  }

  /** Re-syncs frame textures, extraFrames, and completed visibility from live day23State. */
  static refresh(primary) {
    const frames = primary?.userData?.allFrames;
    if (!frames?.length) return 0;
    const entries = this.collectPhotoEntries();
    const showStatic = Boolean(day23State.phase === "completed");
    frames.forEach((f, i) => {
      const entry = entries[i] || null;
      f.userData.hasPhoto = Boolean(entry);
      if (entry) {
        const key = entry.dataUrl || `__fallback__${entry.id || i}`;
        if (f.userData.loadedUrl !== key) {
          const tex = entry.dataUrl ? new THREE.TextureLoader().load(entry.dataUrl) : this.createFallbackTexture();
          tex.colorSpace = THREE.SRGBColorSpace;
          f.userData.picMesh.material.map = tex;
          f.userData.picMesh.material.needsUpdate = true;
          f.userData.loadedUrl = key;
        }
      }
      f.visible = Boolean(showStatic && entry);
    });
    primary.userData.extraFrames = frames.slice(1, entries.length);
    primary.userData.newCount = entries.length;
    return entries.length;
  }

  /** Collects up to 3 unique captured Day 23 photo entries (prioritizing printed keepsakes). */
  static collectPhotoEntries() {
    const list = [], seen = new Set();
    const add = (p) => { if (!p || seen.has(p.id || p.dataUrl)) return; seen.add(p.id || p.dataUrl); list.push(p); };
    for (const p of (day23State.printedPhotos || [])) add(p);
    for (const p of (day23State.photos || [])) if (list.length < 3) add(p);
    if (list.length === 0 && day23State.printedMomPhoto) {
      add({ id: "fallback", dataUrl: day23State.momPhotoDataUrl || null });
    }
    return list.slice(0, 3);
  }

  /** Creates a single 0.27x0.21m gold-and-crimson tabletop frame with easel back stand. */
  static createFrame(slot, gold, matTrim) {
    const g = new THREE.Group();
    g.position.set(...slot.pos); g.rotation.set(-0.14, slot.rotY, 0);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.21, 0.022), gold));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.185, 0.024), matTrim));
    const tex = this.createFallbackTexture(); tex.colorSpace = THREE.SRGBColorSpace;
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.172), new THREE.MeshBasicMaterial({ map: tex }));
    pic.position.z = 0.014; g.add(pic);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.018), matTrim);
    stand.position.set(0, -0.02, -0.048); stand.rotation.x = 0.42; g.add(stand);
    g.userData.picMesh = pic;
    return g;
  }

  /** Creates a warm fallback canvas texture for headless runs without captured DataURL. */
  static createFallbackTexture() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 192;
    const ctx = c.getContext("2d"); ctx.fillStyle = "#b91c1c"; ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = "#fef08a"; ctx.textAlign = "center"; ctx.font = 'bold 20px "Times New Roman", "Segoe UI", serif';
    ctx.fillText("Tết Sum Vầy", 128, 96);
    return new THREE.CanvasTexture(c);
  }
}
