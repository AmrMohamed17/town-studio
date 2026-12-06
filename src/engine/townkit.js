// Town kit (2026-12-06, after the frame-by-frame study of reference r14, notes/refs/r14_frames.md): textured, saturated,
// dense town buildings in our blocky look, plus a deep-blue cloud sky with snowy mountains and cobblestone paving.
// Everything is procedural (canvas textures, boxes), so it renders the same in Remotion, on Lambda and in debug.html.
//
// makeBuilding(o) -> Group, front facing +z, origin at the front-centre on the ground.
//   o: w (frontage m), d (depth), floors, wall ('#hex'), brick (bool), roof ('gable' | 'flat' | 'dutch'), roofCol, trim, shutter,
//      shop: { awning: ['#a', '#b'], sign: 'BAKERY', signBg, signFg } | null, balcony (bool), flowers (0..1), seed
// makeStreetRow(scene, { x, z0, z1, side, seed, palette }) -> buildings packed along a street (side -1 west facing +x, +1 east facing -x)
// makeSky(scene) -> { dome, mountains, set(mode) }   makeCobbles(w, d, at) -> Mesh
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const TEX = new Map();
const canvasTex = (key, w, h, draw, rep = true) => { if (TEX.has(key)) return TEX.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; TEX.set(key, t); return t; };
const shade = (hex, k) => { const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, Math.min(1, hsl.s * (k > 0 ? .95 : 1.05)), Math.max(0, Math.min(1, hsl.l + k))); return '#' + c.getHexString(); };
const blotches = (g, w, h, r, base, n, size, amp) => { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = size * (.4 + r());
  const gr = g.createRadialGradient(x, y, 0, x, y, s); const c = shade(base, (r() - .5) * amp); gr.addColorStop(0, c + 'aa'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); } };
