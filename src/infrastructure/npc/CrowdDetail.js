import { topologyKey } from "./CrowdIndices.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const fabric = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: T.DoubleSide });
fabric.onBeforeCompile = shader => {
  shader.fragmentShader = shader.fragmentShader.replace("#include <emissivemap_fragment>",
    "#include <emissivemap_fragment>\n totalEmissiveRadiance += 0.32 * diffuseColor.rgb;");
};

/** Keep skinning and palette, omit facial morph textures and fabric maps at a distance. */
function part(mesh, indices) {
  const geo = new T.BufferGeometry(), a = mesh.geometry.attributes;
  for (const key of ["position", "normal", "skinIndex", "skinWeight"]) geo.setAttribute(key, a[key]);
  geo.setIndex(indices?.get(topologyKey(mesh.geometry)) ?? mesh.geometry.index);
  const tint = mesh.material.color, colors = new T.BufferAttribute(new Float32Array(a.position.count * 3), 3);
  for (let i = 0; i < colors.count; i++) {
    colors.setXYZ(i, tint.r * (a.color?.getX(i) ?? 1), tint.g * (a.color?.getY(i) ?? 1), tint.b * (a.color?.getZ(i) ?? 1));
  }
  geo.setAttribute("color", colors);
  return geo;
}

/** Build once for fixed-outfit villagers. Keep accessories on the original live skeleton. */
export function createCrowdDetail(model, indices) {
  const meshes = [];
  model.traverseVisible(m => { if (m.isSkinnedMesh) meshes.push(m); });
  const base = meshes[0];
  if (meshes.length < 2 || meshes.some(m => m.skeleton.bones.length !== base.skeleton.bones.length ||
      m.skeleton.bones.some((b, i) => b !== base.skeleton.bones[i] || !m.skeleton.boneInverses[i].equals(base.skeleton.boneInverses[i])) ||
      !m.bindMatrix.equals(base.bindMatrix) || !m.matrixWorld.equals(base.matrixWorld) ||
      !m.geometry.index || !m.geometry.attributes.normal || !m.material.color || m.material.map)) return;
  const geo = mergeGeometries(meshes.map(m => part(m, indices)));
  if (!geo) return;
  const far = new T.SkinnedMesh(geo, fabric);
  far.applyMatrix4(base.matrix);
  far.bind(base.skeleton, base.bindMatrix);
  far.boundingSphere = base.boundingSphere.clone();
  far.visible = false;
  base.parent.add(far);
  return (camera, npc) => {
    const p = npc.group.position;
    const d2 = (camera.x - p.x) ** 2 + (camera.z - p.z) ** 2;
    const distant = !npc.conversationHeld && !npc.isTalkingFlag && d2 > (far.visible ? 36 : 56.25);
    if (far.visible === distant) return;
    far.visible = distant;
    for (const mesh of meshes) mesh.visible = !distant;
  };
}
