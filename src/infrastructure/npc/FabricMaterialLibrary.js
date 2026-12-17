import { DataTexture, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, RepeatWrapping, RGBAFormat, Vector2 } from "three";

const TEXTURE_SIZE = 128, TWO_PI = Math.PI * 2;
const MAP_CACHE = new Map();

/** Builds mipmapped tileable DataTexture normal and roughness maps from a subtle heightfield. */
function buildFabricMaps(key, repeatCount, heightFn) {
  if (MAP_CACHE.has(key)) return MAP_CACHE.get(key);
  const h = new Float32Array(TEXTURE_SIZE * TEXTURE_SIZE);
  for (let y = 0; y < TEXTURE_SIZE; y++) for (let x = 0; x < TEXTURE_SIZE; x++) h[y * TEXTURE_SIZE + x] = heightFn(x / TEXTURE_SIZE, y / TEXTURE_SIZE);
  const nData = new Uint8Array(TEXTURE_SIZE * TEXTURE_SIZE * 4), rData = new Uint8Array(TEXTURE_SIZE * TEXTURE_SIZE * 4);
  for (let y = 0; y < TEXTURE_SIZE; y++) for (let x = 0; x < TEXTURE_SIZE; x++) {
    const i = y * TEXTURE_SIZE + x, p = i * 4;
    const hx = h[y * TEXTURE_SIZE + ((x + 1) % TEXTURE_SIZE)] - h[y * TEXTURE_SIZE + ((x + TEXTURE_SIZE - 1) % TEXTURE_SIZE)];
    const hy = h[((y + 1) % TEXTURE_SIZE) * TEXTURE_SIZE + x] - h[((y + TEXTURE_SIZE - 1) % TEXTURE_SIZE) * TEXTURE_SIZE + x];
    let nx = -hx * 0.45, ny = -hy * 0.45, nz = 1;
    const inv = 1 / Math.hypot(nx, ny, nz); nx *= inv; ny *= inv; nz *= inv;
    nData[p] = Math.round((nx * 0.5 + 0.5) * 255); nData[p + 1] = Math.round((ny * 0.5 + 0.5) * 255);
    nData[p + 2] = Math.round((nz * 0.5 + 0.5) * 255); nData[p + 3] = 255;
    const r = Math.round((0.88 + 0.12 * (1 - Math.min(1, Math.max(0, h[i] * 0.5 + 0.5)))) * 255);
    rData[p] = r; rData[p + 1] = r; rData[p + 2] = r; rData[p + 3] = 255;
  }
  const makeTex = (arr) => {
    const t = new DataTexture(arr, TEXTURE_SIZE, TEXTURE_SIZE, RGBAFormat);
    t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(repeatCount, repeatCount);
    t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4;
    t.colorSpace = LinearSRGBColorSpace; t.needsUpdate = true; return t;
  };
  const entry = { normalMap: makeTex(nData), roughnessMap: makeTex(rData) };
  MAP_CACHE.set(key, entry);
  return entry;
}

/** Synthesizes anti-aliased textile micro-detail maps and soft Fresnel cloth rim sheen. */
export class FabricMaterialLibrary {
  /** Returns cached mipmapped normal/roughness DataTextures for a weave preset. */
  static getMaps(preset) {
    if (preset === "knit") return buildFabricMaps("knit", 3, (u, v) => Math.cos(u * TWO_PI * 5 + Math.abs(((v * 8) % 2) - 1) * 0.9) * 0.7 + Math.sin(v * TWO_PI * 8) * 0.3);
    if (preset === "brocade") return buildFabricMaps("brocade", 3, (u, v) => Math.sin(u * TWO_PI * 6) * Math.sin(v * TWO_PI * 6) * 0.6 + Math.cos((u + v) * TWO_PI * 3) * Math.cos((u - v) * TWO_PI * 3) * 0.4);
    if (preset === "silk") return buildFabricMaps("silk", 4, (u, v) => Math.sin(u * TWO_PI * 8) * Math.cos(v * TWO_PI * 8) * 0.4);
    return buildFabricMaps("baba", 3, (u, v) => Math.sin(u * TWO_PI * 7) * Math.sin(v * TWO_PI * 7) * 0.7 + Math.sin(u * TWO_PI * 2 + Math.sin(v * TWO_PI * 2)) * 0.3);
  }

  /** Applies portrait diffuse fill plus anti-aliased cloth weave and soft Fresnel rim sheen. */
  static applyToMesh(mesh, role = "") {
    const mat = mesh?.material;
    if (!mat) return;
    const mName = (mat.name || "").toLowerCase(), hasUv = Boolean(mesh.geometry?.attributes?.uv);
    let sheen = 0, preset = null, roughness = mat.roughness, normScale = 0.14;
    if (mName === "cream" || mName === "linen") {
      preset = "baba"; sheen = 0.11; roughness = 0.88; normScale = 0.15;
    } else if (mName === "silk") {
      preset = role === "dad" ? "knit" : role === "grandpa" ? "brocade" : "silk";
      sheen = role === "dad" ? 0.14 : 0.11; roughness = role === "dad" ? 0.89 : role === "grandpa" ? 0.80 : 0.66;
      normScale = role === "dad" ? 0.22 : role === "grandpa" ? 0.16 : 0.08;
    } else if (mName === "edge") {
      preset = "baba"; sheen = 0.10; roughness = 0.85; normScale = 0.12;
    }
    if (preset && hasUv) {
      const maps = this.getMaps(preset);
      mat.normalMap = maps.normalMap; mat.roughnessMap = maps.roughnessMap;
      mat.normalScale = new Vector2(normScale, normScale); mat.roughness = roughness; mat.needsUpdate = true;
    } else if (preset) { mat.roughness = roughness; }
    const tag = sheen > 0 ? "cozy-fabric-" + preset : "cozy-portrait-fill";
    mat.customProgramCacheKey = () => tag;
    mat.onBeforeCompile = (shader) => {
      const sheenLine = sheen > 0
        ? `\n float clothRim = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6);\n totalEmissiveRadiance += ${sheen.toFixed(3)} * clothRim * diffuseColor.rgb;`
        : "";
      shader.fragmentShader = shader.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n totalEmissiveRadiance += 0.32 * diffuseColor.rgb;${sheenLine}`);
    };
  }
}
