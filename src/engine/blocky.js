// Original blocky characters: box bodies, rounded head, drawn 2D faces, chunky hair. Pure function of state.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const lerp = (a, b, t) => a + (b - a) * t;
const texCache = new Map();
function canvasTex(key, w, h, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(key, t); return t;
}
const matCache = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o); if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: .82, metalness: 0, ...o })); return matCache.get(k);
}
// Look 2 (episode 3 on): set BLOCKY.round > 1 before building characters for the soft, well-rounded blocks of the top reels
export const BLOCKY = { round: 1 };
function box(w, h, d, m, parent, x = 0, y = 0, z = 0, r = .035) {
  if (BLOCKY.round !== 1 && r > 0) r = Math.min(r * BLOCKY.round, Math.min(w, h, d) * .24);
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, BLOCKY.round > 1 ? 4 : 3, r) : new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = false; mesh.receiveShadow = true; if (parent) parent.add(mesh); return mesh;
}

// ---------- faces ----------
// expr: neutral, smile, happy, sad, scared, shock, smirk, closed, angry, worried, creepy, blank, dead, shadow
function drawFace(g, W, H, expr, o) {
  g.clearRect(0, 0, W, H);
  const cx = W / 2, ey = H * .44, dx = W * .19, ink = o.ink || '#1b1b22';
  const eye = (x, y, rx, ry, pupil = true) => {
    rx *= 1.18; ry *= 1.12;
    g.fillStyle = ink; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
    if (pupil) { g.fillStyle = o.iris || '#4a3426'; g.beginPath(); g.ellipse(x, y + ry * .22, rx * .62, ry * .55, 0, 0, 7); g.fill(); g.fillStyle = ink; g.beginPath(); g.ellipse(x, y + ry * .2, rx * .36, ry * .34, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - rx * .3, y - ry * .34, rx * .32, ry * .27, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + rx * .32, y + ry * .32, rx * .13, 0, 7); g.fill(); }
  };
  const softBrows = (lift = 0, tilt = 0) => { brow(lx, ey - R * 2.15 - lift, tilt); brow(rx, ey - R * 2.15 - lift, Math.PI - tilt); };
  const sweat = () => { g.fillStyle = '#8fd0ff'; g.strokeStyle = '#2a5a8a'; g.lineWidth = W * .01; g.beginPath(); const x = cx + dx * 1.95, y = ey - R * 2.4; g.moveTo(x, y - R * 1.2); g.quadraticCurveTo(x + R * .9, y + R * .3, x, y + R * .7); g.quadraticCurveTo(x - R * .9, y + R * .3, x, y - R * 1.2); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(x - R * .2, y + R * .1, R * .18, 0, 7); g.fill(); };
  const whiteEye = (x, y, r, px = 0, py = 0, pr = .42) => {
    g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = W * .018; g.beginPath(); g.ellipse(x, y, r, r * 1.12, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.arc(x + px * r, y + py * r, r * pr, 0, 7); g.fill();
  };
  const brow = (x, y, a, len = W * .13) => { g.strokeStyle = o.brow || ink; g.lineWidth = W * .034; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - Math.cos(a) * len / 2, y + Math.sin(a) * len / 2); g.lineTo(x + Math.cos(a) * len / 2, y - Math.sin(a) * len / 2); g.stroke(); };
  const mouthArc = (y, w, curve, lw = W * .03) => { g.strokeStyle = ink; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - w, y); g.quadraticCurveTo(cx, y + curve, cx + w, y); g.stroke(); };
  const mouthOpen = (y, w, h, teeth) => { g.fillStyle = '#3a1218'; g.strokeStyle = ink; g.lineWidth = W * .016; g.beginPath(); g.ellipse(cx, y, w, h, 0, 0, 7); g.fill(); g.stroke(); if (teeth) { g.fillStyle = '#fff'; g.fillRect(cx - w * .7, y - h * .95, w * 1.4, h * .45); } };
  const lidLine = (x, y, w) => { g.strokeStyle = ink; g.lineWidth = W * .03; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + w * .7, x + w, y); g.stroke(); };
  const lx = cx - dx, rx = cx + dx, my = H * .7, R = W * .062;
  if (o.lashes) { g.strokeStyle = ink; g.lineWidth = W * .016; for (const s of [-1, 1]) { const x = cx + s * dx; g.beginPath(); g.moveTo(x + s * R * .9, ey - R * 1.0); g.lineTo(x + s * R * 1.5, ey - R * 1.6); g.stroke(); } }
  if (o.blush) { g.fillStyle = 'rgba(255,120,120,.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * dx * 1.55, ey + R * 2.0, R * 1.1, R * .7, 0, 0, 7); g.fill(); } }
  if (o.glasses) { g.strokeStyle = '#222'; g.lineWidth = W * .02; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * dx, ey, R * 1.75, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(cx - dx + R * 1.75, ey); g.lineTo(cx + dx - R * 1.75, ey); g.stroke(); }
  if (o.wrinkles) { g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = W * .012; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * dx * 1.7, ey + R * 1.2); g.lineTo(cx + s * dx * 1.35, ey + R * 2.4); g.stroke(); } }
  if (o.mask) { g.fillStyle = o.mask; g.beginPath(); g.ellipse(cx, ey, W * .4, R * 2.1, 0, 0, 7); g.fill(); }
  if (o.freckles) { g.fillStyle = 'rgba(160,90,50,.55)'; for (const s of [-1, 1]) for (const [a, b] of [[1.35, 1.8], [1.7, 2.2], [1.2, 2.35]]) { g.beginPath(); g.arc(cx + s * dx * a, ey + R * b, W * .012, 0, 7); g.fill(); } }
  if (o.mustache) { g.fillStyle = o.mustache; g.beginPath(); g.ellipse(cx - W * .07, my - H * .06, W * .09, H * .035, -.25, 0, 7); g.ellipse(cx + W * .07, my - H * .06, W * .09, H * .035, .25, 0, 7); g.fill(); }
  switch (expr) {
    case 'smile': softBrows(0, .12); eye(lx, ey, R, R * 1.25); eye(rx, ey, R, R * 1.25); mouthArc(my, W * .13, H * .08); break;
    case 'happy': softBrows(R * .35, .2); lidLine(lx, ey + R * .2, -R * 1.1); lidLine(rx, ey + R * .2, -R * 1.1); g.save(); g.beginPath(); g.rect(0, my, W, H); g.clip(); mouthOpen(my, W * .14, H * .1, false); g.restore(); mouthArc(my, W * .14, 0); break;
    case 'sad': eye(lx, ey, R, R * 1.2); eye(rx, ey, R, R * 1.2); brow(lx, ey - R * 2.3, -.45); brow(rx, ey - R * 2.3, .45 + Math.PI); mouthArc(my + H * .03, W * .1, -H * .06); break;
    case 'worried': sweat(); whiteEye(lx, ey, R * 1.25, 0, .1, .38); whiteEye(rx, ey, R * 1.25, 0, .1, .38); brow(lx, ey - R * 2.6, -.4); brow(rx, ey - R * 2.6, .4 + Math.PI); mouthArc(my + H * .02, W * .08, -H * .035); break;
    case 'scared': sweat(); whiteEye(lx, ey, R * 1.5, 0, 0, .26); whiteEye(rx, ey, R * 1.5, 0, 0, .26); brow(lx, ey - R * 3, -.45); brow(rx, ey - R * 3, .45 + Math.PI); mouthOpen(my + H * .02, W * .07, H * .07, false); break;
    case 'shock': whiteEye(lx, ey, R * 1.6, 0, 0, .2); whiteEye(rx, ey, R * 1.6, 0, 0, .2); brow(lx, ey - R * 3.2, 0); brow(rx, ey - R * 3.2, 0); mouthOpen(my + H * .03, W * .06, H * .09, false); break;
    case 'smirk': eye(lx, ey, R, R * .9); eye(rx, ey, R, R * .9); brow(lx, ey - R * 2.0, .25); brow(rx, ey - R * 2.4, .1 + Math.PI); g.strokeStyle = ink; g.lineWidth = W * .03; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - W * .1, my + H * .01); g.quadraticCurveTo(cx + W * .02, my + H * .05, cx + W * .13, my - H * .035); g.stroke(); break;
    case 'closed': softBrows(-R * .1, 0); lidLine(lx, ey, R * 1.1); lidLine(rx, ey, R * 1.1); mouthArc(my, W * .07, H * .015); break;
    case 'angry': eye(lx, ey, R, R); eye(rx, ey, R, R); brow(lx, ey - R * 1.7, .5); brow(rx, ey - R * 1.7, -.5 + Math.PI); mouthArc(my + H * .02, W * .1, -H * .04); break;
    case 'creepy': whiteEye(lx, ey, R * 1.45, 0, 0, .22); whiteEye(rx, ey, R * 1.45, 0, 0, .22); g.save(); mouthOpen(my, W * .19, H * .085, true); g.restore(); break;
    case 'talk': softBrows(R * .2, .05); eye(lx, ey, R, R * 1.25); eye(rx, ey, R, R * 1.25); mouthOpen(my, W * .06, H * .045, false); break;
    case 'blank': softBrows(0, 0); eye(lx, ey, R * .9, R * 1.3, false); eye(rx, ey, R * .9, R * 1.3, false); mouthArc(my, W * .08, 0); break;
    case 'dead': whiteEye(lx, ey, R * 1.35, 0, -.05, .5); whiteEye(rx, ey, R * 1.35, 0, -.05, .5); mouthArc(my, W * .06, 0, W * .022); break;
    case 'shadow': g.fillStyle = '#fff'; g.shadowColor = '#bfe0ff'; g.shadowBlur = W * .09; for (const x of [lx, rx]) { g.beginPath(); g.ellipse(x, ey, R * 1.05, R * 1.45, 0, 0, 7); g.fill(); } g.shadowBlur = 0; break;
    case 'shadowsmile': g.fillStyle = '#fff'; g.shadowColor = '#bfe0ff'; g.shadowBlur = W * .09; for (const x of [lx, rx]) { g.beginPath(); g.ellipse(x, ey, R * 1.05, R * 1.45, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(cx - W * .2, my - H * .02); g.quadraticCurveTo(cx, my + H * .14, cx + W * .2, my - H * .02); g.quadraticCurveTo(cx, my + H * .06, cx - W * .2, my - H * .02); g.fill(); g.shadowBlur = 0; break;
    case 'cry': eye(lx, ey, R, R * 1.2); eye(rx, ey, R, R * 1.2); brow(lx, ey - R * 2.4, -.5); brow(rx, ey - R * 2.4, .5 + Math.PI); mouthOpen(my + H * .03, W * .08, H * .04, false); g.fillStyle = 'rgba(110,190,255,.9)'; for (const x of [lx, rx]) { g.beginPath(); g.moveTo(x - R * .5, ey + R * 1.1); g.quadraticCurveTo(x - R * .9, my, x - R * .3, H * .92); g.lineTo(x + R * .3, H * .92); g.quadraticCurveTo(x - R * .1, my, x + R * .3, ey + R * 1.1); g.fill(); } break;
    case 'grin': softBrows(R * .3, .15); eye(lx, ey, R, R * 1.25); eye(rx, ey, R, R * 1.25); g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = W * .02; g.beginPath(); g.moveTo(cx - W * .17, my - H * .03); g.quadraticCurveTo(cx, my + H * .13, cx + W * .17, my - H * .03); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cx - W * .16, my - H * .005); g.lineTo(cx + W * .16, my - H * .005); g.stroke(); break;
    case 'laugh': softBrows(R * .45, .25); lidLine(lx, ey + R * .2, -R * 1.2); lidLine(rx, ey + R * .2, -R * 1.2); g.save(); g.beginPath(); g.rect(0, my - H * .02, W, H); g.clip(); mouthOpen(my - H * .02, W * .17, H * .13, true); g.restore(); break;
    case 'determined': eye(lx, ey, R, R * .95); eye(rx, ey, R, R * .95); brow(lx, ey - R * 1.75, .32); brow(rx, ey - R * 1.75, -.32 + Math.PI); g.strokeStyle = ink; g.lineWidth = W * .032; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - W * .08, my + H * .005); g.lineTo(cx + W * .08, my - H * .005); g.stroke(); break;
    case 'beg': whiteEye(lx, ey, R * 1.55, 0, .15, .5); whiteEye(rx, ey, R * 1.55, 0, .15, .5); g.fillStyle = '#fff'; for (const x of [lx, rx]) { g.beginPath(); g.arc(x - R * .35, ey - R * .2, R * .28, 0, 7); g.fill(); } brow(lx, ey - R * 2.9, -.5); brow(rx, ey - R * 2.9, .5 + Math.PI); mouthArc(my + H * .02, W * .05, -H * .03); break;
    case 'yell': eye(lx, ey, R, R); eye(rx, ey, R, R); brow(lx, ey - R * 1.6, .55); brow(rx, ey - R * 1.6, -.55 + Math.PI); mouthOpen(my + H * .02, W * .12, H * .1, true); break;
    case 'gasp': whiteEye(lx, ey, R * 1.4, 0, 0, .3); whiteEye(rx, ey, R * 1.4, 0, 0, .3); brow(lx, ey - R * 2.9, -.2); brow(rx, ey - R * 2.9, .2 + Math.PI); mouthOpen(my + H * .03, W * .045, H * .06, false); break;
    default: softBrows(0, .05); eye(lx, ey, R, R * 1.25); eye(rx, ey, R, R * 1.25); mouthArc(my, W * .08, H * .02);
  }
}
function faceTex(expr, o) { return canvasTex('face|' + expr + '|' + JSON.stringify(o), 256, 256, (g, w, h) => drawFace(g, w, h, expr, o)); }

