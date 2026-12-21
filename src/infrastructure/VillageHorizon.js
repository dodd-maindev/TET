/** Smoothly adjusts exponential atmospheric haze and water fog uniforms without swapping Fog classes. */
export function syncHorizon(scene, _camera, limited, baseDensity = 0.0032, overviewBlend = 0) {
  const fog = scene.fog;
  if (!fog || !fog.isFogExp2) return;
  const b = limited ? Math.max(0, Math.min(1, overviewBlend)) : 1;
  fog.density = baseDensity + (baseDensity * 0.42 - baseDensity) * b;
  const waterMeshes = scene.userData?.waterMeshes;
  if (!waterMeshes) return;
  for (let i = 0; i < waterMeshes.length; i += 1) {
    const u = waterMeshes[i]?.material?.uniforms;
    if (u?.uFogDensity) u.uFogDensity.value = fog.density;
    if (u?.uFogColor) u.uFogColor.value.copy(fog.color);
  }
}
