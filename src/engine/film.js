// The film: every shot is a pure function of time. createFilm(canvas, timeline) -> { render(frame) }
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { makeBlocky, makeDog, makeShadow, mat } from './blocky.js';
import { makeTown, makeClassroom, makeKitchen, makeBedroom, makeUnderbed, makeViewerRoom, B, glow, ctex } from './world.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eout = t => 1 - Math.pow(1 - clamp(t), 3);
const face = (dx, dz) => Math.atan2(dx, dz);

export function createFilm(canvas, TL, opts = {}) {
  const W = opts.width || 1080, H = opts.height || 1920;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(35, W / H, .1, 700);

  const composer = new EffectComposer(renderer); const rpass = new RenderPass(new THREE.Scene(), cam); composer.addPass(rpass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .35, .55, .82); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.setPixelRatio(1); composer.setSize(W, H);
  const town = makeTown(), cls = makeClassroom(), kit = makeKitchen(), bed = makeBedroom(), ub = makeUnderbed(), vr = makeViewerRoom();
  let fillI = 9; const fill = new THREE.PointLight('#aebcff', 9, 9, 1.5); const warm = new THREE.PointLight('#ffd2a8', 0, 7, 1.4);
  const black = new THREE.Scene(); black.background = new THREE.Color('#000');
  const SCN = { town: town.scene, class: cls.scene, kitchen: kit.scene, bedroom: bed.scene, underbed: ub.scene, viewer: vr.scene, black };

  // ---------- cast ----------
  const meSpec = { skin: '#f2c9a0', hair: 'messy', hairColor: '#5a3a22', top: '#3f8f5a', topKind: 'hoodie', pants: '#2f3550', shoes: '#f1efe9', height: .64, seed: 1 };
  const cast = {
    me: makeBlocky(meSpec),
    flat: makeBlocky({ ...meSpec, seed: 2 }),
    mia: makeBlocky({ skin: '#e9b98f', hair: 'pigtails', hairColor: '#2c2320', top: '#f2c230', topKind: 'raincoat', pants: '#4a78b8', shoes: '#c8483f', height: .6, seed: 3, face: { blush: 1, lashes: 1 } }),
    teacher: makeBlocky({ skin: '#f0c8a8', hair: 'bun', hairColor: '#7a4a2c', top: '#8a5a9a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: .84, seed: 4, skirt: '#3a3a44', pantsUnder: 1, face: { glasses: 1, lashes: 1 } }),
    mayor: makeBlocky({ skin: '#f0c0a0', hair: 'tophat', hairColor: '#1c1c22', top: '#22242e', topKind: 'suit', topOpts: { sash: '#b8262e' }, pants: '#22242e', shoes: '#101014', height: .98, seed: 5, belly: 1, face: { mustache: '#8c8c8c' } }),
    grey: makeBlocky({ skin: '#e8c4a4', hair: 'old', hairColor: '#c9c9c9', top: '#8a6a4a', topKind: 'coat', topOpts: { scarf: '#b8463a' }, pants: '#4a4a52', shoes: '#3a2a20', height: .8, seed: 6, face: { wrinkles: 1, glasses: 1, brow: '#c9c9c9' } }),
    mom: makeBlocky({ skin: '#f2c9a0', hair: 'bob', hairColor: '#6a4428', top: '#d86a5a', topKind: 'apron', pants: '#4a5a7a', shoes: '#f1efe9', height: .84, seed: 7, face: { lashes: 1, blush: 1 } }),
    k1: makeBlocky({ skin: '#c98d62', hair: 'short', hairColor: '#1c1a1a', top: '#d8483f', topKind: 'tee', topOpts: { stripe: '#f3f0e6' }, pants: '#3a3a44', shoes: '#f1efe9', height: .62, seed: 8, shortSleeve: 1 }),
    k2: makeBlocky({ skin: '#f2d2b0', hair: 'long', hairColor: '#e8c65a', top: '#6ab0d8', topKind: 'tee', pants: '#8a5a9a', shoes: '#f1efe9', height: .6, seed: 9, skirt: '#8a5a9a', shortSleeve: 1, face: { lashes: 1 } }),
    k3: makeBlocky({ skin: '#e9b98f', hair: 'cap', hairColor: '#e8843a', top: '#4a5a7a', topKind: 'hoodie', pants: '#6a6a72', shoes: '#22222a', height: .66, seed: 10 }),
    man: makeBlocky({ skin: '#d9a57a', hair: 'short', hairColor: '#3a2a20', top: '#c8a04a', topKind: 'coat', pants: '#3a4a3a', shoes: '#3a2a20', height: .86, seed: 11, face: { mustache: '#3a2a20' } }),
    woman: makeBlocky({ skin: '#f0c8a8', hair: 'long', hairColor: '#a8482c', top: '#4f9a8a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: .82, seed: 12, skirt: '#2f4a5a', pantsUnder: 1, face: { lashes: 1 } }),
    viewer: makeBlocky({ skin: '#e2b894', hair: 'short', hairColor: '#2a2422', top: '#6a6f82', topKind: 'hoodie', pants: '#2a2c38', shoes: '#22222a', height: .8, seed: 13 }),
  };
  const dog = makeDog();
  // props
  const paper = new THREE.Group(); { const t = ctex(256, 256, (g) => { g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, 256, 256); g.lineCap = 'round'; g.strokeStyle = '#3f8f5a'; g.lineWidth = 9; g.beginPath(); g.arc(128, 96, 44, 0, 7); g.stroke(); g.beginPath(); g.moveTo(128, 140); g.lineTo(128, 206); g.moveTo(92, 168); g.lineTo(164, 168); g.moveTo(128, 206); g.lineTo(98, 244); g.moveTo(128, 206); g.lineTo(158, 244); g.stroke(); g.strokeStyle = '#d8483f'; g.lineWidth = 7; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(24 + i * 26, 30 + (i % 3) * 8); g.lineTo(30 + i * 22, 8); g.stroke(); } g.fillStyle = '#2c2320'; g.beginPath(); g.arc(112, 88, 6, 0, 7); g.arc(146, 88, 6, 0, 7); g.fill(); g.strokeStyle = '#2c2320'; g.lineWidth = 5; g.beginPath(); g.arc(128, 100, 20, .3, 2.8); g.stroke(); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), new THREE.MeshStandardMaterial({ map: t, roughness: 1, side: THREE.DoubleSide })); paper.add(m); }
  const cane = new THREE.Group(); B(cane, .05, 1.0, .05, '#4a3018', 0, -.4, 0, { cast: false }); B(cane, .05, .05, .2, '#4a3018', 0, .1, .08, { cast: false });
  const flash = glow(new THREE.Group(), '#fff0c8', 1.6, 0, 0, 0, .8);
  const blanket = B(new THREE.Group(), 2.3, .5, 2.0, '#3f6fb8', 0, 0, 0, { r: .15, cast: false });
  const riser = new THREE.Group(); const riseSh = makeShadow(1); riseSh.material = riseSh.material.clone(); riseSh.material.transparent = false; riseSh.material.depthWrite = true; riseSh.rotation.y = Math.PI; riser.add(riseSh);
  const eyes = []; for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(.085, .05), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide, depthTest: false })); e.position.set(s * .1, .02, -.9); e.rotation.x = -Math.PI / 2; e.renderOrder = 6; riseSh.add(e); eyes.push(e); }
  riseSh.material.side = THREE.DoubleSide;
  const moteN = 260; const moteBase = new Float32Array(moteN * 3); for (let i = 0; i < moteN; i++) { const r = (n) => ((Math.sin(i * 91.7 + n * 13.1) * 43758.5453) % 1 + 1) % 1; moteBase[i * 3] = (r(1) - .5) * 14; moteBase[i * 3 + 1] = r(2) * 6; moteBase[i * 3 + 2] = (r(3) - .5) * 14; }
  const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(moteN * 3), 3));
  const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ map: glow.tex || null, color: '#fff1c8', size: .07, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  const updateMotes = (T, scene, col, size, op) => { const p = moteGeo.attributes.position; const c = cam.position; for (let i = 0; i < moteN; i++) { const bx = moteBase[i * 3], by = moteBase[i * 3 + 1], bz = moteBase[i * 3 + 2]; let x = bx + Math.sin(T * .35 + i) * .6 + T * .25, y = by + Math.sin(T * .5 + i * 1.7) * .3 - (T * .08 % 6), z = bz + Math.cos(T * .3 + i * .7) * .6; x = ((x - c.x) % 14 + 21) % 14 - 7 + c.x; y = ((y) % 6 + 6) % 6 + .1; z = ((z - c.z) % 14 + 21) % 14 - 7 + c.z; p.setXYZ(i, x, y, z); } p.needsUpdate = true; motes.material.color.set(col); motes.material.size = size; motes.material.opacity = op; if (motes.parent !== scene) scene.add(motes); motes.visible = true; };
  const paperEdge = makeShadow(1); paperEdge.material = new THREE.MeshStandardMaterial({ color: '#efe8d6', roughness: 1 }); paperEdge.renderOrder = 1;
  const phoneTex = ctex(144, 256, (g) => { g.fillStyle = '#0b0d14'; g.fillRect(0, 0, 144, 256); const gr = g.createLinearGradient(0, 30, 0, 200); gr.addColorStop(0, '#1d2a55'); gr.addColorStop(1, '#3a2a44'); g.fillStyle = gr; g.fillRect(6, 24, 132, 190); g.fillStyle = '#e8b98f'; g.fillRect(52, 70, 40, 36); g.fillStyle = '#5a3a22'; g.fillRect(50, 62, 44, 14); g.fillStyle = '#3f8f5a'; g.fillRect(44, 106, 56, 50); g.fillStyle = '#111'; g.fillRect(60, 82, 5, 7); g.fillRect(79, 82, 5, 7); g.fillStyle = '#fff'; g.font = 'bold 16px Arial'; g.textAlign = 'center'; g.fillText('lying', 72, 186); g.fillStyle = '#ff3b5c'; g.beginPath(); g.arc(122, 120, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(118, 140, 9, 9); g.fillRect(118, 160, 9, 9); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(8, 222, 128, 4); g.fillStyle = '#ffffff'; g.fillRect(8, 222, 120, 4); });
  vr.screen.material.map = phoneTex; vr.screen.material.color.set('#ffffff'); vr.screen.material.needsUpdate = true;
  const extras = { paperEdge, paper, cane, flash: flash, blanket: blanket.parent, riser, dog: dog.root };
  // dust motes for the underbed
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(Array.from({ length: 240 }, (_, i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1) * (i % 3 === 1 ? 2.2 : 5))), 3)), new THREE.PointsMaterial({ color: '#fff3d8', size: .03, transparent: true, opacity: .55, depthWrite: false })); ub.scene.add(dust);

  // ---------- shot table ----------
  const BE = TL.beats; const bt = i => (i < BE.length ? BE[i].start : TL.duration);
  const shots = [];
  const WORDS = TL.beats.flatMap(b => b.words); const spk = T => WORDS.some(w => T >= w[1] - .02 && T <= w[2]);
  const GAPS = []; for (let i = 0; i + 1 < WORDS.length; i++) GAPS.push((WORDS[i][2] + WORDS[i + 1][1]) / 2);
  const snap = (t, a, z) => { let best = t, bd = 1e9; for (const g of GAPS) if (g > a + .2 && g < z - .2 && Math.abs(g - t) < bd) { bd = Math.abs(g - t); best = g; } return bd < .6 ? best : t; };
  const S = (b0, b1, f0, f1, set, mode, fn) => { const a = bt(b0), z = bt(b1); if (z - a < .05) return; const p0 = f0 === 0 ? a - .03 : snap(lerp(a, z, f0), a, z), p1 = f1 === 1 ? z - .03 : snap(lerp(a, z, f1), a, z); shots.push({ t0: p0, t1: p1, set, mode, fn }); };
  const A = {}; const state = {}; for (const k of Object.keys(cast)) A[k] = (st) => { state[k] = st; };
  const ASP = W / H;
  // F: frame a box (center c, width w, height h) from direction yaw/pitch. o: fov, push (dolly-in fraction), orbit, shake, pad
  let BOUNDS = null; let CT = 0;
  const F = (c, w, h, yaw, pitch, k, o = {}) => {
    const fov = o.fov || (BOUNDS ? 52 : 40), th = Math.tan(fov * Math.PI / 360), tw = th * ASP; const e = ease(k);
    let dist = Math.max(w / (2 * tw), h / (2 * th)) * (o.pad || 1.06) * (1 - (o.push ?? .08) * e);
    const y = yaw + (o.orbit || 0) * (e - .5), p = pitch + (o.tilt || 0) * (e - .5);
    cam.position.set(c[0] + Math.sin(y) * Math.cos(p) * dist, Math.max(.12, c[1] + Math.sin(p) * dist), c[2] + Math.cos(y) * Math.cos(p) * dist);
    if (BOUNDS) { cam.position.x = clamp(cam.position.x, -BOUNDS[0], BOUNDS[0]); cam.position.z = clamp(cam.position.z, -BOUNDS[1], BOUNDS[1]); cam.position.y = Math.min(cam.position.y, BOUNDS[2]); }
    if (!o.still) { const D = dist * .012; cam.position.x += Math.sin(CT * .9 + 1) * D; cam.position.y += Math.sin(CT * .73 + 2) * D * .7; }
    const l = [c[0] + (o.pan ? o.pan[0] * (e - .5) : 0), c[1] + (o.pan ? o.pan[1] * (e - .5) : 0), c[2] + (o.pan ? o.pan[2] * (e - .5) : 0)];
    if (o.shake) { const T = o.T || 0; cam.position.x += Math.sin(T * 31) * .014 * o.shake; cam.position.y += Math.sin(T * 37 + 1) * .014 * o.shake; l[0] += Math.sin(T * 23) * .012 * o.shake; l[1] += Math.sin(T * 29) * .01 * o.shake; }
    cam.up.set(0, 1, 0); cam.lookAt(l[0], l[1], l[2]); cam.fov = fov; cam.updateProjectionMatrix();
  };
  const C = (p0, l0, p1, l1, k, fov = 40) => { const e = ease(k); cam.position.set(lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e), lerp(p0[2], p1[2], e)); cam.up.set(0, 1, 0); cam.lookAt(lerp(l0[0], l1[0], e), lerp(l0[1], l1[1], e), lerp(l0[2], l1[2], e)); cam.fov = fov; cam.updateProjectionMatrix(); };
  const put = (name, scene, x, y, z, rot) => { const o = extras[name]; if (o.parent !== scene) scene.add(o); o.visible = true; o.position.set(x, y, z); if (rot) o.rotation.set(...rot); return o; };
  let SD = 0; const sh = (len, o = {}) => ({ shadowLen: len, shadowDir: SD, ...o });
  const M = () => { town.mayorShadow.visible = true; };
  const key = (x, y, z, i = 26, col = '#ffd9a0') => { town.key.position.set(x, y, z); town.key.intensity = i; town.key.color.set(col); };

  // ===== ACT 1: the rule =====
  // 0 "In this town, your shadow grows every time you lie."
  S(0, 1, .5, 1, 'town', 'gold', ({ k, T }) => { F([.2, .5, -4.2], 4.6, 5.6, .15, .5, k, { fov: 42, push: .12 });
    A.man({ x: -1.4, z: -2.6 - k * 1.2, yaw: Math.PI, walk: 1, t: T, ...sh(3.0) }); A.woman({ x: 1.6, z: -6.5 + k * 1.3, walk: 1, t: T, ...sh(1.2) });
    A.k1({ x: -.5, z: -5.2, yaw: .6, t: T, expr: 'happy', ...sh(.9), armR: [-2.6 + Math.sin(T * 9) * .3, .3] }); A.k2({ x: .7, z: -4.9, yaw: -.7, t: T, expr: 'smile', ...sh(.35) });
    A.grey({ x: 4.6, z: -13, yaw: Math.PI * .9, walk: .6, t: T, ...sh(2.0) }); A.k3({ x: -4.6, z: 0 - k * 2, yaw: Math.PI, walk: 1, t: T, ...sh(1.6) }); A.teacher({ x: 4.6, z: -2 - k, yaw: Math.PI, walk: 1, t: T, ...sh(4.2) }); A.mia({ x: -3.2, z: -11, yaw: .4, t: T, ...sh(.12) }); });
  S(0, 1, 0, .5, 'town', 'gold', ({ k, T }) => { const g = 1.0 + eout((k - .25) * 2.4) * 3.0; F([.75, .55, 1.0], 2.6, 3.0, .08, .42, k, { push: .1, shake: k > .42 && k < .62 ? 1.2 : 0, T });
    A.k3({ x: 0, z: 0, yaw: .5, t: T, expr: k > .42 ? 'smirk' : 'talk', talking: k < .42, armR: [-.9, .5], ...sh(g) }); A.k1({ x: 1.4, z: .3, yaw: -1.2, t: T, expr: k > .5 ? 'shock' : 'neutral', headPitch: k > .5 ? .3 : 0, ...sh(.7) }); });
  // 1 "Just a little."
  S(1, 2, 0, 1, 'town', 'gold', ({ k, T }) => { const L = 2.6 + eout(k * 1.5) * .25; F([1.42, 0, 3.55], 1.9, 2.4, .2, 1.25, k, { push: .04 }); A.k3({ x: 0, z: 0, yaw: .5, t: T, ...sh(L) }); });
  // 2 "A small lie adds an inch."
  S(2, 3, 0, 1, 'town', 'gold', ({ k, T }) => { F([-.8, .55, -4.7], 3.0, 3.2, .1, .42, k); const g = eout((k - .35) * 3);
    A.k2({ x: -1.6, z: -5.6, yaw: 1.2, t: T, expr: k > .35 ? 'smile' : 'talk', armL: [.5, .2], armR: [.5, .2], ...sh(.5 + g * .35) }); A.woman({ x: -.1, z: -5.3, yaw: -1.4, t: T, expr: 'smile', armR: [-1.0, .2], ...sh(1.2) }); });
  // 3 "A big one adds a whole step."
  S(3, 4, 0, 1, 'town', 'gold', ({ k, T }) => { const j = eout((k - .28) * 3.4); F([.6, .5, -12.4], 4.2, 5.2, .3, .5, k, { shake: j > 0 && k < .6 ? 1.2 : 0, T });
    A.man({ x: -.4, z: -15, yaw: .35, t: T, expr: k > .28 ? 'happy' : 'talk', armL: [-1.5, 1.0 * j + .2], armR: [-1.5, 1.0 * j + .2], ...sh(1.3 + j * 1.5) }); A.k1({ x: 1.6, z: -14.2, yaw: -1.9, t: T, expr: k > .4 ? 'shock' : 'neutral', ...sh(.8) }); });
  // 4 "My teacher's shadow reaches the back of the classroom."
  const classKids = (T) => { let i = 0; for (const n of ['k1', 'k2', 'k3', 'mia']) { const [x, z] = cls.desks[[0, 3, 6, 9][i++]]; A[n]({ x, z: z + .95, yaw: Math.PI, sit: 1, t: T, y: .12 }); } };
  S(4, 5, 0, 1, 'class', null, ({ k, T }) => { C([.3, 4.0, 7.9], [0, .5, -2.5], [.1, 3.4, 6.4], [0, .7, -4], k, 48); A.teacher({ x: 0, z: -5.2, t: T, expr: 'smile', talking: true, talkExpr: 'happy' }); classKids(T); A.me({ x: cls.desks[10][0], z: cls.desks[10][1] + .95, yaw: Math.PI, sit: 1, t: T, y: .12 }); });
  // 5 "She says she loves her job."
  S(5, 6, 0, .6, 'class', null, ({ k, T }) => { F([0, 1.58, -5.2], 1.15, 1.5, .12, .02, k, { fov: 30, push: .1 }); A.teacher({ x: 0, z: -5.2, t: T, expr: k > .25 ? 'creepy' : 'smile', headRoll: Math.sin(T * 30) * .012 * (k > .25 ? 1 : 0), armR: [-1.0, .4], noBlink: 1 }); });
  S(5, 6, .6, 1, 'class', null, ({ k, T }) => { F([0, 1.5, 8.3], 3.4, 4.2, Math.PI + .25, .28, k, { fov: 46, push: -.06 }); });
  // 6 "The mayor's shadow covers three whole streets."
  S(6, 7, 0, .42, 'town', 'gold', ({ k, T }) => { M(); F([0, 3.05, -68.5], 2.9, 3.8, .22, -.2, k, { push: .1 }); A.mayor({ x: 0, z: -68.5, y: 1.7, t: T, expr: 'smirk', armL: [.2, .5], armR: [-2.5 + Math.sin(T * 6) * .2, .4] }); });
  S(6, 7, .42, 1, 'town', 'gold', ({ k, T }) => { M(); cam.position.set(2, lerp(72, 96, ease(k)), -14); cam.up.set(0, 0, -1); cam.lookAt(0, 0, -16); cam.fov = 55; cam.updateProjectionMatrix(); A.mayor({ x: 0, z: -68.5, y: 1.7, t: T }); });
  // 7 "Nobody has ever seen where it ends."
  S(7, 8, 0, 1, 'town', 'gold', ({ k, T }) => { M(); C([1.0, 2.6, -34], [0, 0, -14], [1.0, 3.0, 0], [0, 0, 26], k, 48); A.k2({ x: 4.6, z: -10, yaw: -1.5, t: T, expr: 'worried', ...sh(.4) }); A.man({ x: -4.7, z: 8, yaw: 1.5, t: T, expr: 'worried', ...sh(2.4) }); });
  // 8 "And my best friend Mia?"
  S(8, 9, 0, 1, 'town', 'gold', ({ k, T }) => { F([-4.6, .88, 6], 1.5, 2.0, .2, .06, k); A.mia({ x: -4.6, z: 6, t: T, expr: 'happy', armR: [-2.7 + Math.sin(T * 11) * .25, .35], ...sh(.1) }); });
  // 9 "Hers is so small it fits under her shoes."
  S(9, 10, 0, 1, 'town', 'gold', ({ k, T }) => { F([-4.55, .22, 6.12], .66, .6, .5, .55, k, { push: .1, fov: 34 }); A.mia({ x: -4.6, z: 6, t: T, shadowLen: .14, shadowDir: SD, shadowW: 1.15, legL: Math.sin(T * 5) * .1, legR: -Math.sin(T * 5) * .1 }); });
  // 10 "She can't even pretend to like my drawings."
  S(10, 11, 0, .5, 'town', 'gold', ({ k, T }) => { F([-5.3, .9, 6.2], 1.5, 2.0, 0, .04, k); A.me({ x: -5.3, z: 6.0, t: T, expr: 'happy', armL: [-1.35, -.25], armR: [-1.35, -.25] }); put('paper', town.scene, -5.3, .93, 6.42, [0, 0, .04]); });
  S(10, 11, .5, 1, 'town', 'gold', ({ k, T }) => { F([-4.2, 1.12, 6], 1.0, 1.3, -.25, .02, k, { fov: 32 }); A.mia({ x: -4.2, z: 6, yaw: -.3, t: T, expr: k > .3 ? 'sad' : 'worried', headYaw: k > .3 ? .3 : 0, ...sh(.1), noBlink: 1 }); });
  // 11 "There's only one rule here."
  S(11, 12, 0, 1, 'town', 'gold', ({ k, T }) => { F([-5.4, 1.6, -34], 4.0, 4.6, .5, .08, k, { push: .2 }); });
  // 12 "Never step into a shadow that's longer than a house."
  S(12, 13, 0, .46, 'town', 'gold', ({ k, T }) => { F([-5.4, 2.1, -34], 3.3, 2.4, .5, .02, k, { push: .05, fov: 34 }); });
  S(12, 13, .46, 1, 'town', 'gold', ({ k, T }) => { M(); F([.1, .45, 38.4], 4.2, 4.4, Math.PI - .55, .5, k); const stop = eout(k * 2.2);
    A.k1({ x: -.6, z: lerp(42.5, 38.4, stop), yaw: Math.PI, walk: 1 - stop, t: T, expr: stop > .8 ? 'scared' : 'neutral', lean: stop > .8 ? -.12 : 0, ...sh(.8) }); A.k2({ x: .7, z: lerp(43.6, 39.3, stop), yaw: Math.PI, walk: 1 - stop, t: T, expr: stop > .8 ? 'worried' : 'neutral', ...sh(.4) }); });
  // 13 "Old Mr. Grey did."
  S(13, 14, 0, 1, 'town', 'gold', ({ k, T }) => { F([4.9, 1.42, -44.6], 1.25, 1.6, .3, .02, k, { fov: 32 }); A.grey({ x: 4.9, z: -44.6, yaw: .3, t: T, expr: 'worried', armR: [-.5, .15], ...sh(1.9) }); });
  // 14 "He walked right into the mayor's shadow, looking for his dog."
  S(14, 15, 0, 1, 'town', 'gold', ({ k, T }) => { M(); F([2.6, .6, -41], 8.5, 4.2, .22, .34, k, { push: .06 }); const x = lerp(6.6, .4, k); A.grey({ x, z: -41, yaw: -1.57, walk: .8, t: T, expr: 'worried', armL: [-1.9, .2], ...sh(1.9, { shadowOp: x < 2.4 ? .08 : .55 }), shadowForm: clamp((2.6 - x) / 2.0) * .9 }); });
  // 15 "He never walked out."
  S(15, 16, 0, 1, 'town', 'gold', ({ k, T }) => { M(); F([2.4, 0, -40.8], 3.6, 5, .1, 1.2, k, { push: .1 }); put('cane', town.scene, 2.75, .08, -40.6, [1.5, .5, 1.2]).scale.setScalar(1.9); });
  // 16 "And the next morning, the mayor's shadow was a little bit longer."
  S(16, 17, 0, .42, 'town', 'morning', ({ k, T }) => { M(); F([0, 3.5, -68.5], 1.5, 1.9, -.2, -.1, k, { fov: 32 }); A.mayor({ x: 0, z: -68.5, y: 1.7, t: T, expr: 'smirk', armL: [.2, .5], armR: [.2, .5], noBlink: 1 }); });
  S(16, 17, .42, .6, 'town', 'morning', ({ k, T }) => { M(); F([2.6, .1, -44.2], 1.5, 1.3, .25, .7, k, { push: .2 }); put('cane', town.scene, 2.95, .08, -44.1, [1.5, .5, 1.2]).scale.setScalar(1.9); });
  S(16, 17, .6, 1, 'town', 'morning', ({ k, T }) => { M(); F([0, 0, 37], 5.2, 5.6, .6, .62, k, { push: .04 }); town.mayorShadow.position.z = -67.5 + eout(k * 1.4) * 1.4; });

  // ===== ACT 2: my problem =====
  // 17 "But here's my problem."
  S(17, 18, 0, 1, 'town', 'gold', ({ k, T }) => { F([0, .92, 0], 1.6, 2.1, 0, .04, k, { push: .12 }); A.me({ x: 0, z: 0, t: T, expr: 'worried', talking: spk(T) }); A.k1({ x: -3.2, z: -7 + k, walk: 1, t: T, ...sh(.8) }); A.woman({ x: 4.2, z: -12 + k * 1.5, walk: 1, t: T, ...sh(1.2) }); });
  // 18 "I don't have a shadow."
  S(18, 19, 0, 1, 'town', 'gold', ({ k, T }) => { F([.1, .25, 1.0], 4.4, 4.4, .12, .78, k, { push: .1 }); A.me({ x: 0, z: 0, t: T, expr: 'sad', headPitch: .5 }); A.mia({ x: 1.25, z: .1, t: T, expr: 'neutral', headPitch: .4, headYaw: -.5, ...sh(.14, { shadowW: 1.15 }) }); A.k3({ x: -1.3, z: -.3, t: T, headYaw: .5, ...sh(1.7) }); });
  // 19 "At all."
  S(19, 20, 0, 1, 'town', 'gold', ({ k, T }) => { F([0, 0, .9], 4.8, 6, .02, 1.36, k, { push: -.12 }); A.me({ x: 0, z: 0, t: T, headPitch: .3 }); A.mia({ x: 1.25, z: .1, t: T, ...sh(.14, { shadowW: 1.15 }) }); A.k3({ x: -1.3, z: -.3, t: T, ...sh(1.7) }); });
  // 20 "Not at noon. Not at sunset."
  S(20, 21, 0, .47, 'town', 'noon', ({ k, T }) => { F([.6, .4, -.2], 3.6, 3.4, .3, .82, k); A.me({ x: 0, z: 0, t: T, expr: 'worried', armL: [0, .9], armR: [0, .9], headPitch: .4 }); A.k1({ x: 1.6, z: -.8, t: T, yaw: -.6, ...sh(.42) }); });
  S(20, 21, .47, 1, 'town', 'dusk', ({ k, T }) => { F([0, .5, 1.4], 5.0, 5.0, Math.PI - .15, .42, k); A.me({ x: 0, z: 0, yaw: Math.PI, t: T }); A.k2({ x: 1.7, z: -.6, yaw: Math.PI, t: T, ...sh(2.4) }); A.k3({ x: -1.7, z: -.3, yaw: Math.PI, t: T, ...sh(3.6) }); });
  // 21 "Not even under the streetlights."
  S(21, 22, 0, 1, 'town', 'night', ({ k, T }) => { key(3.1, 3.9, 5.9, 24); F([2.6, .4, 6.4], 3.8, 4.4, .25, .62, k); A.me({ x: 3.1, z: 6.5, yaw: .2, t: T, expr: 'sad', headPitch: .4 }); A.k1({ x: 1.9 - k * 1.2, z: 7.2, yaw: -1.57, walk: 1, t: T, shadowLen: 1.4, shadowDir: face(1.2, -1.3) + Math.PI }); });
  // 22 "Mom says it means I'm the most honest kid in town."
  S(22, 23, 0, 1, 'kitchen', null, ({ k, T }) => { F([-.1, 1.1, -1.7], 2.2, 2.3, -.25, .08, k); A.mom({ x: .4, z: -1.9, yaw: -.9, t: T, expr: 'happy', talking: true, talkExpr: 'happy', lean: .12 }); A.me({ x: -.6, z: -1.5, yaw: 1.0, t: T, expr: 'neutral', headPitch: -.25 }); });
  // 23 "Her shadow grew an inch when she said it."
  S(23, 24, 0, .62, 'kitchen', null, ({ k, T }) => { F([.25, .1, -.9], 2.6, 2.9, .75, .78, k, { push: .05 }); A.mom({ x: .4, z: -1.9, yaw: -.9, t: T, shadowLen: 1.0 + eout(k * 1.7) * .35, shadowDir: face(-.3, -1) }); A.me({ x: -.6, z: -1.5, yaw: 1.0, t: T, headPitch: .5, expr: 'worried' }); });
  S(23, 24, .62, 1, 'kitchen', null, ({ k, T }) => { F([.4, 1.6, -1.9], 1.15, 1.5, .1, 0, k, { fov: 32 }); A.mom({ x: .4, z: -1.9, yaw: 0, t: T, expr: 'worried', headYaw: -.35, noBlink: 1 }); });
  // 24 "I even tried lying."
  S(24, 25, 0, 1, 'class', null, ({ k, T }) => { F([3.0, 1.14, -5.0], 1.1, 1.45, .2, .02, k, { fov: 32 }); A.me({ x: 3.0, z: -5.0, yaw: .1, t: T, expr: 'smirk' }); });
  // 25 "I told my teacher my dog ate my homework."
  S(25, 26, 0, 1, 'class', null, ({ k, T }) => { F([3.35, 1.05, -5.0], 3.0, 2.5, -1.25, .1, k); A.me({ x: 2.4, z: -4.9, yaw: 1.2, t: T, expr: 'smirk', talking: spk(T), armL: [-1.2, .5], armR: [-1.2, .5] }); A.teacher({ x: 4.3, z: -5.1, yaw: -1.3, t: T, expr: 'angry', armL: [-.6, .9], armR: [-.6, .9] }); });
  // 26 "I don't have a dog."
  S(26, 27, 0, 1, 'class', null, ({ k, T }) => { F([2.4, 1.17, -4.9], .95, 1.25, 0, 0, k, { fov: 30, push: .12 }); A.me({ x: 2.4, z: -4.9, yaw: 0, t: T, expr: 'blank', noBlink: 1 }); });
  // 27 "Nothing happened."
  S(27, 28, 0, 1, 'class', null, ({ k, T }) => { F([-3.2, .2, .7], 3.2, 3.2, 1.15, .75, k); A.me({ x: -3.6, z: .5, yaw: 1.1, t: T, expr: 'sad', headPitch: .5 }); A.k2({ x: -2.6, z: -.6, yaw: .6, t: T, shadowLen: .8, shadowDir: face(-1, .25) }); });
  // 28 "The other kids won't stand next to me."
  S(28, 29, 0, 1, 'town', 'gold', ({ k, T }) => { F([0, .4, -.5], 6.8, 6, 0, .68, k); const s = eout(k * 1.8); A.me({ x: 0, z: 0, t: T, expr: 'sad' }); A.k1({ x: -1.1 - s * 1.6, z: .1, yaw: .3, t: T, walk: s < 1 ? 1 - s : 0, expr: 'worried', headYaw: s > .8 ? .7 : 0, armL: s > .8 ? [-1.4, .4] : null, ...sh(.8) }); A.k2({ x: 1.1 + s * 1.6, z: -.1, yaw: -.3, t: T, walk: s < 1 ? 1 - s : 0, expr: 'worried', ...sh(.4) }); A.k3({ x: .2, z: -1.2 - s * 1.6, t: T, walk: s < 1 ? 1 - s : 0, ...sh(1.7) }); A.mia({ x: -.9, z: -1.3 - s * .2, yaw: .5, t: T, expr: 'sad', ...sh(.12) }); });
  // 29 "Dogs bark at the ground where my shadow should be."
  S(29, 30, 0, 1, 'town', 'gold', ({ k, T }) => { F([.75, .5, .7], 3.2, 2.6, .95, .3, k); A.me({ x: 0, z: 0, yaw: .5, t: T, expr: 'worried', headPitch: .35, headYaw: .4 }); put('dog', town.scene, 1.5, 0, 1.5); dog.apply({ x: 1.5, z: 1.5, yaw: -2.2, t: T, bark: 1, wag: 0 }); });

  // ===== ACT 3: under the bed =====
  // 30 "And every night, at exactly nine o'clock,"
  S(30, 31, 0, 1, 'bedroom', null, ({ k, T }) => { F([-.5, .95, -3.25], 1.0, 1.2, .18, .12, k, { fov: 34, push: .16 }); bed.clockFace.material.map = k > .62 ? bed.c900 : bed.c859; });
  // 31 "something knocks under my bed."
  S(31, 32, 0, 1, 'bedroom', null, ({ k, T }) => { F([1.3, 1.0, -2.6], 2.3, 2.2, -.7, .12, k, { shake: .8, T, push: .1 }); A.me({ x: 1.4, z: -3.1, yaw: -.6, sit: 1, y: .95, t: T, expr: 'scared', headYaw: -.3, armL: [-1.2, .3], armR: [-1.2, .3], noBlink: 1 }); put('blanket', bed.scene, 1.4, 1.2, -1.4); });
  // 32 "Three times."
  S(32, 33, 0, 1, 'bedroom', null, ({ k, T }) => { const ke = BE[32].words[BE[32].words.length - 1][2]; const kn = [.08, .36, .64].reduce((a, s) => a + Math.max(0, 1 - Math.abs((T - ke - s) / .07)), 0); F([1.2, .34, -1.6], 2.6, 1.5, -.75, .03, k, { shake: kn * 6, T, push: .16 }); put('blanket', bed.scene, 1.4, 1.2, -1.4); });
  // 33 "For three years, I pretended I couldn't hear it."
  S(33, 34, 0, 1, 'bedroom', null, ({ k, T }) => { F([1.4, 1.1, -2.2], 2.5, 3.6, 0, 1.42, k, { push: .18, orbit: .45 }); A.me({ x: 1.4, z: -1.2, yaw: 0, lie: 1, y: .98, t: T, expr: (k > .55 && k < .7) ? 'scared' : 'closed', noBlink: 1 }); const bl = put('blanket', bed.scene, 1.4, 1.2, -1.2); bl.scale.set(1, 1 + Math.sin(T * 2.6) * .06, 1); });
  // 34 "Last night, I finally looked."
  S(34, 35, 0, 1, 'bedroom', null, ({ k, T }) => { const d = ease(k * 1.4); F([.0, .5, -1.9], 2.8, 2.2, -.55, .14, k, { push: .14 }); A.me({ x: -.9, z: -1.9, yaw: 1.57, t: T, expr: 'scared', lean: d * 1.2, y: -d * .26, legL: -d * 1.3, legR: -d * 1.3, armL: [-1.3 * d, .2], armR: [-1.5 * d, .1], headPitch: -d * .5, noBlink: 1 }); const f = put('flash', bed.scene, -.1, .3, -1.9); f.material.opacity = .9 * d; f.scale.setScalar(1.5 + Math.sin(T * 20) * .05); });
  // underbed
  const flatSt = (T, o = {}) => { const e = put('paperEdge', ub.scene, 0, .004, 1.1); e.scale.set(1.25 * 1.38, 1, 1.07 * 1.38); return { x: 0, z: 1.05, lie: 1, flat: 1, y: -.105, t: T, expr: 'dead', noBlink: 1, ...o }; };
  const spotAt = (x, z) => { ub.spot.target.position.set(x, 0, z); ub.spot.target.updateMatrixWorld(); };
  // 35 "There was a boy under there."
  S(35, 36, 0, 1, 'underbed', null, ({ k, T }) => { C([1.9, .42, 1.25], [0, .02, .4], [1.55, .36, 1.05], [0, .02, .4], k, 40); const sw = eout(k * 1.4); spotAt(lerp(2.6, 0, sw), lerp(2.0, .3, sw)); ub.spot.intensity = 70 * (Math.sin(T * 41) > .93 ? .35 : 1); A.flat(flatSt(T)); });
  // 36 "Same hair. Same hoodie. Same face."
  S(36, 37, 0, .33, 'underbed', null, ({ k, T }) => { spotAt(0, .3); F([0, 0, -.32], .85, .8, 0, 1.47, k, { push: .1 }); A.flat(flatSt(T)); });
  S(36, 37, .33, .66, 'underbed', null, ({ k, T }) => { spotAt(0, .3); F([0, 0, .3], .95, .95, 0, 1.47, k, { push: .1 }); A.flat(flatSt(T)); });
  S(36, 37, .66, 1, 'underbed', null, ({ k, T }) => { spotAt(0, .3); F([0, 0, -.15], .8, .95, 0, 1.47, k, { push: .1 }); A.flat(flatSt(T)); });
  // 37 "But he was flat."
  S(37, 38, 0, 1, 'underbed', null, ({ k, T }) => { spotAt(0, .3); F([0, .02, .35], 2.3, 1.1, 1.25, .14, k, { orbit: .25 }); A.flat(flatSt(T)); });
  // 38 "Thin as paper. Stuck to the floor."
  S(38, 39, 0, 1, 'underbed', null, ({ k, T }) => { spotAt(0, .3); C([0, .32, -1.25], [0, 0, .4], [.15, .22, -1.0], [0, 0, .6], k, 46); A.flat(flatSt(T)); });
  // 39 "And he whispered,"
  S(39, 40, 0, 1, 'underbed', null, ({ k, T }) => { spotAt(0, .3); F([0, 0, -.12], .5, .42, 0, 1.47, k, { push: .14 }); A.flat(flatSt(T, { expr: k > .45 ? 'scared' : 'dead' })); });
  // 40 "I told one lie too many."
  S(40, 41, 0, 1, 'underbed', null, ({ k, T }) => { spotAt(0, .3); ub.spot.intensity = 70 * (Math.sin(T * 37) > .9 ? .4 : 1); F([0, 0, -.16], .62, .8, 0, 1.47, k, { push: .18 }); A.flat(flatSt(T, { expr: Math.sin(T * 17) > 0 ? 'talk' : 'worried' })); });
  // 41 "So you stood up."
  S(41, 42, 0, 1, 'bedroom', null, ({ k, T }) => { C([.5, .14, -1.9], [-1.5, .9, -1.9], [.4, .14, -1.9], [-1.5, 1.2, -1.9], k, 56); A.me({ x: -1.6, z: -1.9, yaw: 1.57, t: T, expr: 'shock', noBlink: 1, lean: lerp(.5, 0, eout(k)) }); });
  // 42 "And I didn't."
  S(42, 43, 0, 1, 'underbed', null, ({ k, T }) => { spotAt(0, .3); F([0, 0, .35], 2.0, 2.6, 0, 1.47, k, { push: -.7 }); A.flat(flatSt(T, { expr: 'sad' })); });

  // ===== ACT 4: the twist =====
  // 43 "That's when I remembered."
  S(43, 44, 0, 1, 'bedroom', null, ({ k, T }) => { F([-2.1, 1.17, -3.0], .95, 1.25, .1, 0, k, { fov: 30, push: .14 }); A.me({ x: -2.1, z: -3.0, t: T, expr: k > .5 ? 'blank' : 'shock', noBlink: 1 }); });
  // 44 "I don't have a shadow..."
  S(44, 45, 0, 1, 'bedroom', null, ({ k, T }) => { C([-.6, .22, .9], [-1.9, .25, -1.0], [-1.0, .2, .4], [-1.9, .3, -1.0], k, 44); A.me({ x: -1.9, z: -1.0, yaw: .6, t: T, expr: 'blank', headPitch: .5, noBlink: 1, legL: Math.sin(T * 3) * .05 }); });
  // 45 "because I am one."
  S(45, 46, 0, 1, 'bedroom', null, ({ k, T }) => { const sf = ease((k - .1) * 2.6); F([-1.9, .95, -1.0], 1.4, 1.9, .3, .05, k, { push: .22, shake: sf > 0 && sf < 1 ? 1.6 : 0, T }); A.me({ x: -1.9, z: -1.0, yaw: .3, t: T, expr: 'blank', shadowForm: sf, noBlink: 1 }); });
  // 46 "He's the real boy."
  S(46, 47, 0, 1, 'underbed', null, ({ k, T }) => { spotAt(0, .3); F([0, 0, .35], 2.2, 2.6, .7, .85, k, { orbit: .5, push: .05 }); A.flat(flatSt(T, { expr: 'sad' })); });
  // 47 "I'm just the lie that got big enough to walk."
  S(47, 48, 0, 1, 'town', 'night', ({ k, T }) => { const z = 9 - k * 4.5; key(2.4, 1.6, z - 1.6, 34, '#6f9cff'); F([2.2, .8, z], 3.0, 3.6, -.5, .2, k, { push: .0 }); A.me({ x: 2.4, z, yaw: Math.PI, walk: 1, phase: T * 6.4, t: T, shadowForm: 1 }); });
  // 48 "I've been wearing his face for three years."
  S(48, 49, 0, 1, 'town', 'night', ({ k, T }) => { const sf = 1 - ease((k - .15) * 2.2); key(3.1, 3.6, 7.6, 22); F([3.1, 1.17, 6.6], 1.0, 1.3, .12, 0, k, { fov: 30, push: .12 }); A.me({ x: 3.1, z: 6.6, t: T, expr: 'smile', shadowForm: sf, noBlink: 1 }); });
  // 49 "I eat his breakfast. I hug his mom."
  S(49, 50, 0, .48, 'kitchen', null, ({ k, T }) => { F([2.2, 1.3, 1.0], 1.4, 1.6, .3, .22, k); A.me({ x: 2.2, z: .85, sit: 1, y: .62, t: T, expr: 'happy', armR: [-1.3, .1] }); });
  S(49, 50, .48, 1, 'kitchen', null, ({ k, T }) => { F([-.35, 1.45, -1.0], 1.6, 1.8, -.8, .05, k, { fov: 36, push: .12 }); A.mom({ x: -.05, z: -.72, yaw: Math.PI + .25, t: T, armL: [-1.3, -.5], armR: [-1.3, -.5], lean: .16 }); A.me({ x: -.5, z: -1.2, yaw: -.35, t: T, expr: 'creepy', armL: [-1.2, -.4], armR: [-1.2, -.4], noBlink: 1, y: .46 }); });
  // 50 "And nobody has noticed."
  S(50, 51, .58, 1, 'town', 'gold', ({ k, T }) => { F([1.0, 2.05, -6.5], 1.0, 1.25, -.25, -.05, k, { fov: 30, push: .12 }); A.mayor({ x: 1.0, z: -6.5, yaw: -.25, t: T, expr: k > .3 ? 'smirk' : 'neutral', noBlink: 1, headYaw: lerp(.5, 0, ease(k * 2)) }); });
  S(50, 51, 0, .58, 'town', 'gold', ({ k, T }) => { F([0, .9, 0], 5.2, 4.2, 0, .14, k, { push: .16 }); A.me({ x: 0, z: 0, t: T, expr: 'smile', noBlink: 1 }); A.man({ x: -1.9, z: 4 - k * 9, yaw: Math.PI, walk: 1, t: T, ...sh(3.0) }); A.woman({ x: 2.0, z: -6 + k * 9, walk: 1, t: T, ...sh(1.2) }); A.k3({ x: 3.4, z: 3 - k * 7, yaw: Math.PI, walk: 1, t: T, ...sh(1.7) }); A.teacher({ x: -3.6, z: -8 + k * 8, walk: 1, t: T, ...sh(4.2) }); A.mayor({ x: 1.0, z: -6.5, yaw: lerp(1.2, .1, ease((k - .45) * 3)), t: T, expr: k > .6 ? 'smirk' : 'neutral', noBlink: 1, ...sh(5.5) }); });
  // 51-53 direct address, locked symmetrical close-up
  const addr = (w0, w1, f) => ({ k, T }) => { key(0, 2.6, -2.9, 16, '#ffe2b8'); const w = lerp(w0, w1, ease(k)); F([0, 1.17, -5.4], w, w * 1.3, 0, 0, 0, { fov: 30, push: 0 }); A.me({ x: 0, z: -5.4, t: T, noBlink: 1, ...f(k, T) }); };
  S(51, 52, 0, 1, 'town', 'night', addr(1.5, 1.3, (k, T) => ({ expr: 'neutral', talking: spk(T) })));
  S(52, 53, 0, .5, 'town', 'night', addr(1.1, 1.0, (k, T) => ({ expr: 'neutral', talking: spk(T) })));
  S(52, 53, .5, 1, 'town', 'night', ({ k, T }) => { key(0, 2.6, -2.9, 16, '#ffe2b8'); F([0, 1.21, -5.4], .52, .3, 0, 0, k, { fov: 26, push: .06 }); A.me({ x: 0, z: -5.4, t: T, noBlink: 1, expr: 'neutral' }); });
  S(53, 54, 0, .55, 'town', 'night', addr(.95, .82, (k, T) => ({ expr: 'smirk', talking: spk(T), talkExpr: 'talk' })));
  S(53, 54, .55, 1, 'town', 'night', addr(.74, .66, (k) => { const fl = (k > .2 && k < .32) || (k > .55 && k < .7); return { expr: 'smirk', shadowForm: fl ? 1 : 0, shadowExpr: 'shadowsmile' }; }));
  // 54 "Now look at the floor behind you."
  const viewerSt = (T) => ({ x: 0, z: -.6, yaw: Math.PI, sit: 1, y: .12, t: T, armL: [-.95, -.28], armR: [-.95, -.28], headPitch: -.3 });
  const riserAt = (len, up, eyeOp) => { const r = put('riser', vr.scene, 0, .03, -.3); r.rotation.x = -up; riseSh.scale.set(1.5, 1, len); eyes.forEach(e => e.material.opacity = eyeOp); };
  S(54, 55, 0, .45, 'viewer', null, ({ k, T }) => { vr.phone.intensity = 1.6; fillI = .6; vr.screenGlow.material.opacity = .08; F([0, 1.08, -.95], 1.0, 1.15, Math.PI + .55, -.18, k, { fov: 36, push: .1 }); A.viewer({ ...viewerSt(T), expr: 'neutral', headPitch: -.15 }); riserAt(2.4, 0, 0); });
  S(54, 55, .45, 1, 'viewer', null, ({ k, T }) => { C([.6, 2.6, 4.8], [0, .7, -.4], [.4, 3.2, 4.6], [0, .2, .8], k, 44); A.viewer(viewerSt(T)); riserAt(2.4, 0, 0); });
  // 55 "How long is yours?"
  S(55, 56, 0, 1, 'viewer', null, ({ k, T }) => { C([.05, .38, 4.6], [0, .0, 1.2], [.05, .34, 3.9], [0, .1, .6], k, 50); A.viewer(viewerSt(T)); riserAt(2.4 + eout(k) * 1.6, 0, 0); });
  // 56 "And are you sure... it's still lying down?"
  S(56, 57, 0, .72, 'viewer', null, ({ k, T }) => { const up = ease((k - .3) * 1.9); C([.3, 3.6, 4.9], [0, .1, 1.5], [0, 1.9, 5.8], [0, 1.5, .4], ease(k * 1.2), 44); A.viewer(viewerSt(T)); riserAt(4.0 - up * 1.7, up * 1.42, clamp((up - .7) * 4)); });
  S(56, 57, .72, 1, 'viewer', null, ({ k, T }) => { C([0, 2.0, 2.6], [0, 2.0, -.3], [0, 2.0, 2.1], [0, 2.0, -.3], k, 30); A.viewer({ ...viewerSt(T), visible: false }); riserAt(2.3, 1.42, 1); });
  shots.sort((a, b) => a.t0 - b.t0);

  const render = (frame) => {
    const T = frame / TL.fps; let s = shots[0]; for (const x of shots) if (T >= x.t0) s = x;
    if (T >= TL.duration - .45) { rpass.scene = black; composer.render(); return { shot: -1 }; }
    const scene = SCN[s.set];
    for (const k of Object.keys(state)) delete state[k];
    for (const o of Object.values(extras)) o.visible = false;
    town.mayorShadow.position.z = -67.5; town.mayorShadow.visible = false; town.key.intensity = 0; ub.spot.intensity = 70; vr.phone.intensity = 14; fillI = 9; vr.screenGlow.material.opacity = .55;
    if (s.set === 'town') { const m = town.setMode(s.mode, [0, 0, -20]); SD = m.sdir; renderer.toneMappingExposure = 1.1 * m.exp; } else renderer.toneMappingExposure = 1.1;
    BOUNDS = ({ class: [6.1, 8.1, 4.3], kitchen: [4.2, 4.2, 3.75], bedroom: [3.7, 3.7, 3.55] })[s.set] || null;
    CT = T; const t = T - s.t0, d = s.t1 - s.t0; s.fn({ t, d, k: clamp(t / d), T });
    if (warm.parent !== scene) scene.add(warm); warm.position.copy(cam.position); warm.intensity = (s.mode === 'night' || s.mode === 'dusk') ? 1.8 : (s.set === 'bedroom' ? 9 : 0);
    if (s.set === 'bedroom' || s.set === 'viewer') { fill.intensity = fillI; fill.position.copy(cam.position); fill.position.y += .4; if (fill.parent !== scene) scene.add(fill); }
    if (s.set === 'town') { town.sun.position.set(cam.position.x * .3 + town.sun.position.x, town.sun.position.y, town.sun.position.z); }
    for (const [k, c] of Object.entries(cast)) { const st = state[k]; if (st) { if (c.root.parent !== scene) scene.add(c.root); c.apply(st); } else c.root.visible = false; }
    if (s.set === 'underbed') dust.rotation.y = T * .05;
    const mm = s.set === 'town' ? s.mode : s.set;
    const MOTE = { gold: ['#ffe2a8', .06, .7], morning: ['#fff6e0', .05, .55], noon: ['#ffffff', .04, .35], dusk: ['#ffb27a', .06, .65], night: ['#c8f07a', .08, .9], class: ['#fff0c8', .035, .5], kitchen: ['#fff0c8', .035, .45], bedroom: ['#a8c4ff', .03, .45] }[mm];
    if (MOTE) updateMotes(T, scene, ...MOTE); else motes.visible = false;
    const BL = { night: [.38, .4, 1.15], dusk: [.35, .45, 1.05], bedroom: [.3, .4, 1.3], underbed: [0, .4, 9], viewer: [.35, .5, 1.6] }[mm] || [.2, .45, 1.05];
    bloom.strength = BL[0]; bloom.radius = BL[1]; bloom.threshold = BL[2];
    rpass.scene = scene; composer.render();
    return { shot: shots.indexOf(s) };
  };
  return { render, shots, renderer };
}
