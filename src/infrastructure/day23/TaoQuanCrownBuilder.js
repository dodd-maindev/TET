import * as THREE from "three";
import { MarketTextureFactory } from "./MarketTextureFactory.js";
import { FlowerBetelBuilder } from "./FlowerBetelBuilder.js";

/**
 * Builds authentic Vietnamese Tao Quan ceremonial offering sets (3 brocade crowns: 2 winged
 * Lords + 1 phoenix Lady, 3 folded robes "ao quan", and 3 pairs of upturned boots "hia").
 */
export class TaoQuanCrownBuilder {
  /** Creates a detailed mandarin or princess Kitchen God crown using silk brocade texture. */
  static createCrown(hasWings, bodyHex, goldMat) {
    const g = new THREE.Group();
    const brocade = MarketTextureFactory.getBrocadeTexture(bodyHex === 0xdc2626 ? "#b91c1c" : "#1e40af");
    const cloth = new THREE.MeshStandardMaterial({ map: brocade, roughness: 0.42 });
    const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xf59e0b, emissiveIntensity: 0.3, metalness: 0.85, roughness: 0.15 });

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.080, 0.028, 16), cloth); brim.position.y = 0.014; g.add(brim);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.070, 0.105, 16), cloth); cap.position.y = 0.075; g.add(cap);
    const crest = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), cloth); crest.position.y = 0.125; g.add(crest);

    for (const [ry, r] of [[0.028, 0.074], [0.092, 0.062]]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0055, 6, 18), goldMat); band.rotation.x = Math.PI / 2; band.position.y = ry; g.add(band);
    }
    for (const mx of [-0.032, 0, 0.032]) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(mx === 0 ? 0.018 : 0.012, 12), mirrorMat);
      m.position.set(mx, 0.064 + (mx === 0 ? 0.010 : 0), 0.068 - Math.abs(mx) * 0.25); m.rotation.y = mx * 6; g.add(m);
    }
    for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.044, 0.030), goldMat); ear.position.set(s * 0.074, 0.032, 0); g.add(ear); }

    if (hasWings) {
      const wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.quadraticCurveTo(0.06, 0.032, 0.115, 0.045); wingShape.quadraticCurveTo(0.075, -0.012, 0, -0.014);
      const bladeGeo = new THREE.ShapeGeometry(wingShape), bladeMat = goldMat.clone(); bladeMat.side = THREE.DoubleSide;
      for (const s of [-1, 1]) {
        const rib = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.066, 0.050, -0.01), new THREE.Vector3(s * 0.122, 0.075, -0.025), new THREE.Vector3(s * 0.185, 0.108, -0.012)]);
        g.add(new THREE.Mesh(new THREE.TubeGeometry(rib, 10, 0.0045, 6, false), goldMat));
        const blade = new THREE.Mesh(bladeGeo, bladeMat); blade.position.set(s * 0.072, 0.056, -0.014); blade.scale.x = s; blade.rotation.z = s * 0.22; g.add(blade);
      }
    } else {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.040, 0.006, 6, 16, Math.PI), goldMat); arc.position.set(0, 0.132, 0.008); g.add(arc);
      for (const px of [-0.030, -0.015, 0, 0.015, 0.030]) {
        const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 8, 6), mirrorMat);
        pearl.position.set(px, 0.155 + (px === 0 ? 0.018 : Math.abs(px) < 0.02 ? 0.008 : 0), 0.012); g.add(pearl);
      }
    }
    return g;
  }

  /** Builds a complete woven met tre offering tray with 3 crowns, 3 folded robes & 3 pairs of boots. */
  static createCrownSetTray(wingFlags, goldMat) {
    const trayGroup = new THREE.Group();
    const weaveTex = MarketTextureFactory.getWeaveTexture("#92400e", "#eab308", 2);
    const metMat = new THREE.MeshStandardMaterial({ map: weaveTex, bumpMap: weaveTex, bumpScale: 0.015, roughness: 0.82 });
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.032, 0.58), metMat); tray.position.y = 0.016; trayGroup.add(tray);
    const liner = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.52), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 }));
    liner.rotation.x = -Math.PI / 2; liner.position.y = 0.033; trayGroup.add(liner);

    const bootMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 });
    wingFlags.forEach((hasWings, i) => {
      const x = (i - 1) * 0.255, crown = this.createCrown(hasWings, i === 1 ? 0xdc2626 : 0x1d4ed8, goldMat);
      crown.position.set(x, 0.033, i === 1 ? -0.10 : -0.07); trayGroup.add(crown);
      const robeMat = new THREE.MeshStandardMaterial({ map: MarketTextureFactory.getBrocadeTexture(i === 1 ? "#b91c1c" : "#1e40af"), roughness: 0.45 });
      const robe = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.028, 0.14), robeMat); robe.position.set(x, 0.047, 0.105); trayGroup.add(robe);
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.160, 0.031, 0.026), goldMat); sash.position.set(x, 0.048, 0.105); trayGroup.add(sash);
      for (const s of [-0.032, 0.032]) {
        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, 0.068), bootMat); sole.position.set(x + s, 0.044, 0.215); trayGroup.add(sole);
        const toe = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.034, 6), goldMat); toe.position.set(x + s, 0.062, 0.248); toe.rotation.x = 0.35; trayGroup.add(toe);
      }
    });
    return trayGroup;
  }

  /** Preserves backwards-compatible facade delegating marigold/betel trays to FlowerBetelBuilder. */
  static createMarigoldBetelDish(quality) { return FlowerBetelBuilder.createMarigoldBetelDish(quality); }
}
