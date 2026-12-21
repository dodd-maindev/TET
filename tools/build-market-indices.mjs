import { fitVillagerLayers } from "../src/infrastructure/npc/VillagerLayers.js";
// Offline only. Run with meshoptimizer 1.3.0 available after changing the crowd GLBs.
import fs from "node:fs";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptSimplifier } from "meshoptimizer";
import { topologyKey } from "../src/infrastructure/npc/CrowdIndices.js";

await MeshoptSimplifier.ready;
const out = [0x5445, 1], seen = new Set();
for (const name of ["VillagerWoman","Neighbor","Grandpa","Grandma","Dad","Boatman","BeBi"]) {
  const data = fs.readFileSync("public/models/" + name + "Cozy.glb");
  const gltf = await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer, "");
  if (name === "VillagerWoman") fitVillagerLayers(gltf.scene);
  let before = 0, after = 0;
  gltf.scene.traverse(m => {
    if (!m.isSkinnedMesh) return;
    const g = m.geometry, key = topologyKey(g), count = g.index.count;
    const pos = g.attributes.position;
    // Keep the exact surface around layered clothes and bending joints.
    const locked = Uint8Array.from({length: pos.count}, (_, i) => Number(pos.getY(i) < 1.30));
    const [indices] = MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(g.index.array), pos.array, 3,
      g.attributes.normal.array, 3, [0.01, 0.01, 0.01], locked,
      Math.max(36, Math.floor(count * 0.08) * 3), 0.012, ["RegularizeLight"]);
    before += count; after += indices.length;
    if (seen.has(key) || !indices.length || indices.length >= count) return;
    if (pos.count > 65535 || indices.length > 65535) throw Error("Index overflow");
    seen.add(key);
    out.push(key & 65535, key >>> 16, indices.length, ...indices);
  });
  console.log(name, before / 3, after / 3);
}
fs.writeFileSync("public/models/market-indices.bin", new Uint16Array(out));