// ---------- torso fronts ----------
function torsoTex(kind, base, o = {}) {
  return canvasTex('torso|' + kind + base + JSON.stringify(o), 256, 256, (g, W, H) => {
    g.fillStyle = base; g.fillRect(0, 0, W, H); const dark = 'rgba(0,0,0,.22)', light = 'rgba(255,255,255,.18)';
    if (kind === 'hoodie') { g.strokeStyle = dark; g.lineWidth = 6; g.beginPath(); g.moveTo(70, 0); g.quadraticCurveTo(128, 70, 186, 0); g.stroke(); g.strokeStyle = '#f3f0e6'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(108, 34); g.lineTo(104, 96); g.moveTo(148, 34); g.lineTo(152, 96); g.stroke(); g.fillStyle = dark; g.beginPath(); g.moveTo(58, 160); g.lineTo(198, 160); g.lineTo(214, 226); g.lineTo(42, 226); g.closePath(); g.fill();  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(58, 160); g.lineTo(42, 226); g.moveTo(198, 160); g.lineTo(214, 226); g.moveTo(0, 246); g.lineTo(W, 246); g.stroke(); g.setLineDash([]); if (!o.plain) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(158, 118, 17, 0, 7); g.fill(); g.fillStyle = base; g.beginPath(); g.moveTo(152, 104); g.lineTo(166, 104); g.lineTo(160, 118); g.lineTo(168, 118); g.lineTo(150, 136); g.lineTo(156, 121); g.lineTo(148, 121); g.closePath(); g.fill(); } }
    if (o.letter) { g.fillStyle = o.letterColor || '#f6f1e6'; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; g.font = 'bold 92px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(o.letter, 78, 120); g.fillText(o.letter, 78, 120); }
    if (kind === 'tee') { g.fillStyle = dark; g.beginPath(); g.ellipse(128, 0, 46, 26, 0, 0, 7); g.fill(); if (o.stripe) { g.fillStyle = o.stripe; g.fillRect(0, 96, W, 34); g.fillRect(0, 150, W, 16); } }
    if (kind === 'coat') { g.strokeStyle = dark; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, H); g.stroke(); g.fillStyle = dark; g.beginPath(); g.moveTo(128, 0); g.lineTo(70, 0); g.lineTo(110, 90); g.closePath(); g.fill(); g.beginPath(); g.moveTo(128, 0); g.lineTo(186, 0); g.lineTo(146, 90); g.closePath(); g.fill(); g.fillStyle = o.buttons || '#e8d9a8'; for (const y of [110, 160, 210]) { g.beginPath(); g.arc(142, y, 8, 0, 7); g.fill(); } if (o.scarf) { g.fillStyle = o.scarf; g.fillRect(0, 0, W, 34); g.fillRect(150, 30, 44, 110); } }
    if (kind === 'suit') { g.fillStyle = '#f4f1ea'; g.beginPath(); g.moveTo(92, 0); g.lineTo(164, 0); g.lineTo(128, 130); g.closePath(); g.fill(); g.fillStyle = o.tie || '#a1232b'; g.beginPath(); g.moveTo(118, 6); g.lineTo(138, 6); g.lineTo(144, 96); g.lineTo(128, 118); g.lineTo(112, 96); g.closePath(); g.fill(); g.strokeStyle = dark; g.lineWidth = 6; g.beginPath(); g.moveTo(92, 0); g.lineTo(128, 130); g.lineTo(164, 0); g.stroke(); g.fillStyle = o.buttons || '#d9b23c'; for (const y of [160, 205]) { g.beginPath(); g.arc(128, y, 8, 0, 7); g.fill(); } if (o.sash) { g.fillStyle = o.sash; g.beginPath(); g.moveTo(0, 20); g.lineTo(46, 0); g.lineTo(W, 200); g.lineTo(W, 250); g.closePath(); g.fill(); g.fillStyle = '#f0c24a'; g.beginPath(); g.arc(196, 180, 20, 0, 7); g.fill(); } }
    if (kind === 'cardigan') { g.fillStyle = o.inner || '#f1ead8'; g.beginPath(); g.moveTo(96, 0); g.lineTo(160, 0); g.lineTo(136, H); g.lineTo(120, H); g.closePath(); g.fill(); g.fillStyle = dark; for (const y of [70, 120, 170, 220]) { g.beginPath(); g.arc(128, y, 7, 0, 7); g.fill(); } g.fillStyle = light; g.fillRect(40, 150, 46, 40); }
    if (kind === 'apron') { g.fillStyle = o.apron || '#f6efe2'; g.fillRect(52, 60, 152, 196); g.fillRect(100, 0, 12, 70); g.fillRect(144, 0, 12, 70); g.fillStyle = dark; g.fillRect(92, 150, 72, 54); }
    if (kind === 'raincoat') { g.strokeStyle = dark; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, H); g.stroke(); g.fillStyle = '#3b3b3b'; for (const y of [50, 110, 170]) { g.fillRect(134, y, 20, 12); } g.fillStyle = dark; g.fillRect(40, 170, 56, 46); g.fillRect(160, 170, 56, 46); }
  });
}

