// Baked static models (tools/assets/bake_glb.mjs) -> THREE.Group. Feet at y=0, centred in x/z, original units.
// model(baked, { h: target height | s: scale, tint: { matName: '#hex' }, cast, receive }) -> Group (geometry shared per model)
import * as THREE from 'three';
const dec = (s, T) => { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const cache = new Map();
const build = (M) => { if (cache.has(M)) return cache.get(M);
  const parts = M.parts.map(p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(dec(p.pos, Float32Array), 3));
    if (p.nrm) g.setAttribute('normal', new THREE.BufferAttribute(dec(p.nrm, Float32Array), 3)); else g.computeVertexNormals();
    if (p.col) g.setAttribute('color', new THREE.BufferAttribute(dec(p.col, Float32Array), p.cs));
    g.setIndex(new THREE.BufferAttribute(dec(p.idx, Uint32Array), 1)); g.computeBoundingSphere(); return { p, g }; });
  cache.set(M, parts); return parts; };
export function model(M, o = {}) {
  const grp = new THREE.Group(); grp.name = M.name;
  for (const { p, g } of build(M)) {
    const col = (o.tint && (o.tint[p.name] || o.tint[p.color])) || p.color;
    const m = new THREE.MeshStandardMaterial({ color: col, roughness: Math.max(.55, p.rough), metalness: Math.min(.3, p.metal), vertexColors: !!p.col,
      transparent: p.op !== undefined, opacity: p.op ?? 1, emissive: p.emissive || '#000000', emissiveIntensity: p.emissive ? (o.glow ?? 1) : 0 });
    const mesh = new THREE.Mesh(g, m); mesh.castShadow = o.cast !== false; mesh.receiveShadow = o.receive !== false; grp.add(mesh); }
  const s = o.s ?? (o.h ? o.h / M.size[1] : 1); grp.scale.setScalar(s);
  if (o.at) grp.position.set(...o.at); if (o.yaw) grp.rotation.y = o.yaw;
  return grp;
}
