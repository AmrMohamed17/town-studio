// Episode 2 "Sorry Shrinks", version c (user decision 2026-12-01: "exactly like the first video").
// Episode 1's renderer, light, motes, bloom, unlit faces and camera helpers; episode 1's shot grammar:
// open each scene wide, then medium shots with whole bodies and the set around them, few close-ups.
// Sizes: the 3-inch hero is knee height (.3), one inch is .12 (about a shoe), Milo is 1.05 with a big pocket.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { makeBlocky, makeDog, mat } from '../../engine/blocky.js';
import { makeTown, makeKitchen, B, glow, ctex, textPlane } from '../../engine/world.js';
import { purse, sandwich, cake, bankFacade } from '../../engine/props.js';
import { makeLobby, makeVault, makeSchool } from '../ep02b/sets.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eout = t => 1 - Math.pow(1 - clamp(t), 3);
const PI = Math.PI;

export function createFilm(canvas, TL, opts = {}) {
  const W = opts.width || 1080, H = opts.height || 1920;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(35, W / H, .05, 700);
  const composer = new EffectComposer(renderer); const rpass = new RenderPass(new THREE.Scene(), cam); composer.addPass(rpass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .35, .55, .82); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.setPixelRatio(1); composer.setSize(W, H);

  // ---------- sets ----------
  const town = makeTown({
    rule: [['TOWN RULE', 'bold 54px Georgia, serif', '#ffe9b0'], ['EVERY SORRY', 'bold 44px Georgia, serif'], ['COSTS ONE INCH', 'bold 44px Georgia, serif']],
    welcome: [['WELCOME TO', 'bold 40px Georgia, serif', '#d9efe0'], ['TALLWOOD', 'bold 66px Georgia, serif']],
  });
  const kit = makeKitchen();
  const black = new THREE.Scene(); black.background = new THREE.Color('#000');
  const lob = makeLobby(), vlt = makeVault(), sch = makeSchool();
  bankFacade(town.scene, { x: 15, z: -66, rot: -PI / 2 });
  const SCN = { town: town.scene, kitchen: kit.scene, lobby: lob.scene, vault: vlt.scene, school: sch.scene, black };
  const warm = new THREE.PointLight('#ffd2a8', 0, 7, 1.4);
  // kitchen front door and a big cartoon sandwich on the table
  B(kit.scene, .12, 2.3, 1.1, '#7a3a2a', -4.4, 1.15, 1.0); B(kit.scene, .1, .1, .1, '#e8c65a', -4.32, 1.1, .6);
  const sand = sandwich(kit.scene, 1.15, 1.06, 1.15, 2.2);
  const cake1 = cake(kit.scene, 2.8, 1.05, 1.3, { candles: 8, s: 1.6 }), cake2 = cake(kit.scene, 2.8, 1.05, 1.3, { candles: 9, s: 1.6 });
  // vault: a brass plate with the cartoon keyhole on the inside of the door
  B(vlt.scene, .76, .9, .05, mat('#d9b65a', { roughness: .35, metalness: .3 }), .85, .5, 2.73, { cast: false });
  { const kh = new THREE.Shape(); kh.absarc(0, .126, .153, 0, PI * 2); const sl = new THREE.Shape(); sl.moveTo(-.09, .07); sl.lineTo(.09, .07); sl.lineTo(.153, -.306); sl.lineTo(-.153, -.306); sl.closePath();
    const km = new THREE.MeshBasicMaterial({ color: '#fff4d8', toneMapped: false }); for (const s of [kh, sl]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(s), km); m.position.set(.85, .5, 2.70); m.rotation.y = PI; vlt.scene.add(m); } }
  // lobby: the vault door swings on a hinge (open before Milo is locked in); the cartoon keyhole is 1.8x bigger, on the door
  const hinge = new THREE.Group(); hinge.position.set(-1.55, 1.6, -5.72); lob.scene.add(hinge); hinge.add(lob.vd.group); lob.vd.group.position.set(1.55, 0, 0);
  { const kp = lob.scene.children.find(o => o.isGroup && Math.abs(o.position.x - .85) < .01 && Math.abs(o.position.z + 5.43) < .01); if (kp) { hinge.add(kp); kp.position.set(.85 + 1.55, .5 - 1.6, -5.43 + 5.72); kp.scale.setScalar(1.8); } }
  { const st = lob.scene.children.find(o => o.isMesh && Math.abs(o.position.x - .85) < .01 && Math.abs(o.position.z + 5.2) < .01); if (st) { st.scale.y = 1.27; st.position.y = .095; } }
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1.42, 40), new THREE.MeshBasicMaterial({ color: '#07080b' })); hole.position.set(0, 1.6, -5.8); lob.scene.add(hole);
  for (const o of [...lob.scene.children]) if (o.isMesh && (o.geometry.type === 'TubeGeometry' || (o.geometry.type === 'CylinderGeometry' && Math.abs(o.position.z + 3.2) < .01))) lob.scene.remove(o);
  const KH = { x: .85, slot: .19, z: -5.39 };  // keyhole slot bottom (on the step) and door surface

  // ---------- cast (cartoon scale: a normal kid is .64, the 3-inch hero is .24) ----------
  const cast = {
    me: makeBlocky({ skin: '#f2c9a0', hair: 'beanie', hairColor: '#d8302a', beanieBand: '#f6f1e6', hairUnder: '#6a4428', top: '#f2c230', topKind: 'hoodie', topOpts: { plain: 1 }, pants: '#3f6fa8', shoes: '#f1efe9', height: .3, seed: 1, face: { freckles: 1 } }),
    woman: makeBlocky({ skin: '#e9b98f', hair: 'long', hairColor: '#a8482c', top: '#4f9a8a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: .82, seed: 7, skirt: '#2f4a5a', pantsUnder: 1, face: { lashes: 1 } }),
    man: makeBlocky({ skin: '#d9a57a', hair: 'short', hairColor: '#3a2a20', top: '#c8a04a', topKind: 'coat', pants: '#3a4a3a', shoes: '#3a2a20', height: .86, seed: 8, face: { mustache: '#3a2a20' } }),
    lady: makeBlocky({ skin: '#f0c8a8', hair: 'bob', hairColor: '#2c2320', top: '#d86a5a', topKind: 'cardigan', pants: '#4a5a7a', shoes: '#f1efe9', height: .8, seed: 20, face: { lashes: 1, blush: 1 } }),
    guy: makeBlocky({ skin: '#c98d62', hair: 'cap', hairColor: '#3f6fa8', top: '#6ab0d8', topKind: 'tee', pants: '#2f3550', shoes: '#f1efe9', height: .84, seed: 21, shortSleeve: 1 }),
    kidA: makeBlocky({ skin: '#f2d2b0', hair: 'pigtails', hairColor: '#e8c65a', top: '#ff8a9a', topKind: 'tee', pants: '#8a5a9a', shoes: '#f1efe9', height: .6, seed: 22, skirt: '#8a5a9a', shortSleeve: 1, face: { lashes: 1 } }),
    tiny: makeBlocky({ skin: '#c98d62', hair: 'cap', hairColor: '#3f8f5a', top: '#e8843a', topKind: 'tee', pants: '#3a3a44', shoes: '#f1efe9', height: .12, seed: 9, shortSleeve: 1 }),
    mayor: makeBlocky({ skin: '#f0c0a0', hair: 'tophat', hairColor: '#1c1c22', top: '#22242e', topKind: 'suit', topOpts: { sash: '#b8262e' }, pants: '#22242e', shoes: '#101014', height: .98, seed: 4, belly: 1, face: { mustache: '#8c8c8c' } }),
    pike: makeBlocky({ skin: '#e8c4a4', hair: 'old', hairColor: '#d9d9d9', top: '#8a6a4a', topKind: 'coat', topOpts: { scarf: '#3f6fa8' }, pants: '#4a4a52', shoes: '#3a2a20', height: .22, seed: 5, face: { wrinkles: 1, glasses: 1, brow: '#d9d9d9' } }),
    mrsPike: makeBlocky({ skin: '#f0c8a8', hair: 'bun', hairColor: '#c9c9c9', top: '#8a5a9a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: .8, seed: 6, skirt: '#5a3a6a', pantsUnder: 1, face: { lashes: 1, glasses: 1, wrinkles: 1 } }),
    milo: makeBlocky({ skin: '#f2c9a0', hair: 'messy', hairColor: '#1f1a18', top: '#1d2f5a', topKind: 'tee', topOpts: { letter: 'M', letterColor: '#ffd23a' }, pocket: '#24386a', pocketTrim: '#ffd23a', pocketSize: 2.3, pants: '#4a4a52', shoes: '#f1efe9', height: 1.05, seed: 2 }),
    mom: makeBlocky({ skin: '#f2c9a0', hair: 'bob', hairColor: '#6a4428', top: '#e8746a', topKind: 'cardigan', topOpts: { inner: '#fff1e0' }, pants: '#4a5a7a', shoes: '#c8302a', height: .8, seed: 3, face: { lashes: 1, blush: 1 } }),
    fire1: makeBlocky({ skin: '#d9a57a', hair: 'helmet', hairColor: '#c8302a', top: '#2a2a30', topKind: 'raincoat', pants: '#2a2a30', shoes: '#101014', height: .86, seed: 11, face: { mustache: '#3a2a20' } }),
    fire2: makeBlocky({ skin: '#f0c8a8', hair: 'helmet', hairColor: '#c8302a', top: '#2a2a30', topKind: 'raincoat', pants: '#2a2a30', shoes: '#101014', height: .84, seed: 12 }),
    kidB: makeBlocky({ skin: '#c98d62', hair: 'short', hairColor: '#1c1a1a', top: '#d8483f', topKind: 'tee', topOpts: { stripe: '#f3f0e6' }, pants: '#3a3a44', shoes: '#f1efe9', height: .6, seed: 23, shortSleeve: 1 }),
    kidC: makeBlocky({ skin: '#e9b98f', hair: 'cap', hairColor: '#e8843a', top: '#4a5a7a', topKind: 'hoodie', pants: '#6a6a72', shoes: '#22222a', height: .62, seed: 24 }),
  };
  const dog = makeDog('#d9a05a'); town.scene.add(dog.root);
  const pPurse = purse(town.scene, { color: '#c8486a', s: 1.6 });
  const poof = glow(new THREE.Group(), '#ffffff', 1, 0, 0, 0, .9);
  const mPurse = purse(town.scene, { color: '#f2a03a', s: 1.6 });
  const extras = { poof: poof, dog: dog.root, purse: pPurse.group, mpurse: mPurse.group, cake1: cake1.group, cake2: cake2.group };
  // full-screen washes in front of the camera: white flash on the twist word, warm sepia for the flashback
  const wash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); wash.renderOrder = 99;
  let washCol = '#ffffff', washOp = 0;
  // motes (episode 1 look)
  const moteN = 260; const moteBase = new Float32Array(moteN * 3); for (let i = 0; i < moteN; i++) { const r = (n) => ((Math.sin(i * 91.7 + n * 13.1) * 43758.5453) % 1 + 1) % 1; moteBase[i * 3] = (r(1) - .5) * 14; moteBase[i * 3 + 1] = r(2) * 6; moteBase[i * 3 + 2] = (r(3) - .5) * 14; }
  const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(moteN * 3), 3));
  const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ map: glow.tex || null, color: '#fff1c8', size: .07, transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  const updateMotes = (T, scene, col, size, op) => { const p = moteGeo.attributes.position; const c = cam.position; for (let i = 0; i < moteN; i++) { const bx = moteBase[i * 3], by = moteBase[i * 3 + 1], bz = moteBase[i * 3 + 2]; let x = bx + Math.sin(T * .35 + i) * .6 + T * .25, y = by + Math.sin(T * .5 + i * 1.7) * .3 - (T * .08 % 6), z = bz + Math.cos(T * .3 + i * .7) * .6; x = ((x - c.x) % 14 + 21) % 14 - 7 + c.x; y = ((y) % 6 + 6) % 6 + .1; z = ((z - c.z) % 14 + 21) % 14 - 7 + c.z; p.setXYZ(i, x, y, z); } p.needsUpdate = true; motes.material.color.set(col); motes.material.size = size; motes.material.opacity = op; if (motes.parent !== scene) scene.add(motes); motes.visible = true; };

  // ---------- shot table (episode 1 helpers) ----------
  const BE = TL.beats; const bt = i => (i < BE.length ? BE[i].start : TL.duration);
  const shots = [];
  const WORDS = BE.flatMap(b => b.words); const spk = T => WORDS.some(w => T >= w[1] - .02 && T <= w[2]);
  const wt = (b, w) => BE[b].words[w][1];
  // S(beat0, beat1, from, to, set, mode, fn): from/to are fractions (0/1 = beat edges) or {w: i} = the gap before word i of beat0
  const at = (b0, f, a, z) => (typeof f === 'object' ? (f.w <= 0 ? a - .03 : (BE[b0].words[f.w - 1][2] + BE[b0].words[f.w][1]) / 2 - .02) : f === 0 ? a - .03 : f === 1 ? z - .03 : lerp(a, z, f));
  const S = (b0, b1, f0, f1, set, mode, fn) => { const a = bt(b0), z = bt(b1); shots.push({ t0: at(b0, f0, a, z), t1: at(b0, f1, a, z), set, mode, fn }); };
  const state = {}; const A = {}; for (const k of Object.keys(cast)) A[k] = (st) => { state[k] = st; cast[k].apply(st); return cast[k]; };
  const ASP = W / H; let CT = 0, BOUNDS = null;
  const F = (c, w, h, yaw, pitch, k, o = {}) => {
    const fov = o.fov || 40, th = Math.tan(fov * PI / 360), tw = th * ASP; const e = ease(k);
    let dist = Math.max(w / (2 * tw), h / (2 * th)) * (o.pad || 1.06) * (1 - (o.push ?? .08) * e);
    const y = yaw + (o.orbit || 0) * (e - .5), p = pitch + (o.tilt || 0) * (e - .5);
    cam.position.set(c[0] + Math.sin(y) * Math.cos(p) * dist, Math.max(.12, c[1] + Math.sin(p) * dist), c[2] + Math.cos(y) * Math.cos(p) * dist);
    if (BOUNDS) { cam.position.x = clamp(cam.position.x, -BOUNDS[0], BOUNDS[0]); cam.position.z = clamp(cam.position.z, -BOUNDS[1], BOUNDS[1]); cam.position.y = Math.min(cam.position.y, BOUNDS[2]); }
    if (!o.still) { const D = dist * .012; cam.position.x += Math.sin(CT * .9 + 1) * D; cam.position.y += Math.sin(CT * .73 + 2) * D * .7; }
    if (o.shake) { cam.position.x += Math.sin(CT * 31) * .014 * o.shake; cam.position.y += Math.sin(CT * 37 + 1) * .014 * o.shake; }
    cam.up.set(0, 1, 0); cam.lookAt(c[0], c[1], c[2]); cam.fov = fov; cam.updateProjectionMatrix();
  };
  const C = (p0, l0, p1, l1, k, fov = 40) => { const e = ease(k); cam.position.set(lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e), lerp(p0[2], p1[2], e)); cam.up.set(0, 1, 0); cam.lookAt(lerp(l0[0], l1[0], e), lerp(l0[1], l1[1], e), lerp(l0[2], l1[2], e)); cam.fov = fov; cam.updateProjectionMatrix(); };  // episode 1's direct camera
  let SD = 0; const sh = (len = .45, o = {}) => ({ shadowLen: len, shadowDir: SD, shadowOp: .45, ...o });
  const put = (name, scene, x, y, z) => { const o = extras[name]; if (o.parent !== scene) scene.add(o); o.visible = true; o.position.set(x, y, z); return o; };
  const shrink = (T, t0, from, to, dur = .3) => { const k = clamp((T - t0) / dur); const sq = k > 0 && k < 1 ? Math.sin(k * PI) * .12 : 0; return { scale: lerp(1, to / from, eout(k)), sx: 1 + sq * .6, sy: 1 - sq }; };
  const SIDE = 4.4, Y0 = .05;  // sidewalk x and surface height  // ---------- helpers ----------
  const gripOf = (who, side = 'R') => { const v = new THREE.Vector3(); cast[who].arms[side].grip.getWorldPosition(v); return v; };
  const purseOn = (name, who, scene, side = 'L') => { const h = gripOf(who, side); const pp = put(name, scene, h.x, h.y - .4, h.z); pp.rotation.y = cast[who].root.rotation.y + PI / 2; return pp.position; };
  const inPocket = (T, o = {}) => { const p = cast.milo.anchor('pocket'); const Hh = cast.me.height(o.scale ?? 1); return { x: p.x, y: p.y - Hh * .52, z: p.z - .02, yaw: cast.milo.root.rotation.y, t: T, idle: 0, ...o }; };
  const ONE = .4;            // the hero's scale at one inch (.3 x .4 = .12)
  const MILO_ONE = .12 / 1.05;
  const door = (a) => { hinge.rotation.y = a; hole.visible = a < -.02; };  // 0 = shut

  // ===== beat 0 "In this town, every time you say sorry, you shrink one inch." (as in the approved test) =====
  const tSorry = wt(0, 7), tShrink = wt(0, 9);
  S(0, 1, 0, { w: 7 }, 'town', 'gold', ({ k, T }) => {
    const bump = clamp((T - (tSorry - .35)) / .2);
    F([SIDE - .2, .95, -9.2], 3.4, 3.6, -.45, .22, k, { push: .14 });
    A.woman({ x: SIDE, y: Y0, z: -8.0 - k * .9 + bump * .1, yaw: PI, walk: 1 - bump, t: T, expr: bump > .5 ? 'shock' : 'smile', ...sh() });
    A.man({ x: SIDE + .15, y: Y0, z: -10.6 + k * .9, yaw: 0, walk: 1 - bump, t: T, expr: bump > .5 ? 'angry' : 'neutral', ...sh() });
    A.lady({ x: SIDE - 1.6, y: .01, z: -11.5 + k * 1.2, yaw: 0, walk: 1, t: T, ...sh() }); A.guy({ x: SIDE + 1.2, y: Y0, z: -13 - k, yaw: PI, walk: 1, t: T, ...sh() });
    A.kidA({ x: SIDE - .9, y: .01, z: -7.4, yaw: -.4, t: T, expr: 'happy', armR: [-2.6 + Math.sin(T * 9) * .3, .3], ...sh() });
  });
  S(0, 1, { w: 7 }, { w: 9 }, 'town', 'gold', ({ k, T }) => {
    F([SIDE, 1.55, -9.0], 1.3, 1.5, PI - 1.15, .05, k, { push: .12 });
    A.woman({ x: SIDE, y: Y0, z: -9.0, yaw: PI - .9, t: T, expr: 'talk', talking: spk(T), armL: [-1.3, -.35], armR: [-1.3, -.35], ...sh() });
    A.man({ x: SIDE + .2, y: Y0, z: -9.9, yaw: -.4, t: T, expr: 'angry', armL: [-1.25, -.75], armR: [-1.25, -.75], ...sh() });
  });
  S(0, 1, { w: 9 }, 1, 'town', 'gold', ({ k, T }) => {
    F([SIDE, .9, -9.0], 2.0, 2.2, PI - 1.0, .12, 0, { still: 1 });
    A.woman({ x: SIDE, y: Y0, z: -9.0, yaw: PI - .75, t: T, expr: T > tShrink + .15 ? 'shock' : 'worried', headPitch: T > tShrink + .2 ? .45 : 0, armL: [-.6, .4], armR: [-.6, .4], ...shrink(T, tShrink, .82, .72), ...sh() });
    A.man({ x: SIDE + .2, y: Y0, z: -9.9, yaw: -.4, t: T, expr: 'smirk', armL: [-1.25, -.75], armR: [-1.25, -.75], ...sh() });
  });
  // ===== beat 1 "You see, the inches never come back. Hit zero, and you vanish." =====
  S(1, 2, 0, { w: 7 }, 'town', 'gold', ({ k, T }) => { F([-5.4 + Math.sin(.5) * .1, 2.1, -34 + Math.cos(.5) * .1], 3.3, 2.4, .5, .04, k, { push: .18, fov: 36 }); });
  const tVanish = wt(1, 11) - .05, tinyAt = { x: SIDE + .3, z: -3.4 };
  S(1, 2, { w: 7 }, 1, 'town', 'gold', ({ k, T }) => {
    F([tinyAt.x + .1, .26, tinyAt.z + .1], .85, .8, -1.05, .16, k, { push: .12 });  // whole body, a fence behind for scale
    const gone = T > tVanish + .06, sq = clamp((T - (tVanish - .25)) / .25);
    A.tiny({ x: tinyAt.x, y: Y0, z: tinyAt.z, yaw: -1.0, t: T, expr: sq > 0 ? 'scared' : 'worried', visible: !gone, talking: T < tVanish - .3 && spk(T), armL: [-.2, .05], armR: [-.2, .05], sx: 1 - sq * .6, sy: 1 - sq * .8, ...sh(.4) });
    if (T > tVanish - .05) { const p = put('poof', town.scene, tinyAt.x, .15, tinyAt.z); const a = clamp((T - tVanish + .05) / .5); p.scale.setScalar(.2 + a * .7); p.material.opacity = (1 - a) * .95; }
  });
  // ===== beat 2 "So nobody says sorry. Ever." (as in the test) =====
  S(2, 3, 0, { w: 4 }, 'town', 'gold', ({ k, T }) => {
    F([-SIDE + .4, 1.45, -12], 2.4, 1.7, .15, .1, k, { push: .12 });
    A.man({ x: -SIDE, y: Y0, z: -12, yaw: PI / 2, t: T, expr: 'angry', armL: [-1.25, -.75], armR: [-1.25, -.75], headYaw: -.2, ...sh() });
    A.lady({ x: -SIDE + .85, y: Y0, z: -12, yaw: -PI / 2, t: T, expr: 'angry', armL: [-.5, .25], armR: [-.5, .25], lean: .1, ...sh() });
  });
  S(2, 3, { w: 4 }, 1, 'town', 'gold', ({ k, T }) => {
    const step = clamp((T - (wt(2, 4) + .05)) / .15);
    F([0, .75, -14], 2.0, 2.3, .35, .15, k, { push: .12 });
    put('dog', town.scene, .35, .01, -14); dog.apply({ x: .35, y: .01, z: -14, yaw: -PI / 2, t: T, bark: step > 0, wag: 0 });
    A.man({ x: -.35, y: .01, z: -13.9, yaw: PI / 2, t: T, expr: 'smirk', legR: -.6 * step, armL: [-.45, .9], armR: [-.45, .9], headYaw: .3, ...sh() });
  });
  // ===== beat 3 "Mr. Pike said sorry to his wife for forty years. She carries him in her purse." =====
  const pkZ = (T) => -14 + (T - BE[3].start) * .45;  // Mrs Pike strolls down the east sidewalk toward camera
  S(3, 4, 0, { w: 10 }, 'town', 'gold', ({ k, T }) => {
    const z = pkZ(T); A.mrsPike({ x: SIDE, y: Y0, z, yaw: 0, walk: .7, t: T, expr: 'smile', armL: [-.78, -.15], headPitch: .3, headYaw: .25, ...sh() });
    const h = gripOf('mrsPike', 'L'); A.pike({ x: h.x, y: h.y + .01, z: h.z, yaw: PI + .5, t: T, expr: 'talk', talking: spk(T), armR: [-1.6 + Math.sin(T * 6) * .3, .3], ...sh(0) });
    F([(SIDE + h.x) / 2, 1.25, h.z - .15], 1.05, 1.3, .55, .06, k, { push: .1 });
  });
  S(3, 4, { w: 10 }, 1, 'town', 'gold', ({ k, T }) => {
    const z = pkZ(T); A.mrsPike({ x: SIDE, y: Y0, z, yaw: 0, walk: .7, t: T, expr: 'happy', armL: [-.3, .25], ...sh() });
    const pp = purseOn('purse', 'mrsPike', town.scene);
    A.pike({ x: pp.x, y: pp.y + .04, z: pp.z, yaw: .5, t: T, expr: 'smile', armR: [-2.8 + Math.sin(T * 9) * .3, .5], ...sh(0) });
    F([(SIDE + pp.x) / 2, .95, pp.z], 1.1, 1.4, .55, .12, k, { push: .1 });
  });
  // ===== beat 4 "But me? I used to say sorry for everything." =====
  const me0 = { x: -SIDE + .3, z: -7.2 };
  S(4, 5, 0, { w: 2 }, 'town', 'gold', ({ k, T }) => {
    F([me0.x, .42, me0.z], 1.15, 1.1, .35, .06, k, { push: .14 });
    A.me({ x: me0.x, y: Y0, z: me0.z, yaw: .35, t: T, expr: 'smile', armR: [-2.7 + Math.sin(T * 8) * .3, .4], ...sh(.4) });
    A.guy({ x: me0.x - .9, y: Y0, z: me0.z - 2.2 + k * 1.2, yaw: 0, walk: 1, t: T, ...sh() });
  });
  S(4, 5, { w: 2 }, 1, 'town', 'gold', ({ k, T }) => {
    const bow = Math.max(0, Math.sin(T * 5.5)) * .6;
    F([me0.x + .3, .6, me0.z + .2], 1.9, 1.7, .95, .16, k, { push: .1 });
    A.me({ x: me0.x, y: Y0, z: me0.z, yaw: .9, t: T, expr: 'worried', lean: bow, headPitch: bow * .5, armL: [-.2, .05], armR: [-.2, .05], talking: spk(T), ...sh(.4) });
    A.guy({ x: me0.x - .9, y: Y0, z: me0.z - .5 - k * 2.0, yaw: PI, walk: 1, t: T, ...sh() });
    A.kidA({ x: me0.x - 1.0, y: Y0, z: me0.z - 1.3, yaw: .6, t: T, expr: 'smile', ...sh() });
  });
  // ===== beat 5 "Sorry to doors. I once said sorry to a sandwich." =====
  S(5, 6, 0, { w: 3 }, 'kitchen', null, ({ k, T }) => {
    F([-4.0, .8, 1.0], 1.5, 1.7, .75, .08, k, { push: .12 });  // the whole door and the little bowing boy
    const bow = Math.max(0, Math.sin(clamp(k * 1.6) * PI));
    A.me({ x: -4.0, y: 0, z: 1.05, yaw: -PI / 2, t: T, expr: 'worried', lean: bow * .6, headPitch: bow * .3, armL: [-.2, .05], armR: [-.2, .05], talking: spk(T) });
  });
  S(5, 6, { w: 3 }, 1, 'kitchen', null, ({ k, T }) => {
    const bow = Math.max(0, Math.sin(T * 5)) * .55;
    F([1.4, 1.3, 1.1], 1.25, 1.1, -1.3, .14, k, { push: .12 });
    A.me({ x: 1.65, y: 1.06, z: 1.05, yaw: -1.75, t: T, expr: 'worried', lean: bow, headPitch: .3, armL: [-.2, .05], armR: [-.2, .05], talking: spk(T) });
  });
  // ===== beat 6 "Forty-seven sorries later, I'm three inches tall. Three more, and I'm gone." =====
  S(6, 7, 0, { w: 3 }, 'town', 'gold', ({ k, T }) => {
    F([me0.x + .3, .45, me0.z], 2.0, 1.7, .3, .75, k, { push: .1 });  // high: the town's feet and one small boy
    A.me({ x: me0.x, y: Y0, z: me0.z, yaw: .2, t: T, expr: 'sad', headPitch: -.5, ...sh(.4) });
    A.guy({ x: me0.x + .55, y: Y0, z: me0.z - .25, yaw: -PI / 2, t: T, ...sh() }); A.lady({ x: me0.x + 1.6, y: Y0, z: me0.z + 1.4 - k * 2, yaw: PI, walk: 1, t: T, ...sh() });
  });
  S(6, 7, { w: 3 }, 1, 'town', 'gold', ({ k, T }) => {
    const late = T > wt(6, 7);
    F([me0.x, .45, me0.z], 1.0, 1.05, .25, .08, k, { push: .16 });
    A.me({ x: me0.x, y: Y0, z: me0.z, yaw: .25, t: T, expr: late ? 'scared' : 'smile', talking: !late && spk(T), noBlink: late ? 1 : 0, armR: late ? [-.3, .2] : [-1.2, .5], ...sh(.4) });
  });
  // ===== beat 7 "Kids call me Pocket, because I ride in my big brother's shirt pocket." (school hallway) =====
  S(7, 8, 0, { w: 4 }, 'school', null, ({ k, T }) => {
    F([0, .8, 2.2], 2.9, 2.3, .05, .1, k, { push: .12 });
    A.kidA({ x: -.9, z: 2.0, yaw: .3, t: T, expr: 'laugh', armR: [-1.6, .25] }); A.kidB({ x: .1, z: 2.4, yaw: 0, t: T, expr: 'laugh', armL: [-.9, -.3], armR: [-.9, -.3], lean: .15 }); A.kidC({ x: 1.0, z: 2.0, yaw: -.4, t: T, expr: 'laugh', armR: [-1.6, -.15] });
  });
  S(7, 8, { w: 4 }, 1, 'school', null, ({ k, T }) => {
    const z = lerp(8.2, 6.8, k); A.milo({ x: 0, z, yaw: PI, walk: 1, t: T, phase: T * 6.2, expr: 'smile' });
    A.me(inPocket(T, { expr: 'happy', armL: [-2.7 + Math.sin(T * 8) * .25, .3], armR: [-1.2, .2] }));
    F([0, 1.75, z], 1.55, 1.6, PI + .3, .04, k, { push: .1 });  // waist up: the big brother and the boy in his pocket
  });
  // ===== beat 8 "Milo is seven feet tall. He has never said sorry. Not once." =====
  S(8, 9, 0, { w: 5 }, 'school', null, ({ k, T }) => {
    const z = lerp(5.6, 4.4, k); A.milo({ x: 0, z, yaw: PI, walk: 1, t: T, phase: T * 6.2, expr: 'neutral' }); A.me(inPocket(T, { expr: 'smile' }));
    A.kidB({ x: -1.5, z: 3.2, yaw: .5, t: T, expr: 'shock', headPitch: -.4 }); A.kidC({ x: 1.5, z: 3.0, yaw: -.5, t: T, expr: 'shock', headPitch: -.4 });
    F([0, 1.25, z - .6], 3.0, 2.9, PI + .45, -.12, k, { push: .08, fov: 46 });  // low: the kids reach his chest
  });
  S(8, 9, { w: 5 }, 1, 'school', null, ({ k, T }) => {
    const bump = clamp((T - (wt(8, 6) + .1)) / .2), z = lerp(3.8, 3.0, k);
    A.milo({ x: .3, z, yaw: PI, walk: 1, t: T, phase: T * 6.2, expr: T > wt(8, 10) ? 'smirk' : 'neutral' }); A.me(inPocket(T, { expr: 'worried' }));
    A.kidB({ x: -.35 - bump * .3, z: 2.2, yaw: 0, t: T, expr: bump > .3 ? 'shock' : 'neutral', lie: bump * .9 });
    F([0, 1.0, 2.7], 2.7, 2.8, PI - .25, .1, k, { push: .1 });
  });
  // ===== beat 9 "He ate my birthday cake. Twice. He says sorry is for small people." =====
  const tTwice = wt(9, 5);
  S(9, 10, 0, { w: 6 }, 'kitchen', null, ({ k, T }) => {
    const second = T > tTwice - .05; put(second ? 'cake2' : 'cake1', kit.scene, 2.8, 1.05, 1.3);
    A.milo({ x: 2.8, z: 2.75, yaw: PI, t: T, expr: 'grin', armR: [-1.65 + Math.sin(T * 10) * .2, -.05], armL: [-1.2, .1], lean: .25 });
    A.me({ x: 2.2, y: 1.06, z: 1.15, yaw: .6, t: T, expr: second ? 'angry' : 'shock', ...(second ? { armR: [-2.45, -.5], headPitch: .35 } : { armL: [-2.75, -.32], armR: [-2.75, -.32] }) });
    F([2.55, 1.45, 1.9], 2.1, 2.3, PI + .55, .12, k, { push: .1 });
  });
  S(9, 10, { w: 6 }, 1, 'kitchen', null, ({ k, T }) => {
    put('cake2', kit.scene, 2.8, 1.05, 1.3);
    A.milo({ x: 2.8, z: 2.75, yaw: PI - .3, t: T, expr: 'smirk', talking: spk(T), armL: [-1.25, -.75], armR: [-1.25, -.75] });
    const f = cast.milo.anchor('face'); F([f.x, f.y - .4, f.z], 1.35, 1.5, PI - .3, .02, k, { push: .1 });  // head and shoulders
  });
  // ===== beat 10 "Until one Saturday, Milo got locked in the bank vault." =====
  S(10, 11, 0, { w: 3 }, 'town', 'gold', ({ k, T }) => { F([14.5, 5, -66], 14, 11, -PI / 2 + .25, .12, k, { push: .14, fov: 42 }); });
  const tSlam = BE[10].words[9][2] + .03;  // the door slams in the pause after 'vault', not on a word
  S(10, 11, { w: 3 }, 1, 'lobby', null, ({ k, T }) => {
    const sw = clamp((T - (tSlam - .3)) / .3); door(-1.9 * (1 - eout(sw)));
    const t0 = wt(10, 3) - .1, z = lerp(-4.9, -6.4, clamp((T - t0) / Math.max(.3, tSlam - .4 - t0)));
    A.milo({ x: .1, z, yaw: PI, walk: 1, t: T, expr: 'neutral', visible: z > -6.0 });
    F([0, 1.7, -4.6], 4.4, 4.4, .15, .08, k, { push: .08, shake: sw > .85 && sw < 1 ? 2.5 : 0 });
    lob.vd.wheel.rotation.z = sw * 2;
  });
  // ===== beat 11 "The lock wouldn't open until Monday. Twenty minutes of air." =====
  S(11, 12, 0, { w: 6 }, 'lobby', null, ({ k, T }) => { door(0); lob.vd.wheel.rotation.z = 2; F([-.725, 2.3, -5.42], .8, .55, 0, 0, k, { push: .12, fov: 34 }); });
  S(11, 12, { w: 6 }, 1, 'vault', null, ({ k, T }) => {
    A.milo({ x: .3, z: 1.9, yaw: PI - .5, t: T, expr: 'scared', headPitch: -.3, armL: [-2.5 + Math.abs(Math.sin(T * 9)) * .5, .15], armR: [-2.5 + Math.abs(Math.sin(T * 9 + 1.5)) * .5, .15] });
    F([.3, 1.25, 1.9], 2.1, 2.6, PI - .3, .05, k, { push: .1 });
  });
  // ===== beat 12 "The only way in was a one-inch keyhole." =====
  S(12, 13, 0, 1, 'lobby', null, ({ k, T }) => {
    door(0); lob.vd.wheel.rotation.z = 2;
    A.mom({ x: -.4, z: -4.2, yaw: PI - .4, t: T, expr: 'worried', headPitch: .4 }); A.woman({ x: 2.0, z: -4.3, yaw: PI + .5, t: T, expr: 'worried', headPitch: .4 });
    A.me({ x: .35, z: -4.45, yaw: PI - .2, t: T, expr: 'worried' });
    F([.85, lerp(1.3, .5, ease(k)), -5.3], lerp(3.6, 1.1, ease(k)), lerp(3.4, 1.1, ease(k)), .05, .06, 0, {});  // from the people down to the keyhole
  });
  // ===== beat 13 "We all yelled, Milo, just say sorry! He wouldn't. Not once." =====
  const crowd = [['woman', -1.1, -3.0], ['man', -.2, -2.6], ['lady', .9, -2.8], ['guy', 1.8, -3.0], ['mrsPike', -1.7, -2.3], ['mom', .35, -3.5], ['kidA', 1.4, -3.7]];
  const crowdAt = (T, mood, look = [.85, -5.4], dz = 0) => { for (const [n, x, z0] of crowd) { const z = z0 + dz; A[n]({ x, z, yaw: Math.atan2(look[0] - x, look[1] - z), t: T, expr: mood === 'yell' ? 'angry' : mood, talking: mood === 'yell', headPitch: mood === 'yell' ? .1 : .35,
    ...(mood === 'yell' ? { armR: [-1.6 + Math.sin(T * 8 + x) * .25, .1] } : mood === 'happy' ? { armL: [-2.9, .35], armR: [-2.9, .35] } : {}) }); } };
  S(13, 14, 0, { w: 7 }, 'lobby', null, ({ k, T }) => {
    door(0); lob.vd.wheel.rotation.z = 2; crowdAt(T, 'yell'); A.me({ x: .55, z: -4.3, yaw: 0, t: T, expr: 'angry', armR: [-2.6, .3] });
    C([.5, lerp(2.7, 2.5, ease(k)), -5.2], [.3, 1.0, -3.0], [.45, 2.45, -5.15], [.3, 1.05, -3.0], k, 62);  // from above the keyhole: the town shouting at the door
  });
  const MS = { x: -2.35, z: .4 };
  const miloSit = (T, o = {}) => { const sc = o.scale ?? 1; return { x: MS.x, y: -.235 * 1.05 / .988 * sc, z: MS.z, yaw: PI / 2, sit: 1, lean: -.1, t: T, expr: 'worried', sy: 1 + Math.sin(T * 9) * .012, armR: [-1.45, .2], headPitch: .2, ...o }; };
  S(13, 14, { w: 7 }, 1, 'vault', null, ({ k, T }) => {
    A.milo(miloSit(T, { expr: 'determined', armL: [-1.25, -.75], armR: [-1.25, -.75], headPitch: 0, headYaw: Math.sin(T * 7) * .3 * clamp(k * 3) }));
    F([-1.95, .9, .4], 1.7, 1.75, PI / 2 + .35, .1, k, { push: .1 });  // the whole boy sitting against the wall
  });
  // ===== beat 14 "The firemen tried. Ten sorries. Forty. Seventy. They got stuck like corks." =====
  const fT = [wt(14, 3), wt(14, 5), wt(14, 6)];
  const fireS = (T) => { let v = 1; [[0, .75], [1, .45], [2, .17]].forEach(([i, to]) => { v = lerp(v, to, eout(clamp((T - fT[i]) / .3))); }); return v; };
  S(14, 15, 0, { w: 3 }, 'lobby', null, ({ k, T }) => {
    door(0); lob.vd.wheel.rotation.z = 2; const z = lerp(-3.0, -4.6, eout(k * 1.3));
    A.fire1({ x: .5, z, yaw: PI, walk: 1 - clamp(k * 1.3), t: T, expr: 'determined' }); A.fire2({ x: 1.3, z: z + .1, yaw: PI, walk: 1 - clamp(k * 1.3), t: T, expr: 'worried' });
    F([.9, 1.0, -4.6], 2.8, 2.5, .45, .12, k, { push: .1 });
  });
  S(14, 15, { w: 3 }, { w: 7 }, 'lobby', null, ({ k, T }) => {
    door(0); lob.vd.wheel.rotation.z = 2; const sc = fireS(T);
    A.fire1({ x: .5, z: -4.7, yaw: .3, t: T, expr: 'determined', talking: spk(T), scale: sc }); A.fire2({ x: 1.3, z: -4.65, yaw: -.25, t: T, expr: 'worried', talking: spk(T), scale: Math.min(1, sc * 1.06) });
    F([.9, 1.0, -4.7], 2.4, 2.3, .1, .1, 0, { still: 1 });  // locked: they visibly shrink
  });
  S(14, 15, { w: 7 }, 1, 'lobby', null, ({ k, T }) => {
    door(0); lob.vd.wheel.rotation.z = 2; const kick = Math.sin(T * 16) * .7;
    A.fire1({ x: KH.x, y: KH.slot + .02, z: -5.12, yaw: 0, lie: 1, t: T, scale: .17, legL: kick, legR: -kick, expr: 'scared' });   // head first in the keyhole, boots kicking
    A.fire2({ x: KH.x + .45, y: 0, z: -4.85, yaw: -.5, t: T, scale: .17, expr: 'worried', armL: [-1.5, .1], armR: [-1.5, .1], lean: .25 });
    F([KH.x + .1, .35, -5.15], 1.0, .9, 1.05, .1, k, { push: .1 });
  });
  // ===== beat 15 "Everyone looked at me. Two more sorries would make me one inch. Three, nothing." =====
  const meF = { x: .6, z: -4.6 };
  S(15, 16, 0, { w: 4 }, 'lobby', null, ({ k, T }) => {
    door(0); lob.vd.wheel.rotation.z = 2; crowdAt(T, 'shock', [meF.x, meF.z + .5], .5);
    A.me({ x: meF.x, z: meF.z + .5, yaw: 0, t: T, expr: 'worried', headPitch: -.45 });
    C([meF.x + .1, .3, -5.2], [meF.x, 1.15, -2.4], [meF.x + .1, .28, -5.15], [meF.x, 1.2, -2.4], k, 60);  // low behind him: every face looks down
  });
  S(15, 16, { w: 4 }, 1, 'lobby', null, ({ k, T }) => {
    door(0); lob.vd.wheel.rotation.z = 2; A.me({ x: meF.x, z: meF.z, yaw: .1, t: T, expr: T > wt(15, 12) ? 'scared' : 'worried', noBlink: 1, headPitch: -.1 });
    F([meF.x + .1, .5, meF.z - .3], 1.15, 1.2, .12, .06, k, { push: .14 });  // the boy, with the keyhole behind him
  });
  // ===== beat 16 "So I said it. Sorry. Two inches. Sorry. One. And I crawled in." =====
  const s16 = [wt(16, 4), wt(16, 7)];
  const meS = (T) => { let v = 1; [[0, .67], [1, ONE]].forEach(([i, to]) => { v = lerp(v, to, eout(clamp((T - s16[i]) / .25))); }); return v; };
  S(16, 17, 0, { w: 9 }, 'lobby', null, ({ k, T }) => {
    door(0); lob.vd.wheel.rotation.z = 2; A.me({ x: KH.x, z: -4.8, yaw: .1, t: T, expr: T < s16[0] ? 'determined' : 'talk', talking: spk(T), scale: meS(T) });
    F([KH.x, .5, -5.0], 1.2, 1.2, .15, .08, 0, { still: 1 });  // locked, the keyhole behind him for scale
  });
  S(16, 17, { w: 9 }, 1, 'lobby', null, ({ k, T }) => {
    door(0); lob.vd.wheel.rotation.z = 2; const e = ease(k);
    const z = lerp(-4.85, -5.42, e), y = z < -4.95 ? KH.slot : 0;
    A.me({ x: KH.x, y, z, yaw: PI, t: T, scale: ONE, walk: 1, phase: T * 9, lean: .3, visible: z > -5.38 });
    F([KH.x, .4, -5.15], .95, .95, -.55, .12, k, { push: .1 });
  });
  // ===== beat 17 "Say it, I begged. He shook his head." (vault: the one-inch hero stands on Milo's palm) =====
  const meV = (T, o = {}) => { const h = cast.milo.anchor('handR'); return { x: h.x, y: h.y + .07 * cast.milo.root.scale.y, z: h.z, yaw: -.45, t: T, scale: ONE, ...o }; };
  const miloFace = (k, o = {}) => { const f = cast.milo.anchor('face'); F([f.x, f.y - .3, f.z], 1.1, 1.2, PI / 2 + (o.yaw || 0), .06, k, { push: .1, ...o }); };
  const meFace = (k, o = {}) => { const h = cast.me.anchor('face'); F([h.x, h.y - .05, h.z], .34, .38, -.3 + (o.yaw || 0), .05, k, { push: .14, ...o }); };
  const twoV = (k, o = {}) => { const h = cast.milo.anchor('handR'); F([(h.x - 2.2) / 2, h.y + .2, .5], 1.6, 1.45, .12, .08, k, { push: .1, ...o }); };
  S(17, 18, 0, { w: 4 }, 'vault', null, ({ k, T }) => { A.milo(miloSit(T)); A.me(meV(T, { expr: 'beg', armL: [-1.35, -.38], armR: [-1.35, -.38], talking: spk(T) })); twoV(k); });
  S(17, 18, { w: 4 }, 1, 'vault', null, ({ k, T }) => { A.milo(miloSit(T, { expr: 'sad', headYaw: Math.sin(T * 6) * .35 })); A.me(meV(T, { expr: 'beg' })); miloFace(k); });
  // ===== beat 18 "He said, If I shrink, whose pocket do you ride in?" =====
  S(18, 19, 0, 1, 'vault', null, ({ k, T }) => { A.milo(miloSit(T, { expr: 'smile', talking: spk(T) })); A.me(meV(T, { expr: 'worried' })); miloFace(k, { yaw: .3 }); });
  // ===== beat 19 "That's when I realized. He stayed big on purpose. For me." =====
  const tStayed = wt(19, 5);
  S(19, 20, 0, { w: 9 }, 'vault', null, ({ k, T }) => {
    A.milo(miloSit(T, { expr: 'smile' })); A.me(meV(T, { expr: T < tStayed ? 'gasp' : 'cry', noBlink: 1 })); meFace(k);
    const x = (T - tStayed) / .14; if (x >= 0 && x < 1) { washCol = '#ffffff'; washOp = 1 - x; }
  });
  S(19, 20, { w: 9 }, 1, 'vault', null, ({ k, T }) => { A.milo(miloSit(T, { expr: k > .3 ? 'cry' : 'smile', noBlink: 1 })); A.me(meV(T, { expr: 'cry' })); miloFace(eout(k * 1.3), { push: .25 }); });
  // ===== beat 20 "Sorry is for small people. And small people need someone big." (flashback, warm wash) =====
  S(20, 21, 0, { w: 5 }, 'school', null, ({ k, T }) => {
    washCol = '#d9a860'; washOp = .22;
    A.milo({ x: 0, z: 4.0, yaw: PI, t: T, expr: 'angry', armL: [-1.25, -.75], armR: [-1.25, -.75] }); A.me(inPocket(T, { expr: 'smile' }));
    A.kidB({ x: -1.5, z: 2.7, yaw: .4, t: T, expr: 'scared', lean: -.2 }); A.kidC({ x: 1.5, z: 2.6, yaw: -.4, t: T, expr: 'scared', lean: -.2 });
    F([0, 1.15, 3.3], 3.0, 2.7, PI + .25, .1, k, { push: .1 });
  });
  S(20, 21, { w: 5 }, 1, 'school', null, ({ k, T }) => {
    washCol = '#d9a860'; washOp = .22;
    A.milo({ x: 0, z: 4.0, yaw: PI, t: T, expr: 'smile', headPitch: .45, armL: [-.2, .1] }); A.me(inPocket(T, { expr: 'happy', headPitch: -.4 }));
    const p = cast.milo.anchor('pocket'); F([p.x, p.y + .35, p.z], 1.25, 1.35, PI + .25, .1, k, { push: .1 });
  });
  // ===== beat 21 "I said, No air, no pocket. I'll carry you." =====
  S(21, 22, 0, 1, 'vault', null, ({ k, T }) => {
    A.milo(miloSit(T, { expr: 'worried' })); A.me(meV(T, { expr: 'determined', talking: spk(T), armR: [-1.7, .1] }));
    const h = cast.milo.anchor('handR'); F([h.x - .3, h.y + .25, h.z], 1.05, 1.0, .5, -.08, k, { push: .1 });  // low: the small boy on the big hand
  });
  // ===== beat 22 "So he said it. Sorry for the cake. Both times. Sorry to the sandwich." =====
  const miloSc = (T) => {  // 1 -> .8 over beats 22-23, then 7 ft -> 1 inch over beat 24 (Seven feet. Four feet. One foot. One inch.)
    const a = wt(22, 0), b = wt(24, 0); if (T < b) return lerp(1, .8, clamp((T - a) / (b - a)));
    const P = [[wt(24, 0), .8], [wt(24, 2), .57], [wt(24, 4), .14], [wt(24, 6), MILO_ONE]]; for (let i = 1; i < P.length; i++) if (T < P[i][0]) return lerp(P[i - 1][1], P[i][1], eout((T - P[i - 1][0]) / (P[i][0] - P[i - 1][0])));
    return MILO_ONE; };
  S(22, 23, 0, { w: 4 }, 'vault', null, ({ k, T }) => { A.milo(miloSit(T, { expr: 'cry', talking: spk(T), scale: miloSc(T) })); A.me(meV(T, { expr: 'gasp' })); miloFace(k, { yaw: -.2 }); });
  S(22, 23, { w: 4 }, 1, 'vault', null, ({ k, T }) => { A.milo(miloSit(T, { expr: 'laugh', talking: spk(T), scale: miloSc(T) })); A.me(meV(T, { expr: k > .5 ? 'laugh' : 'cry' })); twoV(k, { yaw: .3 }); });
  // ===== beat 23 "Sorry. Sorry. Sorry. Eighty-three times." =====
  S(23, 24, 0, { w: 3 }, 'vault', null, ({ k, T }) => { A.milo(miloSit(T, { expr: 'cry', talking: spk(T), scale: miloSc(T) })); A.me(meV(T, { expr: 'gasp' })); miloFace(k, { push: .2, shake: .4 }); });
  S(23, 24, { w: 3 }, 1, 'vault', null, ({ k, T }) => { A.milo(miloSit(T, { expr: 'cry', scale: miloSc(T) })); A.me(meV(T, { expr: 'gasp' })); twoV(k, { yaw: .45, push: .14 }); });
  // ===== beat 24 "Seven feet. Four feet. One foot. One inch. My size." (Milo stands and shrinks to the hero's size, locked camera) =====
  const MF = { x: -1.75, z: .45 }, MEF = { x: -1.4, z: .55 };
  S(24, 25, 0, { w: 8 }, 'vault', null, ({ k, T }) => {
    const sc = miloSc(T); A.milo({ x: MF.x, z: MF.z, yaw: PI / 2 - .2, t: T, expr: 'shock', scale: sc, headPitch: lerp(-.1, .4, clamp(k * 1.5)) }); A.me({ x: MEF.x, y: 0, z: MEF.z, yaw: -PI / 2 + .5, t: T, scale: ONE, expr: 'gasp' });
    const hM = cast.milo.height(sc), fh = Math.max(.6, Math.sqrt(hM / 2.27) * 2.6);
    F([-1.58, fh * .46, .5], fh * .62, fh, PI / 2 + .35, .04, 0, { still: 1 });
  });
  S(24, 25, { w: 8 }, 1, 'vault', null, ({ k, T }) => {
    A.milo({ x: MF.x + .12, z: MF.z + .02, yaw: PI / 2 - .3, t: T, expr: 'smile', scale: MILO_ONE }); A.me({ x: MEF.x, y: 0, z: MEF.z, yaw: -PI / 2 + .3, t: T, scale: ONE, expr: 'cry' });
    F([-1.5, .14, .5], .48, .44, PI / 2 + .7, .06, k, { push: .1 });
  });
  // ===== beat 25 "So I carried him out on my back." =====
  const onBack = (T, yaw) => { const b = cast.me.anchor('back'), Hm = cast.milo.height(MILO_ONE); return { x: b.x - Math.sin(yaw) * Hm * .05, y: b.y - Hm * .62, z: b.z - Math.cos(yaw) * Hm * .05, yaw, lean: .55, t: T, scale: MILO_ONE, expr: 'closed', armL: [-1.7, -.5], armR: [-1.7, -.5], legL: -.9, legR: -.9 }; };
  S(25, 26, 0, { w: 4 }, 'vault', null, ({ k, T }) => {
    const me = { x: lerp(-1.3, -.4, k), z: lerp(.6, 1.6, k), yaw: .7, t: T, scale: ONE, expr: 'determined', walk: 1, phase: T * 8, armL: [.55, .15], armR: [.55, .15], lean: .45 };
    A.me(me); A.milo(onBack(T, me.yaw));
    F([me.x, .15, me.z], .7, .6, 1.2, .14, k, { push: .08 });
  });
  S(25, 26, { w: 4 }, 1, 'lobby', null, ({ k, T }) => {
    door(0); lob.vd.wheel.rotation.z = 2;
    for (const [n, x, z, y] of [['mom', -.35, -4.55, .6], ['woman', 2.05, -4.5, -.6], ['man', -1.2, -3.9, .7], ['lady', 2.8, -3.9, -.7]]) A[n]({ x, z, yaw: y, t: T, expr: 'happy', armL: [-2.9 + Math.sin(T * 9 + x) * .2, .35], armR: [-2.9 + Math.sin(T * 9 + x + 1) * .2, .35] });
    const z = lerp(-5.25, -4.7, k), y = z < -4.95 ? KH.slot : 0;
    const me = { x: KH.x, y, z, yaw: 0, t: T, scale: ONE, expr: 'smile', walk: 1, phase: T * 8, armL: [.55, .15], armR: [.55, .15], lean: .45 }; A.me(me); A.milo(onBack(T, 0));
    F([KH.x, .85, -4.7], 2.4, 1.9, .12, .12, k, { push: .08 });  // the tiny pair comes out between cheering neighbours
  });
  // ===== beat 26 "Now Mom carries us both in her purse. Like Mr. Pike." =====
  const momX = -SIDE, momZ = (T) => -15 + (T - BE[26].start) * .45;
  const brothers = (pp, yaw, T, eM = 'happy', eB = 'grin', o = {}) => { A.me({ x: pp.x - .07, y: pp.y + .04, z: pp.z, yaw, t: T, scale: ONE, expr: eM, ...(o.me || {}) }); A.milo({ x: pp.x + .07, y: pp.y + .04, z: pp.z, yaw, t: T, scale: MILO_ONE, expr: eB, ...(o.milo || {}) }); };
  S(26, 27, 0, { w: 8 }, 'town', 'gold', ({ k, T }) => {
    const z = momZ(T); A.mom({ x: momX, y: Y0, z, yaw: 0, walk: .7, t: T, expr: 'happy', armL: [-.3, .25], ...sh() });
    brothers(purseOn('mpurse', 'mom', town.scene), 0, T, 'happy', 'grin', { me: { armR: [-2.8, .4] }, milo: { armL: [-2.9, .35], armR: [-2.9, .35] } });
    { const pp = cast.mom.anchor('handL'); F([(momX + pp.x) / 2 + .05, .8, z + .05], 1.15, 1.55, .55, .12, k, { push: .1 }); }
  });
  S(26, 27, { w: 8 }, 1, 'town', 'gold', ({ k, T }) => {
    const z = momZ(T); A.mom({ x: momX, y: Y0, z, yaw: .55, t: T, expr: 'happy', armL: [-.3, .25], ...sh() }); A.mrsPike({ x: momX + 1.05, y: Y0, z: z + .2, yaw: -.65, t: T, expr: 'smile', armR: [-.3, .25], ...sh() });
    brothers(purseOn('mpurse', 'mom', town.scene), .55, T); const p2 = purseOn('purse', 'mrsPike', town.scene, 'R');
    A.pike({ x: p2.x, y: p2.y + .04, z: p2.z, yaw: -.65, t: T, expr: 'smile', armR: [-2.8 + Math.sin(T * 9) * .3, .5] });
    F([momX + .5, .9, z + .1], 2.2, 1.9, .05, .12, k, { push: .1 });
  });
  // ===== beat 27 "Milo hasn't said sorry since. Not once. He's one inch tall. Still the biggest guy in town." =====
  S(27, 28, 0, { w: 7 }, 'town', 'gold', ({ k, T }) => {
    const z = momZ(BE[27].start); A.mom({ x: momX, y: Y0, z, yaw: .2, t: T, expr: 'smile', armL: [-.3, .25], ...sh() });
    const pp = purseOn('mpurse', 'mom', town.scene); brothers(pp, .3, T, 'smile', k > .5 ? 'smirk' : 'smile', { me: { headYaw: .4 }, milo: { armL: [-1.25, -.75], armR: [-1.25, -.75] } });
    F([pp.x, pp.y + .12, pp.z], .7, .62, .9, .55, k, { push: .1 });  // looking down into the purse: two small brothers
  });
  S(27, 28, { w: 7 }, 1, 'town', 'gold', ({ k, T }) => {
    const z = momZ(BE[27].start); A.mom({ x: momX, y: Y0, z, yaw: .2, t: T, expr: 'happy', armL: [-1.55, .05], headPitch: .4, ...sh() });
    const h = gripOf('mom', 'L'); A.milo({ x: h.x, y: h.y + .03, z: h.z + .02, yaw: .2, t: T, scale: MILO_ONE, expr: 'grin', armL: [-2.9, .35], armR: [-2.9, .35] });
    A.me({ x: h.x - .1, y: h.y + .03, z: h.z, yaw: .2, t: T, scale: ONE, expr: 'laugh', armR: [-2.8 + Math.sin(T * 8) * .3, .4] });
    F([h.x - .05, h.y + .25, h.z], .9, 1.1, .3, -.3 - k * .1, k, { push: .1 });  // low, on Mom's palm, the town behind: still the biggest guy in town
  });
  shots.sort((a, b) => a.t0 - b.t0);

  const render = (frame) => {
    const T = frame / TL.fps; let s = shots[0]; for (const x of shots) if (T >= x.t0) s = x;
    const scene = SCN[s.set];
    for (const k of Object.keys(state)) delete state[k];
    for (const o of Object.values(extras)) o.visible = false;
    town.mayorShadow.visible = false; town.key.intensity = 0;
    if (s.set === 'town') { const m = town.setMode(s.mode, [0, 0, -20]); SD = m.sdir; renderer.toneMappingExposure = 1.1 * m.exp; } else renderer.toneMappingExposure = 1.1;
    BOUNDS = ({ kitchen: [4.2, 4.2, 3.75], lobby: [6.8, 5.25, 4.8], vault: [2.9, 2.9, 3.0], school: [3.3, 10.8, 3.4] })[s.set] || null; washOp = 0;
    CT = T; const t = T - s.t0, d = s.t1 - s.t0; s.fn({ t, d, k: clamp(t / d), T });
    if (warm.parent !== scene) scene.add(warm); warm.position.copy(cam.position); warm.intensity = 0;
    if (s.set === 'town') town.sun.position.set(cam.position.x * .3 + town.sun.position.x, town.sun.position.y, town.sun.position.z);
    for (const [k, c] of Object.entries(cast)) { const st = state[k]; if (st) { if (c.root.parent !== scene) scene.add(c.root); } else c.root.visible = false; }
    const mm = s.set === 'town' ? s.mode : s.set;
    const MOTE = { gold: ['#ffe2a8', .06, .7], morning: ['#fff6e0', .05, .55], noon: ['#ffffff', .04, .35], kitchen: ['#fff0c8', .035, .45], lobby: ['#fff0c8', .035, .45], school: ['#fff0c8', .035, .4], vault: ['#cfe0ff', .03, .45] }[mm];
    if (washOp > 0) { if (wash.parent !== scene) scene.add(wash); wash.visible = true; wash.material.color.set(washCol); wash.material.opacity = washOp; const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); wash.position.copy(cam.position).addScaledVector(fwd, Math.max(.06, cam.near * 1.5)); wash.quaternion.copy(cam.quaternion); } else wash.visible = false;
    if (MOTE) updateMotes(T, scene, ...MOTE); else motes.visible = false;
    const BL = [.2, .45, 1.05]; bloom.strength = BL[0]; bloom.radius = BL[1]; bloom.threshold = BL[2];
    rpass.scene = scene; composer.render();
    return { shot: shots.indexOf(s), anchors: {} };
  };
  return { render, shots, overlays: [], renderer, cast, X: { cam } };
}
