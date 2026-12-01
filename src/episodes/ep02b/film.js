// Episode 2 "Sorry Shrinks", rebuilt from scratch in the episode 1 style (user decision 2026-12-01):
// episode 1's renderer, light, motes, bloom, unlit cartoon faces and hand-placed cameras at normal distances.
// Cartoon scale: tiny people are small but readable (a 3-inch hero is about knee height), no overlays, voice only.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { makeBlocky, makeDog, mat } from '../../engine/blocky.js';
import { makeTown, makeKitchen, B, glow, ctex, textPlane } from '../../engine/world.js';
import { purse, sandwich } from '../../engine/props.js';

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
  const SCN = { town: town.scene, kitchen: kit.scene, black };
  const warm = new THREE.PointLight('#ffd2a8', 0, 7, 1.4);
  // the burglar's door: a front door with a gap under it, on the left sidewalk
  const bdoor = new THREE.Group(); bdoor.position.set(-7.6, 0, -11); bdoor.rotation.y = PI / 2; town.scene.add(bdoor);
  B(bdoor, 1.8, 2.8, .5, '#e9e2d2', 0, 1.4, -.3); B(bdoor, 1.1, 2.2, .1, '#7a3a2a', 0, 1.42, .02); B(bdoor, .08, .08, .08, '#e8c65a', .4, 1.4, .1); B(bdoor, 1.6, .12, .8, '#cfc6b4', 0, .06, .25);
  textPlane(bdoor, [['No. 7', 'bold 60px Georgia, serif']], { w: .36, h: .18, bg: '#f6f1e6', fg: '#222', border: null, px: 256 }, 0, 2.15, .08);
  // kitchen front door and a big cartoon sandwich on the table
  B(kit.scene, .12, 2.3, 1.1, '#7a3a2a', -4.4, 1.15, 1.0); B(kit.scene, .1, .1, .1, '#e8c65a', -4.32, 1.1, .6);
  const sand = sandwich(kit.scene, 1.15, 1.06, 1.15, 2.2);

  // ---------- cast (cartoon scale: a normal kid is .64, the 3-inch hero is .24) ----------
  const cast = {
    me: makeBlocky({ skin: '#f2c9a0', hair: 'beanie', hairColor: '#d8302a', beanieBand: '#f6f1e6', hairUnder: '#6a4428', top: '#f2c230', topKind: 'hoodie', topOpts: { plain: 1 }, pants: '#3f6fa8', shoes: '#f1efe9', height: .24, seed: 1, face: { freckles: 1 } }),
    woman: makeBlocky({ skin: '#e9b98f', hair: 'long', hairColor: '#a8482c', top: '#4f9a8a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: .82, seed: 7, skirt: '#2f4a5a', pantsUnder: 1, face: { lashes: 1 } }),
    man: makeBlocky({ skin: '#d9a57a', hair: 'short', hairColor: '#3a2a20', top: '#c8a04a', topKind: 'coat', pants: '#3a4a3a', shoes: '#3a2a20', height: .86, seed: 8, face: { mustache: '#3a2a20' } }),
    lady: makeBlocky({ skin: '#f0c8a8', hair: 'bob', hairColor: '#2c2320', top: '#d86a5a', topKind: 'cardigan', pants: '#4a5a7a', shoes: '#f1efe9', height: .8, seed: 20, face: { lashes: 1, blush: 1 } }),
    guy: makeBlocky({ skin: '#c98d62', hair: 'cap', hairColor: '#3f6fa8', top: '#6ab0d8', topKind: 'tee', pants: '#2f3550', shoes: '#f1efe9', height: .84, seed: 21, shortSleeve: 1 }),
    kidA: makeBlocky({ skin: '#f2d2b0', hair: 'pigtails', hairColor: '#e8c65a', top: '#ff8a9a', topKind: 'tee', pants: '#8a5a9a', shoes: '#f1efe9', height: .6, seed: 22, skirt: '#8a5a9a', shortSleeve: 1, face: { lashes: 1 } }),
    tiny: makeBlocky({ skin: '#c98d62', hair: 'cap', hairColor: '#3f8f5a', top: '#e8843a', topKind: 'tee', pants: '#3a3a44', shoes: '#f1efe9', height: .14, seed: 9, shortSleeve: 1 }),
    mayor: makeBlocky({ skin: '#f0c0a0', hair: 'tophat', hairColor: '#1c1c22', top: '#22242e', topKind: 'suit', topOpts: { sash: '#b8262e' }, pants: '#22242e', shoes: '#101014', height: 1.3, seed: 4, belly: 1, face: { mustache: '#8c8c8c' } }),
    pike: makeBlocky({ skin: '#e8c4a4', hair: 'old', hairColor: '#d9d9d9', top: '#8a6a4a', topKind: 'coat', topOpts: { scarf: '#3f6fa8' }, pants: '#4a4a52', shoes: '#3a2a20', height: .26, seed: 5, face: { wrinkles: 1, glasses: 1, brow: '#d9d9d9' } }),
    mrsPike: makeBlocky({ skin: '#f0c8a8', hair: 'bun', hairColor: '#c9c9c9', top: '#8a5a9a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: .8, seed: 6, skirt: '#5a3a6a', pantsUnder: 1, face: { lashes: 1, glasses: 1, wrinkles: 1 } }),
    burglar: makeBlocky({ skin: '#f0c8a8', hair: 'beanie', hairColor: '#1a1a1e', beanieBand: '#1a1a1e', top: '#2a2a30', topKind: 'tee', topOpts: { stripe: '#f1efe9' }, pants: '#1a1a1e', shoes: '#101014', height: .86, seed: 10, face: { mask: '#111' }, backpack: '#5a4634' }),
  };
  const dog = makeDog('#d9a05a'); town.scene.add(dog.root);
  const pPurse = purse(town.scene, { color: '#c8486a', s: 1.6 });
  const poof = glow(new THREE.Group(), '#ffffff', 1, 0, 0, 0, .9);
  const extras = { poof: poof, dog: dog.root, purse: pPurse.group };
  // rain: simple falling streaks around the camera
  const rainN = 600, rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rainN * 3), 3));
  const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: '#cfe4ff', size: .03, transparent: true, opacity: .6, depthWrite: false })); extras.rain = rain;
  const updateRain = (T, c) => { const p = rainGeo.attributes.position; for (let i = 0; i < rainN; i++) { const r = (k) => ((Math.sin(i * 91.7 + k * 13.1) * 43758.5453) % 1 + 1) % 1; p.setXYZ(i, c[0] + (r(1) - .5) * 4, ((r(2) - T * (1.4 + r(4))) % 1 + 1) % 1 * 3, c[2] + (r(3) - .5) * 4); } p.needsUpdate = true; };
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
  let SD = 0; const sh = (len = .45, o = {}) => ({ shadowLen: len, shadowDir: SD, shadowOp: .45, ...o });
  const put = (name, scene, x, y, z) => { const o = extras[name]; if (o.parent !== scene) scene.add(o); o.visible = true; o.position.set(x, y, z); return o; };
  const shrink = (T, t0, from, to, dur = .3) => { const k = clamp((T - t0) / dur); const sq = k > 0 && k < 1 ? Math.sin(k * PI) * .12 : 0; return { scale: lerp(1, to / from, eout(k)), sx: 1 + sq * .6, sy: 1 - sq }; };
  const SIDE = 4.4, Y0 = .05;  // sidewalk x and surface height

  // ===== beat 0 "In this town, every time you say sorry, you shrink one inch." =====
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
    F([SIDE, .9, -9.0], 2.0, 2.2, PI - 1.0, .12, 0, { still: 1 });  // locked: the shrink is visible
    A.woman({ x: SIDE, y: Y0, z: -9.0, yaw: PI - .75, t: T, expr: T > tShrink + .15 ? 'shock' : 'worried', headPitch: T > tShrink + .2 ? .45 : 0, armL: [-.6, .4], armR: [-.6, .4], ...shrink(T, tShrink, .82, .72), ...sh() });
    A.man({ x: SIDE + .2, y: Y0, z: -9.9, yaw: -.4, t: T, expr: 'smirk', armL: [-1.25, -.75], armR: [-1.25, -.75], ...sh() });
  });
  // ===== beat 1 "You see, the inches never come back. Hit zero, and you vanish." =====
  S(1, 2, 0, { w: 7 }, 'town', 'gold', ({ k, T }) => {
    const n = [Math.sin(.5) * .1, 0, Math.cos(.5) * .1]; F([-5.4 + n[0], 2.1, -34 + n[2]], 3.3, 2.4, .5, .04, k, { push: .18, fov: 36 });
  });
  const tVanish = wt(1, 11) - .05;
  S(1, 2, { w: 7 }, 1, 'town', 'gold', ({ k, T }) => {
    F([-SIDE, .2, -9.0], .5, .55, .5, .15, k, { push: .14 });
    const gone = T > tVanish + .06, sq = clamp((T - (tVanish - .25)) / .25);
    A.tiny({ x: -SIDE, y: Y0, z: -9.0, yaw: .5, t: T, expr: sq > 0 ? 'scared' : 'worried', visible: !gone, talking: T < tVanish - .3 && spk(T), lean: .4, headPitch: .3, armL: [-.2, .05], armR: [-.2, .05], sx: 1 - sq * .6, sy: 1 - sq * .8, ...sh(.4) });
    if (T > tVanish - .05) { const p = put('poof', town.scene, -SIDE, .2, -9.0); const a = clamp((T - tVanish + .05) / .5); p.scale.setScalar(.2 + a * .9); p.material.opacity = (1 - a) * .95; }
  });
  // ===== beat 2 "So nobody says sorry. Ever." =====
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
  // ===== beat 3 "Mayor Grubb has never said sorry. He's the tallest, rudest man in town." =====
  S(3, 4, 0, { w: 3 }, 'town', 'gold', ({ k, T }) => {
    F([0, 1.6, -17.5 + k * .5], 2.8, 4.0, 0, -.35, k, { push: .1, fov: 46 });  // low angle: he towers
    A.mayor({ x: 0, y: .01, z: -17.5 + k * .5, yaw: 0, walk: .8, t: T, expr: 'smirk', headPitch: .12, ...sh() });
    A.guy({ x: 1.3, y: .01, z: -16.4, yaw: -1.2, t: T, expr: 'shock', ...sh() });
  });
  S(3, 4, { w: 3 }, { w: 6 }, 'town', 'gold', ({ k, T }) => {
    F([0, 2.4, -17], 1.4, 1.6, .2, .05, k, { push: .14 });
    A.mayor({ x: 0, y: .01, z: -17, yaw: .2, t: T, expr: 'smirk', armL: [-1.25, -.75], armR: [-1.25, -.75], headPitch: .15, ...sh() });
  });
  S(3, 4, { w: 6 }, 1, 'town', 'gold', ({ k, T }) => {
    const sh2 = clamp((T - (wt(3, 9) - .1)) / .25);
    F([.5, 1.2, -16], 3.6, 3.8, .5, .15, k, { push: .1 });
    A.mayor({ x: .1, y: .01, z: -16.5 + k * .4, yaw: .35, walk: .5, t: T, expr: 'smirk', armL: [-1.5, .1], armR: [-1.5, .1], lean: .25, ...sh() });
    A.guy({ x: 1.0 + sh2 * .3, y: .01, z: -15.6 + sh2 * .2, yaw: PI + .4, t: T, expr: 'shock', lie: sh2 * .5, tilt: -sh2 * .2, ...sh() });
  });
  // ===== beat 4 "Mr. Pike said sorry to his wife for forty years. She carries him in her purse." =====
  const pk = { x: SIDE, z: -13 }, pkYaw = -PI / 2 + .35;
  S(4, 5, 0, { w: 4 }, 'town', 'gold', ({ k, T }) => {
    F([pk.x - .2, 1.2, pk.z], 1.8, 2.2, pkYaw + .3, .1, k, { push: .12 });
    A.mrsPike({ x: pk.x, y: Y0, z: pk.z, yaw: pkYaw, t: T, expr: 'smile', armR: [-1.35, -.1], headPitch: .2, ...sh() });
    const h = cast.mrsPike.root.position; const hand = new THREE.Vector3(); cast.mrsPike.arms.R.grip.getWorldPosition(hand);
    A.pike({ x: hand.x, y: hand.y + .01, z: hand.z, yaw: pkYaw + PI - .5, t: T, expr: 'talk', talking: spk(T), lean: .45, headPitch: .3, ...sh(0) });
  });
  S(4, 5, { w: 4 }, { w: 10 }, 'town', 'gold', ({ k, T }) => {
    A.mrsPike({ x: pk.x, y: Y0, z: pk.z, yaw: pkYaw, t: T, expr: 'smile', armR: [-1.35, -.1], headPitch: .25, ...sh() });
    const hand = new THREE.Vector3(); cast.mrsPike.arms.R.grip.getWorldPosition(hand);
    A.pike({ x: hand.x, y: hand.y + .01, z: hand.z, yaw: pkYaw + .9, t: T, expr: 'talk', talking: spk(T), lean: .45, headPitch: .3, ...sh(0) });
    F([hand.x, hand.y + .28, hand.z], .7, .8, pkYaw + .9, .1, k, { push: .14 });
  });
  S(4, 5, { w: 10 }, 1, 'town', 'gold', ({ k, T }) => {
    A.mrsPike({ x: pk.x, y: Y0, z: pk.z, yaw: pkYaw, t: T, expr: 'happy', armR: [-.35, .25], ...sh() });
    const hand = new THREE.Vector3(); cast.mrsPike.arms.R.grip.getWorldPosition(hand);
    const pp = put('purse', town.scene, hand.x, hand.y - .4, hand.z); pp.rotation.y = pkYaw + PI / 2;
    A.pike({ x: hand.x, y: hand.y - .4 + .04, z: hand.z, yaw: pkYaw + .4, t: T, expr: 'smile', armR: [-2.8 + Math.sin(T * 9) * .3, .5], ...sh(0) });
    F([hand.x, hand.y - .15, hand.z], 1.0, 1.15, pkYaw + .4, .35, k, { push: .14 });
  });
  // ===== beat 5 "And burglars? They say sorry seventy times and walk in under the door." =====
  const bx = -7.6 + .55, bz = -11, tSay = wt(5, 3), tWalk = wt(5, 8);
  S(5, 6, 0, { w: 3 }, 'town', 'gold', ({ k, T }) => {
    F([bx + .3, 1.2, bz], 2.2, 2.6, PI / 2 - .55, .1, k, { push: .12 });
    A.burglar({ x: bx + .25, y: .12, z: bz + .1, yaw: PI / 2 - .9, t: T, expr: 'smirk', talking: spk(T), ...sh() });
  });
  S(5, 6, { w: 3 }, { w: 8 }, 'town', 'gold', ({ k, T }) => {
    const s = lerp(1, .17, ease((T - tSay) / (tWalk - tSay - .15)));
    F([bx + .3, .2 + .9 * s, bz], 2.0 * Math.max(.35, s) + .4, 2.3 * Math.max(.35, s) + .4, PI / 2 - .7, .1, 0, { still: 1 });
    A.burglar({ x: bx + .25, y: .12, z: bz + .1, yaw: PI / 2 - .7, t: T, expr: 'grin', talking: spk(T), lean: .45, headPitch: .25, scale: s, ...sh() });
  });
  S(5, 6, { w: 8 }, 1, 'town', 'gold', ({ k, T }) => {
    const x = lerp(bx + .25, bx - .55, ease(k));
    F([bx - .05, .3, bz], .9, .8, PI / 2 - .15, .2, k, { push: .1 });
    A.burglar({ x, y: .12, z: bz, yaw: -PI / 2, walk: 1, t: T, expr: 'smirk', scale: .17, ...sh(.3) });
  });
  // ===== beat 6 "But me? I used to say sorry for everything." =====
  const me0 = { x: -SIDE + .3, z: -7.2 };
  S(6, 7, 0, { w: 2 }, 'town', 'gold', ({ k, T }) => {
    F([me0.x, .42, me0.z], .5, .55, .35, .05, k, { push: .16 });
    A.me({ x: me0.x, y: Y0, z: me0.z, yaw: .35, t: T, expr: 'smile', armR: [-2.7 + Math.sin(T * 8) * .3, .4], ...sh(.4) });
  });
  S(6, 7, { w: 2 }, 1, 'town', 'gold', ({ k, T }) => {
    F([me0.x + .1, .4, me0.z + .05], .8, .9, .9, .2, k, { push: .12 });
    A.me({ x: me0.x, y: Y0, z: me0.z, yaw: .9, t: T, expr: 'worried', lean: .55, headPitch: .3, armL: [-.2, .05], armR: [-.2, .05], talking: spk(T), ...sh(.4) });
    A.guy({ x: me0.x + 2.2, y: Y0, z: me0.z + 1.2 - k * 1.8, yaw: PI, walk: 1, t: T, ...sh() });
  });
  // ===== beat 7 "Sorry to doors. Sorry to the rain. I once said sorry to a sandwich." =====
  S(7, 8, 0, { w: 3 }, 'kitchen', null, ({ k, T }) => {
    F([-4.0, .45, 1.0], .85, .95, -PI / 2 + 1.45, .1, k, { push: .14 });
    const bow = Math.max(0, Math.sin(clamp(k * 1.6) * PI));
    A.me({ x: -4.05, y: 0, z: 1.0, yaw: -PI / 2, t: T, expr: 'worried', lean: bow * .6, headPitch: bow * .3, armL: [-.2, .05], armR: [-.2, .05], talking: spk(T) });
  });
  S(7, 8, { w: 3 }, { w: 7 }, 'town', 'morning', ({ k, T }) => {
    F([SIDE - .2, .45, -9.5], .8, .9, -.5, .25, k, { push: .14 });
    put('rain', town.scene, 0, 0, 0); updateRain(T, [SIDE - .2, 0, -9.5]);
    A.me({ x: SIDE - .2, y: Y0, z: -9.5, yaw: -.5, t: T, expr: 'worried', lean: .5, headPitch: -.5, armL: [-.2, .05], armR: [-.2, .05], talking: spk(T), ...sh(.3) });
  });
  S(7, 8, { w: 7 }, 1, 'kitchen', null, ({ k, T }) => {
    F([1.38, 1.3, 1.1], .9, .95, -1.35, .12, k, { push: .14 });
    A.me({ x: 1.6, y: 1.06, z: 1.05, yaw: -1.75, t: T, expr: 'worried', lean: .55, headPitch: .3, armL: [-.2, .05], armR: [-.2, .05], talking: spk(T) });
  });
  // ===== beat 8 "Forty-seven sorries later, I'm three inches tall. Three more, and I'm gone." =====
  S(8, 9, 0, { w: 3 }, 'town', 'gold', ({ k, T }) => {
    F([me0.x + .2, .45, me0.z], 1.4, 1.2, .3, .85, k, { push: .12 });  // high: tiny on the sidewalk, a big sneaker beside him
    A.me({ x: me0.x, y: Y0, z: me0.z, yaw: .2, t: T, expr: 'sad', headPitch: -.5, ...sh(.4) });
    A.guy({ x: me0.x + .45, y: Y0, z: me0.z - .2, yaw: -PI / 2, t: T, ...sh() });
  });
  S(8, 9, { w: 3 }, { w: 7 }, 'town', 'gold', ({ k, T }) => {
    F([me0.x, .32, me0.z], .7, .75, .25, .08, k, { push: .14 });
    A.me({ x: me0.x, y: Y0, z: me0.z, yaw: .25, t: T, expr: 'smile', talking: spk(T), armR: [-1.2, .5], ...sh(.4) });
  });
  S(8, 9, { w: 7 }, 1, 'town', 'gold', ({ k, T }) => {
    F([me0.x, .45, me0.z], .26, .3, .2, .03, k, { push: .2 });
    A.me({ x: me0.x, y: Y0, z: me0.z, yaw: .2, t: T, expr: k > .4 ? 'scared' : 'worried', noBlink: 1, ...sh(.4) });
  });
  // (beats 9-41 follow after the 30-second test is approved)
  S(9, 41, 0, 1, 'black', null, () => { cam.position.set(0, 0, 5); cam.lookAt(0, 0, 0); });
  shots.sort((a, b) => a.t0 - b.t0);

  const render = (frame) => {
    const T = frame / TL.fps; let s = shots[0]; for (const x of shots) if (T >= x.t0) s = x;
    const scene = SCN[s.set];
    for (const k of Object.keys(state)) delete state[k];
    for (const o of Object.values(extras)) o.visible = false;
    town.mayorShadow.visible = false; town.key.intensity = 0;
    if (s.set === 'town') { const m = town.setMode(s.mode, [0, 0, -20]); SD = m.sdir; renderer.toneMappingExposure = 1.1 * m.exp; } else renderer.toneMappingExposure = 1.1;
    BOUNDS = ({ kitchen: [4.2, 4.2, 3.75] })[s.set] || null;
    CT = T; const t = T - s.t0, d = s.t1 - s.t0; s.fn({ t, d, k: clamp(t / d), T });
    if (warm.parent !== scene) scene.add(warm); warm.position.copy(cam.position); warm.intensity = 0;
    if (s.set === 'town') town.sun.position.set(cam.position.x * .3 + town.sun.position.x, town.sun.position.y, town.sun.position.z);
    for (const [k, c] of Object.entries(cast)) { const st = state[k]; if (st) { if (c.root.parent !== scene) scene.add(c.root); } else c.root.visible = false; }
    const mm = s.set === 'town' ? s.mode : s.set;
    const MOTE = { gold: ['#ffe2a8', .06, .7], morning: ['#fff6e0', .05, .55], noon: ['#ffffff', .04, .35], kitchen: ['#fff0c8', .035, .45] }[mm];
    if (MOTE) updateMotes(T, scene, ...MOTE); else motes.visible = false;
    const BL = [.2, .45, 1.05]; bloom.strength = BL[0]; bloom.radius = BL[1]; bloom.threshold = BL[2];
    rpass.scene = scene; composer.render();
    return { shot: shots.indexOf(s), anchors: {} };
  };
  return { render, shots, overlays: [], renderer, cast, X: { cam } };
}