const speckle = (g, w, h, r, n, a = .08) => { for (let i = 0; i < n; i++) { g.fillStyle = r() < .5 ? `rgba(0,0,0,${a * r()})` : `rgba(255,255,255,${a * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } };

// ---------- textures (1 texture unit = 2 m unless noted) ----------
export const T = {
  plaster: (col) => canvasTex('pl' + col, 256, 256, (g, w, h) => { const r = rng(7); g.fillStyle = col; g.fillRect(0, 0, w, h); blotches(g, w, h, r, col, 60, 40, .07); speckle(g, w, h, r, 2500, .1);
    for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(80,60,40,.10)'; g.lineWidth = 1; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - .5) * 18; y += r() * 14; g.lineTo(x, y); } g.stroke(); } }),
  brick: (col) => canvasTex('br' + col, 256, 256, (g, w, h) => { const r = rng(11); g.fillStyle = shade(col, .18); g.fillRect(0, 0, w, h); const bh = 16, bw = 42;
    for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < w; x += bw) { g.fillStyle = shade(col, (r() - .5) * .12); g.fillRect(x + 2, y + 2, bw - 4, bh - 4); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 2, y + 2, bw - 4, 3); } speckle(g, w, h, r, 1800, .1); }),
  stone: (col) => canvasTex('st' + col, 256, 256, (g, w, h) => { const r = rng(13); g.fillStyle = shade(col, -.12); g.fillRect(0, 0, w, h); const bh = 64;
    for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = -(row % 2) * 64; x < w; x += 128) { g.fillStyle = shade(col, (r() - .5) * .1); g.fillRect(x + 3, y + 3, 122, bh - 6); blotches(g, w, h, r, col, 2, 30, .05); } speckle(g, w, h, r, 2000, .12); }),
  roof: (col) => canvasTex('rf' + col, 256, 256, (g, w, h) => { const r = rng(17); g.fillStyle = shade(col, -.2); g.fillRect(0, 0, w, h); const th = 21, tw = 32;
    for (let y = 0, row = 0; y < h + th; y += th, row++) for (let x = -(row % 2) * tw / 2; x < w + tw; x += tw) { const c = shade(col, (r() - .5) * .12); const gr = g.createLinearGradient(0, y, 0, y + th); gr.addColorStop(0, shade(c, -.12)); gr.addColorStop(.7, c); gr.addColorStop(1, shade(c, .08));
      g.fillStyle = gr; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + tw - 1, y); g.lineTo(x + tw - 1, y + th - 5); g.quadraticCurveTo(x + tw / 2, y + th + 3, x + 1, y + th - 5); g.closePath(); g.fill(); } speckle(g, w, h, r, 1200, .1); }),
  wood: (col) => canvasTex('wd' + col, 256, 256, (g, w, h) => { const r = rng(19); g.fillStyle = col; g.fillRect(0, 0, w, h); const pw = 32;
    for (let x = 0; x < w; x += pw) { g.fillStyle = shade(col, (r() - .5) * .1); g.fillRect(x, 0, pw - 2, h); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + pw - 2, 0, 2, h);
      for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(40,20,5,${.08 + r() * .1})`; g.lineWidth = 1; g.beginPath(); const x0 = x + 3 + r() * (pw - 8); g.moveTo(x0, 0); for (let y = 0; y < h; y += 16) g.lineTo(x0 + Math.sin(y * .05 + i) * 2, y); g.stroke(); } } }),
  cobble: () => canvasTex('cobble', 512, 512, (g, w, h) => { const r = rng(23); g.fillStyle = '#6f6458'; g.fillRect(0, 0, w, h); const s = 30;
    for (let y = 0, row = 0; y < h + s; y += s * .86, row++) for (let x = -(row % 2) * s / 2; x < w + s; x += s) { const cx = x + (r() - .5) * 5, cy = y + (r() - .5) * 5, rx = s * (.42 + r() * .06), ry = s * (.36 + r() * .06);
      const base = ['#b8a58a', '#a89a86', '#c2b096', '#9c8f7e', '#b39a7a'][Math.floor(r() * 5)]; const gr = g.createRadialGradient(cx - rx * .3, cy - ry * .4, 1, cx, cy, rx * 1.1); gr.addColorStop(0, shade(base, .1)); gr.addColorStop(1, shade(base, -.12));
      g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rx, ry, r() * .5, 0, 7); g.fill(); } speckle(g, w, h, r, 4000, .1); }),
  glass: () => canvasTex('glass', 64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9ec4dc'); gr.addColorStop(.45, '#3d5f7a'); gr.addColorStop(.55, '#6f98b4'); gr.addColorStop(1, '#233a4e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(w * .15, 0); g.lineTo(w * .4, 0); g.lineTo(w * .05, h * .5); g.lineTo(0, h * .45); g.closePath(); g.fill(); }, false),
  shop: () => canvasTex('shopglass', 128, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5f87a3'); gr.addColorStop(1, '#2a3f52'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(5);
    for (let i = 0; i < 9; i++) { g.fillStyle = ['#e8c65a', '#d8483f', '#f1efe9', '#6ab0d8', '#e8843a'][i % 5]; g.fillRect(8 + i * 13, h * .55 + r() * 6, 9, h * .3); } g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(w * .1, 0, w * .12, h); }, false),
  awning: (a, b) => canvasTex('aw' + a + b, 256, 128, (g, w, h) => { const n = 8, sw = w / n; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * sw, 0, sw, h); }
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.15)'); gr.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, false),
  sign: (txt, bg, fg) => canvasTex('sg' + txt + bg + fg, 512, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = shade(bg, -.18); g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = fg; g.font = 'bold 70px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); }, false),
};
const M = new Map();
const matOf = (key, make) => { if (!M.has(key)) M.set(key, make()); return M.get(key); };
const std = (o) => new THREE.MeshStandardMaterial({ roughness: .85, ...o });
const texMat = (kind, col, extra = {}) => matOf(kind + col, () => std({ map: T[kind](col), ...extra }));
const solid = (col, extra = {}) => matOf('s' + col + JSON.stringify(extra), () => std({ color: col, ...extra }));

