/** Caps max texture anisotropy across loaded scene materials for crisp angled ground/wood textures. */
export function applyTextureAnisotropy(scene, renderer, target) {
  const aniso = Math.min(target, renderer.capabilities?.getMaxAnisotropy?.() || 1);
  const seen = new Set();
  scene.traverse((obj) => {
    const m = obj.material;
    if (!m || seen.has(m)) return;
    seen.add(m);
    if (m.map && m.map.anisotropy !== aniso) { m.map.anisotropy = aniso; m.map.needsUpdate = true; }
  });
}
