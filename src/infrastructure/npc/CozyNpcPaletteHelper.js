import * as THREE from "three";

const MODELS = {
  bac_ca: {url:"/models/BacCaCozy.glb",scale:1.035},
  lai_buon: {url:"/models/LaiBuonCozy.glb",scale:.985},
  mom: { url: "/models/MeCozy.glb", scale: 0.94 },
  dad: { url: "/models/DadCozy.glb", scale: 1.02 },
  grandma: { url: "/models/GrandmaCozy.glb", scale: 0.86 },
  grandpa: { url: "/models/GrandpaCozy.glb", scale: 0.945 },
  boatman: { url: "/models/BoatmanCozy.glb", scale: 0.98 },
  neighbor: { url: "/models/NeighborCozy.glb", scale: 0.97 },
  bebi: { url: "/models/BeBiCozy.glb", scale: 0.72 },
  photographer: { url: "/models/PhotographerCozy.glb", scale: 0.98 },
  villager_woman: { url: "/models/VillagerWomanCozy.glb", scale: 0.92 },
  ba_sau: { url: "/models/BaSauCozy.glb", scale: 0.9 },
  chu_tu: { url: "/models/ChuTuCozy.glb", scale: 0.98 },
};

const PALETTES = {
  "d23-ongdo": { silk: 0x991b1b, edge: 0xf59e0b, cream: 0xfef3c7, linen: 0xfef3c7 },
  "d23-cotu": { silk: 0x0f766e, edge: 0x5eead4, cream: 0xf5f5f4, hat: true },
  "d23-bacnam": { silk: 0x1e40af, edge: 0x93c5fd, cream: 0x1e293b, linen: 0xf8fafc },
  "d23-chihoa": { silk: 0xd97706, edge: 0xfde68a, cream: 0xfffbeb, hat: true },
  "d23-babay": { silk: 0x7c2d12, edge: 0xfdba74, cream: 0x292524 },
  "d23-cuthem": { hair: 0xbdb5ae, wave: 0xa69d96, light: 0xe5ddd3, silk: 0x581c87, edge: 0xd8b4fe, cream: 0x1c1917 },
  "d23-colan": { silk: 0xbe185d, edge: 0xf9a8d4, cream: 0xfef2f2 },
  "d23-chuhung": { silk: 0x15803d, edge: 0x86efac, cream: 0x334155 },
  "d23-ongbinh": { silk: 0x78350f, edge: 0xfcd34d, cream: 0x27272a },
  "d23-bahanh": { silk: 0x0369a1, edge: 0x7dd3fc, cream: 0x1e293b },
  "shop-mai": { silk: 0x059669, edge: 0xa7f3d0, cream: 0xfef3c7, hat: true },
  "shop-minh": { silk: 0x4338ca, edge: 0xa5b4fc, cream: 0x1e293b },
  "shop-batu": { silk: 0x9d174d, edge: 0xfbcfe8, cream: 0x292524 },
  "shop-tuan": { silk: 0xb45309, edge: 0xfde68a, cream: 0x334155, linen: 0xfafaf9 },
  "shop-nga": { silk: 0xe11d48, edge: 0xfda4af, cream: 0xfff1f2, hat: true },
  "shop-sau": { silk: 0x166534, edge: 0x86efac, cream: 0x27272a },
};

const NON_LA_GEO = new THREE.ConeGeometry(0.275, 0.165, 18, 1, false);
const NON_LA_MAT = new THREE.MeshLambertMaterial({ color: 0xe6c584, side: THREE.DoubleSide });
const TMP_COL = new THREE.Color();

/**
 * Resolves Cozy GLB templates and applies crisp per-NPC vertex-tint outfit variations & Non La headwear.
 */
export class CozyNpcPaletteHelper {
  /** Resolves GLB path, Cozy scale, effective material role, and cloth-sim toggle for an NPC. */
  static resolveConfig(npc) {
    const key = npc?.cozyModel || npc?.role;
    const entry = MODELS[key];
    if (!entry) return null;
    const enableCloth = !npc?.cozyModel && (npc?.role === "mom" || npc?.role === "grandma");
    return { ...entry, role: key, enableCloth };
  }

  /** Applies per-NPC wardrobe palette overrides cleanly onto cloned vertex-color SkinnedMeshes. */
  static applyPalette(model, npc) {
    const pal = PALETTES[npc?.id];
    if (!pal || !model) return;
    model.traverse((mesh) => {
      if (!mesh.isSkinnedMesh) return;
      const mName = (mesh.material?.name || "").toLowerCase();
      const hex = pal[mName];
      if (typeof hex !== "number") return;
      const attr = mesh.geometry?.attributes?.color;
      if (!attr) return;
      mesh.geometry = mesh.geometry.clone();
      const cAttr = mesh.geometry.attributes.color;
      let peak = 0.01;
      for (let i = 0; i < cAttr.count; i++) peak = Math.max(peak, cAttr.getX(i) + cAttr.getY(i) + cAttr.getZ(i));
      TMP_COL.setHex(hex);
      for (let i = 0; i < cAttr.count; i++) {
        const ao = Math.min(1.05, Math.max(0.72, (cAttr.getX(i) + cAttr.getY(i) + cAttr.getZ(i)) / peak));
        cAttr.setXYZ(i, TMP_COL.r * ao, TMP_COL.g * ao, TMP_COL.b * ao);
      }
      cAttr.needsUpdate = true;
    });
    if (pal.hat) {
      const head = model.getObjectByName("head");
      if (head) {
        const hat = new THREE.Mesh(NON_LA_GEO, NON_LA_MAT);
        hat.position.set(0, 0.425, 0.01);
        head.add(hat);
      }
    }
  }
}
