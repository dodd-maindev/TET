import assert from "node:assert/strict";
import fs from "node:fs";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { CozyFamilyRig } from "../src/infrastructure/npc/CozyFamilyRig.js";

const loadRole = async (file, role, scale) => {
  const bytes = fs.readFileSync(`public/models/${file}Cozy.glb`);
  const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), "");
  const limbs = Object.fromEntries("head leftArm leftElbow rightArm rightElbow leftLeg leftKnee rightLeg rightKnee leftGrip rightGrip".split(" ").map((k) => [k, new T.Group()]));
  const group = new T.Group(); group.add(scene);
  const rig = new CozyFamilyRig(scene, limbs, false, role); scene.scale.setScalar(scale);
  return { scene, limbs, group, rig, npc: { role, group, limbs, stylizedRoot: new T.Group(), elapsed: 0, state: "busy", currentChoreAnim: "idle", seatHeight: 0.44, interiorNavigation: { boxes: [] } } };
};

const sampleSkinned = (meshes, group, filterFn, legOnly = false) => {
  group.updateMatrixWorld(true); const pts = [];
  for (const m of meshes) {
    m.skeleton?.update();
    const pos = m.geometry.attributes.position, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight;
    const legBones = legOnly && m.skeleton ? new Set(m.skeleton.bones.map((b, k) => (/^(left|right)(UpperLeg|LowerLeg)$/.test(b.name) ? k : -1)).filter((x) => x >= 0)) : null;
    for (let i = 0; i < pos.count; i++) {
      if (legBones) { let lw = 0; for (let k = 0; k < 4; k++) if (legBones.has(si.getComponent(i, k))) lw += sw.getComponent(i, k); if (lw < 0.5) continue; }
      const rx = pos.getX(i), ry = pos.getY(i), v = new T.Vector3().fromBufferAttribute(pos, i);
      if (m.isSkinnedMesh) m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld);
      if (!filterFn || filterFn(v, m, rx, ry)) pts.push(v);
    }
  }
  return pts;
};

