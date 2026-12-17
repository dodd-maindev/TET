import { TABLE_HEIGHT } from "../../domain/TeaRoom.js";
import * as THREE from "three";
import { NameplateSpriteFactory } from "../NameplateSpriteFactory.js";
import { i18n } from "../i18n/LocalizationService.js";
import { TeaStreamEffect } from "./TeaStreamEffect.js";

/**
 * Builds the handcrafted 3D Bat Trang ceramic tea set (slatted walnut tray, lathe teapot with S-spout,
 * 4 hollow porcelain teacups on saucers with glossy amber-jade meniscus & steam) and 2 Tet gift boxes.
 */
export class TeaGiftPropsFactory {
  /** Creates and adds all tea-ceremony props to the living-room tabletop, returning interactive handles. */
  static build(scene) {
    const g = new THREE.Group();
    const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xf7f3ea, roughness: 0.15, clearcoat: 0.85, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
    const cobalt = new THREE.MeshPhysicalMaterial({ color: 0x1e3a8a, roughness: 0.2, clearcoat: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.65, roughness: 0.25 });

    this.addTeaTray(g);
    const { teapot, spoutTip, teaTag } = this.createTeapot(porcelain, cobalt, goldMat);
    teapot.position.set(0.0, TABLE_HEIGHT + 0.018, -0.67); g.add(teapot);

    const coasterMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.26, side: THREE.DoubleSide });
    const coaster = new THREE.Mesh(new THREE.RingGeometry(0.088, 0.118, 28), coasterMat);
    coaster.rotation.x = -Math.PI / 2; coaster.position.set(0.0, TABLE_HEIGHT + 0.020, -0.67); g.add(coaster);

    const steamTex = TeaStreamEffect.createSteamTexture();
    const cups = [[-0.30, -0.84], [-0.30, -0.50], [0.30, -0.84], [0.30, -0.50]].map(([cx, cz]) =>
      this.createTeacup(g, cx, cz, porcelain, cobalt, steamTex)
    );
    const streamFx = new TeaStreamEffect(g);

    const grandpaGift = this.createGiftBox(0x6b2f1a, goldMat, i18n.pick("🎁 Quà Ông", "🎁 Grandpa's Gift")); grandpaGift.position.set(-0.36, TABLE_HEIGHT + 0.08, -0.14); g.add(grandpaGift);
    const grandmaGift = this.createGiftBox(0xb91c1c, goldMat, i18n.pick("🎀 Quà Bà", "🎀 Grandma's Gift")); grandmaGift.position.set(0.36, TABLE_HEIGHT + 0.08, -0.14); g.add(grandmaGift);
    grandpaGift.userData.tag.visible = false; grandmaGift.userData.tag.visible = false;
    scene.add(g);
    return { teapot, spoutTip, teaTag, coaster, coasterMat, cups, streamFx, grandpaGift, grandmaGift };
  }

  /** Adds a slatted walnut tea tray centered on the living-room tea table. */
  static addTeaTray(parent) {
    const tray = new THREE.Group(); tray.position.set(0.0, TABLE_HEIGHT + 0.008, -0.67);
    const wood = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.58 });
    const slat = new THREE.MeshStandardMaterial({ color: 0x5c3820, roughness: 0.52 });
    tray.add(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.012, 0.56), wood));
    for (let i = -3; i <= 3; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.006, 0.045), slat); m.position.set(0, 0.008, i * 0.068); tray.add(m); }
    for (const [bx, bz, w, d] of [[0, -0.275, 0.86, 0.022], [0, 0.275, 0.86, 0.022], [-0.42, 0, 0.022, 0.57], [0.42, 0, 0.022, 0.57]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.024, d), wood); r.position.set(bx, 0.008, bz); tray.add(r); }
    parent.add(tray);
  }

  /** Builds a sculpted Bat Trang lathe teapot with cobalt floral band, S-curved spout, and exact spoutTip anchor. */
  static createTeapot(porcelain, cobalt, goldMat) {
    const teapot = new THREE.Group();
    const lathe = (pts, segs) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segs);
    teapot.add(new THREE.Mesh(lathe([[0.001, 0], [0.056, 0], [0.072, 0.016], [0.092, 0.052], [0.090, 0.095], [0.068, 0.128], [0.048, 0.142], [0.052, 0.148]], 24), porcelain));
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.005, 8, 24), cobalt); band.rotation.x = Math.PI / 2; band.position.y = 0.088; teapot.add(band);
    teapot.add(new THREE.Mesh(lathe([[0.048, 0.142], [0.042, 0.158], [0.020, 0.170], [0.001, 0.172]], 20), porcelain));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), cobalt); knob.position.y = 0.182; teapot.add(knob);
    const spoutCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.075, 0.062, 0), new THREE.Vector3(-0.115, 0.078, 0), new THREE.Vector3(-0.140, 0.118, 0), new THREE.Vector3(-0.162, 0.132, 0)]);
    teapot.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.012, 10, false), porcelain));
    const spoutTip = new THREE.Object3D(); spoutTip.position.set(-0.164, 0.131, 0); teapot.add(spoutTip);
    const handleCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.066, 0.126, 0), new THREE.Vector3(0.128, 0.122, 0), new THREE.Vector3(0.136, 0.068, 0), new THREE.Vector3(0.082, 0.036, 0)]);
    teapot.add(new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 14, 0.010, 10, false), porcelain));
    const ringGold = new THREE.Mesh(new THREE.TorusGeometry(0.049, 0.0025, 6, 20), goldMat); ringGold.rotation.x = Math.PI / 2; ringGold.position.y = 0.145; teapot.add(ringGold);
    const teaTag = NameplateSpriteFactory.create(i18n.pick("🍵 Giữ & kéo rót trà", "🍵 Hold & drag to pour"));
    teaTag.scale.set(0.50, 0.11, 1); teaTag.position.set(0, 0.27, 0); teapot.add(teaTag);
    return { teapot, spoutTip, teaTag };
  }

  /** Builds one delicate hollow porcelain teacup on a saucer with glossy amber-jade meniscus, ripple ring, and steam. */
  static createTeacup(parent, cx, cz, porcelain, cobalt, steamTex) {
    const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 20);
    const saucer = new THREE.Mesh(lathe([[0.001, 0], [0.040, 0], [0.064, 0.008], [0.068, 0.012]]), porcelain); saucer.position.set(cx, TABLE_HEIGHT + 0.018, cz); parent.add(saucer);
    const cup = new THREE.Mesh(lathe([[0.001, 0.003], [0.025, 0.003], [0.031, 0.014], [0.039, 0.038], [0.044, 0.056]]), porcelain); cup.position.set(cx, TABLE_HEIGHT + 0.020, cz); parent.add(cup);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.0022, 6, 20), cobalt); rim.rotation.x = Math.PI / 2; rim.position.set(cx, TABLE_HEIGHT + 0.076, cz); parent.add(rim);

    const liqBody = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.025, 0.044, 18), new THREE.MeshPhysicalMaterial({ color: 0x9c8228, roughness: 0.12, transparent: true, opacity: 0.68, clearcoat: 0.8 }));
    liqBody.position.set(cx, TABLE_HEIGHT + 0.024, cz); liqBody.scale.set(1, 0.01, 1); liqBody.visible = false; parent.add(liqBody);
    const meniscus = new THREE.Mesh(new THREE.CircleGeometry(0.038, 20), new THREE.MeshPhysicalMaterial({ color: 0xcab44d, roughness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.03, transparent: true, opacity: 0.82 }));
    meniscus.rotation.x = -Math.PI / 2; meniscus.position.set(cx, TABLE_HEIGHT + 0.025, cz); meniscus.visible = false; parent.add(meniscus);
    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.018, 0.026, 20), new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
    ripple.rotation.x = -Math.PI / 2; ripple.position.set(cx, TABLE_HEIGHT + 0.027, cz); ripple.visible = false; parent.add(ripple);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.068, 0.080, 22), new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(cx, TABLE_HEIGHT + 0.020, cz); ring.visible = false; parent.add(ring);

    const steams = [0, 1, 2].map(() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false })); sp.visible = false; parent.add(sp); return sp; });
    return { x: cx, z: cz, liqBody, meniscus, ripple, ring, steams, fill: 0 };
  }

  /** Creates a decorative Vietnamese Tet gift box with crossed golden ribbon, bow, and floating label. */
  static createGiftBox(bodyHex, ribbonMat, label) {
    const box = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.4 });
    box.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.21), mat));
    box.add(new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.17, 0.038), ribbonMat));
    box.add(new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.17, 0.22), ribbonMat));
    const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(0.032, 0.01, 20, 6), ribbonMat); bow.position.y = 0.095; box.add(bow);
    const tag = NameplateSpriteFactory.create(label); tag.scale.set(0.46, 0.115, 1); tag.position.set(0, 0.22, 0); box.add(tag);
    box.userData.tag = tag; return box;
  }
}
