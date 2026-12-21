// Only the fixed long-sleeved market outfit. Keep the original template for wardrobe changes.
const layers = new WeakMap();

/** Hide the undersuit beneath fitted sleeves and leave room inside the tunic at the hips. */
export function fitVillagerLayers(model) {
  model.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const name = mesh.material.name;
    if (name !== "skin" && name !== "cream") return;
    const original = mesh.geometry;
    if (!layers.has(original)) {
      const g = original.clone(), p = g.attributes.position;
      if (name === "skin") {
        const keep = [], index = g.index.array;
        const covered = i => {
          const x = Math.abs(p.getX(i)), y = p.getY(i);
          return y >= 0.76 && y < 1.26 && x < 0.60 && !(x < 0.055 && y > 1.2);
        };
        for (let i = 0; i < index.length; i += 3) {
          const a = index[i], b = index[i + 1], c = index[i + 2];
          if (!covered(a) || !covered(b) || !covered(c)) keep.push(a,b,c);
        }
        g.setIndex(keep);
      } else {
        for (let i = 0; i < p.count; i++) {
          const scale = 1 - Math.min(1, Math.max(0, (p.getY(i) - 0.65) / 0.12)) * 0.12;
          p.setX(i, p.getX(i) * scale);
          p.setZ(i, p.getZ(i) * scale);
        }
      }
      layers.set(original, g);
    }
    mesh.geometry = layers.get(original);
  });
}
