import { Skeleton } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { FabricMaterialLibrary } from "./FabricMaterialLibrary.js";

const SLOT_PATTERNS = { body: /_Body/i, top: /_Outfit_Top/i, bottom: /_Outfit_Bottom/i, shoes: /_Outfit_Shoes/i };
const OUTFIT_CACHE = new Map();

/** Manages modular character outfit slots (body, top, bottom, shoes) with runtime skeleton rebinding. */
export class CharacterWardrobeService {
  /** Indexes existing character SkinnedMeshes into outfit slots and caches live skeleton bones. */
  constructor(model, role = "", shadows = true) {
    this.model = model; this.role = role; this.shadows = shadows;
    this.boneMap = new Map();
    this.slots = { body: [], top: [], bottom: [], shoes: [] };
    model.traverse((obj) => {
      if (!obj.isSkinnedMesh) return;
      if (obj.skeleton) for (const bone of obj.skeleton.bones) if (!this.boneMap.has(bone.name)) this.boneMap.set(bone.name, bone);
      this.slots[this.classifyMesh(obj)].push(obj);
    });
  }

  /** Resolves outfit slot name from mesh or parent naming conventions, defaulting to "body". */
  classifyMesh(mesh) {
    const label = `${mesh.name || ""} ${mesh.parent?.name || ""}`;
    for (const [slot, regex] of Object.entries(SLOT_PATTERNS)) if (regex.test(label)) return slot;
    return "body";
  }

  /** Lists non-empty modular outfit slot names on this character. */
  getSlots() { return Object.keys(this.slots).filter((s) => this.slots[s].length > 0); }

  /** Returns all SkinnedMeshes currently equipped in the given slot. */
  getSlotMeshes(slot) { return [...(this.slots[slot] || [])]; }

  /** Toggles visibility of all meshes in one modular slot without detaching geometry. */
  setSlotVisible(slot, visible) { for (const m of this.slots[slot] || []) m.visible = visible; }

  /** Replaces an outfit slot at runtime from a loaded Object3D or GLB URL, rebinding bones cleanly. */
  async equipOutfit(slot, source) {
    if (!this.slots[slot]) throw new Error(`Unknown wardrobe slot: ${slot}`);
    let hasBones = false;
    if (typeof source !== "string") source.traverse?.((o) => { if (o.isBone) hasBones = true; });
    const asset = typeof source === "string" ? clone((await this.loadAsset(source)).scene) : (hasBones ? clone(source) : source.clone());
    const allSkinned = [];
    asset.traverse((obj) => { if (obj.isSkinnedMesh) allSkinned.push(obj); });
    const tagged = allSkinned.filter((m) => SLOT_PATTERNS[slot].test(`${m.name || ""} ${m.parent?.name || ""}`));
    const incoming = tagged.length ? tagged : allSkinned;
    if (!incoming.length) return [];
    const rebound = incoming.map((mesh) => this.rebindMesh(mesh));
    for (const oldMesh of this.slots[slot]) oldMesh.parent?.remove(oldMesh);
    for (const newMesh of rebound) this.model.add(newMesh);
    this.slots[slot] = rebound;
    return rebound;
  }

  /** Rebinds a cloned outfit SkinnedMesh onto this character's live bones and applies fabric shaders. */
  rebindMesh(mesh) {
    const srcSkel = mesh.skeleton;
    if (srcSkel) {
      const bones = srcSkel.bones.map((b) => this.boneMap.get(b.name) || b);
      mesh.bind(new Skeleton(bones, srcSkel.boneInverses.map((inv) => inv.clone())), mesh.bindMatrix.clone());
    }
    mesh.castShadow = this.shadows;
    mesh.userData.isDynamicCharacterShadow = true;
    mesh.frustumCulled = false;
    FabricMaterialLibrary.applyToMesh(mesh, this.role);
    return mesh;
  }

  /** Loads and caches a standalone outfit GLB scene graph. */
  loadAsset(url) {
    if (!OUTFIT_CACHE.has(url)) {
      OUTFIT_CACHE.set(url, new GLTFLoader().loadAsync(url).catch((err) => { OUTFIT_CACHE.delete(url); throw err; }));
    }
    return OUTFIT_CACHE.get(url);
  }
}
