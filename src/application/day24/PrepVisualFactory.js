import * as T from "three";
import { Craft, ivory, blue } from "../../infrastructure/interior/CozyCraft.js";
import { place } from "./KitchenModel.js";

/** Builds the cutting board, ceramic washing basin, clearing water disc, swirl ripple, and floating husks. */
export function createBasinRig(tools) {
  const board = place(tools, new Craft().box(0xc58347, 0, 0.02, 0, 0.64, 0.04, 0.43, 0.03).build("board"), 0, 0, 0);
  const basin = place(tools, new Craft().vessel(0.265, 0.115, ivory, blue).build("basin"), 0, 0.041, 0);
  const waterMat = new T.MeshLambertMaterial({ color: 0xf3eee0, transparent: true, opacity: 0.78, depthWrite: false });
  const waterMesh = place(basin, new T.Mesh(new T.CircleGeometry(0.242, 32), waterMat), 0, 0.095, 0);
  waterMesh.rotation.x = -Math.PI / 2;
  const rippleMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const ripple = place(basin, new T.Mesh(new T.RingGeometry(0.032, 0.048, 24), rippleMat), 0, 0.098, 0);
  ripple.rotation.x = -Math.PI / 2;
  const huskGeo = new T.SphereGeometry(1, 6, 4).scale(0.014, 0.004, 0.007);
  const huskMat = new T.MeshLambertMaterial({ color: 0xd8c7a3 });
  const husks = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2, r = 0.06 + (i % 3) * 0.042;
    const h = place(basin, new T.Mesh(huskGeo, huskMat), Math.cos(a) * r, 0.099, Math.sin(a) * r);
    h.rotation.y = a + 0.6;
    h.userData = { angle: a, baseR: r };
    return h;
  });
  return { board, basin, waterMesh, waterMat, ripple, rippleMat, husks, huskMat };
}

/** Builds a whole uncut layered pork belly block split into 4 flush 3D strips, 3 seam guides, and a chef's knife. */
export function createPorkRig(tools) {
  const porkGroup = place(tools, new T.Group(), 0, 0.041, 0);
  porkGroup.visible = false;
  const pieces = [-0.105, -0.035, 0.035, 0.105].map((px, k) => {
    const c = new Craft()
      .box(0xb84c3d, 0, 0.011, 0, 0.0695, 0.022, 0.165, 0.003)
      .box(0xffe7d6, 0, 0.028, 0, 0.0695, 0.014, 0.165, 0.002)
      .box(0xc95a46, 0, 0.039, 0, 0.0695, 0.011, 0.165, 0.002)
      .box(0xf4cfa0, 0, 0.045, 0, 0.0695, 0.004, 0.165, 0.001);
    for (let p = 0; p < 5; p += 1) {
      c.oval(p % 2 ? 0x5c2f18 : 0x8a5b28, ((p * 37 + k * 13) % 10 - 5) * 0.005, 0.048, (p - 2) * 0.03, 0.003, 0.002, 0.003);
    }
    const piece = place(porkGroup, c.build(`pork-strip-${k}`), px, 0, 0);
    piece.userData.targetX = px;
    return piece;
  });
  const guideMat = new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.9, depthWrite: false });
  const guides = [-0.07, 0, 0.07].map((gx) => {
    const g = place(porkGroup, new T.Group(), gx, 0.052, 0);
    for (let d = -2; d <= 2; d += 1) {
      place(g, new T.Mesh(new T.BoxGeometry(0.0045, 0.002, 0.022), guideMat), 0, 0, d * 0.034);
    }
    return g;
  });
  const knife = place(tools, new Craft()
    .box(0xd9e1e6, 0, 0.034, -0.02, 0.008, 0.068, 0.21, 0.002)
    .box(0x8fa0aa, 0, 0.066, -0.02, 0.011, 0.007, 0.21, 0.002)
    .box(0x5c331e, 0, 0.048, 0.155, 0.026, 0.030, 0.145, 0.007)
    .box(0xd4a34b, 0, 0.048, 0.092, 0.028, 0.032, 0.016, 0.004)
    .build("chef-knife"), -0.22, 0.095, 0.02);
  knife.visible = false;
  return { porkGroup, pieces, guides, knife };
}
