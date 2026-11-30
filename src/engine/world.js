// Sets: town exterior (with time-of-day modes) and interiors. Everything procedural.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mat, makeShadow } from './blocky.js';

export function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function ctex(w, h, draw, repeat) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); } return t; }
export function B(parent, w, h, d, m, x = 0, y = 0, z = 0, o = {}) {
  const g = o.r ? new RoundedBoxGeometry(w, h, d, 2, o.r) : new THREE.BoxGeometry(w, h, d); const mesh = new THREE.Mesh(g, typeof m === 'string' ? mat(m, o.m || {}) : m);
  mesh.position.set(x, y, z); if (o.rot) mesh.rotation.set(...o.rot); mesh.castShadow = o.cast !== false; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
export function noise(base, vary, n, seed, extra) { return (g, w, h) => { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); const c = new THREE.Color(base), hs = {}; c.getHSL(hs); for (let i = 0; i < n; i++) { g.fillStyle = '#' + new THREE.Color().setHSL(hs.h, hs.s, Math.max(0, Math.min(1, hs.l + (r() - .5) * vary))).getHexString(); g.globalAlpha = .5; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 5); } g.globalAlpha = 1; if (extra) extra(g, w, h, r); }; }
export function glow(parent, color, size, x, y, z, op = .9) {
  const t = glow.tex || (glow.tex = ctex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }));
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(size); s.position.set(x, y, z); parent.add(s); return s;
}
export function textPlane(parent, lines, { w = 2, h = 1, bg = '#6b4a2b', fg = '#f6ecd2', font = 'bold 44px Georgia, serif', border = '#4a3018', px = 512 } = {}, x = 0, y = 0, z = 0, rot = [0, 0, 0], emissive = false) {
  const ph = Math.round(px * h / w); const t = ctex(px, ph, (g) => { g.fillStyle = bg; g.fillRect(0, 0, px, ph); if (border) { g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(7, 7, px - 14, ph - 14); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { const [txt, f, col] = Array.isArray(l) ? l : [l, font, fg]; g.font = f || font; g.fillStyle = col || fg; g.fillText(txt, px / 2, ph * (i + 1) / (lines.length + 1)); }); });
  const m = emissive ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: t, roughness: .9 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(...rot); p.receiveShadow = true; parent.add(p); return p;
}

