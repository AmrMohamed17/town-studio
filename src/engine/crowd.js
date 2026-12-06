// Instanced crowds of low-detail blocky extras (50-300 people at the cost of ~8 draw calls).
// makeCrowd({ n, seed, place(i, r) -> {x, z, yaw, h} }) -> { group, update(T, o) }
// update options: expr ('smile'|'happy'|'shock'|'angry'|'laugh'), mode ('idle'|'cheer'|'walk'|'yell'|'point'), look [x, z] (turn toward),
// walkDir (radians) + speed, wave (0..1 share of people waving), visible
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const SKIN = ['#f2c9a0', '#e9b98f', '#c98d62', '#8d5a3c', '#f0c8a8', '#d9a57a', '#a8704a'];
const TOPS = ['#d8483f', '#3f6fa8', '#f2c230', '#4f9a8a', '#8a5a9a', '#e8843a', '#6ab0d8', '#3f8f5a', '#f1efe9', '#c8302a', '#2f4a5a', '#e86a9a'];
const PANTS = ['#2f3550', '#3a3a44', '#4a5a7a', '#6a6a72', '#3a4a3a', '#5a4634', '#22242e'];
const HAIR = ['#2c2320', '#5a3a22', '#e8c65a', '#a8482c', '#1c1a1a', '#c9c9c9', '#7a4a2c'];