// a box whose UVs are in metres / tile (so textures keep their scale on any size)
function boxUV(w, h, d, tile = 2, rounded = 0) {
  const geo = rounded ? new RoundedBoxGeometry(w, h, d, 2, rounded) : new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv, n = geo.attributes.normal, p = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)); const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (nx > .5) uv.setXY(i, z / tile, y / tile); else if (ny > .5) uv.setXY(i, x / tile, z / tile); else uv.setXY(i, x / tile, y / tile); }
  uv.needsUpdate = true; return geo;
}
const add = (parent, geo, m, x, y, z, o = {}) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); if (o.rot) mesh.rotation.set(...o.rot); mesh.castShadow = o.cast !== false; mesh.receiveShadow = true; parent.add(mesh); return mesh; };
const bx = (parent, w, h, d, m, x, y, z, o = {}) => add(parent, boxUV(w, h, d, o.tile ?? 2, o.r ?? 0), m, x, y, z, o);

export const PALETTE = {
  walls: ['#e9c27a', '#e7a77a', '#9fc7b4', '#f0dcb0', '#d98c6a', '#b9d0e0', '#f3e6cf', '#e8b25c', '#c7a6c9', '#f2c4a8'],
  roofs: ['#c8552f', '#b6452a', '#d0703a', '#8a3a2a', '#5b6878'],
  shutters: ['#2f7a6a', '#3f6fa8', '#c8483f', '#2c5a3a', '#7a4a8a', '#e8a33a'],
  trims: ['#f6efe2', '#efe4cc', '#e6dccb'],
  awnings: [['#d8483f', '#f6efe2'], ['#2f7a6a', '#f6efe2'], ['#3f6fa8', '#f6efe2'], ['#e8a33a', '#7a3a2a'], ['#7a4a8a', '#f6efe2']],
  shops: ['BAKERY', 'BOOKS', 'CAFE', 'FLOWERS', 'BARBER', 'TOYS', 'TAILOR', 'MARKET', 'CLOCKS', 'PHARMACY', 'SHOES', 'TEA'],
};