// ---------- sky ----------
const SKIES = {
  gold: ['#35508f', '#e39a5c', '#ffd9a0', [512, 590, 'rgba(255,236,190,1)', 300]],
  noon: ['#2f76d2', '#8ec3f2', '#dceeff', null],
  dusk: ['#1c2350', '#7a4d7c', '#f08a5a', [512, 640, 'rgba(255,170,110,.9)', 240]],
  night: ['#060a1c', '#101a3a', '#1d2a55', null],
  morning: ['#5a8fd8', '#bfe0f5', '#ffe9c4', [512, 600, 'rgba(255,246,214,.95)', 260]],
};
function skyTex(mode) { const [top, mid, bot, sun] = SKIES[mode]; return ctex(1024, 1024, (g) => { const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, top); gr.addColorStop(.38, mid); gr.addColorStop(.54, bot); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); const r = rng(9); if (mode === 'night') { for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${.3 + r() * .7})`; g.beginPath(); g.arc(r() * 1024, r() * 520, r() * 1.4 + .3, 0, 7); g.fill(); } const mg = g.createRadialGradient(700, 250, 0, 700, 250, 120); mg.addColorStop(0, 'rgba(235,240,255,1)'); mg.addColorStop(.22, 'rgba(235,240,255,1)'); mg.addColorStop(.26, 'rgba(180,200,255,.35)'); mg.addColorStop(1, 'rgba(180,200,255,0)'); g.fillStyle = mg; g.fillRect(0, 0, 1024, 1024); } if (sun) { const rg = g.createRadialGradient(sun[0], sun[1], 0, sun[0], sun[1], sun[3]); rg.addColorStop(0, sun[2]); rg.addColorStop(.1, sun[2]); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 1024, 1024); } if (mode !== 'night') for (let i = 0; i < 9; i++) { const cx = r() * 1024, cy = 300 + r() * 200, s = 28 + r() * 44; g.fillStyle = mode === 'noon' || mode === 'morning' ? 'rgba(255,255,255,.8)' : 'rgba(255,214,190,.55)'; for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(cx + (j - 3) * s * .55, cy + (r() - .5) * s * .3, s * (.5 + r() * .4), s * (.2 + r() * .12), 0, 0, 7); g.fill(); } } }); }

// ---------- town ----------
const HOUSE_COLS = ['#e8d9bd', '#d9b8a3', '#b8cbd6', '#e3c7a0', '#c9d4b0', '#d7c0d0', '#ead7a8', '#b9c7c0'];
const ROOF_COLS = ['#8a4636', '#5b6470', '#7a5a3c', '#6d3f3a', '#4e5a66'];
function house(parent, x, z, face, seed, winMats) {
  const r = rng(seed); const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = face; parent.add(g);
  const w = 6.4 + r() * 1.6, h = 3.6 + r() * .7, d = 6.2 + r() * 1.2, col = HOUSE_COLS[Math.floor(r() * HOUSE_COLS.length)], roof = ROOF_COLS[Math.floor(r() * ROOF_COLS.length)];
  const sid = house.sid || (house.sid = ctex(256, 256, (gg) => { gg.fillStyle = '#ffffff'; gg.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 16) { gg.fillStyle = 'rgba(0,0,0,.10)'; gg.fillRect(0, y + 13, 256, 3); gg.fillStyle = 'rgba(255,255,255,.5)'; gg.fillRect(0, y, 256, 2); } }, [3, 3]));
  B(g, w, h, d, new THREE.MeshStandardMaterial({ color: col, map: sid, roughness: .9 }), 0, h / 2, 0); B(g, w + .2, .25, d + .2, '#cfc6b4', 0, .12, 0);
  // gable roof
  const rs = new THREE.Shape(); rs.moveTo(-w / 2 - .45, 0); rs.lineTo(0, 2.5); rs.lineTo(w / 2 + .45, 0); rs.closePath();
  const rg = new THREE.ExtrudeGeometry(rs, { depth: d + .8, bevelEnabled: false }); const sh_ = house.shg || (house.shg = ctex(256, 256, (gg) => { gg.fillStyle = '#ffffff'; gg.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 21) { gg.fillStyle = 'rgba(0,0,0,.22)'; gg.fillRect(0, y + 18, 256, 3); for (let x = (y / 21 % 2) * 16; x < 256; x += 32) { gg.fillStyle = 'rgba(0,0,0,.12)'; gg.fillRect(x, y, 2, 20); } } }, [.4, .4]));
  const rm = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: roof, map: sh_, roughness: .9 })); rm.position.set(0, h, -d / 2 - .4); rm.castShadow = true; rm.receiveShadow = true; g.add(rm);
  B(g, .8, 1.5, .8, '#8d6f5a', w * .26, h + 1.9, -d * .15);
  B(g, 1.15, 2.1, .14, r() < .5 ? '#6b4329' : '#3f5a72', -w * .12, 1.3, d / 2 + .05); B(g, 1.5, .22, 1.0, '#bdb4a2', -w * .12, .2, d / 2 + .5);
  B(g, .12, .12, .1, '#e8c65a', -w * .12 + .38, 1.3, d / 2 + .14);
  const wm = winMats[Math.floor(r() * winMats.length)];
  const cur = ['#c8483f', '#e8c65a', '#6ab0d8', '#f1efe9', '#8a5a9a'][Math.floor(r() * 5)];
  for (const [wx, wy] of [[w * .26, 2.0], [-w * .36, 2.0]]) { B(g, 1.3, 1.25, .1, wm, wx, wy, d / 2 + .03, { cast: false }); for (const sx of [-1, 1]) B(g, .3, 1.15, .04, cur, wx + sx * .5, wy, d / 2 + .1, { cast: false }); B(g, 1.5, .12, .16, '#f4efe4', wx, wy - .68, d / 2 + .06); B(g, .08, 1.25, .12, '#f4efe4', wx, wy, d / 2 + .08); B(g, 1.3, .08, .12, '#f4efe4', wx, wy, d / 2 + .08); }
  for (const s of [-1, 1]) B(g, .1, 1.1, 1.2, wm, s * (w / 2 + .03), 2.1, 0, { cast: false });
  if (r() < .7) { for (let i = 0; i < 3; i++) B(g, 1.0 + r() * .5, .7 + r() * .3, .9, '#4f8a45', w * .1 + i * 1.1, .4, d / 2 + .7, { r: .25 }); }
  return g;
}
function tree(parent, x, z, s, seed, pine) {
  const r = rng(seed); const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, 2.2, 7), mat('#6a4a30')); tr.position.y = 1.1; tr.castShadow = true; g.add(tr);
  const cols = pine ? ['#2f6b46', '#2a5f3f', '#35754c'] : ['#4f9a4a', '#5aa651', '#448c44'];
  if (pine) for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.7 - i * .4, 2.1, 7), mat(cols[i], { flatShading: true })); c.position.y = 2.6 + i * 1.25; c.castShadow = true; g.add(c); }
  else for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25 - i * .12 + r() * .3, 0), mat(cols[i % 3], { flatShading: true })); c.position.set((r() - .5) * 1.4, 2.9 + i * .55 + r() * .3, (r() - .5) * 1.4); c.castShadow = true; g.add(c); }
}
function lamp(parent, x, z, side, lampMat, glows) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, 4.4, 8), mat('#2c3038', { roughness: .5 })); p.position.y = 2.2; p.castShadow = true; g.add(p);
  B(g, .9, .08, .08, '#2c3038', side * .4, 4.35, 0); B(g, .42, .2, .3, lampMat, side * .8, 4.25, 0, { cast: false });
  const gl = glow(g, '#ffd9a0', 1.9, side * .8, 4.12, 0, 0); glows.push(gl);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(3.2, 24), new THREE.MeshBasicMaterial({ map: glow.tex, color: '#ffcf8a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(side * .8, .03, 0); g.add(pool); glows.push(pool); pool.userData.pool = true;
}

export function makeTown(opts = {}) {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#f1cfa0', 40, 190);
  const skyMat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false }); const skyM = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), skyMat); scene.add(skyM);
  const skyTexs = {}; for (const k of Object.keys(SKIES)) skyTexs[k] = skyTex(k);
  const hemi = new THREE.HemisphereLight('#cfe0ff', '#8a7a5a', 1); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe1b0', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; const sc = sun.shadow.camera; sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 1; sc.far = 260; scene.add(sun, sun.target);
  // ground
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: ctex(512, 512, noise('#7fae5c', .08, 5000, 3), [70, 70]), roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
  const roadTex = (len) => ctex(256, 1024, noise('#8b8a88', .05, 5000, 4, (g, w, h) => { const rr = rng(77); g.fillStyle = 'rgba(0,0,0,.09)'; for (let i = 0; i < 10; i++) g.fillRect(rr() * w * .8, rr() * h, 30 + rr() * 60, 20 + rr() * 50); g.strokeStyle = 'rgba(30,30,30,.35)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { let x = rr() * w, y = rr() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rr() - .5) * 26; y += rr() * 22; g.lineTo(x, y); } g.stroke(); } g.fillStyle = '#e8dfb0'; for (let y = 0; y < h; y += 128) g.fillRect(w / 2 - 5, y + 20, 10, 70); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(8, 0, 5, h); g.fillRect(w - 13, 0, 5, h); }), [1, len / 12]);
  const walkTex = (len) => ctex(128, 512, noise('#bdb7aa', .05, 1500, 5, (g, w, h) => { g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; for (let y = 0; y < h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }), [1, len / 4]);
  const strip = (x, z, w, len, tex, y, rotY = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshStandardMaterial({ map: tex, roughness: .95 })); m.rotation.set(-Math.PI / 2, 0, rotY); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); };
  for (const x of [-56, 0, 56]) { strip(x, -30, 7, 240, roadTex(240), .01); for (const s of [-1, 1]) strip(x + s * 4.6, -30, 2.2, 240, walkTex(240), .05); }
  for (const z of [-58, 28]) strip(0, z, 7, 240, roadTex(240), .012, Math.PI / 2);
  for (const x of [-56, 0, 56]) for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(.22, .14, 240), mat('#d8d3c6')); c.position.set(x + sx * 3.55, .07, -30); c.receiveShadow = true; scene.add(c); }
  const winLit = [new THREE.MeshStandardMaterial({ color: '#9fc6e0', roughness: .25, emissive: '#ffcf7a', emissiveIntensity: 0 }), new THREE.MeshStandardMaterial({ color: '#8fb5d0', roughness: .25, emissive: '#ffb65c', emissiveIntensity: 0 }), new THREE.MeshStandardMaterial({ color: '#a9cbe0', roughness: .25, emissive: '#000000', emissiveIntensity: 0 })];
  let seed = 11;
  for (const cx of [-56, 0, 56]) for (const s of [-1, 1]) for (let z = 16; z > -52; z -= 11.5) { house(scene, cx + s * 11.2, z, s > 0 ? -Math.PI / 2 : Math.PI / 2, seed++, winLit); if (seed % 2) tree(scene, cx + s * (6.6), z - 5.6, .8 + (seed % 3) * .12, seed, seed % 4 === 0); }
  for (const cx of [-56, 56]) for (const s of [-1, 1]) for (let z = -66; z > -100; z -= 11.5) house(scene, cx + s * 11.2, z, s > 0 ? -Math.PI / 2 : Math.PI / 2, seed++, winLit);
  for (let i = 0; i < 46; i++) { const r = rng(i * 77 + 5); const x = (r() - .5) * 300, z = -125 - r() * 90; tree(scene, x, z, 1.4 + r() * 1.4, i + 200, true); }
  for (let i = 0; i < 30; i++) { const r = rng(i * 31 + 9); tree(scene, (r() < .5 ? -1 : 1) * (95 + r() * 70), 40 - r() * 190, 1.3 + r() * 1.3, i + 400, r() < .6); }
  // lamps
  const lampMat = new THREE.MeshStandardMaterial({ color: '#f5e9c8', emissive: '#ffd08a', emissiveIntensity: 0 }); const glows = [];
  for (let z = 20; z > -52; z -= 11.5) for (const s of [-1, 1]) lamp(scene, s * 3.9, z - 2.7, -s, lampMat, glows);
  // fences + mailboxes
  for (const s of [-1, 1]) for (let z = 16; z > -52; z -= 11.5) { for (let i = 0; i < 6; i++) B(scene, .1, .8, .1, '#f2ede2', s * 6.1, .4, z + 3.6 - i * .5); B(scene, .06, .08, 2.7, '#f2ede2', s * 6.1, .62, z + 2.35); B(scene, .1, 1.0, .1, '#5a4634', s * 6.0, .5, z - 2.2); B(scene, .34, .26, .5, s > 0 ? '#3f5a8a' : '#a33a32', s * 6.0, 1.1, z - 2.2, { r: .06 }); }
  // parked cars, benches, bins, hydrants, flower beds
  const car = (x, z, rot, col) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g); B(g, 1.9, .62, 4.1, col, 0, .62, 0, { r: .18, m: { roughness: .35, metalness: .2 } }); B(g, 1.7, .62, 2.1, col, 0, 1.2, -.25, { r: .16, m: { roughness: .35, metalness: .2 } }); B(g, 1.72, .46, 1.9, new THREE.MeshStandardMaterial({ color: '#2a3442', roughness: .15, metalness: .3 }), 0, 1.22, -.25, { cast: false }); for (const [wx, wz] of [[-.9, 1.3], [.9, 1.3], [-.9, -1.3], [.9, -1.3]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .26, 14), mat('#1c1c20')); w.rotation.z = Math.PI / 2; w.position.set(wx, .36, wz); g.add(w); } for (const sx of [-.6, .6]) { B(g, .32, .14, .05, new THREE.MeshBasicMaterial({ color: '#fff6d8', toneMapped: false }), sx, .72, 2.06, { cast: false }); B(g, .3, .12, .05, new THREE.MeshBasicMaterial({ color: '#c8302a', toneMapped: false }), sx, .74, -2.06, { cast: false }); } };
  const CAR = ['#c8483f', '#3f6fa8', '#e8c65a', '#f1efe9', '#4f8a6a', '#6a6f78', '#8a5a9a'];
  let ci = 0; for (const z of [12, 22, -52, -60]) for (const sx of [-1, 1]) if ((ci++ % 3) !== 1) car(sx * 2.45, z + sx * 2.2, sx > 0 ? Math.PI : 0, CAR[ci % CAR.length]);
  for (const [x, z, r] of [[-4.8, -12.5, Math.PI / 2], [4.8, -27, -Math.PI / 2], [-4.8, -48, Math.PI / 2]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; scene.add(g); B(g, 1.8, .1, .5, '#8a5a34', 0, .52, 0); B(g, 1.8, .5, .1, '#8a5a34', 0, .82, -.22); for (const dx of [-.8, .8]) B(g, .08, .5, .5, '#2c3038', dx, .26, 0); }
  for (const [x, z] of [[4.9, 4], [-4.9, -16], [4.9, -38]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.28, .24, .8, 12), mat('#3f6a4a')); c.position.set(x, .4, z); c.castShadow = true; scene.add(c); }
  for (const [x, z] of [[4.95, -6], [-4.95, -30]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.16, .18, .6, 10), mat('#c8302a', { roughness: .4 })); c.position.set(x, .3, z); c.castShadow = true; scene.add(c); B(scene, .5, .1, .1, '#c8302a', x, .42, z); }
  for (let z = 14; z > -52; z -= 11.5) for (const sx of [-1, 1]) { const r = rng(Math.abs(z * 7 + sx * 3)); for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 5), mat(['#ff6a8a', '#ffd23a', '#ffffff', '#b06aff'][Math.floor(r() * 4)], { roughness: .6 })); f.position.set(sx * (7.6 + r() * 2.5), .55, z + 4.3 + r() * .6); scene.add(f); } }
  { const r = rng(91); for (const z of [-3, -14, -27, -38, 6]) { const mh = new THREE.Mesh(new THREE.CircleGeometry(.45, 18), mat('#4a4a4e', { roughness: .6, metalness: .3 })); mh.rotation.x = -Math.PI / 2; mh.position.set(-1.2, .02, z); scene.add(mh); }
    for (let i = 0; i < 6; i++) { const pd = new THREE.Mesh(new THREE.CircleGeometry(.5 + r() * .6, 16), new THREE.MeshStandardMaterial({ color: '#6a7a8a', roughness: .05, metalness: .5, transparent: true, opacity: .55 })); pd.rotation.x = -Math.PI / 2; pd.scale.y = .6; pd.position.set((r() - .5) * 5, .021, 4 - r() * 50); scene.add(pd); }
    for (let i = 0; i < 160; i++) { const lf = new THREE.Mesh(new THREE.PlaneGeometry(.14, .09), mat(['#c8702a', '#d9a03a', '#a8481f', '#8a6a2a'][i % 4], { side: THREE.DoubleSide })); lf.rotation.set(-Math.PI / 2, 0, r() * 6); lf.position.set((r() < .5 ? -1 : 1) * (2.6 + r() * 3.5), .03, 10 - r() * 62); scene.add(lf); } }
  // town hall at the north end of main street
  const th = new THREE.Group(); th.position.set(0, 0, -78); scene.add(th);
  const stone = ctex(256, 256, (gg) => { gg.fillStyle = '#e9e2d2'; gg.fillRect(0, 0, 256, 256); gg.strokeStyle = 'rgba(0,0,0,.14)'; gg.lineWidth = 3; for (let y = 0; y <= 256; y += 32) { gg.beginPath(); gg.moveTo(0, y); gg.lineTo(256, y); gg.stroke(); for (let x = (y / 32 % 2) * 32; x < 256; x += 64) { gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x, y + 32); gg.stroke(); } } }, [5, 2]);
  B(th, 26, 9, 12, new THREE.MeshStandardMaterial({ color: '#ffffff', map: stone, roughness: .9 }), 0, 4.5, -4); for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.5, .56, 7.4, 14), mat('#f6f1e6')); c.position.set(-9 + i * 3.6, 4.3, 3.2); c.castShadow = true; th.add(c); }
  B(th, 22, 1.1, 3.4, '#f1ebdd', 0, 8.5, 3.0); const ped = new THREE.Shape(); ped.moveTo(-11.6, 0); ped.lineTo(0, 3.4); ped.lineTo(11.6, 0); ped.closePath(); const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 3.2, bevelEnabled: false }), mat('#e2dac8')); pm.position.set(0, 9.05, 1.4); pm.castShadow = true; th.add(pm);
  for (let i = 0; i < 5; i++) B(th, 20 - i * .9, .34, 1.1, '#cfc8b8', 0, .17 + i * .34, 8.6 - i * 1.0);
  B(th, 4.4, 8, 4.4, '#e9e2d2', 0, 13, -5); B(th, 5.2, .5, 5.2, '#cfc8b8', 0, 17.2, -5); const spire = new THREE.Mesh(new THREE.ConeGeometry(3.4, 4.4, 4), mat('#4e5a66')); spire.position.set(0, 19.6, -5); spire.rotation.y = Math.PI / 4; spire.castShadow = true; th.add(spire);
  const clock = ctex(256, 256, (g) => { g.fillStyle = '#f7f2e4'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#2b2b2b'; g.lineWidth = 12; g.stroke(); g.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke(); } g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(180, 150); g.stroke(); });
  const ck = new THREE.Mesh(new THREE.CircleGeometry(1.6, 28), new THREE.MeshStandardMaterial({ map: clock, transparent: true, roughness: .6 })); ck.position.set(0, 14.4, -2.75); th.add(ck);
  textPlane(th, [['TOWN HALL', 'bold 96px Georgia, serif']], { w: 9, h: 1.3, bg: '#e2dac8', fg: '#4a4034', border: null, px: 1024 }, 0, 8.5, 4.73);
  B(th, 3.4, 5.4, .2, '#5a3a24', 0, 4.4, 2.05);
  // plaza in front
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(30, 18), new THREE.MeshStandardMaterial({ map: ctex(256, 256, noise('#c9c1b0', .05, 2000, 8, (g, w, h) => { g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }), [8, 5]), roughness: .95 })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, .03, -61); plaza.receiveShadow = true; scene.add(plaza);
  // rule sign near the plaza on the main street
  const sign = new THREE.Group(); sign.position.set(-5.4, 0, -34); sign.rotation.y = .5; scene.add(sign);
  for (const s of [-1, 1]) B(sign, .16, 2.6, .16, '#5a4028', s * 1.25, 1.3, 0);
  B(sign, 3.1, 1.75, .12, '#7a5433', 0, 2.1, 0);
  textPlane(sign, opts.rule || [['TOWN RULE', 'bold 54px Georgia, serif', '#ffe9b0'], ['NEVER STEP INTO', 'bold 36px Georgia, serif'], ['A SHADOW LONGER', 'bold 36px Georgia, serif'], ['THAN A HOUSE', 'bold 36px Georgia, serif']], { w: 2.95, h: 1.6, bg: '#7a5433', fg: '#f6ecd2', border: '#4a3018' }, 0, 2.1, .07);
  // welcome sign at the south
  const ws = new THREE.Group(); ws.position.set(6.2, 0, 14); ws.rotation.y = -.35; scene.add(ws); for (const s of [-1, 1]) B(ws, .14, 2.2, .14, '#5a4028', s * 1.2, 1.1, 0); B(ws, 3.0, 1.2, .1, '#2f5a46', 0, 1.9, 0);
  textPlane(ws, opts.welcome || [['WELCOME TO', 'bold 40px Georgia, serif', '#d9efe0'], ['HONEST HOLLOW', 'bold 60px Georgia, serif']], { w: 2.85, h: 1.08, bg: '#2f5a46', fg: '#ffffff', border: '#d9efe0' }, 0, 1.9, .06);
  // the mayor's giant shadow (flat shape running down the main street, widening)
  const ms = new THREE.Shape(); ms.moveTo(1.3, 0); ms.lineTo(2.2, 18); ms.lineTo(3.2, 34); ms.lineTo(5.8, 38); ms.lineTo(6.2, 46); ms.lineTo(9.2, 50); ms.lineTo(9.6, 58); ms.lineTo(6.4, 60); ms.lineTo(6.0, 70); ms.lineTo(2.2, 73); ms.lineTo(2.2, 75); ms.lineTo(4.6, 79); ms.lineTo(4.8, 87); ms.lineTo(7.0, 89); ms.lineTo(7.0, 91); ms.lineTo(4.2, 92); ms.lineTo(4.2, 104); ms.lineTo(-4.2, 104); ms.lineTo(-4.2, 92); ms.lineTo(-7.0, 91); ms.lineTo(-7.0, 89); ms.lineTo(-4.8, 87); ms.lineTo(-4.6, 79); ms.lineTo(-2.2, 75); ms.lineTo(-2.2, 73); ms.lineTo(-6.0, 70); ms.lineTo(-6.4, 60); ms.lineTo(-9.6, 58); ms.lineTo(-9.2, 50); ms.lineTo(-6.2, 46); ms.lineTo(-5.8, 38); ms.lineTo(-3.2, 34); ms.lineTo(-2.2, 18); ms.lineTo(-1.3, 0); ms.closePath();
  const msg = new THREE.ShapeGeometry(ms); msg.rotateX(Math.PI / 2); // points +z
  const mayorShadow = new THREE.Mesh(msg, new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: .97, depthWrite: false, side: THREE.DoubleSide, fog: false })); mayorShadow.position.set(0, .09, -67.5); mayorShadow.renderOrder = 2; scene.add(mayorShadow);
  const modes = {
    gold: { sky: 'gold', sun: ['#ffdcae', 2.6, [-30, 24, -70]], hemi: ['#fff0dc', '#b09a78', 2.1], fog: ['#f3cfa0', 45, 200], exp: 1.0, night: 0, sdir: Math.atan2(-.4, -1) },
    noon: { sky: 'noon', sun: ['#fff6e4', 2.8, [-12, 70, -22]], hemi: ['#e6f0ff', '#a8a888', 2.0], fog: ['#dcebf7', 70, 260], exp: 1.0, night: 0, sdir: Math.atan2(-.17, -.3) },
    morning: { sky: 'morning', sun: ['#fff0d0', 2.5, [-34, 30, -62]], hemi: ['#eaf2ff', '#a8a888', 2.0], fog: ['#e9eef2', 50, 220], exp: 1.0, night: 0, sdir: Math.atan2(-.5, -1) },
    dusk: { sky: 'dusk', sun: ['#ff9a5a', 2.0, [-32, 12, -70]], hemi: ['#b8a4d8', '#6a5858', 1.5], fog: ['#7a5a7a', 35, 170], exp: .95, night: .7, sdir: Math.atan2(-.42, -1) },
    night: { sky: 'night', sun: ['#8fa8f0', 1.5, [26, 46, 18]], hemi: ['#5a72c0', '#2a3050', 1.7], fog: ['#141d42', 30, 140], exp: 1.0, night: 1, sdir: Math.atan2(.5, .35) },
  };
  let cur = null;
  const setMode = (name, focus = [0, 0, 0]) => {
    const m = modes[name];
    if (cur !== name) { cur = name; skyMat.map = skyTexs[m.sky]; skyMat.needsUpdate = true; sun.color.set(m.sun[0]); sun.intensity = m.sun[1]; hemi.color.set(m.hemi[0]); hemi.groundColor.set(m.hemi[1]); hemi.intensity = m.hemi[2]; scene.fog.color.set(m.fog[0]); scene.fog.near = m.fog[1]; scene.fog.far = m.fog[2]; lampMat.emissiveIntensity = m.night * 2.2; winLit[0].emissiveIntensity = m.night * 1.5; winLit[1].emissiveIntensity = m.night * 1.2; for (const g of glows) g.material.opacity = m.night * (g.userData.pool ? .5 : .95); clouds.visible = m.night < .5; clouds.children.forEach(c => c.material.color.set(name === 'gold' ? '#ffe2c8' : name === 'dusk' ? '#e8a0a0' : '#ffffff')); }
    sun.position.set(focus[0] + m.sun[2][0], m.sun[2][1], focus[2] + m.sun[2][2]); sun.target.position.set(focus[0], 0, focus[2]); sun.target.updateMatrixWorld();
    return m;
  };
  const cloudTex = ctex(256, 128, (gg) => { const r = rng(21); for (let i = 0; i < 16; i++) { const x = 40 + r() * 176, y = 50 + r() * 40, rad = 22 + r() * 30; const gr = gg.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 256, 128); } });
  const clouds = new THREE.Group(); scene.add(clouds); { const r = rng(5); for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, R = 120 + r() * 40; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: .85, fog: false, depthWrite: false })); sp.position.set(Math.cos(a) * R, 38 + r() * 34, Math.sin(a) * R - 30); sp.scale.set(46 + r() * 30, 20 + r() * 10, 1); clouds.add(sp); } }
  const key = new THREE.PointLight('#ffd9a0', 0, 16, 1.4); scene.add(key);
  return { scene, setMode, modes, mayorShadow, sun, key };
}

// ---------- interiors ----------
export function room(w, h, d, floorTex, wall, ceil = '#efe9dc') {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b0b10');
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .8 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const wm = new THREE.MeshStandardMaterial({ color: wall, roughness: .95, map: room.plaster || (room.plaster = ctex(256, 256, noise('#ffffff', .07, 6000, 33), [3, 2])) });
  B(scene, w, h, .2, wm, 0, h / 2, -d / 2, { cast: false }); B(scene, .2, h, d, wm, -w / 2, h / 2, 0, { cast: false }); B(scene, .2, h, d, wm, w / 2, h / 2, 0, { cast: false }); B(scene, w, h, .2, wm, 0, h / 2, d / 2, { cast: false });
  B(scene, w, .2, d, ceil, 0, h + .1, 0, { cast: false });
  for (const [x, z, ww, dd] of [[0, -d / 2 + .12, w, .06], [0, d / 2 - .12, w, .06], [-w / 2 + .12, 0, .06, d], [w / 2 - .12, 0, .06, d]]) B(scene, ww, .22, dd, '#f4efe4', x, .11, z, { cast: false });
  return scene;
}
export const woodFloor = (base = '#b98a5a', rep = [3, 3]) => ctex(512, 512, noise(base, .06, 2500, 12, (g, w, h, r) => { g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 3; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); for (let k = 0; k < 3; k++) { const y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 64, y); g.stroke(); } } }), rep);
export function windowLight(scene, x, y, z, rotY, w, h, color = '#fff3d0', op = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: op < 1, opacity: op })); m.position.set(x, y, z); m.rotation.y = rotY; scene.add(m); B(scene, .08, h, .08, '#f4efe4', x, y, z, { rot: [0, rotY, 0], cast: false }); const bar = B(scene, w, .08, .08, '#f4efe4', x, y, z, { rot: [0, rotY, 0], cast: false }); return m; }
export function floorPatch(scene, x, z, w, d, color = '#ffe9b8', op = .28, rot = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, .02, z); scene.add(m); return m; }
function flatShadow(scene, shape, op = .6) { const g = new THREE.ShapeGeometry(shape); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#0a0c1a', transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.position.y = .03; m.renderOrder = 2; scene.add(m); return m; }

export function makeClassroom() {
  const scene = room(13, 4.6, 17, woodFloor('#c39a66', [3, 4]), '#e9e2cf');
  scene.add(new THREE.HemisphereLight('#fff4e0', '#8a7a66', 1.5)); const d = new THREE.DirectionalLight('#ffe9c0', 2.2); d.position.set(-4, 7, -10); scene.add(d);
  // front wall: blackboard + bright windows behind the teacher
  B(scene, 6.6, 2.5, .12, '#2f4a3d', 0, 2.5, -8.32, { cast: false }); B(scene, 6.9, .14, .2, '#8a6a44', 0, 1.2, -8.28, { cast: false });
  textPlane(scene, [['Honesty is the best policy', 'italic 52px Georgia, serif'], ['Homework due FRIDAY', '40px Georgia, serif', '#ffe9a8']], { w: 6.3, h: 2.2, bg: '#2f4a3d', fg: '#f3f3ea', border: null, px: 1024 }, 0, 2.5, -8.25);
  for (const x of [-5.1, 5.1]) windowLight(scene, x, 2.7, -8.37, 0, 1.7, 2.4, '#fff1c8');
  for (const z of [-4.5, 0, 4.5]) windowLight(scene, -6.38, 2.7, z, Math.PI / 2, 2.4, 2.2, '#ffe9b8');
  for (const z of [-4.5, 0, 4.5]) floorPatch(scene, -3.6, z + .6, 3.6, 2.2, '#ffe2a0', .22, .12);
  B(scene, 2.6, 1.0, 1.1, '#8a6a44', 3.6, .5, -6.2); B(scene, .5, .36, .36, '#c8483f', 3.2, 1.2, -6.2, { r: .12 });
  const desks = []; const cls_bags = [[-2.9, -1.4], [3.5, 1.8], [-5.4, 4.6], [5.1, -1.4]];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) for (const s of [-1, 1]) { const x = s * (2.1 + c * 2.5), z = -2.2 + r * 3.2; B(scene, 1.5, .1, 1.0, '#c9a36c', x, 1.0, z); for (const [dx, dz] of [[-.65, -.4], [.65, -.4], [-.65, .4], [.65, .4]]) B(scene, .08, 1.0, .08, '#6a6f78', x + dx, .5, z + dz); B(scene, .9, .08, .8, '#3f6fa8', x, .62, z + 1.0); B(scene, .9, .9, .08, '#3f6fa8', x, 1.1, z + 1.4); desks.push([x, z]); }
  for (const z of [-6.8, 6.6]) { B(scene, .5, 2.2, 2.6, '#8a6a44', 6.2, 1.1, z); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) B(scene, .34, .42, .16, ['#c8483f', '#3f6fa8', '#e8c65a', '#4f8a6a', '#8a5a9a'][(i + r * 2) % 5], 6.0, .45 + r * .52, z - 1.1 + i * .27, { cast: false }); }
  for (const [z, c, t] of [[-2.5, '#f6d36a', 'READ!'], [1.4, '#8fd0ff', 'BE KIND'], [4.6, '#ff9a8a', 'TRUTH']]) textPlane(scene, [[t, 'bold 70px Arial, sans-serif', '#2a2a2a']], { w: 1.3, h: 1.0, bg: c, fg: '#2a2a2a', border: '#ffffff', px: 256 }, 6.38, 2.9, z, [0, -Math.PI / 2, 0]);
  for (const [x, z] of cls_bags) B(scene, .45, .5, .25, ['#c8483f', '#3f6fa8', '#e8c65a'][Math.abs(Math.round(x * 3)) % 3], x, .25, z, { r: .08 });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 12), mat('#4a8ad0', { roughness: .4 })); globe.position.set(3.0, 1.4, -6.2); scene.add(globe);
  // teacher's shadow: from her feet at the front, down the aisle to the back wall, then up the wall
  const sh = new THREE.Shape(); sh.moveTo(-.42, 0); sh.lineTo(-.6, 6); sh.lineTo(-.75, 13.4); sh.lineTo(.75, 13.4); sh.lineTo(.6, 6); sh.lineTo(.42, 0); sh.closePath();
  const tShadow = flatShadow(scene, sh, .62); tShadow.position.set(0, .03, -5.0);
  const wallSh = makeShadow(.55); wallSh.material.side = THREE.DoubleSide; wallSh.rotation.x = Math.PI / 2; wallSh.scale.set(2.3, 1, 3.5); wallSh.position.set(0, 0, 8.36); scene.add(wallSh);
  return { scene, desks, tShadow };
}

export function makeKitchen() {
  const scene = room(9, 4, 9, ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#e9e4d6' : '#c9d7d2'; g.fillRect(i * 64, j * 64, 64, 64); } }, [2, 2]), '#f0dfb8');
  scene.add(new THREE.HemisphereLight('#fff2dc', '#8a7a66', 1.5)); const d = new THREE.DirectionalLight('#ffe2b0', 2.2); d.position.set(-3, 6, -6); scene.add(d);
  B(scene, 8.6, 1.1, 1.0, '#7fa6a0', 0, .55, -3.9); B(scene, 8.7, .1, 1.1, '#efe9dc', 0, 1.15, -3.9); B(scene, 8.6, 1.0, .5, '#7fa6a0', 0, 3.2, -4.15);
  windowLight(scene, 0, 2.2, -4.38, 0, 2.4, 1.3, '#fff1c8'); floorPatch(scene, 0, -1.6, 2.6, 3.4, '#ffe2a0', .25);
  B(scene, 1.2, 2.6, 1.0, '#e8ecef', 3.5, 1.3, -3.8, { r: .06 }); B(scene, .06, .8, .06, '#9aa0a8', 3.0, 1.7, -3.26);
  B(scene, .9, .5, .6, '#c8483f', -2.6, 1.45, -3.9, { r: .1 }); B(scene, .5, .3, .5, '#f1e4c0', -1.2, 1.35, -3.9, { r: .1 });
  B(scene, 2.4, .1, 1.4, '#b98a5a', 2.2, 1.0, 1.6); for (const [dx, dz] of [[-1, -.5], [1, -.5], [-1, .5], [1, .5]]) B(scene, .1, 1.0, .1, '#8a6a44', 2.2 + dx, .5, 1.6 + dz);
  B(scene, .5, .08, .5, '#f4f1ea', 2.0, 1.09, 1.6, { r: .03 }); for (let i = 0; i < 3; i++) { const pc = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .05, 18), mat('#d99a4a')); pc.position.set(2.0, 1.16 + i * .05, 1.6); scene.add(pc); } B(scene, .14, .04, .14, '#ffe680', 2.0, 1.27, 1.6, { r: .015 }); B(scene, .22, .26, .22, '#e8a04a', 3.0, 1.18, 1.25, { r: .07 });
  // kitchen dressing: wall clock, plant, hanging pans, fridge magnets, fruit bowl, calendar
  const kc = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .06, 24), mat('#f4f1ea')); kc.rotation.x = Math.PI / 2; kc.position.set(-2.6, 3.0, -4.33); scene.add(kc); B(scene, .03, .24, .02, '#222', -2.6, 3.06, -4.29, { cast: false }); B(scene, .16, .03, .02, '#222', -2.53, 3.0, -4.29, { cast: false });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.18, .14, .3, 12), mat('#c8683a')); pot.position.set(-3.8, 1.35, -3.9); scene.add(pot); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.08, .55, 5), mat('#4f9a4a')); l.position.set(-3.8 + Math.cos(i) * .08, 1.75, -3.9 + Math.sin(i) * .08); l.rotation.set(Math.cos(i) * .4, 0, Math.sin(i) * .4); scene.add(l); }
  for (let i = 0; i < 3; i++) { const pn = new THREE.Mesh(new THREE.CylinderGeometry(.2 - i * .03, .2 - i * .03, .05, 16), mat('#3a3a3e', { metalness: .6, roughness: .35 })); pn.rotation.x = Math.PI / 2; pn.position.set(1.0 + i * .5, 2.75 - i * .05, -4.3); scene.add(pn); }
  for (const [x, y, c] of [[3.25, 1.9, '#ff6a8a'], [3.45, 1.6, '#ffd23a'], [3.7, 2.1, '#6ab0d8'], [3.4, 2.3, '#8fd0a0']]) B(scene, .1, .1, .03, c, x, y, -3.28, { cast: false });
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(.26, 16, 8, 0, 6.3, Math.PI / 2, Math.PI / 2), mat('#e9e2cf')); bowl.position.set(1.6, 1.32, 1.9); scene.add(bowl); for (const [dx, dz, c] of [[-.08, 0, '#d8483f'], [.08, .05, '#e8c65a'], [0, -.08, '#7fbf4a']]) { const f = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), mat(c, { roughness: .4 })); f.position.set(1.6 + dx, 1.36, 1.9 + dz); scene.add(f); }
  textPlane(scene, [['NOVEMBER', 'bold 40px Arial', '#c8302a'], ['1  2  3  4  5  6  7', '28px Arial', '#333'], ['8  9 10 11 12 13 14', '28px Arial', '#333']], { w: .7, h: .9, bg: '#fbf8ee', fg: '#333', border: '#c8302a', px: 256 }, 4.33, 2.4, -1.5, [0, -Math.PI / 2, 0]);
  return { scene };
}

export function makeBedroom() {
  const scene = room(8, 3.8, 8, woodFloor('#8a6a4c', [2, 2]), '#3c4a6e', '#2c3654');
  const hemi = new THREE.HemisphereLight('#8fa8ff', '#3c4268', 2.8); scene.add(hemi);
  const moon = new THREE.DirectionalLight('#a8c4ff', 2.0); moon.position.set(-5, 6, -3); scene.add(moon);
  windowLight(scene, -3.88, 2.2, -1.0, Math.PI / 2, 2.0, 1.7, '#9fc0ff'); floorPatch(scene, -1.9, -.9, 3.2, 1.9, '#7fa8ff', .22, .1);
  // bed (head against back wall), legs leave a dark gap underneath
  const bed = new THREE.Group(); bed.position.set(1.4, 0, -2.2); scene.add(bed);
  for (const [dx, dz] of [[-1.05, -1.6], [1.05, -1.6], [-1.05, 1.6], [1.05, 1.6]]) B(bed, .16, .62, .16, '#5a4028', dx, .31, dz);
  B(bed, 2.3, .16, 3.4, '#6a4a30', 0, .68, 0); B(bed, 2.2, .34, 3.3, '#eef0f5', 0, .92, 0, { r: .08 }); B(bed, 2.25, .2, 2.2, '#3f6fb8', 0, 1.1, .55, { r: .08 }); B(bed, 1.2, .2, .6, '#ffffff', 0, 1.16, -1.25, { r: .09 }); B(bed, 2.3, 1.5, .16, '#6a4a30', 0, 1.1, -1.72);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.3), new THREE.MeshBasicMaterial({ color: '#02030a', transparent: true, opacity: .85 })); under.rotation.x = -Math.PI / 2; under.position.set(0, .025, 0); bed.add(under);
  // nightstand with digital clock
  B(scene, .8, .8, .7, '#6a4a30', -.5, .4, -3.4); const clockTex = (txt) => ctex(256, 128, (g) => { g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff4a3a'; g.font = 'bold 92px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 68); });
  B(scene, .52, .28, .2, '#1a1a1a', -.5, .94, -3.3, { r: .03 }); const clockFace = new THREE.Mesh(new THREE.PlaneGeometry(.46, .22), new THREE.MeshBasicMaterial({ map: clockTex('8:59'), toneMapped: false })); clockFace.position.set(-.5, .94, -3.19); scene.add(clockFace);
  const c859 = clockFace.material.map, c900 = clockTex('9:00'); glow(scene, '#ff5a4a', 1.2, -.5, .94, -3.1, .35);
  B(scene, 2.6, .03, 1.8, '#a34a4a', -1.6, .02, 1.2, { r: .01, cast: false });
  B(scene, 1.8, .1, .9, '#8a6a44', -2.9, 1.0, 2.9); for (const dx of [-.8, .8]) B(scene, .1, 1.0, .8, '#6a4a30', -2.9 + dx, .5, 2.9);
  for (const [x, y, c] of [[1.2, 2.5, '#e8a04a'], [2.4, 2.3, '#6ab0c8']]) B(scene, .8, 1.0, .03, c, x, y, -3.88, { cast: false });
  const lampGlow = glow(scene, '#ffd08a', 2.6, 3.2, 1.3, -3.2, 0);
  // bedroom dressing: star stickers, poster, toy box, shelf with toys, slippers
  for (let i = 0; i < 14; i++) { const st = new THREE.Mesh(new THREE.CircleGeometry(.06, 5), new THREE.MeshBasicMaterial({ color: '#d8ffb0', toneMapped: false })); st.rotation.x = Math.PI / 2; st.position.set(-3 + (i * 1.37) % 6, 3.79, -3 + (i * 2.11) % 6); scene.add(st); }
  textPlane(scene, [['SPACE', 'bold 60px Arial', '#ffe9a8'], ['CAMP', 'bold 60px Arial', '#ffffff']], { w: 1.0, h: 1.3, bg: '#2a3a7a', fg: '#fff', border: '#ffe9a8', px: 256 }, 3.88, 2.2, .8, [0, -Math.PI / 2, 0]);
  B(scene, 1.1, .7, .7, '#c8483f', 3.2, .35, 2.6, { r: .05 }); B(scene, .3, .3, .3, '#e8c65a', 3.0, .85, 2.6, { r: .05 }); B(scene, .26, .26, .26, '#4f8a6a', 3.35, .82, 2.5, { r: .05, rot: [0, .5, 0] });
  B(scene, 1.6, .08, .4, '#6a4a30', -3.7, 2.4, 1.6, { rot: [0, Math.PI / 2, 0] }); for (const [dz, c] of [[.9, '#6ab0d8'], [1.4, '#e8c65a'], [2.0, '#c8483f']]) B(scene, .22, .3, .22, c, -3.7, 2.6, dz, { r: .04 });
  for (const dx of [-.15, .15]) B(scene, .14, .08, .3, '#d86a8a', -.3 + dx, .04, -.6, { r: .03 });
  return { scene, clockFace, c859, c900, hemi, moon, lampGlow };
}

export function makeUnderbed() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#010104');
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: woodFloor('#7a5c40', [4, 4]), roughness: .85 })); fl.rotation.x = -Math.PI / 2; scene.add(fl);
  scene.add(new THREE.HemisphereLight('#5a6ab8', '#1c1c2c', .9));
  const spot = new THREE.SpotLight('#fff2d8', 70, 14, .5, .6, 1.1); spot.position.set(0, 4.2, 3.4); spot.target.position.set(0, 0, 0); scene.add(spot, spot.target);
  // bed slats above, seen as dark bars framing the shot
  for (const x of [-2.4, 2.4]) B(scene, .5, .5, 9, '#1c140c', x, 1.4, 0, { cast: false });
  B(scene, 6, .5, .5, '#1c140c', 0, 1.4, -3.4, { cast: false });
  for (const [x, z, r] of [[-1.5, 1.6, .4], [1.7, -1.2, 1.1], [1.3, 1.9, 2]]) B(scene, .34, .2, .5, ['#c8483f', '#4a78b8', '#e8c65a'][Math.floor(r) % 3], x, .1, z, { rot: [0, r, 0], r: .05 });
  return { scene, spot };
}

export function makeViewerRoom() {
  const scene = room(9, 4, 12, woodFloor('#6a5240', [2, 3]), '#22283c', '#161a28');
  scene.add(new THREE.HemisphereLight('#4a5aa0', '#16161e', 1.1));
  const phone = new THREE.PointLight('#bcd4ff', 14, 9, 1.6); phone.position.set(0, 1.25, -1.2); scene.add(phone);
  const screen = B(scene, .26, .46, .03, new THREE.MeshBasicMaterial({ color: '#dfeaff', toneMapped: false }), 0, 1.22, -1.32, { cast: false, r: .02 }); screen.rotation.x = -.35;
  const g = glow(scene, '#9fc0ff', 3.2, 0, 1.25, -1.3, .55);
  B(scene, 2.6, .5, 1.1, '#1a1d2c', 0, .25, -1.5, { r: .1 });
  return { scene, phone, screenGlow: g, screen };
}
