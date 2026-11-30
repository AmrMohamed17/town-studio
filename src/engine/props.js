// Reusable procedural props. All sizes in world units (1 unit ~ 1 m; 1 inch = 0.0254).
import * as THREE from 'three';
import { B, ctex, textPlane, glow, rng } from './world.js';
import { mat } from './blocky.js';

export const INCH = .0254, FOOT = .3048;
// blocky height parameter for a character of the given real height in inches (character height = 2.16 * h units)
export const hIn = (inches) => inches * INCH / 2.16;

export function storefront(parent, { name = 'SHOP', w = 7, h = 5.2, d = 6, wall = '#e2d6c2', awning = '#c8302a', stripe = '#f6f1e6', sign = '#2f3a4a', signFg = '#ffe9b0', x = 0, z = 0, rot = 0, door = '#5a3a24', windows = '#9fc6e0', glowWin = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  B(g, w, h, d, wall, 0, h / 2, -d / 2);
  B(g, w + .2, .3, d + .2, '#cfc6b4', 0, h + .15, -d / 2);
  const winM = new THREE.MeshStandardMaterial({ color: windows, roughness: .2, emissive: '#ffd08a', emissiveIntensity: glowWin });
  for (const s of [-1, 1]) { B(g, w * .3, h * .38, .08, winM, s * w * .28, h * .3, .03); B(g, w * .32, .12, .14, '#f6f1e6', s * w * .28, h * .1, .06); }
  B(g, w * .16, h * .48, .1, door, 0, h * .24, .04); B(g, .06, .06, .06, '#e8c65a', w * .05, h * .24, .1);
  // striped awning
  const at = ctex(256, 64, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? stripe : awning; c.fillRect(i * W / 8, 0, W / 8, H); } c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, H - 8, W, 8); });
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(w * .96, 1.1), new THREE.MeshStandardMaterial({ map: at, roughness: .9, side: THREE.DoubleSide })); aw.position.set(0, h * .62, .5); aw.rotation.x = -1.0; aw.castShadow = true; g.add(aw);
  textPlane(g, [[name, `bold ${Math.round(420 / Math.max(5, name.length))}px Arial Black, Arial`, signFg]], { w: w * .8, h: h * .17, bg: sign, fg: signFg, border: '#f6f1e6', px: 1024 }, 0, h * .84, .06);
  return g;
}

// Bank facade with columns and a big name board
export function bankFacade(parent, { x = 0, z = 0, rot = 0, name = 'TALLWOOD BANK' } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  B(g, 12, 8, 8, '#efe9dc', 0, 4, -4); for (let i = 0; i < 4; i++) B(g, 12.4 - i * .5, .25, 1.6 - i * .3, '#d9d2c2', 0, .125 + i * .25, .8 - i * .3);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.38, .44, 6.2, 14), mat('#f6f1e6')); c.position.set(-4.2 + i * 2.8, 4.1, .4); c.castShadow = true; g.add(c); }
  B(g, 12.6, .9, 1.8, '#e2dac8', 0, 7.6, .1); const ped = new THREE.Shape(); ped.moveTo(-6.3, 0); ped.lineTo(0, 1.8); ped.lineTo(6.3, 0); ped.closePath(); const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 1.6, bevelEnabled: false }), mat('#e9e2d2')); pm.position.set(0, 8.05, -.7); pm.castShadow = true; g.add(pm);
  textPlane(g, [[name, 'bold 92px Georgia, serif']], { w: 9.4, h: .8, bg: '#e2dac8', fg: '#3a4a5a', border: null, px: 1024 }, 0, 7.6, 1.01);
  B(g, 2.4, 3.8, .12, '#3a4a5a', 0, 2.9, .02, { m: { roughness: .4, metalness: .4 } }); B(g, .08, 3.6, .14, '#c9a64a', 0, 2.9, .05);
  return g;
}

