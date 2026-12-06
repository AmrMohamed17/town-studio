// Room kit (2026-12-06): restyles an existing room() scene in the textured, saturated look of the town kit (townkit.js),
// without changing the shared set builders. Opt-in: call restyleRoom(scene, palette) from a film.
//   - walls (room()'s plaster boxes) -> patterned wallpaper above a painted wood wainscot with a dado rail
//   - floor plane -> wide wooden planks (or tiles), UVs in metres
//   - furniture boxes in wood colours -> wood grain in their own colour, UVs in metres
//   - soft furnishings (pale or saturated non-wood boxes over o.fabric) -> a fine weave
//   - a warm hard sun from o.sun, shadows on
// palette o: { paper: '#hex', paper2: '#hex' (pattern ink), wains: '#hex', rail: '#hex', floor: '#hex', tiles: ['#a', '#b'] | null,
//              sun: { pos: [x, y, z], color, intensity }, sat: 1.0 (saturation boost for untextured props) }
import * as THREE from 'three';

const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const TEX = new Map();
const canvasTex = (key, w, h, draw) => { if (TEX.has(key)) return TEX.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; TEX.set(key, t); return t; };
const shade = (hex, k) => { const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + k))); return '#' + c.getHexString(); };
const speckle = (g, w, h, r, n, a = .08) => { for (let i = 0; i < n; i++) { g.fillStyle = r() < .5 ? `rgba(0,0,0,${a * r()})` : `rgba(255,255,255,${a * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } };

// 1 texture repeat = 1 m
export const RT = {
  paper: (bg, ink) => canvasTex('wp' + bg + ink, 256, 256, (g, w, h) => { const r = rng(3); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = shade(bg, -.05); for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 22, h);                       // broad stripes
    g.fillStyle = ink; for (let y = 16; y < h; y += 64) for (let x = 43, k = 0; x < w; x += 64, k++) { const yy = y + (k % 2) * 32;   // small diamonds
      g.beginPath(); g.moveTo(x, yy - 7); g.lineTo(x + 5, yy); g.lineTo(x, yy + 7); g.lineTo(x - 5, yy); g.closePath(); g.fill(); }
    speckle(g, w, h, r, 1500, .05); }),
  panel: (col) => canvasTex('pn' + col, 256, 256, (g, w, h) => { const r = rng(5); g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 128) { g.fillStyle = shade(col, -.07); g.fillRect(x + 14, 22, 100, h - 44); g.fillStyle = shade(col, .06); g.fillRect(x + 18, 26, 92, h - 52);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 14, h - 24, 100, 3); } speckle(g, w, h, r, 1200, .06); }),
  planks: (col) => canvasTex('pk' + col, 512, 512, (g, w, h) => { const r = rng(9); g.fillStyle = col; g.fillRect(0, 0, w, h); const ph = 64;
    for (let y = 0, row = 0; y < h; y += ph, row++) { const off = (row * 197) % w; for (let x = -off; x < w; x += 340) { g.fillStyle = shade(col, (r() - .5) * .1); g.fillRect(x, y, 338, ph - 3);
      for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(50,25,5,${.07 + r() * .08})`; g.lineWidth = 1; g.beginPath(); const y0 = y + 6 + r() * (ph - 14); g.moveTo(x, y0); for (let xx = x; xx < x + 338; xx += 20) g.lineTo(xx, y0 + Math.sin(xx * .03 + i) * 2); g.stroke(); } }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y + ph - 3, w, 3); } speckle(g, w, h, r, 3000, .07); }),
  tiles: (a, b) => canvasTex('tl' + a + b, 256, 256, (g, w, h) => { const r = rng(7); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64); }
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } speckle(g, w, h, r, 1500, .06); }),
  grain: (col) => canvasTex('gr' + col, 256, 256, (g, w, h) => { const r = rng(11); g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(40,20,5,${.05 + r() * .1})`; g.lineWidth = 1 + r(); g.beginPath(); const y0 = r() * h; g.moveTo(0, y0); for (let x = 0; x < w; x += 16) g.lineTo(x, y0 + Math.sin(x * .04 + i) * 3); g.stroke(); }
    speckle(g, w, h, r, 1500, .07); }),
  weave: (col) => canvasTex('wv' + col, 128, 128, (g, w, h) => { const r = rng(13); g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, y, w, 1); } for (let x = 0; x < w; x += 4) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x, 0, 1, h); } speckle(g, w, h, r, 600, .06); }),
};

// UVs in metres on a box (projection picked per face from the normal); works on BoxGeometry and RoundedBoxGeometry
function metreUV(geo, tile = 1) {
  const g = geo.clone(); const uv = g.attributes.uv, n = g.attributes.normal, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i)); const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ny >= nx && ny >= nz) uv.setXY(i, x / tile, z / tile); else if (nx >= nz) uv.setXY(i, z / tile, y / tile); else uv.setXY(i, x / tile, y / tile); }
  uv.needsUpdate = true; return g;
}
const isWood = (c) => { const h = {}; c.getHSL(h); return h.h > .03 && h.h < .14 && h.s > .2 && h.l > .12 && h.l < .55; };

export function restyleRoom(scene, o = {}) {
  const sat = o.sat ?? 1.12; const walls = []; let floor = null;
  scene.traverse((m) => {
    if (!m.isMesh || !m.material || !m.material.isMeshStandardMaterial || m.userData.rk) return;
    const geo = m.geometry, P = geo.parameters || {}, mt = m.material;
    if (geo.type === 'PlaneGeometry' && Math.abs(m.rotation.x + Math.PI / 2) < .01 && P.width > 3 && P.height > 3 && mt.map) { floor = m; return; }
    if (geo.type !== 'BoxGeometry' && geo.type !== 'RoundedBoxGeometry') return;
    const w = P.width, h = P.height, d = P.depth;
    if (h > 2.4 && Math.min(w, d) <= .21 && Math.max(w, d) > 3) { walls.push(m); return; }   // room() walls
    const c = mt.color.clone();
    if (isWood(c)) { m.geometry = metreUV(geo, .8); m.material = new THREE.MeshStandardMaterial({ map: RT.grain('#' + c.getHexString()), roughness: .7 }); m.userData.rk = 1; return; }
    if (mt.map || mt.transparent) return;
    const hsl = {}; c.getHSL(hsl);
    if (Math.max(w, h, d) > .35 && (hsl.l > .8 || hsl.s > .3)) { m.geometry = metreUV(geo, .35); m.material = new THREE.MeshStandardMaterial({ map: RT.weave('#' + c.setHSL(hsl.h, Math.min(1, hsl.s * sat), hsl.l).getHexString()), roughness: .9 }); m.userData.rk = 1; return; }
    if (sat !== 1) { mt.color.setHSL(hsl.h, Math.min(1, hsl.s * sat), hsl.l); }
  });
  // walls: wallpaper above a wainscot (1 m) with a dado rail, both just in front of the wall's inner face
  const paper = new THREE.MeshStandardMaterial({ map: RT.paper(o.paper || '#e2c79a', o.paper2 || '#b8835a'), roughness: .95 });
  const wains = new THREE.MeshStandardMaterial({ map: RT.panel(o.wains || '#5f7a5a'), roughness: .75 });
  const rail = new THREE.MeshStandardMaterial({ color: o.rail || '#f2ead8', roughness: .6 });
  for (const m of walls) { const P = m.geometry.parameters; m.geometry = metreUV(m.geometry, 1); m.material = paper; m.userData.rk = 1;
    const alongX = P.width > P.depth, len = alongX ? P.width : P.depth; const inward = alongX ? -Math.sign(m.position.z) : -Math.sign(m.position.x);
    const add = (hh, y, mat, th) => { const g = metreUV(new THREE.BoxGeometry(alongX ? len - .02 : th, hh, alongX ? th : len - .02), 1); const b = new THREE.Mesh(g, mat); b.userData.rk = 1;
      b.position.set(m.position.x + (alongX ? 0 : inward * (.1 + th / 2)), y, m.position.z + (alongX ? inward * (.1 + th / 2) : 0)); b.receiveShadow = true; scene.add(b); };
    add(1.0, .5, wains, .03); add(.06, 1.02, rail, .06); }
  if (floor) { const P = floor.geometry.parameters; const t = (o.tiles ? RT.tiles(...o.tiles) : RT.planks(o.floor || '#9a6a42')).clone(); t.needsUpdate = true; t.repeat.set(P.width / (o.tiles ? 1.2 : 2), P.height / (o.tiles ? 1.2 : 2));
    floor.material = new THREE.MeshStandardMaterial({ map: t, roughness: .7 }); floor.userData.rk = 1; }
  // a warm hard sun through the window, with shadows
  let sun = null;
  if (o.sun) { sun = new THREE.DirectionalLight(o.sun.color || '#ffd9a0', o.sun.intensity ?? 2.4); sun.position.set(...o.sun.pos); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004;
    const sc = sun.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.far = 30; scene.add(sun, sun.target); }
  scene.traverse((m) => { if (m.isMesh && !m.material?.transparent) { m.castShadow = m.castShadow || (m.geometry.parameters && (m.geometry.parameters.height || 0) < 2.4); m.receiveShadow = true; } });
  return { sun };
}

// ---------- dressing: small props that make a room feel lived in (r14's dense interiors) ----------
const box = (parent, w, h, d, mat, x, y, z, rot = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = rot; m.castShadow = true; m.receiveShadow = true; m.userData.rk = 1; parent.add(m); return m; };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
RT.rug = (a, b) => canvasTex('rg' + a + b, 256, 256, (g, w, h) => { const r = rng(17); g.fillStyle = a; g.fillRect(0, 0, w, h); g.strokeStyle = b; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 4; g.strokeRect(30, 30, w - 60, h - 60);
  g.fillStyle = b; g.beginPath(); g.moveTo(w / 2, 60); g.lineTo(w - 70, h / 2); g.lineTo(w / 2, h - 60); g.lineTo(70, h / 2); g.closePath(); g.fill(); g.fillStyle = a; g.beginPath(); g.moveTo(w / 2, 90); g.lineTo(w - 100, h / 2); g.lineTo(w / 2, h - 90); g.lineTo(100, h / 2); g.closePath(); g.fill();
  for (let i = 0; i < 4; i++) { g.fillStyle = b; g.beginPath(); g.arc([50, w - 50][i % 2], [50, h - 50][i >> 1], 8, 0, 7); g.fill(); } speckle(g, w, h, r, 2500, .08); });
RT.art = (seed) => canvasTex('art' + seed, 128, 96, (g, w, h) => { const r = rng(seed); const sky = ['#8fc4ea', '#f0b07a', '#a8d8e8', '#e8c0d8'][seed % 4]; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, sky); gr.addColorStop(1, '#f6efe0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 3; k++) { g.fillStyle = ['#6a8a5a', '#4f6e8a', '#8a6a5a'][(seed + k) % 3]; g.beginPath(); g.moveTo(0, h); const y0 = h * (.55 + k * .12); for (let x = 0; x <= w; x += 16) g.lineTo(x, y0 + Math.sin(x * .05 + seed + k) * 8 * (1 + r())); g.lineTo(w, h); g.fill(); }
  g.fillStyle = '#fff4c0'; g.beginPath(); g.arc(w * (.2 + r() * .6), h * .25, 8, 0, 7); g.fill(); });
// a framed picture on a wall (normal = the direction the picture faces)
export function picture(scene, x, y, z, rotY, w = .6, h = .45, seed = 1, frame = '#6a4a30') { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; scene.add(g);
  box(g, w + .08, h + .08, .04, std(frame), 0, 0, 0); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: RT.art(seed), roughness: .6 })); p.position.z = .025; g.add(p); return g; }
// curtains either side of a window (window centre x,y,z on a wall facing rotY), with a pelmet
export function curtains(scene, x, y, z, rotY, ww = 1.7, hh = 1.6, col = '#b8402f') { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; scene.add(g);
  const m = new THREE.MeshStandardMaterial({ map: RT.weave(col), roughness: .95 });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) box(g, .13, hh + .2, .07, m, s * (ww / 2 + .08 + k * .1), -.05, .08 + (k % 2) * .03);
  box(g, ww + .8, .2, .12, std(shade(col, -.1)), 0, hh / 2 + .12, .1); return g; }
// a bookshelf against a wall (back to the wall, facing rotY)
export function bookshelf(scene, x, z, rotY, w = 1.2, h = 1.8, wood = '#7a5634', seed = 3) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g); const r = rng(seed);
  const wm = new THREE.MeshStandardMaterial({ map: RT.grain(wood), roughness: .7 }); box(g, w, h, .05, wm, 0, h / 2, -.17); for (const s of [-1, 1]) box(g, .05, h, .36, wm, s * w / 2, h / 2, 0);
  const n = 4; for (let i = 0; i <= n; i++) box(g, w, .04, .36, wm, 0, .02 + i * (h - .04) / n, 0);
  const cols = ['#c8483f', '#3f6fb8', '#e8c65a', '#4f8a6a', '#8a4fa8', '#e8843a', '#f1efe9', '#2c3e5a'];
  for (let i = 0; i < n; i++) { let xx = -w / 2 + .05; const y0 = .04 + i * (h - .04) / n; while (xx < w / 2 - .12) { const bw = .04 + r() * .05, bh = .2 + r() * .14;
    if (r() < .12) { xx += .08; continue; } box(g, bw, bh, .24, std(cols[Math.floor(r() * cols.length)]), xx + bw / 2, y0 + bh / 2, .02); xx += bw + .005; } }
  return g; }
// a potted plant
export function plant(scene, x, z, s = 1, pot = '#c8603f') { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); const r = rng(Math.round(x * 13 + z * 7));
  box(g, .34, .34, .34, std(pot), 0, .17, 0); box(g, .38, .06, .38, std(shade(pot, -.08)), 0, .34, 0);
  for (let i = 0; i < 9; i++) { const a = r() * 6.3, d = r() * .15; const l = box(g, .16, .16, .16, std(['#4f8a4a', '#5fa05a', '#3f7a3f'][i % 3]), Math.cos(a) * d, .45 + r() * .45, Math.sin(a) * d); l.rotation.set(r(), r(), r()); }
  return g; }
// patterned rugs: thin boxes on the floor get a bordered rug texture
export function rugs(scene, b = '#f2e6c8') { scene.traverse((m) => { if (!m.isMesh || !/BoxGeometry/.test(m.geometry.type)) return; const P = m.geometry.parameters; if (P.height < .05 && P.width > 1 && P.depth > 1 && m.position.y < .06) {
  m.material = new THREE.MeshStandardMaterial({ map: RT.rug('#' + m.material.color.getHexString(), b), roughness: .95 }); m.userData.rk = 1; } }); }
