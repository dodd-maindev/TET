import * as THREE from "three";
import { day23State } from "../../domain/day23/Day23StateService.js";

const CABINET_SLOTS = [
  { pos: [-5.40, 0.70, -4.12], rotY: 0.08 },
  { pos: [-5.04, 0.70, -4.16], rotY: -0.02 },
  { pos: [-4.68, 0.70, -4.14], rotY: -0.14 },
];

/**
 * Builds and refreshes up to 3 gold-and-crimson Day 23 portrait frames (Mom, Dad, Family Cay Neu)
 * arranged on the right side of the bedroom cabinet beside the old family photo & bedside lamp.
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

  /** Re-syncs frame textures, ordered keepsake kinds (mom/dad/family), and completed visibility. */
  static refresh(primary) {
    const frames = primary?.userData?.allFrames;
    if (!frames?.length) return 0;
    const keepsakes = this.collectOrderedKeepsakes();
    const showStatic = Boolean(day23State.phase === "completed");
    frames.forEach((f, i) => {
      const ks = keepsakes[i] || null;
      f.userData.hasPhoto = Boolean(ks);
      f.userData.kind = ks?.kind || "family";
      if (ks?.entry) {
        const key = ks.entry.dataUrl || `__fallback__${ks.kind}`;
        if (f.userData.loadedUrl !== key) {
          const tex = ks.entry.dataUrl ? new THREE.TextureLoader().load(ks.entry.dataUrl) : this.createFallbackTexture();
          tex.colorSpace = THREE.SRGBColorSpace;
          f.userData.picMesh.material.map = tex;
          f.userData.picMesh.material.needsUpdate = true;
          f.userData.loadedUrl = key;
        }
      }
      f.visible = Boolean(showStatic && ks);
    });
    primary.userData.activeFrames = frames.slice(0, keepsakes.length);
    primary.userData.extraFrames = frames.slice(1, keepsakes.length);
    primary.userData.newCount = keepsakes.length;
    return keepsakes.length;
  }

  /** Orders bedtime keepsakes cleanly: Mom (if taken), Dad (if taken), then Family Cay Neu (always). */
  static collectOrderedKeepsakes() {
    const all = [...(day23State.printedPhotos || []), ...(day23State.photos || [])];
    const find = (re) => all.find((p) => re.test(`${p?.id || ""} ${p?.vi || ""} ${p?.en || ""}`));
    const list = [];
    const momP = find(/market|mom|mẹ/i) || (day23State.printedMomPhoto ? { id: "market", dataUrl: day23State.momPhotoDataUrl } : null);
    if (momP) list.push({ kind: "mom", entry: momP });
    const dadP = find(/pond|cay-neu-dad|dad|bố/i);
    if (dadP) list.push({ kind: "dad", entry: dadP });
    const famP = find(/cay-neu-family|family beside/i) || { id: "cay-neu-family", vi: "Đại gia đình bên Cây Nêu", en: "Family beside Cay Neu", dataUrl: null };
    list.push({ kind: "family", entry: famP });
    return list.slice(0, 3);
  }

  /** Creates a single 0.27x0.21m gold-and-crimson tabletop frame with stored slot coordinates. */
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
    g.userData.slotPos = [...slot.pos];
    g.userData.slotRotY = slot.rotY;
    return g;
  }

  /** Creates a warm fallback canvas texture when captured DataURL is absent in headless tests. */
  static createFallbackTexture() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 192;
    const ctx = c.getContext("2d"); ctx.fillStyle = "#b91c1c"; ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = "#fef08a"; ctx.textAlign = "center"; ctx.font = 'bold 20px "Times New Roman", "Segoe UI", serif';
    ctx.fillText("Tết Sum Vầy", 128, 96);
    return new THREE.CanvasTexture(c);
  }
}
