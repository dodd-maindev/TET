import * as THREE from "three";

const CONTACT_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const CONTACT_FRAG = `
uniform float uOpacity;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5);
  float alpha = pow(smoothstep(0.5, 0.04, d), 1.65) * uOpacity;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(0.11, 0.07, 0.04, alpha);
}`;

/** Creates soft radial GLSL ambient-occlusion contact shadow discs without CanvasTexture sharing. */
export class ContactShadowFactory {
  /** Builds a subtle horizontal radial shadow disc placed right beneath characters, boats, and props. */
  static createDisc(radius = 0.4, opacity = 0.48, y = 0.016) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: opacity } },
      vertexShader: CONTACT_VERT, fragmentShader: CONTACT_FRAG,
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    mesh.renderOrder = 1;
    return mesh;
  }
}
