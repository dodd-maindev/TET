/** Compact already-shuffled grass without changing the shader's fade or density order. */
export class GrassRange {
  constructor(meshes) {
    this.groups = meshes.map(mesh => ({
      mesh, total: mesh.count,
      matrices: mesh.instanceMatrix.array.slice(0, mesh.count * 16),
      colors: mesh.instanceColor?.array.slice(0, mesh.count * 3)
    }));
    this.density = 1;
  }

  /** Exclude grass covered by permanent props added after the terrain was built. */
  clearFootprint(x,z,halfWidth,halfDepth){
    for(const group of this.groups){
      const {matrices}=group;
      for(let i=0;i<group.total;i++){
        if(Math.abs(matrices[i*16+12]-x)>halfWidth || Math.abs(matrices[i*16+14]-z)>halfDepth)continue;
        (group.excluded??=new Set()).add(i);
      }
    }
    this.full=undefined;
  }

  update(player, fade, overview) {
    const full = overview || !player;
    if (this.full === full && this.lastDensity === this.density && this.fade === fade &&
        (full || (this.x - player.x) ** 2 + (this.z - player.z) ** 2 < 25)) return;
    this.full = full;
    this.fade = fade;
    this.x = player?.x;
    this.z = player?.z;
    this.lastDensity = this.density;
    // Five metres of travel plus one metre for the width of a tuft.
    const range2 = (fade + 6) ** 2;
    for (const { mesh, total, matrices, colors, excluded } of this.groups) {
      const end = Math.round(total * this.density);
      let count = 0;
      for (let i = 0; i < end; i++) {
        if (excluded?.has(i)) continue;
        const offset = i * 16;
        if (!full && (matrices[offset + 12] - this.x) ** 2 + (matrices[offset + 14] - this.z) ** 2 > range2) continue;
        for (let k = 0; k < 16; k++) mesh.instanceMatrix.array[count * 16 + k] = matrices[offset + k];
        if (colors) for (let k = 0; k < 3; k++) mesh.instanceColor.array[count * 3 + k] = colors[i * 3 + k];
        count++;
      }
      mesh.count = count;
      mesh.visible = count > 0;
      if (!count) continue;
      for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
        if (!attr) continue;
        attr.clearUpdateRanges();
        attr.addUpdateRange(0, count * attr.itemSize);
        attr.needsUpdate = true;
      }
    }
  }
}
