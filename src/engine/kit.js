// The shot and action kit (the user, 2026-12-04: "find a way that each video is exactly the same in animation and sound").
// Everything here is episode 3's approved code ("One Undo", src/episodes/ep03/film.js), moved into one place unchanged:
// the renderer and look 2, the sky gradients, the grade, the motes, the sun and shadow box that follow the camera, the shot table
// S(), the cameras F() and C() with their drift, the poses, grab(), and the render loop. A new episode supplies only its cast, its
// sets and its shots, and uses the framings and actions below instead of writing its own.
//
//   const K = makeKit(canvas, TL, opts, { town: {...makeTown options}, cast: { name: blockySpec, ... } });
//   K.S(b0, b1, f0, f1, 'town', 'gold', ({ k, T }) => { K.A.me({...}); K.FR.face('me', yaw, k); }, meta);
//   return K.finish();
//
// Framings (FR), from episode 3's shots and RECIPE 3c.5 -- use these, do not invent camera maths per shot:
//   FR.establish(p0, l0, p1, l1, k)     high over the rooftops to open a place (C)
//   FR.wide(c, w, h, yaw, k, o)         whole bodies with the set; action that needs space (w 3.4-7.5)
//   FR.full(who, yaw, k, o)             one whole body, eye level (w 2.4)
//   FR.two(a, b, yaw, k, o)             a two-shot at eye level (w ~2.3)
//   FR.group(names, yaw, k, o)          everyone in names, whole bodies
//   FR.face(who, yaw, k, o)             waist up at eye level (w 1.3); few of these (episode 1 grammar)
// Actions (ACT) -- poses and moves from episode 3:
//   ACT.SHOW, POINT, CROSS, HANG, PRESS, laugh(T, x), talk(T) -> {expr:'talk', talking}, walkTo(a, b, k), cry, shock
import * as THREE from 'three';
import { makeBlocky, BLOCKY } from './blocky.js';
import { makeLook2 } from './look2.js';
import { makeTown, glow } from './world.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const eout = t => 1 - Math.pow(1 - clamp(t), 3);
const PI = Math.PI;

export const GRADES = {  // [contrast, saturation, vignette, tint] -- episode 3 look 2, plus 'snow' (cold daylight) and 'dawn'
  day: [1.07, 1.06, .3, [1, 1, 1]], storm: [1.12, .9, .36, [.94, .98, 1.06]], flash: [1.04, 1.0, .32, [1.08, 1.0, .86]],
  snow: [1.07, 1.0, .3, [.98, 1.0, 1.03]], dawn: [1.06, 1.02, .32, [1.03, .99, 1.0]], under: [1.1, .8, .45, [.8, .95, 1.1]],
  night: [1.1, .9, .4, [.82, .92, 1.16]],
};