// Round vault door (front face toward +z). Returns { group, keyhole (world-space center via keyhole.getWorldPosition), wheel, dial }
export function vaultDoor(parent, { x = 0, y = 1.5, z = 0, r = 1.45, rot = 0, dialText = ['TIME LOCK', 'MON 9:00'] } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; parent.add(g);
  const steel = mat('#b4bcc6', { roughness: .4, metalness: .25 }), dark = mat('#6f7883', { roughness: .45, metalness: .25 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.06, r * .09, 12, 48), dark); g.add(ring);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .42, 48), steel); disc.rotation.x = Math.PI / 2; disc.position.z = .05; disc.castShadow = true; g.add(disc);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .06, 12), dark); bolt.rotation.x = Math.PI / 2; bolt.position.set(Math.cos(a) * r * .86, Math.sin(a) * r * .86, .29); g.add(bolt); }
  const wheel = new THREE.Group(); wheel.position.z = .3; g.add(wheel); wheel.add(new THREE.Mesh(new THREE.TorusGeometry(r * .36, .045, 8, 32), dark));
  for (let i = 0; i < 3; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(r * .78, .06, .06), dark); sp.rotation.z = i * Math.PI / 3; wheel.add(sp); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .14, 16), mat('#d9b65a', { roughness: .35, metalness: .3 })); hub.rotation.x = Math.PI / 2; wheel.add(hub);
  // brass keyhole plate with a 1-inch keyhole (dark), lower right
  const plate = new THREE.Group(); plate.position.set(r * .55, -r * .5, .27); g.add(plate);
  B(plate, .16, .22, .02, mat('#d9b65a', { roughness: .35, metalness: .3 }), 0, 0, 0, { cast: false });
  const kh = new THREE.Shape(); kh.absarc(0, .006, .0085, 0, Math.PI * 2); const sl = new THREE.Shape(); sl.moveTo(-.005, .004); sl.lineTo(.005, .004); sl.lineTo(.008, -.019); sl.lineTo(-.008, -.019); sl.closePath();
  const khm = mat('#050505', { roughness: 1 }); const k1 = new THREE.Mesh(new THREE.ShapeGeometry(kh), khm); k1.position.z = .0105; plate.add(k1); const k2 = new THREE.Mesh(new THREE.ShapeGeometry(sl), khm); k2.position.z = .0105; plate.add(k2);
  const keyhole = new THREE.Object3D(); keyhole.position.set(0, 0, .012); plate.add(keyhole);
  // time-lock dial box, upper left
  const dial = textPlane(g, [[dialText[0], 'bold 46px Arial'], [dialText[1], 'bold 70px Courier New, monospace', '#ff5a4a']], { w: .62, h: .38, bg: '#1c2026', fg: '#e8eef4', border: '#c9a64a', px: 512 }, -r * .5, r * .48, .27, [0, 0, 0], true);
  return { group: g, keyhole, wheel, dial, plate };
}

// tape-measure ruler standing upright: inches marked, numbers every inch
export function ruler(parent, inches = 6, { x = 0, z = 0, rot = 0 } = {}) {
  const H = inches * INCH, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  const t = ctex(128, 128 * inches, (c, w, h) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1b1b'; for (let i = 0; i <= inches * 8; i++) { const y = h - i * h / (inches * 8); c.fillRect(0, y - 2, i % 8 === 0 ? 70 : i % 4 === 0 ? 46 : 26, 4); } c.font = 'bold 56px Arial'; c.textAlign = 'right'; for (let i = 1; i <= inches; i++) c.fillText(String(i), 120, h - i * h / inches + 22); });
  B(g, INCH * .9, H, INCH * .08, new THREE.MeshStandardMaterial({ map: t, roughness: .5 }), 0, H / 2, 0);
  return g;
}

export function coin(parent, x, y, z, d = INCH * 1.0) { const c = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, d * .08, 28), mat('#e8c24a', { roughness: .3, metalness: .35 })); c.position.set(x, y + d * .04, z); c.castShadow = true; parent.add(c); return c; }

