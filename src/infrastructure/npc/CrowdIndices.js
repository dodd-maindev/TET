import { BufferAttribute } from "three";

let cache;

/** Match topology rather than material names, which repeat across outfits. */
export function topologyKey(geo) {
  let key = geo.attributes.position.count;
  for (const index of geo.index.array) key = Math.imul(key ^ index, 16777619);
  for (const v of geo.attributes.position.array) key = Math.imul(key ^ Math.round(v * 100000), 16777619);
  return key >>> 0;
}

/** One optional compact index file shared by all market actors. */
export function loadCrowdIndices() {
  if (typeof window === "undefined") return null;
  return cache ??= fetch("/models/market-indices.bin").then(async res => {
    if (!res.ok) return null;
    const data = new Uint16Array(await res.arrayBuffer()), map = new Map();
    if (data[0] !== 0x5445 || data[1] !== 1) return null;
    for (let i = 2; i < data.length;) {
      const key = data[i++] + 65536 * data[i++], count = data[i++];
      if (!count || count % 3 || i + count > data.length) return null;
      map.set(key, new BufferAttribute(data.subarray(i, i + count), 1));
      i += count;
    }
    return map;
  }).catch(() => null);
}
