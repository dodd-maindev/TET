import * as THREE from "three";

/**
 * Builds a realistic multi-part 3D Vietnamese living-room Smart TV cabinet broadcasting live VTV3 "Tet Sum Vay".
 */
export class LivingRoomTvFactory {
  /** Constructs the wooden cabinet, soundbar, TV stand, bezel, and live animated VTV3 broadcast screen. */
  static build(scene, { wood, gold }) {
    const group = new THREE.Group(); group.position.set(2.8, 0, -4.95);
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.35, metalness: 0.3 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.28, metalness: 0.72 });
    const ledGreen = new THREE.MeshBasicMaterial({ color: 0x22c55e });

    // 1. Wooden TV cabinet with twin recessed doors, brass handles, soundbar & cable box
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.56, 0.50), wood); cabinet.position.y = 0.28; group.add(cabinet);
    for (const sx of [-0.42, 0.42]) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.03), wood); door.position.set(sx, 0.28, 0.255); group.add(door);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), gold); knob.position.set(sx * 0.25, 0.28, 0.28); group.add(knob);
    }
    const soundbar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.055, 0.09), blackMat); soundbar.position.set(0, 0.59, 0.16); group.add(soundbar);
    const cableBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.18), blackMat); cableBox.position.set(-0.56, 0.585, 0.10); group.add(cableBox);
    const boxLed = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), ledGreen); boxLed.position.set(-0.46, 0.585, 0.195); group.add(boxLed);

    // 2. Sleek flat-screen TV stand, obsidian bezel frame, and live power LED
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.24), metalMat); standBase.position.set(0, 0.575, -0.02); group.add(standBase);
    const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.06), metalMat); standNeck.position.set(0, 0.67, -0.04); group.add(standNeck);
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.84, 0.055), blackMat); chassis.position.set(0, 1.15, -0.02); group.add(chassis);
    const tvLed = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), ledGreen); tvLed.position.set(0.64, 0.745, 0.01); group.add(tvLed);

    // 3. Live animated 16:9 VTV3 "Tet Sum Vay" broadcast screen canvas
    const canvas = document.createElement("canvas"); canvas.width = 640; canvas.height = 360;
    const ctx = canvas.getContext("2d");
    const screenTex = new THREE.CanvasTexture(canvas); screenTex.colorSpace = THREE.SRGBColorSpace;
    const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.77), screenMat);
    screen.position.set(0, 1.155, 0.012); screen.userData.isTvScreen = true; group.add(screen);
    const hintRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.40, 24), new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    hintRing.rotation.x = -Math.PI / 2; hintRing.position.set(0, 0.02, 0.78); hintRing.visible = false; group.add(hintRing);
    scene.add(group);

    const img = new Image(); img.src = "/images/textures/vtv3-tet-sum-vay.jpg";
    const ticker = "   VTV3 · TẾT SUM VẦY — Chào đón Xuân mới An Khang Thịnh Vượng  ★  Không khí đón Tết 22 Tháng Chạp rộn ràng trên khắp mọi miền Tổ quốc  ★  Chúc Mừng Năm Mới!   ";
    let elapsed = 0, accum = 0;

    const ctrl = {
      isOff: false,
      setHintVisible(v) { hintRing.visible = Boolean(v) && !ctrl.isOff; },
      update(dt) {
        elapsed += dt; accum += dt;
        if (hintRing.visible) hintRing.material.opacity = 0.35 + Math.sin(elapsed * 4) * 0.22;
        if (ctrl.isOff) {
          if (tvLed.material.color.getHex() !== 0xef4444) {
            tvLed.material.color.setHex(0xef4444); ctx.fillStyle = "#0b0f14"; ctx.fillRect(0, 0, 640, 360); screenTex.needsUpdate = true;
          }
          return;
        }
        if (tvLed.material.color.getHex() !== 0x22c55e) tvLed.material.color.setHex(0x22c55e);
        if (accum < 0.065) return; // Smooth ~15 FPS broadcast ticker & sparkles
        accum = 0;
        if (img.complete && img.naturalWidth > 0) ctx.drawImage(img, 0, 0, 640, 360);
        else { ctx.fillStyle = "#7f1d1d"; ctx.fillRect(0, 0, 640, 360); }

        // Blinking red "TRUC TIEP" live broadcast badge (top-left)
        ctx.fillStyle = "rgba(153, 27, 27, 0.88)"; ctx.fillRect(16, 14, 114, 24);
        if (Math.floor(elapsed * 2.2) % 2 === 0) {
          ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(28, 26, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#fef3c7"; ctx.font = 'bold 12px "Segoe UI", Arial, sans-serif'; ctx.fillText("TRỰC TIẾP", 40, 30);

        // Gentle twinkling stage bokeh sparkles
        for (let i = 0; i < 6; i += 1) {
          const sx = 95 + i * 92 + Math.sin(elapsed * 1.4 + i) * 14;
          const sy = 52 + ((i * 37) % 90) + Math.cos(elapsed * 1.8 + i) * 8;
          ctx.fillStyle = `rgba(254, 240, 138, ${0.35 + 0.45 * Math.sin(elapsed * 4 + i * 1.3)})`;
          ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
        }

        // Smooth scrolling Vietnamese Tet broadcast news ticker at bottom
        ctx.fillStyle = "rgba(127, 29, 29, 0.88)"; ctx.fillRect(0, 332, 640, 28);
        ctx.fillStyle = "#fde047"; ctx.fillRect(0, 331, 640, 2);
        ctx.fillStyle = "#fffbeb"; ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
        const offset = (elapsed * 62) % 1180;
        ctx.fillText(ticker, 640 - offset, 351);
        screenTex.needsUpdate = true;
      },
    };
    return ctrl;
  }
}