// ---------- hair ----------
function hair(style, color, head, HW, HH, spec2 = {}) {
  const m = mat(color, { roughness: .9 }); const g = new THREE.Group(); head.add(g);
  const top = HH / 2;
  if (style === 'messy' || style === 'short') {
    box(HW * 1.06, HH * .34, HW * 1.06, m, g, 0, top - HH * .08, -.005, .12);
    box(HW * 1.07, HH * .62, HW * .42, m, g, 0, top - HH * .32, -HW * .34, .07);
    for (const [x, w, d, ry] of [[-.3, .3, .2, .25], [-.02, .34, .26, -.1], [.28, .3, .18, -.3]]) { const b = box(HW * w, HH * (.24 + d * .4), HW * .2, m, g, HW * x, top - HH * .17, HW * .5, .04); b.rotation.z = ry; }
    if (style === 'messy') for (const [x, z, r] of [[-.34, .1, -.4], [.3, -.1, .5], [0, .2, .1], [.1, -.3, -.2]]) { const t = box(HW * .3, HH * .24, HW * .3, m, g, HW * x, top + HH * .08, HW * z, .1); t.rotation.set(r * .5, r, r); }
    for (const s of [-1, 1]) box(HW * .1, HH * .34, HW * .5, m, g, s * HW * .52, top - HH * .3, -HW * .05, .03);
  }
  if (style === 'bob' || style === 'long' || style === 'pigtails' || style === 'bun') {
    box(HW * 1.08, HH * .36, HW * 1.08, m, g, 0, top - HH * .1, 0, .08);
    const len = style === 'long' ? 1.25 : style === 'bob' ? .82 : .6;
    box(HW * 1.09, HH * len, HW * .4, m, g, 0, top - HH * (len / 2 + .05), -HW * .36, .07);
    for (const s of [-1, 1]) box(HW * .14, HH * (len * .9), HW * .62, m, g, s * HW * .51, top - HH * (len * .45 + .08), -HW * .08, .04);
    const fr = box(HW * 1.0, HH * .2, HW * .16, m, g, 0, top - HH * .2, HW * .5, .04); fr.rotation.z = .06;
    if (style === 'pigtails') for (const s of [-1, 1]) { const p = box(HW * .26, HH * .62, HW * .26, m, g, s * HW * .68, top - HH * .58, -HW * .05, .08); p.rotation.z = s * .22; box(HW * .12, HH * .1, HW * .12, mat('#e7503f'), g, s * HW * .58, top - HH * .28, -HW * .05); }
    if (style === 'bun') box(HW * .44, HH * .4, HW * .44, m, g, 0, top + HH * .16, -HW * .22, .12);
  }
  if (style === 'old') { for (const s of [-1, 1]) box(HW * .16, HH * .4, HW * .7, m, g, s * HW * .5, top - HH * .32, -HW * .1, .05); box(HW * 1.0, HH * .4, HW * .2, m, g, 0, top - HH * .3, -HW * .48, .05); }
  if (style === 'tophat') { const hm = mat(color, { roughness: .5 }); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(HW * .78, HW * .78, HH * .06, 20), hm); c1.position.y = top + HH * .02; g.add(c1); const c2 = new THREE.Mesh(new THREE.CylinderGeometry(HW * .5, HW * .46, HH * .7, 20), hm); c2.position.y = top + HH * .38; g.add(c2); const band = new THREE.Mesh(new THREE.CylinderGeometry(HW * .475, HW * .47, HH * .12, 20), mat('#a1232b')); band.position.y = top + HH * .12; g.add(band); for (const s of [-1, 1]) box(HW * .12, HH * .3, HW * .6, mat('#8c8c8c'), g, s * HW * .5, top - HH * .34, -HW * .1, .04); }
  if (style === 'beanie') { const bm = mat(color, { roughness: 1 }); box(HW * 1.1, HH * .42, HW * 1.1, bm, g, 0, top + HH * .02, 0, .14); box(HW * 1.14, HH * .14, HW * 1.14, mat(spec2.beanieBand || '#f6f1e6', { roughness: 1 }), g, 0, top - HH * .16, 0, .05); const pom = new THREE.Mesh(new THREE.SphereGeometry(HW * .17, 10, 8), mat(spec2.beanieBand || '#f6f1e6', { roughness: 1 })); pom.position.y = top + HH * .32; g.add(pom); for (const s of [-1, 1]) box(HW * .1, HH * .3, HW * .45, mat(spec2.hairUnder || '#5a3a22'), g, s * HW * .52, top - HH * .34, -HW * .05, .03); }
  if (style === 'helmet') { const hm = mat(color, { roughness: .35 }); const dome = new THREE.Mesh(new THREE.SphereGeometry(HW * .66, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hm); dome.scale.y = .8; dome.position.y = top - HH * .06; g.add(dome); const brim = new THREE.Mesh(new THREE.CylinderGeometry(HW * .85, HW * .9, HH * .06, 20), hm); brim.position.set(0, top - HH * .08, -HW * .06); brim.scale.z = 1.2; g.add(brim); box(HW * .3, HH * .3, HW * .06, mat('#f0c24a', { roughness: .4 }), g, 0, top + HH * .14, HW * .62, .03); }
  if (style === 'cap') { box(HW * 1.06, HH * .3, HW * 1.06, m, g, 0, top - HH * .04, 0, .1); box(HW * .8, HH * .06, HW * .5, m, g, 0, top - HH * .16, HW * .7, .02); }
  return g;
}