export function makeBuilding(o = {}) {
  const r = rng(o.seed ?? 1); const pick = (a) => a[Math.floor(r() * a.length)];
  const w = o.w ?? 7, d = o.d ?? 8, floors = o.floors ?? 3, FH = 3.1, H = floors * FH + .3;
  const wall = o.wall ?? pick(PALETTE.walls), trim = o.trim ?? pick(PALETTE.trims), shut = o.shutter ?? pick(PALETTE.shutters), roofCol = o.roofCol ?? pick(PALETTE.roofs);
  const g = new THREE.Group();
  const wm = o.brick ? texMat('brick', wall) : texMat('plaster', wall);
  bx(g, w, H, d, wm, 0, H / 2, -d / 2, { tile: o.brick ? 1.6 : 3 });
  bx(g, w + .08, .75, d + .08, texMat('stone', '#bfb4a2'), 0, .375, -d / 2, { tile: 1.6 });                 // stone plinth
  const tm = solid(trim, { roughness: .7 });
  for (let f = 1; f < floors; f++) bx(g, w + .12, .16, .14, tm, 0, f * FH, .04, { r: .03 });                   // floor bands
  for (const sx of [-1, 1]) for (let y = .8; y < H - .3; y += .5) bx(g, .36 + ((y * 2) % 2 > .9 ? .14 : 0), .44, .14, texMat('stone', '#d9cfbd'), sx * (w / 2 - .2), y + .22, .03, { tile: 1, r: .03 });   // quoins
  bx(g, w + .5, .32, .5, tm, 0, H + .1, -.15, { r: .05 });                                                      // cornice
  // roof
  const roofKind = o.roof ?? pick(['gable', 'gable', 'dutch', 'flat']);
  const rm = texMat('roof', roofCol);
  if (roofKind === 'flat') { bx(g, w + .1, .5, d, tm, 0, H + .45, -d / 2); for (const sx of [-1, 1]) bx(g, .7, 1.2, .7, texMat('brick', '#b05a3c'), sx * w * .28, H + 1.1, -d * .6, { tile: 1.2 }); }
  else if (roofKind === 'gable') {   // ridge along x: tiles face the street
    const rh = Math.min(3.2, d * .38), sl = Math.hypot(d / 2 + .5, rh);
    for (const s of [1, -1]) { const m = add(g, boxUV(w + .5, .14, sl, 1.6), rm, 0, H + .25 + rh / 2, -d / 2 + s * (d / 4 + .25), { rot: [s * Math.atan2(rh, d / 2 + .5), 0, 0] }); }
    const tri = new THREE.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, rh); tri.closePath();
    for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), wm); m.rotation.y = Math.PI / 2 * sx; m.position.set(sx * w / 2, H + .25, -d / 2); m.receiveShadow = true; g.add(m); }
    bx(g, .8, 2.2, .8, texMat('brick', '#a94f36'), w * .3, H + rh * .6 + .6, -d * .6, { tile: 1.2 });
    if (r() < .7) for (let i = 0; i < Math.floor(w / 3.2); i++) { const dw = new THREE.Group(); dw.position.set(-w / 2 + 1.6 + i * 3.2, H + .5, -.9); g.add(dw);   // dormers
      bx(dw, 1.3, 1.3, 1.2, wm, 0, .65, 0, { tile: 3 }); add(dw, new THREE.PlaneGeometry(.7, .8), matOf('glass', () => std({ map: T.glass(), roughness: .15, metalness: .3 })), 0, .62, .61, { cast: false });
      const cap = add(dw, new THREE.ConeGeometry(1.05, .7, 4), rm, 0, 1.6, 0); cap.rotation.y = Math.PI / 4; cap.scale.set(1, 1, .9); }
  } else {   // dutch / stepped gable facing the street
    const steps = 4, sw = w / (steps * 2 - 1);
    for (let i = 0; i < steps; i++) { const ww = w - i * 2 * sw * .9, hh = .9; bx(g, ww, hh, .6, wm, 0, H + .3 + i * hh + hh / 2, -.3, { tile: 3 }); bx(g, ww + .14, .14, .7, tm, 0, H + .3 + (i + 1) * hh, -.3); }
    const rh = steps * .9; const sl = Math.hypot(w / 2, rh);
    for (const s of [1, -1]) add(g, boxUV(sl + .3, .14, d - .5, 1.6), rm, s * w / 4, H + .3 + rh / 2, -d / 2 - .3, { rot: [0, 0, -s * Math.atan2(rh, w / 2)] });
  }
  // windows
  const glassM = matOf('glass', () => std({ map: T.glass(), roughness: .15, metalness: .3 }));
  const frameM = solid('#f6f2ea', { roughness: .6 }), recess = solid('#3a3530'), shutM = texMat('wood', shut), boxM = texMat('wood', '#6b4a30');
  const nWin = Math.max(1, Math.floor((w - .8) / 2.3)), gap = w / nWin;
  const flowerCols = ['#e8405a', '#ff8ab0', '#ffd23a', '#ffffff', '#b06aff', '#ff6a3a'];
  for (let f = (o.shop ? 1 : 0); f < floors; f++) for (let i = 0; i < nWin; i++) {
    const x = -w / 2 + gap * (i + .5), y = f * FH + (f === 0 ? 1.2 : .75) + .8;
    if (f === 0 && i === Math.floor(nWin / 2)) {   // front door on houses without a shop
      bx(g, 1.3, 2.4, .1, recess, x, 1.2 + .15, .01); bx(g, 1.1, 2.25, .08, texMat('wood', shut), x, 1.15 + .15, .06, { tile: 1.2 }); bx(g, 1.5, .18, .2, frameM, x, 2.6, .08); continue; }
    bx(g, 1.2, 1.7, .08, recess, x, y, .0); add(g, new THREE.PlaneGeometry(1.02, 1.52), glassM, x, y, .05, { cast: false });
    bx(g, 1.32, .12, .14, frameM, x, y + .86, .06); bx(g, .08, 1.6, .1, frameM, x, y, .07); bx(g, 1.05, .07, .1, frameM, x, y + .1, .07);
    bx(g, 1.45, .12, .3, tm, x, y - .9, .12);   // sill
    if (r() < .75) for (const sx of [-1, 1]) { const sh = bx(g, .55, 1.65, .07, shutM, x + sx * .9, y, .06, { tile: 1 }); sh.rotation.y = sx * (r() < .2 ? .5 : 0); }
    if (r() < (o.flowers ?? .55)) { bx(g, 1.25, .28, .32, boxM, x, y - .72, .3, { tile: 1 }); for (let k = 0; k < 7; k++) { const fl = add(g, new THREE.SphereGeometry(.09 + r() * .05, 6, 5), solid(flowerCols[Math.floor(r() * 6)], { roughness: .6 }), x - .52 + k * .17, y - .5 + r() * .12, .32 + (r() - .5) * .12); }
      for (let k = 0; k < 4; k++) add(g, new THREE.SphereGeometry(.12, 6, 5), solid('#4f8a3a'), x - .45 + k * .3, y - .6, .38, { cast: false }); }
  }
  if (o.balcony && floors > 1) { const y = FH + .02; bx(g, w * .7, .16, 1.0, tm, 0, y, .5); for (let x = -w * .35 + .1; x <= w * .35 - .1; x += .22) bx(g, .05, .85, .05, solid('#2c3038', { metalness: .4, roughness: .5 }), x, y + .5, .95); bx(g, w * .7, .07, .08, solid('#2c3038', { metalness: .4, roughness: .5 }), 0, y + .93, .95); }
  // shop front
  if (o.shop) { const sh = o.shop, sw = w - 1.4;
    bx(g, sw + .3, 2.75, .12, solid(shade(shut, -.05), { roughness: .6 }), 0, 1.75, .02);
    add(g, new THREE.PlaneGeometry(sw * .62, 1.7), matOf('shopglass', () => std({ map: T.shop(), roughness: .2, metalness: .2 })), -sw * .17, 1.7, .1, { cast: false });
    bx(g, .1, 1.8, .14, frameM, sw * .14, 1.7, .1); bx(g, sw * .2, 2.3, .08, texMat('wood', shade(shut, -.1)), sw * .32, 1.45, .1, { tile: 1.2 });
    add(g, new THREE.PlaneGeometry(sw * .7, .55), matOf('sg' + sh.sign, () => std({ map: T.sign(sh.sign, sh.signBg ?? '#2c2a28', sh.signFg ?? '#f6dc8a'), roughness: .5 })), 0, 3.55, .11, { cast: false });
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(sw + .4, 1.5), matOf('aw' + sh.awning, () => std({ map: T.awning(...sh.awning), side: THREE.DoubleSide, roughness: .8 })));
    aw.position.set(0, 2.95, .62); aw.rotation.x = -Math.PI / 2 + .55; aw.castShadow = true; aw.receiveShadow = true; g.add(aw);
    for (let x = -sw / 2 - .1; x < sw / 2 + .2; x += .4) { const sc = add(g, new THREE.CylinderGeometry(.2, .2, .04, 12, 1, false, 0, Math.PI), solid(Math.round((x + 10) / .4) % 2 ? sh.awning[0] : sh.awning[1]), x + .2, 2.38, 1.27, { rot: [Math.PI / 2, 0, 0] }); }
    if (r() < .6) for (const sx of [-1, 1]) { const pot = add(g, new THREE.CylinderGeometry(.28, .22, .5, 10), solid('#b8653a'), sx * (w / 2 - .45), .25, .45); add(g, new THREE.SphereGeometry(.42, 8, 6), solid('#3f7a34'), sx * (w / 2 - .45), .78, .45); }
  }
  g.userData = { w, d, H };
  return g;
}