const faceCache = {};
function faceTex(expr) {
  if (faceCache[expr]) return faceCache[expr];
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#1b1b22'; g.strokeStyle = '#1b1b22'; g.lineWidth = 4; g.lineCap = 'round';
  const eyes = (r = 5) => { g.beginPath(); g.ellipse(22, 28, r * .8, r, 0, 0, 7); g.ellipse(42, 28, r * .8, r, 0, 0, 7); g.fill(); };
  if (expr === 'shock') { eyes(6.5); g.beginPath(); g.ellipse(32, 46, 5, 7, 0, 0, 7); g.fill(); }
  else if (expr === 'angry') { eyes(); g.beginPath(); g.moveTo(14, 16); g.lineTo(28, 21); g.moveTo(50, 16); g.lineTo(36, 21); g.stroke(); g.beginPath(); g.moveTo(24, 47); g.quadraticCurveTo(32, 41, 40, 47); g.stroke(); }
  else if (expr === 'laugh' || expr === 'happy') { g.beginPath(); g.arc(22, 30, 5, Math.PI, 0); g.arc(42, 30, 5, Math.PI, 0); g.stroke(); g.fillStyle = '#5a1a20'; g.beginPath(); g.moveTo(20, 40); g.quadraticCurveTo(32, 58, 44, 40); g.closePath(); g.fill(); }
  else if (expr === 'yell') { eyes(); g.beginPath(); g.moveTo(14, 17); g.lineTo(28, 22); g.moveTo(50, 17); g.lineTo(36, 22); g.stroke(); g.fillStyle = '#5a1a20'; g.beginPath(); g.ellipse(32, 46, 8, 7, 0, 0, 7); g.fill(); }
  else { eyes(); g.beginPath(); g.moveTo(24, 43); g.quadraticCurveTo(32, 50, 40, 43); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; faceCache[expr] = t; return t;
}

export function makeCrowd({ n = 80, seed = 1, place }) {
  const U = .4, HW = .58, HH = .54;
  const r = (() => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
  const people = []; for (let i = 0; i < n; i++) { const p = place(i, r); people.push({ x: p.x, z: p.z, yaw: p.yaw || 0, h: p.h ?? (.62 + r() * .38), ph: r() * 6.28, sp: .8 + r() * .5, wave: r(), skin: SKIN[Math.floor(r() * SKIN.length)], top: TOPS[Math.floor(r() * TOPS.length)], pants: PANTS[Math.floor(r() * PANTS.length)], hair: HAIR[Math.floor(r() * HAIR.length)], hat: r() < .25 }); }
  const group = new THREE.Group();
  const std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: .85, ...o });
  const faceMat = std({ map: faceTex('smile') }); const skinMat = std();
  const parts = {
    torso: new THREE.InstancedMesh(new RoundedBoxGeometry(U * 2, U * 2, U, 2, .05), std(), n),
    armL: new THREE.InstancedMesh(new RoundedBoxGeometry(U * .92, U * 2, U * .92, 2, .04), std(), n),
    armR: new THREE.InstancedMesh(new RoundedBoxGeometry(U * .92, U * 2, U * .92, 2, .04), std(), n),
    legL: new THREE.InstancedMesh(new RoundedBoxGeometry(U * .96, U * 2, U * .96, 2, .04), std(), n),
    legR: new THREE.InstancedMesh(new RoundedBoxGeometry(U * .96, U * 2, U * .96, 2, .04), std(), n),
    head: new THREE.InstancedMesh(new THREE.BoxGeometry(HW, HH, HW), [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat], n),
    hair: new THREE.InstancedMesh(new RoundedBoxGeometry(HW * 1.06, HH * .32, HW * 1.06, 2, .08), std({ roughness: .95 }), n),
  };
  const col = new THREE.Color();
  people.forEach((p, i) => { parts.torso.setColorAt(i, col.set(p.top)); parts.armL.setColorAt(i, col.set(p.top)); parts.armR.setColorAt(i, col.set(p.top)); parts.legL.setColorAt(i, col.set(p.pants)); parts.legR.setColorAt(i, col.set(p.pants)); parts.head.setColorAt(i, col.set(p.skin)); parts.hair.setColorAt(i, col.set(p.hat ? TOPS[(i * 7) % TOPS.length] : p.hair)); });
  for (const m of Object.values(parts)) { m.instanceColor.needsUpdate = true; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; group.add(m); }
  const M = new THREE.Matrix4(), B = new THREE.Matrix4(), L = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pv = new THREE.Vector3(), sv = new THREE.Vector3();
  const local = (x, y, z, rx = 0, ry = 0, rz = 0, ox = 0, oy = 0, oz = 0) => { L.makeRotationFromEuler(e.set(rx, ry, rz)); L.setPosition(x, y, z); const O = new THREE.Matrix4().makeTranslation(ox, oy, oz); return L.multiply(O); };
  let curExpr = 'smile';
  const update = (T, o = {}) => {
    group.visible = o.visible !== false; if (!group.visible) return;
    if ((o.expr || 'smile') !== curExpr) { curExpr = o.expr || 'smile'; faceMat.map = faceTex(curExpr); faceMat.needsUpdate = true; }
    const mode = o.mode || 'idle';
    people.forEach((p, i) => {
      let x = p.x, z = p.z, yaw = p.yaw;
      if (o.walkDir !== undefined) { const d = (T * (o.speed || 1.2) * p.sp) % (o.loop || 30); x += Math.sin(o.walkDir) * d; z += Math.cos(o.walkDir) * d; yaw = o.walkDir; }
      if (o.stroll) { const L = o.loop || 16; const d = ((T * (o.speed || 1.1) * p.sp + p.ph * 3) % L) - L / 2; x += Math.sin(yaw) * d; z += Math.cos(yaw) * d; }
      if (o.look) yaw = Math.atan2(o.look[0] - x, o.look[1] - z) + (p.wave - .5) * .3;
      const t = T * p.sp + p.ph; const hop = mode === 'cheer' ? Math.max(0, Math.sin(t * 6)) * .08 : 0;
      B.compose(pv.set(x, hop + (o.y || 0), z), q.setFromEuler(e.set(0, yaw, 0)), sv.setScalar(p.h));
      const walk = mode === 'walk' || o.walkDir !== undefined || o.stroll ? Math.sin(t * 7.5) * .6 : 0;
      const idle = Math.sin(t * 1.3) * .03;
      let aL = -walk + idle, aR = walk - idle, zL = .05, zR = -.05;
      if (mode === 'cheer' && p.wave < (o.wave ?? .8)) { aL = -2.9 + Math.sin(t * 9) * .25; aR = -2.9 + Math.sin(t * 9 + 1) * .25; zL = .25; zR = -.25; }
      if (mode === 'yell') { aR = -1.6 + Math.sin(t * 8) * .25; aL = -.4; }
      if (mode === 'point') { aR = -1.55; zR = -.05; }
      let hide = false; if (o.cam) { const dx = x - o.cam.x, dz = z - o.cam.z; if (dx * dx + dz * dz < (o.clear ?? 1.3) ** 2 && o.cam.y < 2.6 * p.h) hide = true; }
      if (o.cam && o.see) { const ax = o.see[0] - o.cam.x, az = o.see[1] - o.cam.z, L = ax * ax + az * az, u = Math.max(0, Math.min(1, ((x - o.cam.x) * ax + (z - o.cam.z) * az) / L)), ex = o.cam.x + ax * u - x, ez = o.cam.z + az * u - z; if (ex * ex + ez * ez < (o.seeR ?? .9) ** 2) hide = true; }   // keep the line of sight to o.see clear
      if (o.avoid) for (const [ax, az, ar] of o.avoid) if ((x - ax) ** 2 + (z - az) ** 2 < ar * ar) hide = true;
      if (hide) B.makeScale(0, 0, 0);
      const set = (m, Lm) => { M.multiplyMatrices(B, Lm); m.setMatrixAt(i, M); };
      if (o.mo) { // motion capture: o.mo(person, i, t) -> pose frame (src/engine/mocap.js); approximate pivots for the background
        const m = o.mo(p, i, t, mode); if (m) { const vert = (l) => Math.cos(l[0]) * Math.cos(l[1]); const dy = U * 2 * (Math.max(vert(m.lL), vert(m.lR)) - 1);
          const sx = m.s[0] + m.hr[0], sy = m.s[1] + m.hr[1], sz = m.s[2] + m.hr[2];
          set(parts.torso, local(0, U * 2 + dy, 0, sx, sy, sz, 0, U, 0));
          set(parts.armL, local(U * 1.48, U * 3.86 + dy, 0, m.aL[0] + sx, sy, m.aL[1], 0, -U * .95, 0));
          set(parts.armR, local(-U * 1.48, U * 3.86 + dy, 0, m.aR[0] + sx, sy, m.aR[1], 0, -U * .95, 0));
          set(parts.legL, local(U * .5, U * 2 + dy, 0, m.lL[0], m.hr[1], m.lL[1], 0, -U, 0));
          set(parts.legR, local(-U * .5, U * 2 + dy, 0, m.lR[0], m.hr[1], m.lR[1], 0, -U, 0));
          const hx = m.n[0] + sx + (o.headPitch || 0), hy = m.n[1] + sy;
          set(parts.head, local(0, U * 4 + HH / 2 + .02 + dy, 0, hx, hy));
          set(parts.hair, local(0, U * 4 + HH * .9 + dy, 0, hx, hy, 0, 0, HH * .02, 0)); return; } }
      set(parts.torso, local(0, U * 3, 0, (mode === 'yell' ? .12 : 0) + idle * .5));
      set(parts.armL, local(U * 1.48, U * 3.86, 0, aL, 0, zL, 0, -U * .95, 0));
      set(parts.armR, local(-U * 1.48, U * 3.86, 0, aR, 0, zR, 0, -U * .95, 0));
      set(parts.legL, local(U * .5, U * 2, 0, walk, 0, 0, 0, -U, 0));
      set(parts.legR, local(-U * .5, U * 2, 0, -walk, 0, 0, 0, -U, 0));
      const hp = Math.sin(t * 1.1) * .05 + (mode === 'cheer' ? -.15 : 0);
      set(parts.head, local(0, U * 4 + HH / 2 + .02, 0, hp, Math.sin(t * .5) * .15));
      set(parts.hair, local(0, U * 4 + HH * .9, 0, hp, Math.sin(t * .5) * .15, 0, 0, HH * .02, 0));
    });
    for (const m of Object.values(parts)) m.instanceMatrix.needsUpdate = true;
  };
  return { group, update, people };
}

// helpers for placement
export const rectPlace = (x0, x1, z0, z1, yaw = 0, jitter = .4) => (i, r) => ({ x: x0 + r() * (x1 - x0), z: z0 + r() * (z1 - z0), yaw: yaw + (r() - .5) * jitter });