export function cake(parent, x, y, z, { candles = 8, s = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .1, 28), mat('#f6c2d4', { roughness: .7 })); c1.position.y = .05; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(.145, .145, .02, 28), mat('#fff6f0')); c2.position.y = .1; g.add(c2);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .012, 28), mat('#f6f1e6')); plate.position.y = .006; g.add(plate);
  const flames = [];
  for (let i = 0; i < candles; i++) { const a = i / candles * 6.283; const cd = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .05, 6), mat(['#3fb8ff', '#ffd23a', '#ff4d6d'][i % 3])); cd.position.set(Math.cos(a) * .09, .135, Math.sin(a) * .09); g.add(cd);
    const f = glow(g, '#ffcf6a', .05, Math.cos(a) * .09, .17, Math.sin(a) * .09, .95); flames.push(f); }
  return { group: g, flames };
}

export function sandwich(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  B(g, .12, .018, .12, '#e8c48a', 0, .009, 0, { r: .006 }); B(g, .125, .01, .125, '#6fbf4a', 0, .023, 0); B(g, .118, .012, .118, '#d8483f', 0, .033, 0); B(g, .12, .008, .12, '#f2d24a', 0, .043, 0); B(g, .12, .02, .12, '#e8c48a', 0, .057, 0, { r: .006 });
  return g;
}

// open purse (handbag), opening facing up; returns { group, innerY }
export function purse(parent, { x = 0, y = 0, z = 0, color = '#c8486a', s = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const m = mat(color, { roughness: .6 }), lin = mat('#f4d6a0', { roughness: 1 });
  const ph = .15; B(g, .34, .02, .14, m, 0, .01, 0); for (const sx of [-1, 1]) B(g, .02, ph, .14, m, sx * .16, ph / 2, 0); for (const sz of [-1, 1]) B(g, .34, ph, .012, m, 0, ph / 2, sz * .065);
  B(g, .3, .005, .11, lin, 0, .023, 0);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.11, .012, 8, 24, Math.PI), mat('#8a2a44', { roughness: .5 })); handle.position.y = ph; g.add(handle);
  B(g, .05, .03, .02, mat('#d9b23c', { metalness: .3, roughness: .3 }), 0, ph - .02, .072);
  return { group: g, innerY: .025 };
}

// full-screen "insert": a sheet of paper or a phone screen with big text, built as its own small scene object
export function noteCard(parent, lines, { w = .3, h = .4, bg = '#fbf8ee', fg = '#2a2a33', x = 0, y = 0, z = 0, rot = [-Math.PI / 2, 0, 0] } = {}) {
  return textPlane(parent, lines, { w, h, bg, fg, border: '#d8d0bc', px: 768 }, x, y, z, rot);
}

// fine ground detail for macro shots of tiny characters (concrete, wood, marble)
export function detailPatch(parent, { x = 0, z = 0, y = .001, size = 1.5, base = '#bdb7aa', seed = 3, kind = 'concrete', rot = 0 } = {}) {
  const r = rng(seed);
  const t = ctex(1024, 1024, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const col = new THREE.Color(base), hs = {}; col.getHSL(hs);
    for (let i = 0; i < 26000; i++) { c.fillStyle = '#' + new THREE.Color().setHSL(hs.h, hs.s, Math.max(0, Math.min(1, hs.l + (r() - .5) * .16))).getHexString(); c.globalAlpha = .55; const s = 1 + r() * 3; c.fillRect(r() * w, r() * h, s, s); }
    c.globalAlpha = 1; if (kind === 'wood') { c.strokeStyle = 'rgba(60,30,10,.25)'; c.lineWidth = 3; for (let y = 0; y < h; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(60,30,10,.12)'; c.lineWidth = 2; const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + 8, w * .6, y - 8, w, y + 4); c.stroke(); } }
    if (kind === 'concrete') { c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h * .5); c.lineTo(w, h * .5); c.stroke(); for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1.5; let px = r() * w, py = r() * h; c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - .5) * 90; py += (r() - .5) * 90; c.lineTo(px, py); } c.stroke(); } }
    if (kind === 'marble') { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? 'rgba(40,40,50,.55)' : 'rgba(255,255,255,.25)'; c.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); } c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(r() * w, r() * h); c.bezierCurveTo(r() * w, r() * h, r() * w, r() * h, r() * w, r() * h); c.stroke(); } } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: t, roughness: .95 })); m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m;
}