// a terrace of buildings along a street. side -1: buildings on the west (x < street), facing +x; side +1: east, facing -x
export function makeStreetRow(scene, { x, z0, z1, side, seed = 1, shopShare = .55, floors = [2, 4] }) {
  const r = rng(seed); let z = z0; const out = []; let i = 0;
  while (z > z1) { const w = 5.5 + Math.round(r() * 3); const zc = z - w / 2; i++;
    const shop = r() < shopShare ? { awning: PALETTE.awnings[Math.floor(r() * PALETTE.awnings.length)], sign: PALETTE.shops[Math.floor(r() * PALETTE.shops.length)] } : null;
    const b = makeBuilding({ w, d: 8, floors: floors[0] + Math.floor(r() * (floors[1] - floors[0] + 1)), shop, balcony: r() < .3, seed: seed * 100 + i, brick: r() < .2 });
    b.position.set(x, 0, zc); b.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(b); out.push(b); z -= w; }
  return out;
}

// sky: deep blue dome with painted cumulus clouds, a ring of low-poly mountains with snow caps
export function makeSky(scene, o = {}) {
  const tex = canvasTex('skydome', 2048, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1f5fc4'); gr.addColorStop(.45, '#3f86dc'); gr.addColorStop(.78, '#8fc0ec'); gr.addColorStop(1, '#d8e8f2'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(31); for (let c = 0; c < 26; c++) { const cx = r() * w, cy = h * (.25 + r() * .5), s = 30 + r() * 70, n = 6 + Math.floor(r() * 10);
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { const px = cx + (r() - .5) * s * 3.2, py = cy - Math.abs(r() - .5) * s * 1.2, ps = s * (.45 + r() * .55) * (1 - Math.abs(px - cx) / (s * 3));
        if (ps <= 4) continue; const gg = g.createRadialGradient(px - ps * .2, py - ps * .35, ps * .1, px, py, ps);
        if (pass === 0) { gg.addColorStop(0, 'rgba(150,170,200,.9)'); gg.addColorStop(1, 'rgba(150,170,200,0)'); g.fillStyle = gg; g.beginPath(); g.arc(px, py + ps * .25, ps, 0, 7); g.fill(); }
        else { gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(.6, 'rgba(244,247,252,.95)'); gg.addColorStop(1, 'rgba(230,238,248,0)'); g.fillStyle = gg; g.beginPath(); g.arc(px, py, ps, 0, 7); g.fill(); } } } }, false);
  tex.wrapS = THREE.RepeatWrapping;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(420, 48, 24, 0, Math.PI * 2, 0, Math.PI * .55), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false }));
  dome.renderOrder = -10; dome.position.set(o.x ?? 0, -30, o.z ?? -40); scene.add(dome);
  const mountains = new THREE.Group(); scene.add(mountains); const r = rng(41);
  const rock = std({ color: '#6f8a7a', roughness: 1, flatShading: true }), far = std({ color: '#8fa6b8', roughness: 1, flatShading: true }), snowM = std({ color: '#f4f8fc', roughness: .9, flatShading: true });
  for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2 + r() * .1, R = 230 + r() * 60, hgt = 45 + r() * 70, rad = 40 + r() * 40;
    const m = new THREE.Mesh(new THREE.ConeGeometry(rad, hgt, 5 + Math.floor(r() * 3), 1), R > 260 ? far : rock); m.position.set((o.x ?? 0) + Math.cos(a) * R, hgt / 2 - 6, (o.z ?? -40) + Math.sin(a) * R); m.rotation.y = r() * 3; mountains.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * .36, hgt * .36, m.geometry.parameters.radialSegments, 1), snowM); cap.position.set(m.position.x, hgt - 6 - hgt * .18 + .5, m.position.z); cap.rotation.y = m.rotation.y; mountains.add(cap); }
  return { dome, mountains, set(mode) { const day = !['night', 'dusk'].includes(mode); dome.visible = day; mountains.visible = day; } };
}

export function makeCobbles(w, d, at = [0, 0, 0], tile = 6) {
  const t = T.cobble().clone(); t.needsUpdate = true; t.repeat.set(w / tile, d / tile);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std({ map: t, roughness: .95 })); m.rotation.x = -Math.PI / 2; m.position.set(at[0], at[1] ?? .02, at[2]); m.receiveShadow = true; return m;
}