// ---------- shadow silhouette (fake, controllable length) ----------
function shadowShape() {
  const s = new THREE.Shape(); // figure with feet at y=0 pointing +y, total height 1
  const pts = [[-.2, 0], [-.2, .42], [-.4, .42], [-.4, .76], [-.14, .76], [-.14, .8], [-.19, .8], [-.19, .98], [-.1, 1.0], [.1, 1.0], [.19, .98], [.19, .8], [.14, .8], [.14, .76], [.4, .76], [.4, .42], [.2, .42], [.2, 0]];
  s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) s.lineTo(p[0], p[1]); s.closePath(); return s;
}
let shadowGeo = null;
export function makeShadow(opacity = .55) {
  if (!shadowGeo) { shadowGeo = new THREE.ShapeGeometry(shadowShape()); shadowGeo.rotateX(-Math.PI / 2); } // lies on ground, pointing -z
  const m = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ color: '#0a0c1a', transparent: true, opacity, depthWrite: false, fog: true }));
  m.renderOrder = 2; m.position.y = .015; return m;
}

// ---------- character ----------
export function makeBlocky(spec) {
  const S = { skin: '#f2c9a0', hair: 'messy', hairColor: '#5a3a22', top: '#3f8f5a', topKind: 'hoodie', topOpts: {}, pants: '#2f3550', shoes: '#22222a', height: 1, face: {}, ...spec };
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body); body.scale.setScalar(S.height);
  const U = .4; // limb width
  const skinM = mat(S.skin), pantsM = mat(S.pants), shoeM = mat(S.shoes), topM = mat(S.top);
  const hips = new THREE.Group(); hips.position.y = U * 2; body.add(hips);
  const tmats = [topM, topM, topM, topM, new THREE.MeshStandardMaterial({ map: torsoTex(S.topKind, S.top, S.topOpts), roughness: .85 }), topM];
  const torso = new THREE.Mesh(new RoundedBoxGeometry(U * 2, U * 2, U, BLOCKY.round > 1 ? 4 : 3, Math.min(.05 * BLOCKY.round, U * .24)), tmats); torso.position.y = U; torso.receiveShadow = true;
  const spine = new THREE.Group(); hips.add(spine); spine.add(torso);
  if (S.belly) { const b = box(U * 2.1, U * 1.5, U * 1.5, topM, spine, 0, U * .85, U * .2, .16); }
  if (S.topKind === 'hoodie') box(U * 1.5, U * .55, U * .45, topM, spine, 0, U * 2.0, -U * .42, .1);
  if (S.skirt) { box(U * 2.2, U * .9, U * 1.25, mat(S.skirt), hips, 0, -U * .3, 0, .06); }
  if (S.backpack) box(U * 1.5, U * 1.5, U * .55, mat(S.backpack), spine, 0, U * 1.0, -U * .78, .08);
  if (S.pocket) { const ps = S.pocketSize || 1; box(U * .62 * ps, U * .55 * ps, U * .14 * ps, mat(S.pocket), spine, U * .5, U * (1.66 - .28 * ps), U * (.5 + .07 * ps), .03); box(U * .66 * ps, U * .1, U * .16 * ps, mat(S.pocketTrim || '#f6f1e6'), spine, U * .5, U * 1.66, U * (.5 + .08 * ps), .02); }
  const arms = {}, legs = {};
  for (const [k, sx] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group(); sh.position.set(sx * U * 1.5, U * 1.86, 0); spine.add(sh);
    box(U * .96, U * 1.3, U * .96, topM, sh, 0, -U * .52, 0); box(U * .9, U * .62, U * .9, S.shortSleeve ? skinM : topM, sh, 0, -U * 1.42, 0);
    box(U * (S.mittens ? 1.08 : .88), U * (S.mittens ? .5 : .34), U * (S.mittens ? 1.08 : .88), S.mittens ? mat(S.mittens) : S.gloves ? mat(S.gloves) : skinM, sh, 0, -U * (S.mittens ? 1.92 : 1.86), 0, .05).name = 'hand';  // S.mittens: big mittens (episode 4); S.gloves: coloured gloves at normal size (episode 7)  // named: tools/overlap.cjs lets hands rest on surfaces they 'touch'
    if (S.cuff) box(U * .98, U * .2, U * .98, mat(S.cuff), sh, 0, -U * 1.62, 0, .04);  // a coloured cuff at the end of the sleeve (look 2)
    const grip = new THREE.Group(); grip.position.set(0, -U * 2.05, U * .2); sh.add(grip);
    arms[k] = { sh, grip, sx };
    const hip = new THREE.Group(); hip.position.set(sx * U * .5, 0, 0); hips.add(hip);
    box(U * .96, U * 1.6, U * .96, S.skirt && !S.pantsUnder ? skinM : pantsM, hip, 0, -U * .8, 0); box(U * 1.0, U * .42, U * 1.12, shoeM, hip, 0, -U * 1.79, U * .06, .04).name = 'shoe';
    if (S.hem) box(U * 1.0, U * .2, U * 1.0, mat(S.hem), hip, 0, -U * 1.48, 0, .04);  // a coloured trouser hem above the shoe (look 2)
    legs[k] = hip;
  }
  // optional undo button on the left forearm (episode 3): spec.button = colour; state.button = colour per frame, state.buttonGlow = 0..1
  let btn = null; if (S.button) { btn = new THREE.Mesh(new THREE.BoxGeometry(U * 1.0, U * .26, U * 1.0), new THREE.MeshBasicMaterial({ color: S.button, toneMapped: false })); btn.position.set(0, -U * 1.5, 0); arms.L.sh.add(btn); }  // a glowing band round the wrist: visible from every side
  // optional floaties on both upper arms (episode 3): state.floaties = true
  const floats = []; if (S.floaties) for (const k of ['L', 'R']) { const f = new THREE.Mesh(new RoundedBoxGeometry(U * 1.25, U * .55, U * 1.25, 2, .08), mat('#ff8a2a', { roughness: .4 })); f.position.set(0, -U * .55, 0); f.visible = false; arms[k].sh.add(f); floats.push(f); }
  const neck = new THREE.Group(); neck.position.y = U * 2; spine.add(neck);
  const HW = .58, HH = .54; const head = new THREE.Group(); head.position.y = HH / 2 + .02; neck.add(head);
  const skull = box(HW, HH, HW, skinM, head, 0, 0, 0, .13);
  const faceMat = S.litFace ? new THREE.MeshStandardMaterial({ map: faceTex('neutral', S.face), transparent: true, depthWrite: false, roughness: .85, emissive: '#ffffff', emissiveMap: faceTex('neutral', S.face), emissiveIntensity: .18 })
    : new THREE.MeshBasicMaterial({ map: faceTex('neutral', S.face), transparent: true, depthWrite: false, toneMapped: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(HW * .98, HH * .98), faceMat); face.position.z = HW / 2 + .004; face.renderOrder = 3; head.add(face);
  const hairG = hair(S.hair, S.hairColor, head, HW, HH, S);
  const shadow = makeShadow(); shadow.visible = false; root.add(shadow);
  let blob = null; if (S.blob) { blob = new THREE.Mesh(new THREE.CircleGeometry(.62, 20), new THREE.MeshBasicMaterial({ color: '#0a0c1a', transparent: true, opacity: .38, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = .0015; blob.scale.z = .7; blob.renderOrder = 1; root.add(blob); }
  const allMats = new Set(); root.traverse(o => { if (o.isMesh && o !== face && o !== shadow && o !== blob) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => allMats.add(m)); });
  // per-character material clones so "shadow form" can tint only this character
  const own = new Map(); root.traverse(o => { if (o.isMesh && o !== face && o !== shadow && o !== blob) { if (Array.isArray(o.material)) o.material = o.material.map(m => { if (!own.has(m)) own.set(m, m.clone()); return own.get(m); }); else { if (!own.has(o.material)) own.set(o.material, o.material.clone()); o.material = own.get(o.material); } } });
  const ownList = [...own.values()].map(m => ({ m, c: m.color.clone(), hasMap: !!m.map }));
  const black = new THREE.Color('#06070f');
  const C = { root, body, hips, spine, head, neck, arms, legs, shadow, spec: S, U };
  C.height = (scale = 1) => (U * 4 + HH + .02) * S.height * scale;
  C.apply = (st = {}) => {
    const t = st.t || 0;
    root.visible = st.visible !== false;
    root.position.set(st.x || 0, st.y || 0, st.z || 0); root.rotation.set(0, st.yaw || 0, 0);
    const HS = S.height * (st.scale ?? 1);
    body.rotation.set(st.lie ? -Math.PI / 2 * st.lie : 0, 0, st.tilt || 0); body.position.set(0, st.lie ? U * .5 * Math.abs(st.lie) * HS : 0, 0);
    body.scale.set(HS * (st.sx ?? 1), HS * (st.sy ?? 1), HS * (st.flat !== undefined ? lerp(1, .04, st.flat) : 1));
    if (blob) { blob.visible = root.visible && st.blob !== false && !st.lie; blob.scale.setScalar(HS * 1.15); blob.material.opacity = st.blobOp ?? .38; }
    const wa = st.walk || 0, ph = (st.phase ?? t * (st.run ? 11 : 7.5));
    const sw = Math.sin(ph) * wa, amp = st.run ? .95 : .62;
    hips.position.y = U * 2 + Math.abs(Math.cos(ph)) * .035 * wa - (st.sit ? U * .9 : 0) + Math.sin(t * 1.6 + (S.seed || 0)) * .004;
    const sd = (S.seed || 0) * 1.37, idle = (st.idle ?? 1) * (1 - Math.min(1, wa)) * (st.lie || st.flat ? 0 : 1);
    const nod = st.talking ? Math.abs(Math.sin(t * 7.3 + sd)) * .07 : 0;
    spine.rotation.set((st.lean || 0) + (st.run ? .22 * wa : 0) + Math.sin(t * 1.3 + sd) * .015 * idle, (st.twist || 0) + Math.sin(t * .55 + sd) * .05 * idle, Math.sin(t * .8 + sd) * .03 * idle);
    const aL = st.armL ?? null, aR = st.armR ?? null;
    const ab = Math.sin(t * 1.3 + sd) * .03 * idle, gst = st.talking ? Math.sin(t * 4.1 + sd) * .18 : 0;
    arms.L.sh.rotation.set(aL ? aL[0] + ab : -sw * amp + ab - Math.max(0, gst) , 0, aL ? aL[1] || 0 : .04 + ab);
    arms.R.sh.rotation.set(aR ? aR[0] - ab : sw * amp - ab - Math.max(0, -gst), 0, aR ? -(aR[1] || 0) : -.04 - ab);
    legs.L.rotation.x = st.sit ? -1.5 : (st.legL ?? sw * amp);
    legs.R.rotation.x = st.sit ? -1.5 : (st.legR ?? -sw * amp);
    hips.rotation.set(0, 0, 0); hips.position.x = 0; hips.position.z = 0; legs.L.rotation.z = 0; legs.R.rotation.z = 0;
    head.rotation.set((st.headPitch || 0) + Math.sin(t * .9 + sd * 2) * .035 * idle + nod, (st.headYaw || 0) + Math.sin(t * .47 + sd * 3) * .09 * idle, (st.headRoll || 0) + Math.sin(t * .7 + sd) * .03 * idle);
    // motion capture (src/engine/mocap.js): st.mo = pose frame; st.moAmp scales the body rotations; st.armL / st.armR still override an arm;
    // lean, twist and head angles add on top. Hips height keeps the lower foot on the ground (straight R6 legs) unless st.moFree
    // (sitting, falling: the clip's own hip height). st.moDrop lowers the hips (metres in body units).
    if (st.mo) { const m = st.mo, w = st.moAmp ?? 1;
      hips.rotation.set(m.hr[0] * w, m.hr[1] * w, m.hr[2] * w);
      spine.rotation.set(m.s[0] * w + (st.lean || 0), m.s[1] * w + (st.twist || 0), m.s[2] * w);
      arms.L.sh.rotation.set(aL ? aL[0] : m.aL[0], 0, aL ? aL[1] || 0 : m.aL[1]);
      arms.R.sh.rotation.set(aR ? aR[0] : m.aR[0], 0, aR ? -(aR[1] || 0) : m.aR[1]);
      legs.L.rotation.set(m.lL[0], 0, m.lL[1]); legs.R.rotation.set(m.lR[0], 0, m.lR[1]);
      const vert = (l) => Math.cos(l[0]) * Math.cos(l[1]);
      hips.position.set(m.h[0] * U * 2, (st.moFree ? U * 2 * (1 + m.h[1]) : U * 2 * Math.max(vert(m.lL), vert(m.lR))) - (st.moDrop || 0), m.h[2] * U * 2);
      head.rotation.set(m.n[0] * w + (st.headPitch || 0), m.n[1] * w + (st.headYaw || 0), m.n[2] * w + (st.headRoll || 0));
    }
    const e = st.expr || 'neutral'; const blink = st.noBlink ? 0 : (((t + (S.seed || 0) * 1.3) % 3.1) < .11 ? 1 : 0);
    const sf = st.shadowForm || 0;
    let fe = sf > .5 ? (st.shadowExpr || 'shadow') : (blink && ['neutral', 'smile', 'sad', 'talk', 'smirk', 'angry'].includes(e) ? 'closed' : e);
    if (st.talking && sf <= .5 && Math.sin(t * 21 + sd) > -.1) fe = st.talkExpr || 'talk';
    const ft = faceTex(fe, S.face); if (faceMat.map !== ft) { faceMat.map = ft; if (S.litFace) faceMat.emissiveMap = ft; faceMat.needsUpdate = true; }
    faceMat.opacity = st.faceOpacity ?? 1;
    faceMat.color.setScalar(st.faceDim ?? C.faceDim ?? 1);  // unlit faces: dim them in dark scenes so the eyes don't look like they glow
    if (btn) { const bc = new THREE.Color(st.button || S.button); btn.material.color.copy(bc).multiplyScalar(st.buttonGlow ?? 1); btn.visible = st.buttonOff !== true; }
    for (const f of floats) f.visible = !!st.floaties;
    for (const o of ownList) { o.m.color.copy(o.c).lerp(black, sf); if (o.hasMap) o.m.color.lerp(black, sf); }
    // fake shadow
    const sl = st.shadowLen ?? 0;
    shadow.visible = sl > 0 && root.visible;
    if (shadow.visible) { const H = C.height(); shadow.scale.set(H * (st.shadowW ?? 1), 1, H * sl); shadow.rotation.y = (st.shadowDir ?? 0) - (st.yaw || 0); shadow.material.opacity = st.shadowOp ?? .55; }
  };
  // reach(side, worldPoint): the [x, z] arm angles (as in state.armL / state.armR) that point the arm at the point, so the hand lands on it.
  // Call after apply() (it reads the current pose). Returns { arm, dist, len }: dist > len means the point is out of reach (move the body).
  const _q = new THREE.Vector3();
  C.reach = (side, p) => { root.updateMatrixWorld(true); const a = arms[side], sh = a.sh;
    const local = spine.worldToLocal(_q.copy(p)).sub(sh.position); const len = U * 2.0 * (spine.getWorldScale(new THREE.Vector3()).y || 1);
    const d = local.clone().normalize(); const az = Math.asin(Math.max(-1, Math.min(1, d.x))); const ax = Math.atan2(-d.z, -d.y);
    return { arm: [ax, side === 'L' ? az : -az], dist: local.length() * (spine.getWorldScale(new THREE.Vector3()).y || 1), len }; };
  const _v = new THREE.Vector3();
  // world position of a named point: head (top of head), face, pocket (chest pocket opening), back, handL/handR, feet
  C.anchor = (name = 'head') => { root.updateMatrixWorld(true);
    if (name === 'head') return head.localToWorld(_v.set(0, HH * .62, 0)).clone();
    if (name === 'face') return head.localToWorld(_v.set(0, 0, HW * .5)).clone();
    if (name === 'pocket') return spine.localToWorld(_v.set(U * .5, U * 1.62, U * .56)).clone();
    if (name === 'chest') return spine.localToWorld(_v.set(-U * .2, U * 1.0, U * .55)).clone();
    if (name === 'back') return spine.localToWorld(_v.set(0, U * 1.2, -U * .6)).clone();
    if (name === 'handL') return arms.L.grip.localToWorld(_v.set(0, 0, 0)).clone();
    if (name === 'handR') return arms.R.grip.localToWorld(_v.set(0, 0, 0)).clone();
    return root.localToWorld(_v.set(0, 0, 0)).clone(); };
  C.head = head; C.HW = HW; C.HH = HH; C.arms = arms;   // for things worn on the head (episode 4: the black eye in the mirror)
  C.apply({});
  return C;
}

// simple blocky dog
export function makeDog(color = '#b98b5a') {
  const g = new THREE.Group(); const m = mat(color), d = mat('#6b4a2f');
  box(.34, .3, .7, m, g, 0, .42, 0, .05); const head = box(.3, .3, .32, m, g, 0, .62, .42, .06); box(.16, .13, .16, m, g, 0, .56, .62, .03); box(.07, .06, .05, mat('#1b1b1b'), g, 0, .6, .71);
  for (const s of [-1, 1]) { box(.08, .16, .1, d, g, s * .13, .78, .36, .02); box(.03, .05, .02, mat('#111'), g, s * .08, .68, .585); }
  const legs = []; for (const [x, z] of [[-.11, .26], [.11, .26], [-.11, -.26], [.11, -.26]]) { const p = new THREE.Group(); p.position.set(x, .3, z); g.add(p); box(.1, .3, .1, m, p, 0, -.15, 0); legs.push(p); }
  const tail = new THREE.Group(); tail.position.set(0, .52, -.36); g.add(tail); box(.07, .07, .28, d, tail, 0, .05, -.12);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.4, 16), new THREE.MeshBasicMaterial({ color: '#0a0c1a', transparent: true, opacity: .4, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .014; shadow.scale.set(.8, 1.3, 1); g.add(shadow);
  return { root: g, apply: (st = {}) => { const t = st.t || 0; g.visible = st.visible !== false; g.position.set(st.x || 0, st.y || 0, st.z || 0); g.rotation.y = st.yaw || 0; const w = st.walk || 0; legs.forEach((l, i) => l.rotation.x = Math.sin(t * 12 + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)) * .6 * w); tail.rotation.y = Math.sin(t * 16) * .6 * (st.wag ?? .3); head.rotation.x = st.bark ? -Math.abs(Math.sin(t * 14)) * .25 : 0; g.position.y += st.bark ? Math.abs(Math.sin(t * 14)) * .04 : 0; } };
}