export function makeKit(canvas, TL, opts = {}, spec = {}) {
  const W = opts.width || 1080, H = opts.height || 1920;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(35, W / H, .05, 700);
  const LV = (typeof window !== 'undefined' && window.LOOKV) || {};
  const LK = spec.look || {};   // optional per-episode look (episode 5 v2, after reel r14): shadowRadius, aperture, hemi, sun
  const L = makeLook2(renderer, cam, W, H, { exposure: LV.exp ?? 1.15, envIntensity: .5, toneMapping: THREE.NeutralToneMapping, ao: LV.ao ?? .7, shadowRadius: LK.shadowRadius }); const bloom = L.bloom;

  // ---------- the town (episode 3) ----------
  const town = makeTown(spec.town || {});
  const HEMI = town.scene.children.find(o => o.isHemisphereLight);
  const grad = (top, mid, bot) => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const lg = g.createLinearGradient(0, 0, 0, 256); lg.addColorStop(0, top); lg.addColorStop(.55, mid); lg.addColorStop(1, bot); g.fillStyle = lg; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const SKYG = { gold: grad('#8fbde8', '#cfe0ee', '#ffe3c2'), morning: grad('#a9d2f2', '#dcecf6', '#fff1dc'), dusk: grad('#3c3c66', '#6e5c88', '#c98c80'),
    snow: grad('#9cc0e2', '#d8e6f0', '#f4efe8'), dawn: grad('#7f9cc8', '#d8c8d8', '#ffd9b8'), night: grad('#060a1c', '#13204a', '#2a3a6a') };
  const SKY = town.scene.children.find(o => o.isMesh && o.geometry.type === 'SphereGeometry' && o.material.side === THREE.BackSide); const CLOUDS = town.scene.children.find(o => o.isGroup && o.children.length && o.children.every(c => c.isSprite));
  { const sc = town.sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.updateProjectionMatrix(); }
  const black = new THREE.Scene(); black.background = new THREE.Color('#000');
  const SCN = { town: town.scene, black };            // more scenes (interiors): K.SCN.name = { scene, env, setup(T) }
  const extras = {};                                   // props shown only in the shots that place them (K.put)

  // ---------- cast (episode 1 sizes: kids .6-.66, adults .8-.86; look 2 rounding) ----------
  BLOCKY.round = 2.6;
  const cast = {}; for (const [k, s] of Object.entries(spec.cast || {})) cast[k] = makeBlocky(s);
  const state = {}; const A = {}; const addActor = (k) => { A[k] = (st) => { state[k] = st; cast[k].apply(st); return cast[k]; }; };
  for (const k of Object.keys(cast)) addActor(k);

  // full-screen wash, motes (episode 1/3)
  const wash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); wash.renderOrder = 99;
  const W8 = { col: '#ffffff', op: 0 };
  const moteN = 260; const moteBase = new Float32Array(moteN * 3); for (let i = 0; i < moteN; i++) { const r = (n) => ((Math.sin(i * 91.7 + n * 13.1) * 43758.5453) % 1 + 1) % 1; moteBase[i * 3] = (r(1) - .5) * 14; moteBase[i * 3 + 1] = r(2) * 6; moteBase[i * 3 + 2] = (r(3) - .5) * 14; }
  const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(moteN * 3), 3));
  const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ map: glow.tex || null, color: '#fff1c8', size: .07, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  // motes fall faster as snow when fall > 0
  const updateMotes = (T, scene, col, size, op, fall = .08) => { const p = moteGeo.attributes.position; const c = cam.position; for (let i = 0; i < moteN; i++) { const bx = moteBase[i * 3], by = moteBase[i * 3 + 1], bz = moteBase[i * 3 + 2]; let x = bx + Math.sin(T * .35 + i) * .6 + T * .25, y = by + Math.sin(T * .5 + i * 1.7) * .3 - (T * fall % 6), z = bz + Math.cos(T * .3 + i * .7) * .6; x = ((x - c.x) % 14 + 21) % 14 - 7 + c.x; y = ((y) % 6 + 6) % 6 + .1; z = ((z - c.z) % 14 + 21) % 14 - 7 + c.z; p.setXYZ(i, x, y, z); } p.needsUpdate = true; motes.material.color.set(col); motes.material.size = size; motes.material.opacity = op; if (motes.parent !== scene) scene.add(motes); motes.visible = true; };

  // ---------- shot table (episode 1/3) ----------
  const BE = TL.beats; const bt = i => (i < BE.length ? BE[i].start : TL.duration);
  const shots = [];
  const WORDS = BE.flatMap(b => b.words); const spk = T => WORDS.some(w => T >= w[1] - .02 && T <= w[2]);
  const spkBy = (T, who) => BE.some(b => b.speaker === who && b.words.some(w => T >= w[1] - .02 && T <= w[2]));   // a character's own line
  const BI = {}; BE.forEach((b, n) => { BI[b.i ?? n] = n; });   // story beat number (narration2.json "i") -> timeline index
  const ix = (i) => BI[i] ?? i;
  const wt = (b, w) => BE[ix(b)].words[w][1];
  const at = (b0, f, a, z) => (typeof f === 'object' && f.t !== undefined ? f.t - .03 : typeof f === 'object' ? (f.w <= 0 ? a - .03 : (BE[b0].words[f.w - 1][2] + BE[b0].words[f.w][1]) / 2 - .02) : f === 0 ? a - .03 : f === 1 ? z - .03 : lerp(a, z, f));
  // S(beat0, beat1, from, to, set, mode, fn, meta): beats are story numbers ("i"); from/to fractions or {w: i} = the gap before word i
  const S = (b0, b1, f0, f1, set, mode, fn, meta = {}) => { const i0 = ix(b0), i1 = b1 >= 999 ? BE.length : ix(b1); const a = bt(i0), z = bt(i1); shots.push({ t0: Math.max(0, at(i0, f0, a, z)), t1: at(i0, f1, a, z), set, mode, fn, allow: meta.allow || [], touch: meta.touch || [], look: meta.look || (mode === 'dusk' ? 'storm' : mode === 'snow' ? 'snow' : mode === 'dawn' ? 'dawn' : mode === 'night' ? 'night' : LK.dayLook || 'day') }); };
  const ASP = W / H; let CT = 0; const FOC = new THREE.Vector3(); let FD = 5;
  const F = (c, w, h, yaw, pitch, k, o = {}) => {
    const fov = o.fov || 40, th = Math.tan(fov * PI / 360), tw = th * ASP; const e = ease(k);
    let dist = Math.max(w / (2 * tw), h / (2 * th)) * (o.pad || 1.06) * (1 - (o.push ?? .08) * e);
    const y = yaw + (o.orbit || 0) * (e - .5), p = pitch + (o.tilt || 0) * (e - .5);
    cam.position.set(c[0] + Math.sin(y) * Math.cos(p) * dist, Math.max(.12, c[1] + Math.sin(p) * dist), c[2] + Math.cos(y) * Math.cos(p) * dist);
    if (!o.still) { const D = dist * .012; cam.position.x += Math.sin(CT * .9 + 1) * D; cam.position.y += Math.sin(CT * .73 + 2) * D * .7; }
    if (o.shake) { cam.position.x += Math.sin(CT * 31) * .014 * o.shake; cam.position.y += Math.sin(CT * 37 + 1) * .014 * o.shake; }
    cam.up.set(0, 1, 0); cam.lookAt(c[0], c[1], c[2]); cam.fov = fov; cam.updateProjectionMatrix(); FOC.set(c[0], 0, c[2]); FD = cam.position.distanceTo(new THREE.Vector3(c[0], c[1], c[2]));
  };
  // C(): an explicit camera position (inside rooms always use C, never F: in a vertical frame F backs out through the wall)
  const C = (p0, l0, p1, l1, k, fov = 40) => { const e = ease(k); cam.position.set(lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e), lerp(p0[2], p1[2], e)); const D = .018; cam.position.x += Math.sin(CT * .9 + 1) * D; cam.position.y += Math.sin(CT * .73 + 2) * D * .7; cam.up.set(0, 1, 0); const lx = lerp(l0[0], l1[0], e), ly = lerp(l0[1], l1[1], e), lz = lerp(l0[2], l1[2], e); cam.lookAt(lx, ly, lz); cam.fov = fov; cam.updateProjectionMatrix(); FOC.set(lx, 0, lz); FD = cam.position.distanceTo(new THREE.Vector3(lx, ly, lz)); };
  const put = (name, x, y, z) => { const o = extras[name]; o.visible = true; o.position.set(x, y, z); return o; };
  const gripOf = (who, side = 'R') => { const v = new THREE.Vector3(); cast[who].arms[side].grip.getWorldPosition(v); return v; };
  const grab = (who, pts) => { const st = { ...state[who] }; for (const [side, p] of pts) { const r = cast[who].reach(side, p); st['arm' + side] = r.arm; } A[who](st); };

  // ---------- framings (episode 3's numbers) ----------
  const FR = {
    establish: (p0, l0, p1, l1, k) => C(p0, l0, p1, l1, k, 50),
    wide: (c, w, h, yaw, k, o = {}) => F(c, w, h, yaw, o.pitch ?? .1, k, { push: .08, ...o }),
    full: (who, yaw, k, o = {}) => { const p = cast[who].anchor('feet'), hh = cast[who].height(); F([p.x, hh * .55, p.z], hh * 1.15, hh * 1.25, yaw, o.pitch ?? .04, k, { push: .1, ...o }); },
    two: (a, b, yaw, k, o = {}) => { const p = cast[a].anchor('face'), q = cast[b].anchor('face'); const y = o.y ?? Math.min(p.y, q.y) - .45; F([(p.x + q.x) / 2, y, (p.z + q.z) / 2], o.w || Math.max(2.3, p.distanceTo(q) + 1.2), o.h || 1.9, yaw, o.pitch ?? 0, k, { push: .1, ...o }); },
    group: (names, yaw, k, o = {}) => { const ps = names.map(n => cast[n].anchor('feet')); const cx = ps.reduce((s, p) => s + p.x, 0) / ps.length, cz = ps.reduce((s, p) => s + p.z, 0) / ps.length; const sp = Math.max(...ps.map(p => Math.hypot(p.x - cx, p.z - cz))); F([cx, o.y ?? .9, cz], o.w || Math.max(3, sp * 2 + 1.4), o.h || 2.6, yaw, o.pitch ?? .12, k, { push: .1, ...o }); },
    face: (who, yaw, k, o = {}) => { const f = cast[who].anchor('face'); F([f.x, f.y - (o.dy ?? .3), f.z], o.w || 1.3, (o.w || 1.3) * (o.hk || 1.0), yaw, o.pitch ?? 0, k, { push: .12, ...o }); },
  };
  // ---------- actions (episode 3's poses) ----------
  const ACT = {
    PRESS: { armL: [-1.45, -.45], armR: [-1.35, -.75] }, SHOW: { armL: [-.95, .28] }, POINT: { armR: [-1.6, .1] },
    CROSS: { armL: [-1.25, -.75], armR: [-1.25, -.75] }, HANG: { armL: [-3.05, .08], armR: [-3.05, .08] }, HANDS_UP: { armL: [-2.9, .5], armR: [-2.9, .5] },
    HUG: { armL: [-1.4, -.7], armR: [-1.4, -.7] }, REACH: { armR: [-1.7, -.1] },
    laugh: (T, x = 0) => ({ expr: 'laugh', armR: [-1.6 + Math.sin(T * 9 + x) * .15, .1], lean: .08 + Math.abs(Math.sin(T * 7 + x)) * .08 }),
    talk: (T, who) => ({ expr: 'talk', talking: who ? spkBy(T, who) : spk(T) }),
    walkTo: (a, b, k) => ({ x: lerp(a[0], b[0], k), z: lerp(a[1], b[1], k), walk: k > 0 && k < 1 ? 1 : 0, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }),
  };

  const hooks = { reset: [], post: [] };
  const finish = () => {
    shots.sort((a, b) => a.t0 - b.t0);
    const render = (frame) => {
      const T = frame / TL.fps; let s = shots[0]; for (const x of shots) if (T >= x.t0) s = x;
      const S_ = SCN[s.set]; const scene = S_.isScene ? S_ : S_.scene;
      for (const k of Object.keys(state)) delete state[k];
      for (const o of Object.values(extras)) o.visible = false;
      town.mayorShadow.visible = false; town.key.intensity = 0;
      for (const f of hooks.reset) f(s, T);
      let envK = 1;
      if (s.set === 'town') {
        const m = town.setMode(s.mode === 'snow' ? 'noon' : s.mode === 'dawn' ? 'morning' : s.mode, [0, 0, -20]); renderer.toneMappingExposure = (LV.exp ?? 1.05) * m.exp;
        const cold = s.mode === 'snow' || s.mode === 'dawn'; if (cold) renderer.toneMappingExposure *= .82;   // snow is bright: expose down (episode 4)
        HEMI.intensity = m.hemi[2] * (LV.hemi ?? LK.hemi ?? .5) * (cold ? .75 : 1); town.sun.intensity = m.sun[1] * (LV.sun ?? LK.sun ?? 1.0) * (cold ? .85 : 1);
        if (SKY) SKY.visible = false; if (CLOUDS) CLOUDS.visible = false; town.scene.background = SKYG[s.mode] || SKYG.gold;
        envK = s.mode === 'dusk' ? .9 : 1;
      } else { renderer.toneMappingExposure = (LV.exp ?? 1.05) * (S_.exp ?? 1); envK = S_.env ?? 1; if (S_.setup) S_.setup(s, T); }
      for (const c of Object.values(cast)) c.faceDim = s.mode === 'dusk' ? .62 : s.mode === 'night' ? (LK.nightFace ?? .7) : 1;
      W8.op = 0; CT = T; const t = T - s.t0, d = s.t1 - s.t0; s.fn({ t, d, k: clamp(t / d), T });
      if (s.set === 'town') { const mo = town.modes[s.mode === 'snow' ? 'noon' : s.mode === 'dawn' ? 'morning' : s.mode]; town.sun.position.set(FOC.x + mo.sun[2][0], mo.sun[2][1], FOC.z + mo.sun[2][2]); town.sun.target.position.copy(FOC); town.sun.target.updateMatrixWorld(); }
      for (const f of hooks.post) f(s, T, scene);
      for (const [k, c] of Object.entries(cast)) { const st = state[k]; if (st) { if (c.root.parent !== scene && !c.keepParent) scene.add(c.root); } else c.root.visible = false; }
      const MOTE = { gold: ['#ffe2a8', .06, .7], morning: ['#fff6e0', .05, .55], dusk: ['#cfe0ff', .03, .25], snow: ['#ffffff', .035, .55, .9], dawn: ['#fff2e6', .03, .45, .6], night: ['#cfe0ff', .03, .3] }[s.mode];
      if (W8.op > 0) { if (wash.parent !== scene) scene.add(wash); wash.visible = true; wash.material.color.set(W8.col); wash.material.opacity = W8.op; const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); wash.position.copy(cam.position).addScaledVector(fwd, Math.max(.06, cam.near * 1.5)); wash.quaternion.copy(cam.quaternion); } else wash.visible = false;
      if (MOTE && s.set === 'town') updateMotes(T, scene, ...MOTE); else motes.visible = false;
      const BL = s.mode === 'dusk' || s.mode === 'night' ? [.3, .45, 1.3] : [.15, .45, 1.1]; bloom.strength = BL[0]; bloom.radius = BL[1]; bloom.threshold = BL[2];
      const G = GRADES[s.look] || GRADES.day; L.gradeSet(G[0], G[1], G[2], G[3]);
      if (typeof window !== 'undefined' && window.CAM) { cam.position.set(...window.CAM.p); cam.lookAt(...window.CAM.t); cam.fov = window.CAM.fov || cam.fov; cam.updateProjectionMatrix(); FD = cam.position.distanceTo(new THREE.Vector3(...window.CAM.t)); }   // debug only: a free camera (tools/look.cjs)
      if (typeof window !== 'undefined' && window.NO_DRAW) return { shot: shots.indexOf(s), anchors: {} };   // tools/overlap.cjs only needs positions
      L.setScene(scene, envK * (LV.env ?? .5)); L.focus(FD, FD > (LK.dofMax ?? 9) ? 0 : (LK.aperture ?? .0018)); L.render();
      return { shot: shots.indexOf(s), anchors: {} };
    };
    const bodies = () => { const out = {}; for (const [k, c] of Object.entries(cast)) if (c.root.visible && c.root.parent) out[k] = c.root; for (const [k, o] of Object.entries(extras)) if (o.visible && o.userData.body) out[k] = o; return out; };
    return { render, shots, overlays: [], renderer, cast, bodies, X: { cam, town, SCN } };
  };
  return { THREE, renderer, cam, L, town, SCN, extras, cast, A, state, addActor, S, F, C, FR, ACT, put, grab, gripOf, BE, bt, wt, ix, spk, spkBy, wash: W8, hooks, finish, PI, clamp, lerp, ease, eout, makeBlocky };
}
