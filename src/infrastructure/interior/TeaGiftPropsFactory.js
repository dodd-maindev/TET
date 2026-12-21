import { Craft, amber, blue, ivory, jade, rose } from "./CozyCraft.js";
import { TableSurface } from "../../application/physics/TableSurface.js";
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
    const surface = scene.getObjectByName("tea-table").userData.surface;
    g.name="tea-ceremony";
    scene.add(g);
    const tray = new Craft().box(0x59312a,0,.006,0,.86,.012,.57);
    for(let i=-3;i<=3;i++) tray.box(0x92503a,0,.015,-i*.074,.84,.008,.069);
    for(const sign of [-1,1]) {
      tray.box(amber,0,.015,sign*.274,.85,.008,.01);
      tray.box(amber,sign*.423,.015,0,.01,.008,.55);
    }
    const base=tray.build("tea-tray");
    g.add(base);
    surface.place(base,0,-.67);
    const deck=new TableSurface(base);
    const { teapot, spoutTip, teaTag } = this.createTeapot();
    g.add(teapot);
    deck.place(teapot,0,-.67);
    const coasterMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.26, side: THREE.DoubleSide });
    const coaster = new THREE.Mesh(new THREE.RingGeometry(0.088, 0.118, 28), coasterMat);
    coaster.rotation.x = -Math.PI / 2; coaster.position.set(0.0, TABLE_HEIGHT + 0.020, -0.67); g.add(coaster);

    const steamTex = TeaStreamEffect.createSteamTexture();
    const cups = [[-0.30, -0.84], [-0.30, -0.50], [0.30, -0.84], [0.30, -0.50]].map(([cx, cz]) =>
      this.createTeacup(g, cx, cz, deck, steamTex)
    );
    const streamFx = new TeaStreamEffect(g);

    const grandpaGift=this.createGiftBox(0x95452b, i18n.pick("Quà Ông", "Grandpa's Gift"));
    const grandmaGift=this.createGiftBox(rose, i18n.pick("Quà Bà", "Grandma's Gift"));
    g.add(grandpaGift,grandmaGift);
    surface.place(grandpaGift,-.30,-.154);
    surface.place(grandmaGift,.30,-.154);
    grandpaGift.userData.tag.visible = false; grandmaGift.userData.tag.visible = false;
    return { surface, deck, teapot, spoutTip, teaTag, coaster, coasterMat, cups, streamFx, grandpaGift, grandmaGift };
  }

  static createTeapot() {
    const c=new Craft()
      .lathe(ivory,[[0,0],[.056,0],[.072,.016],[.092,.052],[.09,.095],[.068,.128],[.048,.142],[.052,.148],[.042,.158],[.02,.17],[0,.172]])
      .ring(blue,.088,.09,.003).ring(amber,.145,.05,.0025).ring(jade,.021,.075,.002)
      .oval(blue,0,.182,0,.014,.014,.014)
      .line(ivory,[[-.075,.062,0],[-.115,.078,0],[-.14,.118,0],[-.162,.132,0]],.012)
      .line(ivory,[[.066,.126,0],[.128,.122,0],[.136,.068,0],[.082,.036,0]],.01);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      c.oval(blue,.09*Math.cos(a),.062,-.09*Math.sin(a),.003,.014,.007,a);
    }
    const teapot=c.build("teapot");
    const spoutTip=new THREE.Object3D();
    spoutTip.position.set(-.164,.131,0);
    teapot.add(spoutTip);
    const teaTag = NameplateSpriteFactory.create(i18n.pick("🍵 Giữ & kéo rót trà", "🍵 Hold & drag to pour"));
    teaTag.scale.set(0.50, 0.11, 1); teaTag.position.set(0, 0.27, 0); teapot.add(teaTag);
    return { teapot, spoutTip, teaTag };
  }

  /** Builds one delicate hollow porcelain teacup on a saucer with glossy amber-jade meniscus, ripple ring, and steam. */
  static createTeacup(parent, cx, cz, deck, steamTex) {
    const cup=new Craft().lathe(ivory,[[0,0],[.04,0],[.068,.009],[.067,.012],[.04,.004],[0,.004]])
      .lathe(ivory,[[0,.004],[.025,.004],[.031,.014],[.039,.038],[.044,.056],[.041,.056],[.024,.008],[0,.008]])
      .ring(blue,.056,.043,.002).ring(amber,.01,.067,.0015).build("tea-cup");
    parent.add(cup);
    deck.place(cup,cx,cz);
    const liqBody = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.025, 0.044, 18), new THREE.MeshPhysicalMaterial({ color: 0x9c8228, roughness: 0.12, transparent: true, opacity: 0.68, clearcoat: 0.8 }));
    liqBody.position.set(cx, TABLE_HEIGHT + 0.024, cz); liqBody.scale.set(1, 0.01, 1); liqBody.visible = false; parent.add(liqBody);
    const meniscus = new THREE.Mesh(new THREE.CircleGeometry(0.038, 20), new THREE.MeshPhysicalMaterial({ color: 0xcab44d, roughness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.03, transparent: true, opacity: 0.82 }));
    meniscus.rotation.x = -Math.PI / 2; meniscus.position.set(cx, TABLE_HEIGHT + 0.025, cz); meniscus.visible = false; parent.add(meniscus);
    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.018, 0.026, 20), new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
    ripple.rotation.x = -Math.PI / 2; ripple.position.set(cx, TABLE_HEIGHT + 0.027, cz); ripple.visible = false; parent.add(ripple);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.068, 0.080, 22), new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(cx, TABLE_HEIGHT + 0.020, cz); ring.visible = false; parent.add(ring);

    const steams = [0, 1, 2].map(() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false })); sp.visible = false; parent.add(sp); return sp; });
    return { cup, x: cx, z: cz, liqBody, meniscus, ripple, ring, steams, fill: 0 };
  }

  /** Creates a decorative Vietnamese Tet gift box with crossed golden ribbon, bow, and floating label. */
  static createGiftBox(color,label) {
    const c=new Craft()
      .box(color,0,.072,0,.258,.144,.20,.012)
      .box(amber,0,.128,0,.262,.01,.204,.004)
      .box(color,0,.148,0,.268,.035,.21,.009)
      .box(amber,0,.167,0,.266,.004,.032)
      .box(amber,0,.17,0,.033,.004,.207);
    for(const sign of [-1,1]){
      c.box(amber,0,.085,sign*.103,.033,.17,.006)
       .box(amber,sign*.131,.084,0,.006,.168,.032)
       .line(amber,[[0,.18,0],[sign*.049,.208,0],[sign*.064,.186,0],[0,.177,0]],.008)
       .flower(sign*.091,.166,sign*.069,.025,ivory)
       .flower(sign*.066,.166,sign*.046,.012,amber);
    }
    const box=c.oval(amber,0,.187,0,.018,.014,.016).build("tea-gift");
    const tag = NameplateSpriteFactory.create(label); tag.scale.set(0.46, 0.115, 1); tag.position.set(0, 0.31, 0); box.add(tag);
    box.userData.tag = tag; return box;
  }
}