const rigs = {};
for (const [file, role, scale] of [["Dad", "dad", 1.02], ["Grandpa", "grandpa", 0.945]]) {
  const ctx = await loadRole(file, role, scale); rigs[role] = ctx;
  const { rig, npc, limbs, group } = ctx;
  assert.deepEqual(rig.wardrobe.getSlots().sort(), ["body", "bottom", "shoes", "top"]);
  const bodyMeshes = rig.wardrobe.getSlotMeshes("body"), topMeshes = rig.wardrobe.getSlotMeshes("top"), bottomMeshes = rig.wardrobe.getSlotMeshes("bottom");
  for (const m of [...topMeshes, ...bottomMeshes]) assert.ok(!m.morphTargetDictionary, `${role} clothing free of morphs`);
  assert.ok(topMeshes.some((m) => m.geometry.attributes.uv && m.material.normalMap?.generateMipmaps && m.material.normalScale.x <= 0.25 && m.material.roughnessMap), `${role} top mipmaps/UV OK`);
  assert.ok(bottomMeshes.some((m) => m.geometry.attributes.uv && m.material.normalMap?.generateMipmaps && m.material.normalScale.x <= 0.25 && m.material.roughnessMap), `${role} bottom mipmaps/UV OK`);
  for (const m of bodyMeshes) if (m.morphTargetDictionary && ["ink", "iris", "white"].includes(m.material?.name)) {
    assert.deepEqual(m.morphTargetInfluences, [0, 0, 0, 0, 0]);
    const pos = m.geometry.attributes.position, ma = m.geometry.morphAttributes.position;
    for (const k of ["AA", "Smile", "OU", "EE"]) for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 1.40 && pos.getY(i) < 1.60) assert.ok(Math.abs(ma[m.morphTargetDictionary[k]].getY(i)) < 1e-6);
  }
  for (const seated of [false, true]) {
    npc.isSeated = seated; npc.elapsed += 0.3;
    limbs.leftLeg.rotation.x = limbs.rightLeg.rotation.x = seated ? -1.3 : 0;
    limbs.leftKnee.rotation.x = limbs.rightKnee.rotation.x = seated ? 1.3 : 0; rig.sync(npc);
    if (!seated) {
      const calf = sampleSkinned(bottomMeshes, group, (v) => v.y > 0.20 && v.y < 0.36 && v.x > 0.01);
      const diam = Math.max(...calf.map((p) => p.x)) - Math.min(...calf.map((p) => p.x));
      assert.ok(diam >= 0.155, `${role} calf diam ${diam.toFixed(3)}m < 0.155m`);
    } else {
      const lap = sampleSkinned(bottomMeshes, group, (v) => v.z > 0.16 && v.z < 0.30 && v.y > 0.35);
      const thick = Math.max(...lap.map((p) => p.y)) - Math.min(...lap.map((p) => p.y));
      assert.ok(thick <= 0.190, `${role} seated lap ${thick.toFixed(3)}m > 0.190m`);
    }
    const inTube = (v) => (!seated ? v.y > 0.16 && v.y < 0.68 : v.z > 0.14 && v.y > 0.16);
    const legCloth = sampleSkinned(bottomMeshes, group, inTube), legSkin = sampleSkinned(bodyMeshes.filter((m) => m.material?.name === "skin"), group, inTube, true);
    const pairs = [["leftUpperLeg", "leftLowerLeg"], ["leftLowerLeg", "leftFoot"], ["rightUpperLeg", "rightLowerLeg"], ["rightLowerLeg", "rightFoot"]]
      .map(([a, b]) => [ctx.scene.getObjectByName(a).getWorldPosition(new T.Vector3()), ctx.scene.getObjectByName(b).getWorldPosition(new T.Vector3())]);
    const legRad = (pt) => Math.min(...pairs.map(([a, b]) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, pt.clone().sub(a).dot(ab) / (ab.lengthSq() || 1))); return pt.distanceTo(a.clone().addScaledVector(ab, t)); }));
    const minClothR = Math.min(...legCloth.map(legRad)), maxSkinR = Math.max(...legSkin.map(legRad));
    assert.ok(maxSkinR < minClothR + 0.002, `${role} seated=${seated} leg skin r=${maxSkinR.toFixed(4)} >= cloth r=${minClothR.toFixed(4)}`);
  }
  npc.isSeated = false; let maxWalkHemPoke = -9;
  for (let i = 0; i < 45; i++) {
    const a = Math.sin((i / 45) * Math.PI * 2) * 0.58;
    limbs.leftLeg.rotation.x = a; limbs.rightLeg.rotation.x = -a;
    limbs.leftKnee.rotation.x = Math.max(0, a * 0.5); limbs.rightKnee.rotation.x = Math.max(0, -a * 0.5);
    npc.elapsed += 1 / 60; rig.sync(npc);
    const tTorso = sampleSkinned(topMeshes, group, (v, _m, rx, ry) => Math.abs(rx) < 0.22 && ry > 0.65 && ry < 0.95);
    const tFront = tTorso.filter((v) => v.z > 0.02), tBack = tTorso.filter((v) => v.z < -0.02);
    const hemFrontMinY = Math.min(...tFront.map((p) => p.y)), hemBackMinY = Math.min(...tBack.map((p) => p.y));
    for (const bp of sampleSkinned(bottomMeshes, group, (v) => v.y <= 0.82 * scale)) {
      if (bp.z > 0.04 && bp.y >= hemFrontMinY + 0.015) {
        let tz = -9; for (const tp of tFront) if (Math.hypot(tp.x - bp.x, tp.y - bp.y) < 0.04) tz = Math.max(tz, tp.z);
        if (tz > -8) maxWalkHemPoke = Math.max(maxWalkHemPoke, bp.z - tz);
      } else if (bp.z < -0.04 && bp.y >= hemBackMinY + 0.015) {
        let tz = 9; for (const tp of tBack) if (Math.hypot(tp.x - bp.x, tp.y - bp.y) < 0.04) tz = Math.min(tz, tp.z);
        if (tz < 8) maxWalkHemPoke = Math.max(maxWalkHemPoke, tz - bp.z);
      }
    }
  }
  assert.ok(maxWalkHemPoke <= 0.002, `${role} walk trouser-over-hem poke=${maxWalkHemPoke.toFixed(4)}m`);
  console.log(role, "slots/UV/anti-moire/wide-leg/sit-lap/walk-hem OK");
}

const { rig: dadRig, npc: dadNpc, group: dadGroup } = rigs.dad, swapSource = new T.Group();
for (const m of rigs.grandpa.rig.wardrobe.getSlotMeshes("top")) swapSource.add(m.clone());
const equipped = await dadRig.wardrobe.equipOutfit("top", swapSource);
assert.ok(equipped.length > 0 && equipped.every((m) => m.skeleton.bones.every((b) => dadRig.wardrobe.boneMap.get(b.name) === b)));
dadNpc.isSeated = true; dadNpc.elapsed += 0.3; dadRig.sync(dadNpc);
const swappedPts = sampleSkinned(equipped, dadGroup);
assert.ok(swappedPts.length > 100 && swappedPts.every((p) => Number.isFinite(p.x + p.y + p.z)), "swapped outfit transforms finitely");
console.log("Runtime wardrobe swap Grandpa_Outfit_Top -> Dad OK:", equipped.length, "meshes,", swappedPts.length, "verts");
