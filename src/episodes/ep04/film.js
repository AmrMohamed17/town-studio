// Episode 4 "Except Me". Built on episode 3 (look 2: soft light, ambient occlusion, depth of field, reference-style captions),
// with episode 1's shot grammar: about one shot per sentence, every place opens wide, whole bodies with the set.
// The rule on screen: the tower bell rings nine at night and everyone drops asleep where they stand; it rings seven at 7 a.m.
// The twist (he is deaf) is never shown before it is said: no hearing aid, he never reacts to a sound.
import * as THREE from 'three';
import { makeBlocky, mat, BLOCKY } from '../../engine/blocky.js';
import { makeLook2 } from '../../engine/look2.js';
import { makeTown, makeKitchen, makeBedroom, glow } from '../../engine/world.js';
import { makeHome, HOME } from '../ep03/sets.js';
import { makeTower, TOWER, makeLiving, makeStation, STATION, makeCafe, makeBird } from './sets.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eout = t => 1 - Math.pow(1 - clamp(t), 3);
const PI = Math.PI;

const GRADES = {  // [contrast, saturation, vignette, tint]
  day: [1.07, 1.06, .3, [1, 1, 1]], night: [1.1, .95, .36, [.93, .97, 1.07]], flash: [1.03, .95, .34, [1.08, 1.0, .86]], fire: [1.08, 1.02, .34, [1.04, .98, .95]],
};

export function createFilm(canvas, TL, opts = {}) {
  const W = opts.width || 1080, H = opts.height || 1920;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(35, W / H, .05, 700);
  const LV = (typeof window !== 'undefined' && window.LOOKV) || {};
  const L = makeLook2(renderer, cam, W, H, { exposure: 1.15, envIntensity: .5, toneMapping: THREE.NeutralToneMapping, ao: .7 }); const bloom = L.bloom;

  // ---------- sets ----------
  const town = makeTown({
    rule: [['TOWN RULE', 'bold 54px Georgia, serif', '#ffe9b0'], ['NINE BELLS: SLEEP', 'bold 40px Georgia, serif'], ['SEVEN BELLS: WAKE', 'bold 40px Georgia, serif']],
    welcome: [['WELCOME TO', 'bold 40px Georgia, serif', '#d9efe0'], ['NINEBELL', 'bold 66px Georgia, serif']],
  });
  const TS = town.scene;
  const HEMI = TS.children.find(o => o.isHemisphereLight);
  const SKY = TS.children.find(o => o.isMesh && o.geometry.type === 'SphereGeometry' && o.material.side === THREE.BackSide); const CLOUDS = TS.children.find(o => o.isGroup && o.children.length && o.children.every(c => c.isSprite));
  const hall = TS.children.find(o => o.isGroup && Math.abs(o.position.z + 78) < .01); if (hall) hall.visible = false;   // our bell tower replaces the town hall
  { const sc = town.sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.updateProjectionMatrix(); }
  const lampGlows = []; TS.traverse(o => { if (o.isSprite && !(CLOUDS && CLOUDS.children.includes(o))) lampGlows.push([o, o.scale.x]); });
  const winMats = []; TS.traverse(o => { if (o.isMesh && o.material && o.material.emissive && ['ffcf7a', 'ffb65c'].includes(o.material.emissive.getHexString()) && !winMats.includes(o.material)) winMats.push(o.material); });
  const home = makeHome(TS); const tower = makeTower(TS); const station = makeStation(TS);
  const cafe = makeCafe(TS, -5.0, -23.0);
  const truck2 = station.truck.clone(); truck2.visible = false; TS.add(truck2);
  const bird = makeBird(); bird.scale.setScalar(2.6); TS.add(bird);
  const web = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#f4f4f8', transparent: true, opacity: .8 })); web.frustumCulled = false; TS.add(web);
  // outdoor smoke puffs (normal blending, so they can be dark)
  const puffTex = glow.tex || (glow(new THREE.Group(), '#fff', 1, 0, 0, 0), glow.tex);
  const puffs = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#8a8a98', transparent: true, opacity: .0, depthWrite: false })); TS.add(s); puffs.push(s); }
  const smokeOut = (T, x, y, z, k = 1) => puffs.forEach((p, i) => { const ph = ((T * .35 + i / puffs.length) % 1); p.visible = true; p.position.set(x + Math.sin(i * 7.1) * .4 + ph * .8, y + ph * 4.5, z + Math.cos(i * 3.3) * .4); p.scale.setScalar(.8 + ph * 2.4); p.material.opacity = k * .55 * Math.sin(ph * PI); });
  const living = makeLiving(); const kitchen = makeKitchen(); const bedroom = makeBedroom();
  const bedLight = new THREE.PointLight('#fff0d0', 0, 12, 1.2); bedLight.position.set(0, 3.4, 0); bedroom.scene.add(bedLight);
  B2(bedroom.scene, .04, .2, .12, '#f4f1ea', 3.9, 1.25, -.5);  // the light switch
  const black = new THREE.Scene(); black.background = new THREE.Color('#000');
  const SCN = { town: TS, living: living.scene, kitchen: kitchen.scene, bed: bedroom.scene, black };
  const grad = (top, mid, bot) => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const lg = g.createLinearGradient(0, 0, 0, 256); lg.addColorStop(0, top); lg.addColorStop(.55, mid); lg.addColorStop(1, bot); g.fillStyle = lg; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const SKYG = { gold: grad('#8fbde8', '#cfe0ee', '#ffe3c2'), morning: grad('#a9d2f2', '#dcecf6', '#fff1dc'), noon: grad('#7fb8e8', '#cfe6f6', '#f2f6f6'), night: grad('#0c1430', '#1a2852', '#34477a') };
  const extras = { bird, web, truck2 };

  // ---------- cast (episode 1 sizes: kids .6-.66, adults .8-.86) ----------
  BLOCKY.round = 2.6;
  const cast = {
    me: makeBlocky({ skin: '#f2c9a0', hair: 'messy', hairColor: '#6a4428', top: '#2fae7a', topKind: 'hoodie', pants: '#2f3550', shoes: '#f1efe9', height: .64, seed: 1, face: { freckles: 1 }, cuff: '#1f8a5a', hem: '#1f2440' }),
    mom: makeBlocky({ skin: '#f0c8a8', hair: 'long', hairColor: '#5a3420', top: '#e8845a', topKind: 'cardigan', pants: '#3a4a6a', shoes: '#f1efe9', height: .82, seed: 3, face: { lashes: 1, blush: 1 }, cuff: '#c86a40', hem: '#2a3a5a' }),
    jake: makeBlocky({ skin: '#f2d2b0', hair: 'short', hairColor: '#e8c65a', top: '#f2c230', topKind: 'tee', topOpts: { stripe: '#3f6fa8' }, pants: '#3a3a44', shoes: '#f1efe9', height: .62, seed: 22, shortSleeve: 1, face: { glasses: 1 }, cuff: '#d0a020', hem: '#2a2a34' }),
    pal: makeBlocky({ skin: '#c98d62', hair: 'cap', hairColor: '#e8843a', top: '#6ab0d8', topKind: 'tee', pants: '#2f3550', shoes: '#f1efe9', height: .6, seed: 23, shortSleeve: 1, cuff: '#4a90b8', hem: '#1f2540' }),
    pal2: makeBlocky({ skin: '#e9b98f', hair: 'pigtails', hairColor: '#a8482c', top: '#ff8a9a', topKind: 'tee', pants: '#8a5a9a', shoes: '#f1efe9', height: .6, seed: 24, skirt: '#8a5a9a', shortSleeve: 1, face: { lashes: 1 }, cuff: '#e86a7a', hem: '#6a3a7a' }),
    ray: makeBlocky({ skin: '#f0c0a0', hair: 'short', hairColor: '#8a8a8a', top: '#8a5a9a', topKind: 'coat', pants: '#3a3a44', shoes: '#22222a', height: .86, seed: 12, face: { mustache: '#6a6a6a' }, cuff: '#6a3a7a', hem: '#2a2a34' }),
    date: makeBlocky({ skin: '#e9b98f', hair: 'bob', hairColor: '#2c2320', top: '#d86a9a', topKind: 'cardigan', pants: '#4a5a7a', shoes: '#f1efe9', height: .8, seed: 20, face: { lashes: 1, blush: 1 }, cuff: '#b84a7a', hem: '#3a4a6a' }),
    woman: makeBlocky({ skin: '#e9b98f', hair: 'long', hairColor: '#a8482c', top: '#4f9a8a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: .82, seed: 7, skirt: '#2f4a5a', pantsUnder: 1, face: { lashes: 1 }, cuff: '#3a7a6a' }),
    man: makeBlocky({ skin: '#d9a57a', hair: 'short', hairColor: '#3a2a20', top: '#c8a04a', topKind: 'coat', pants: '#3a4a3a', shoes: '#3a2a20', height: .86, seed: 8, cuff: '#a8823a', hem: '#2a3a2a' }),
    guy: makeBlocky({ skin: '#c98d62', hair: 'cap', hairColor: '#3f6fa8', top: '#e8452f', topKind: 'tee', pants: '#2f3550', shoes: '#f1efe9', height: .84, seed: 21, shortSleeve: 1, cuff: '#b8302a', hem: '#1f2540' }),
    grey: makeBlocky({ skin: '#e8c4a4', hair: 'old', hairColor: '#d9d9d9', top: '#8a6a4a', topKind: 'coat', topOpts: { scarf: '#b8463a' }, pants: '#4a4a52', shoes: '#3a2a20', height: .8, seed: 6, face: { wrinkles: 1, glasses: 1, brow: '#d9d9d9' }, cuff: '#6a4a30', hem: '#3a3a42' }),
  };
  for (let i = 1; i <= 4; i++) cast['f' + i] = makeBlocky({ skin: ['#e8b890', '#c98d62', '#f0c8a8', '#d9a57a'][i - 1], hair: 'cap', hairColor: '#d8302a', top: '#34363e', topKind: 'coat', topOpts: { stripe: '#f2d23a' }, pants: '#34363e', shoes: '#1a1a1e', height: [.86, .84, .86, .85][i - 1], seed: 30 + i, face: i === 2 ? { mustache: '#3a2a20' } : {}, cuff: '#f2d23a', hem: '#26282e' });
  const wash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); wash.renderOrder = 99;
  let washCol = '#ffffff', washOp = 0;

  // ---------- shot table ----------
  const BE = TL.beats; const bt = i => (i < BE.length ? BE[i].start : TL.duration);
  const shots = [];
  const WORDS = BE.flatMap(b => b.words); const spk = T => WORDS.some(w => T >= w[1] - .02 && T <= w[2]);
  const wt = (b, w) => BE[b].words[w][1];
  const at = (b0, f, a, z) => (typeof f === 'object' ? (f.w <= 0 ? a - .03 : (BE[b0].words[f.w - 1][2] + BE[b0].words[f.w][1]) / 2 - .02) : f === 0 ? a - .03 : f === 1 ? z - .03 : lerp(a, z, f));
  const S = (b0, b1, f0, f1, set, mode, fn, meta = {}) => { const a = bt(b0), z = bt(b1); shots.push({ t0: at(b0, f0, a, z), t1: at(b0, f1, a, z), set, mode, fn, allow: meta.allow || [], touch: meta.touch || [], look: meta.look || (mode === 'night' ? 'night' : 'day') }); };
  const state = {}; const A = {}; for (const k of Object.keys(cast)) A[k] = (st) => { state[k] = st; cast[k].apply(st); return cast[k]; };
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
  const C = (p0, l0, p1, l1, k, fov = 40) => { const e = ease(k); cam.position.set(lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e), lerp(p0[2], p1[2], e)); cam.up.set(0, 1, 0); const lx = lerp(l0[0], l1[0], e), ly = lerp(l0[1], l1[1], e), lz = lerp(l0[2], l1[2], e); cam.lookAt(lx, ly, lz); cam.fov = fov; cam.updateProjectionMatrix(); FOC.set(lx, 0, lz); FD = cam.position.distanceTo(new THREE.Vector3(lx, ly, lz)); };
  const put = (name, x, y, z) => { const o = extras[name]; o.visible = true; o.position.set(x, y, z); return o; };
  const grab = (who, pts) => { const st = { ...state[who] }; for (const [side, p] of pts) { const r = cast[who].reach(side, p); st['arm' + side] = r.arm; } A[who](st); };
  const grabNear = (who, p) => { const rL = cast[who].reach('L', p), rR = cast[who].reach('R', p); grab(who, [[rL.dist <= rR.dist ? 'L' : 'R', p]]); };
  const face = (who, k, w, yaw, o = {}) => { const f = cast[who].anchor('face'); F([f.x, f.y - (o.dy ?? .3), f.z], w, w * (o.ar ?? 1.05), yaw, o.pitch ?? 0, k, { push: .1, ...o }); };

  // ---------- poses and helpers ----------
  const SLEEP = { expr: 'closed', noBlink: 1, idle: 0 };
  const fallK = (T, t0, dur = .4) => eout(clamp((T - t0) / dur));
  // drop asleep where they stand: dir -1 face down (forward), +1 on the back; f = 0 standing .. 1 lying
  const dropped = (f, dir = -1) => (f <= 0 ? {} : { lie: dir * f, ...SLEEP, armL: [dir < 0 ? -2.6 * f : .3 * f, .3 * f], armR: [dir < 0 ? -2.6 * f : .3 * f, .3 * f] });
  const SIGN = [{ armL: [-1.45, -.35], armR: [-1.3, -.55] }, { armL: [-1.9, .05], armR: [-1.1, -.15] }, { armL: [-1.2, -.6], armR: [-2.1, .1] }, { armL: [-1.6, -.2], armR: [-1.6, -.2] }];
  const signing = (T, x = 0) => SIGN[Math.floor((T * 2.6 + x) % SIGN.length)];
  const STRETCH = { armL: [-3.0, .25], armR: [-3.0, .25], expr: 'happy' };
  // the bell: rings at nine (the hook), seven (7 a.m.), and when I pull (the counted rings)
  const PULLS = [wt(13, 9), wt(13, 10), wt(13, 11), wt(16, 0), wt(16, 1), wt(16, 2), wt(16, 3)];
  const swing = (T, t0, amp = .42, per = 1.5) => (T < t0 ? 0 : amp * Math.sin((T - t0) * 2 * PI / per));
  const pullK = (T) => PULLS.reduce((m, r) => Math.max(m, Math.exp(-Math.pow((T - r + .08) / .14, 2))), 0);
  const bellPulls = (T) => { if (T < PULLS[0] - .1) return 0; const amp = T < PULLS[2] + 1 ? .3 + .05 * PULLS.filter(r => r < T).length : T < PULLS[3] - .3 ? .38 : .5; return amp * Math.sin((T - PULLS[0] + .25) * 2 * PI / 1.55); };
  const ropeEnd = (T) => 12.95 - .32 * pullK(T);
  const ropePt = (T, dy = 0) => tower.group.localToWorld(new THREE.Vector3(tower.ROPE.x, ropeEnd(T) + dy, tower.ROPE.z));
  const TW = (lx, ly, lz) => [TOWER.x + lx, ly, TOWER.z + lz];
  const FLOOR = 12.0;   // top landing
  const ME_B = TW(2.4, FLOOR, 2.4);   // where I stand to pull the rope: on the landing, facing out
  const pullMe = (T, o = {}) => { A.me({ x: ME_B[0], y: FLOOR, z: ME_B[2], yaw: PI / 4, t: T, expr: 'determined', ...o }); grab('me', [['L', ropePt(T, .04)], ['R', ropePt(T, -.1)]]); };
  // the yard and the house (episode 3's house: front wall at x -10, the door near z 46.4, the lawn toward the street)
  const DOOR = { x: -9.2, z: 46.4 };
  const LAWN = { x: -7.0, z: 47.6 };
  const fireHome = (T, k = 1) => { home.win.emissive.set('#ff7a2a'); home.win.color.set('#ffb070'); home.win.emissiveIntensity = k * (1.1 + .4 * Math.sin(T * 13) + .2 * Math.sin(T * 31)); smokeOut(T, -9.8, 3.2, 44.2, k); };
  // the living room: Mom asleep on the couch, along it, head to the left (-x)
  const SEAT = living.SEAT;
  const momCouch = (T, o = {}) => A.mom({ x: SEAT.x + .15, y: SEAT.y + .02, z: SEAT.z + .05, yaw: PI / 2, lie: 1, t: T, ...SLEEP, armL: [.2, .2], armR: [-.4, -.3], headYaw: .3, ...o });
  // the town at night: who lies where (they dropped at nine)
  const NIGHT_SLEEP = [['woman', -4.4, -38.6, .3, -1], ['man', 4.5, -36.2, 2.1, -1], ['grey', -3.2, -33.4, -1.2, 1], ['guy', 2.2, -31.0, .9, -1], ['ray', 4.9, -41.5, -.6, 1], ['date', -4.9, -42.8, 2.5, -1]];
  const nightSleepers = (T, wake = 0, only) => { for (const [n, x, z, yaw, dir] of NIGHT_SLEEP) { if (only && !only.includes(n)) continue; const f = 1 - wake; A[n]({ x, y: .05, z, yaw, t: T, ...(f > .02 ? dropped(f, dir) : STRETCH), ...(wake > 0 && wake < 1 ? { expr: 'blank' } : {}) }); } };
  const winLevel = (k) => { for (const m of winMats) m.emissiveIntensity = lerp(.08, 1.5, k); };

  // ===== A =====
  // 0 "In this town, when the bell rings nine, everyone falls asleep. Except me."
  const tNine = wt(0, 5), tDrop0 = wt(0, 9);
  S(0, 1, 0, { w: 8 }, 'town', 'night', ({ k, T }) => {
    tower.setClock(9, 0); tower.pivot.rotation.x = swing(T, tNine - .3);
    A.woman({ x: -4.5, y: .05, z: -37.5 + k * .8, yaw: 0, walk: 1, t: T }); A.man({ x: 4.4, y: .05, z: -35.4 - k * .6, yaw: PI, walk: 1, t: T });
    A.guy({ x: 1.6, y: .02, z: -33.0 + k * .7, yaw: .1, walk: 1, t: T }); A.me({ x: -1.0, y: .02, z: -31.6, yaw: PI, t: T, headPitch: .25, expr: 'neutral' });
    C([0.5, 1.6, -25.5], [0, 7.5, -60], [0.4, 1.7, -26.3], [0, 8.5, -60], k, 44);   // down Main Street at night: the tower at the end, the clock on nine
  });
  S(0, 1, { w: 8 }, { w: 11 }, 'town', 'night', ({ k, T }) => {
    tower.setClock(9, 0); tower.pivot.rotation.x = swing(T, tNine - .3);
    A.woman({ x: -1.9, y: .02, z: -36.4, yaw: .3, t: T, ...dropped(fallK(T, tDrop0), -1) }); A.man({ x: 1.2, y: .02, z: -36.9, yaw: -.4, t: T, ...dropped(fallK(T, tDrop0 + .12), 1) });
    A.guy({ x: -.7, y: .02, z: -38.7, yaw: .2, t: T, ...dropped(fallK(T, tDrop0 + .25), -1) });
    F([-.2, .7, -37.0], 4.4, 3.0, .15, .18, k, { push: .06 });
  });
  S(0, 1, { w: 11 }, 1, 'town', 'night', ({ k, T }) => {
    A.woman({ x: -1.9, y: .02, z: -36.4, yaw: .3, t: T, ...dropped(1, -1) }); A.man({ x: 1.2, y: .02, z: -36.9, yaw: -.4, t: T, ...dropped(1, 1) }); A.guy({ x: -.7, y: .02, z: -38.7, yaw: .2, t: T, ...dropped(1, -1) });
    A.me({ x: .35, y: .02, z: -35.2, yaw: .1, t: T, expr: 'smirk', armL: [-.5, .7], armR: [-.5, .7], headRoll: .1 });   // a shrug among the sleepers
    const f = cast.me.anchor('face'); F([f.x, f.y - .3, f.z], 2.2, 2.0, .15, .1, k, { push: .1 });
  });
  // 1 "The old tower clock rings it every night. Hear it, and you drop. Nobody wakes up until seven a.m., when it rings seven."
  S(1, 2, 0, { w: 8 }, 'town', 'night', ({ k, T }) => {
    tower.setClock(9, 0); tower.pivot.rotation.x = swing(T, tNine - .3);
    F(TW(0, 12.2, 0), 6.2, 8.8, .25, .12, k, { push: .08, fov: 38 });   // the upper tower: the clock and the swinging bell
  });
  const tDrop1 = wt(1, 12) - .05;
  S(1, 2, { w: 8 }, { w: 13 }, 'town', 'night', ({ k, T }) => {
    const f = fallK(T, tDrop1, .3); A.grey({ x: -4.4, y: .05, z: -34.0 + (f > 0 ? .25 : k * .9), yaw: 0, walk: f > 0 ? 0 : 1, t: T, ...dropped(f, -1) });
    F([-4.4, .7, -33.4], 2.6, 2.4, .9, .1, k, { push: .06 });   // mid-step, face first onto the sidewalk
  });
  const tSeven = wt(1, 21);
  S(1, 2, { w: 13 }, 1, 'town', 'morning', ({ k, T }) => {
    tower.setClock(7, 0); tower.pivot.rotation.x = swing(T, tSeven - .25, .38);
    const w = clamp((T - (wt(1, 22) + .05)) / .6);
    A.woman({ x: -4.6, y: .05, z: -33.0, yaw: .3, t: T, ...(w > 0 ? { lie: -1 * (1 - ease(w)), ...STRETCH } : dropped(1, -1)) }); A.man({ x: -3.3, y: .05, z: -35.5, yaw: -2.6, t: T, ...(w > 0 ? { lie: 1 - ease(w), ...STRETCH } : dropped(1, 1)) });
    A.grey({ x: -4.6, y: .05, z: -37.6, yaw: .5, t: T, ...(w > .3 ? { lie: -1 * (1 - ease((w - .3) / .7)), ...STRETCH } : dropped(1, -1)) });
    C([-2.0, 1.4, -28.5], [-3.6, 2.6, -60], [-2.1, 1.5, -29.3], [-3.4, 3.2, -60], k, 46);   // morning: the tower down the street, the sleepers on the sidewalk
  });
  // 2 "My cousin Jake fell asleep mid-sentence. Nobody noticed for a week."
  const JK = { x: 4.4, z: 1.0 }, tJake = wt(2, 3);
  const jakeFrozen = (T) => A.jake({ x: JK.x, y: .05, z: JK.z, yaw: -PI / 2 - .3, t: T, ...SLEEP, armR: [-1.7, .35], armL: [-.9, -.2], headRoll: .25, headPitch: .15, lean: .05 });
  S(2, 3, 0, { w: 6 }, 'town', 'gold', ({ k, T }) => {
    if (T < tJake + .2) A.jake({ x: JK.x, y: .05, z: JK.z, yaw: -PI / 2 - .3, t: T, expr: 'talk', talking: 1, armR: [-1.7 + Math.sin(T * 6) * .3, .35], armL: [-.9, -.2] }); else jakeFrozen(T);
    A.pal({ x: JK.x - .95, y: .02, z: JK.z - .5, yaw: PI / 2 - .5, t: T, expr: T > tJake + .4 ? 'blank' : 'neutral', headPitch: .1 });
    F([JK.x - .45, .75, JK.z - .2], 2.3, 2.0, -PI / 2 + .35, .06, k, { push: .1 });   // side two-shot at kid eye level
  });
  S(2, 3, { w: 6 }, 1, 'town', 'gold', ({ k, T }) => {
    jakeFrozen(T); const h = cast.jake.anchor('handR'), hd = cast.jake.anchor('head');
    const p = []; for (let i = 0; i < 7; i++) { const a = i / 7, b = (i + 3) / 7; p.push(h.x, h.y, h.z, lerp(h.x, hd.x, a) + .03, lerp(h.y, hd.y + .18, a), lerp(h.z, hd.z, b) - .02); } web.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); web.visible = true;
    put('bird', hd.x, hd.y + .3, hd.z).rotation.y = T * .4; bird.userData.flap(T, Math.sin(T * 2) > .6 ? 30 : 0);
    A.pal({ x: 3.25, y: .02, z: -1.8 + k * 3.2, yaw: 0, walk: 1, t: T, expr: 'talk', talking: 1, headYaw: -.6 }); A.pal2({ x: 1.95, y: .02, z: -2.3 + k * 3.2, yaw: 0, walk: 1, t: T, phase: T * 7.5 + 1, ...{ expr: 'laugh' } });
    F([JK.x - .6, .85, JK.z], 3.0, 2.4, -PI / 2 + .45, .1, k, { push: .1 });
  });
  // 3 "Uncle Ray fell asleep on a date. She liked him better that way."
  const CF = { x: -5.0, z: -23.0 };
  const rayAsleep = (T) => A.ray({ x: CF.x, y: -.06, z: CF.z - .74, yaw: 0, sit: 1, t: T, ...SLEEP, lean: .95, headPitch: .4, armL: [-1.2, .35], armR: [-1.2, .35] });
  const dateSit = (T, o = {}) => A.date({ x: CF.x, y: -.06, z: CF.z + .74, yaw: PI, sit: 1, t: T, expr: 'smile', ...o });
  S(3, 4, 0, { w: 7 }, 'town', 'gold', ({ k, T }) => {
    rayAsleep(T); dateSit(T, { expr: 'neutral', headYaw: Math.sin(T * 1.5) * .2, armR: [-1.0, .1] });
    F([CF.x, .8, CF.z], 3.0, 2.6, PI / 2 + .05, .1, k, { push: .1 });   // from the street: the table side on
  }, { allow: [['ray', 'date']] });
  S(3, 4, { w: 7 }, 1, 'town', 'gold', ({ k, T }) => {
    rayAsleep(T); dateSit(T, { expr: 'happy' }); const g = cafe.glass.getWorldPosition(new THREE.Vector3()); grab('date', [['R', new THREE.Vector3(g.x, g.y + .02, g.z)]]);
    face('date', k, 1.9, PI / 2 + .25, { dy: .4, pitch: .28 });   // from the street side: her content smile, Ray asleep in his plate
  }, { allow: [['ray', 'date']] });
  // 4 "A bird once hit the bell nine times at noon. Whole town napped."
  const tBird = wt(4, 3);
  const birdBell = ({ k, T }) => {
    tower.setClock(12, 0); const hits = clamp((T - tBird) / 1.3) * 9; const ph = hits % 1;
    tower.pivot.rotation.x = T > tBird ? .08 * Math.sin(T * 9) : 0;
    const b = tower.group.localToWorld(new THREE.Vector3(0, 13.6, .95)); const away = T < tBird ? 1.8 - k * 1.2 : (hits < 9 ? Math.abs(Math.sin(ph * PI)) * .45 : .3 + (T - tBird - 1.3) * .6);
    put('bird', b.x + .15, b.y + .05 + Math.sin(T * 3) * .05, b.z + away).rotation.y = PI; bird.userData.flap(T);
    F(TW(0, 12.6, 0), 4.6, 6.0, .3, .05, k, { push: .08, fov: 38 });
  };
  S(4, 5, 0, { w: 10 }, 'town', 'noon', birdBell);
  S(4, 5, { w: 10 }, 1, 'town', 'noon', ({ k, T }) => {
    for (const [n, x, z, yaw, dir] of [['woman', -4.5, -12.0, .5, 1], ['man', -2.2, -15.5, 1.9, -1], ['grey', 4.4, -14.6, -.7, 1], ['guy', 1.4, -18.6, 2.6, -1], ['date', -4.6, -19.4, .1, -1], ['pal', 4.6, -20.0, 1.2, 1]]) A[n]({ x, y: .05, z, yaw, t: T, ...dropped(1, dir) });
    C([.5, 6.5, -2], [0, 0, -16], [.5, 6.0, -3], [0, 0, -16.5], k, 48);   // high over the street at noon: everyone napping
  });

  // ===== B =====
  // 5 "Mom and I have a secret hand language."
  const signShot = ({ k, T }) => {
    A.mom({ x: -.75, y: 0, z: -1.0, yaw: .95, t: T, expr: 'smile', ...signing(T) }); A.me({ x: .92, y: 0, z: -.75, yaw: -.95, t: T, expr: 'happy', ...signing(T, 1.5) });
    C([.1, 1.25, 2.4], [.05, .85, -.9], [.1, 1.2, 2.1], [.05, .85, -.9], k, 46);   // inside the kitchen, facing the window wall
  };
  S(5, 6, 0, 1, 'kitchen', 'day', signShot);
  // 6 "She wakes me by flicking the lights."
  const flickOn = (T) => { const t0 = wt(6, 4) - .05; if (T < t0) return 0; const n = (T - t0) / .3; return n > 5.5 ? 1 : (Math.floor(n) % 2 === 0 ? 1 : 0); };
  const bedLights = (T) => { const on = flickOn(T); bedLight.intensity = on * 18; bedroom.hemi.intensity = on ? 3.4 : 1.4; bedroom.lampGlow.material.opacity = 0; return on; };
  const meInBed = (T, up = 0) => A.me({ x: 1.4, y: 1.2 + up * .05, z: -2.45 + up * .45, yaw: 0, lie: 1 - up * .75, t: T, ...(up > 0 ? { expr: 'happy' } : SLEEP) });
  const bedShot = ({ k, T }) => { bedLights(T); meInBed(T, clamp((T - (wt(6, 6) + .15)) / .5));
    C([-.6, 2.0, -.3], [1.4, 1.15, -3.1], [-.45, 1.95, -.45], [1.4, 1.15, -3.1], k, 46); };   // me asleep in bed, then the lights
  const flickShot = ({ k, T }) => { bedLights(T); meInBed(T, clamp((T - (wt(6, 6) + .15)) / .5));
    A.mom({ x: 3.5, y: 0, z: -.15, yaw: -1.0, t: T, expr: 'smile', headYaw: -.5 }); grabNear('mom', new THREE.Vector3(3.88, 1.25, -.5));
    C([.6, 1.5, 1.6], [3.3, 1.05, -.4], [.75, 1.48, 1.45], [3.3, 1.05, -.4], k, 48); };   // Mom at the switch, flicking the lights
  S(6, 7, 0, { w: 4 }, 'bed', 'day', bedShot);
  S(6, 7, { w: 4 }, 1, 'bed', 'day', flickShot);

  // ===== C =====
  // 7 "Until one night, our kitchen caught fire. Mom was asleep on the couch."
  S(7, 8, 0, { w: 7 }, 'town', 'night', ({ k, T }) => { fireHome(T, .45 + clamp((T - wt(7, 5)) / .6) * .55);
    F([-10.2, 2.6, 45.2], 9.5, 7.5, PI / 2 + .45, .1, k, { push: .08 });   // the house at night, the kitchen window glowing orange
  });
  S(7, 8, { w: 7 }, 1, 'living', 'night', ({ k, T }) => { living.update(T, { fire: .7, smoke: .15 });
    momCouch(T); C([2.9, 1.7, 2.7], [-1.6, .9, -1.1], [2.7, 1.6, 2.4], [-1.6, .9, -1.1], k, 58);   // the room: Mom on the couch, the fire in the kitchen doorway
  }, { look: 'fire' });
  // 8 "I shook her. I screamed. The smoke alarm flashed. Nothing."
  const tScream = wt(8, 3);
  S(8, 9, 0, { w: 5 }, 'living', 'night', ({ k, T }) => { living.update(T, { fire: .8, smoke: .25 });
    momCouch(T, { y: SEAT.y + .02 + Math.abs(Math.sin(T * 14)) * .015 });
    A.me({ x: SEAT.x - .95, y: 0, z: SEAT.z + .82, yaw: PI - .35, t: T, expr: T > tScream ? 'yell' : 'scared', talking: T > tScream && spk(T) });
    const sh = cast.mom.anchor('chest'); grab('me', [['L', new THREE.Vector3(sh.x - .12, sh.y + .1, sh.z + .14)], ['R', new THREE.Vector3(sh.x + .12, sh.y + .1, sh.z + .14)]]);
    C([.95, 1.2, -.55], [-.45, .7, -2.5], [.85, 1.15, -.7], [-.45, .7, -2.5], k, 48);   // front-right: her face and me shaking her, side by side
  }, { look: 'fire', touch: [['me', 'mom']] });
  const alarmShot = ({ k, T }) => { living.update(T, { fire: .85, smoke: .35, strobe: 1 }); momCouch(T);
    A.me({ x: SEAT.x - .1, y: 0, z: SEAT.z + 1.35, yaw: .75, t: T, expr: 'scared', headPitch: -.7 });
    C([SEAT.x + 1.7, .55, SEAT.z + 2.9], [SEAT.x - .1, 1.95, SEAT.z + 1.0], [SEAT.x + 1.6, .6, SEAT.z + 2.75], [SEAT.x - .1, 2.05, SEAT.z + .95], k, 54);   // low: me looking up at the flashing alarm
  };
  S(8, 9, { w: 5 }, { w: 9 }, 'living', 'night', alarmShot, { look: 'fire' });
  S(8, 9, { w: 9 }, 1, 'living', 'night', ({ k, T }) => { living.update(T, { fire: .9, smoke: .4, strobe: 1 }); momCouch(T);
    A.me({ x: SEAT.x - .4, y: 0, z: SEAT.z + 1.2, yaw: .5, t: T, expr: 'sad', headPitch: .3, armL: [-.1, .05], armR: [-.1, .05] });
    C([2.9, 1.7, 2.7], [-.8, .8, -1.4], [3.0, 1.75, 2.9], [-.8, .8, -1.4], k, 58);   // wide: Mom still asleep, the fire in the doorway
  }, { look: 'fire' });
  // 9 "All four firemen were asleep in their boots."
  const SW = station.W; const station4 = (T) => {
    const p1 = SW(1.35, 0, .6), p2 = SW(-1.9, 0, -.2), p3 = SW(-1.3, 0, 2.6), p4 = SW(-3.1, 0, -1.25);
    A.f1({ x: p1[0], y: .05, z: p1[2], yaw: -PI / 2 + PI / 2, t: T, ...SLEEP, tilt: .12, headRoll: .35, armL: [-.2, .2], armR: [-.2, .2] });   // standing, leaning on the truck
    A.f2({ x: p2[0], y: -.06, z: p2[2], yaw: -PI / 2 + .3, sit: 1, t: T, ...SLEEP, lean: -.25, headPitch: -.45, armL: [-.6, .5], armR: [-.6, .5] });   // in a chair, head back
    A.f3({ x: p3[0], y: .06, z: p3[2], yaw: -PI / 2 + 1.3, t: T, ...dropped(1, 1) });   // on the floor
    A.f4({ x: p4[0] - .22, y: .05, z: p4[2], yaw: -PI / 2 + PI / 2, t: T, ...SLEEP, headRoll: -.3 }); const pl = SW(-3.1, 1.25, -1.6); grab('f4', [['L', new THREE.Vector3(pl[0], pl[1], pl[2])], ['R', new THREE.Vector3(pl[0], pl[1] - .25, pl[2])]]);   // hugging the pole
  };
  S(9, 10, 0, 1, 'town', 'night', ({ k, T }) => {
    station4(T); const st = SW(.0, 0, 5.2 - k * 1.2); A.me({ x: st[0], y: .05, z: st[2], yaw: PI / 2, walk: k < .5 ? 1 : 0, run: true, t: T, expr: 'shock' });
    const c = SW(-.6, 1.0, 1.6); F(c, 4.6, 3.4, -PI / 2 + .25, .06, k, { push: .1 });   // from the street into the open garage
  });
  // 10 "The clock wouldn't ring seven for ten hours. Mom didn't have ten minutes."
  S(10, 11, 0, { w: 8 }, 'town', 'night', ({ k, T }) => {
    tower.setClock(9, 5); tower.pivot.rotation.x = 0; A.me({ x: .4, y: .02, z: -60.5, yaw: PI, t: T, expr: 'worried', headPitch: -.55 });
    C([1.6, .9, -55.0], TW(0, 9.0, 0), [1.4, .9, -55.6], TW(0, 9.6, 0), k, 50);   // low behind me: the clock on five past nine
  });
  S(10, 11, { w: 8 }, 1, 'living', 'night', ({ k, T }) => { living.update(T, { fire: 1.1, smoke: .75, strobe: 1 }); momCouch(T);
    face('mom', k, 1.7, .45, { dy: .05, pitch: .25, push: .1 });   // her sleeping face, the smoke sinking toward the couch
  }, { look: 'fire' });
  // 11 "So how do I wake up a whole town?"
  S(11, 12, 0, 1, 'town', 'night', ({ k, T }) => { winLevel(0); nightSleepers(T);
    A.me({ x: .1, y: .02, z: -36.5, yaw: PI + Math.sin(T * 2.2) * 1.2, t: T, expr: 'scared' });
    F([.1, .8, -37.0], 4.2, 3.4, .2, .3, k, { push: .1, orbit: .4 });   // me in the middle of Main Street, the sleepers round me
  });
  // 12 "Then I remembered the bird. Anyone can ring that bell."
  S(12, 13, 0, { w: 5 }, 'town', 'noon', birdBell, { look: 'flash' });
  S(12, 13, { w: 5 }, 1, 'town', 'night', ({ k, T }) => { tower.setClock(9, 6);
    const run = clamp((T - wt(12, 9)) / .5); A.me({ x: .2, y: .02, z: -58.0 - run * 1.5, yaw: PI, walk: run > 0 ? 1 : 0, run: true, t: T, expr: 'determined', headPitch: run > 0 ? 0 : -.5 });
    C([1.4, 1.1, -52.6], TW(0, 7.5, 0), [1.2, 1.15, -53.2], TW(0, 8.0, 0), k, 54);   // looking up past me at the tower and the bell
  });

  // ===== D =====
  // 13 "I ran up the tower and grabbed the rope. One. Two. Three."
  S(13, 14, 0, { w: 6 }, 'town', 'night', ({ k, T }) => { tower.setClock(9, 7);
    const p = tower.stairAt(lerp(.915, .995, k)); A.me({ x: p.x, y: p.y + .02, z: p.z, yaw: p.yaw, walk: 1, run: true, t: T, expr: 'determined' });
    F(TW(1.2, 10.4, 1.6), 6.0, 8.0, .45, .12, k, { push: .05 });   // the upper tower: me running up the outside stairs
  });
  S(13, 14, { w: 6 }, { w: 9 }, 'town', 'night', ({ k, T }) => { tower.setClock(9, 7); tower.setRope(12.95); tower.pivot.rotation.x = 0;
    const r = clamp(k * 1.6); A.me({ x: lerp(ME_B[0] - .35, ME_B[0], r), y: FLOOR, z: lerp(ME_B[2] - .25, ME_B[2], r), yaw: PI / 4, walk: r < 1 ? 1 : 0, t: T, expr: 'determined' });
    if (r >= 1) grab('me', [['L', ropePt(T, .02)], ['R', ropePt(T, -.1)]]);
    face('me', k, 1.6, PI / 4 + .45, { dy: .15, pitch: .05 });
  });
  const belfry = ({ k, T }, o = {}) => { tower.setClock(9, 7); tower.setRope(ropeEnd(T)); tower.pivot.rotation.x = bellPulls(T); pullMe(T, o);
    F(TW(1.9, 13.4, 1.9), 3.4, 3.8, PI / 4 + .4, .08, k, { push: .08, shake: pullK(T) * 1.5 }); };   // the boy on the landing, the bell swinging behind him
  S(13, 14, { w: 9 }, 1, 'town', 'night', (a) => belfry(a));
  // 14 "I felt every ring in my chest. Because here's the thing. I've never heard that bell. I've never heard anything."
  S(14, 15, 0, { w: 7 }, 'town', 'night', ({ k, T }) => { tower.setClock(9, 7); tower.setRope(ropeEnd(T)); tower.pivot.rotation.x = bellPulls(T); pullMe(T, { expr: 'closed', noBlink: 1 });
    face('me', k, 1.15, PI / 4 + .25, { dy: .22, push: .12 });   // eyes closed: feeling it
  });
  S(14, 15, { w: 7 }, 1, 'town', 'night', ({ k, T }) => { tower.setClock(9, 7); tower.setRope(ropeEnd(T)); tower.pivot.rotation.x = bellPulls(T); pullMe(T, { expr: 'neutral', headPitch: .35, noBlink: 1 });
    face('me', k, lerp(1.7, 1.05, ease(k)), PI / 4 - .2, { dy: .1, pitch: -.1, push: 0 });   // slow push in: calm, looking up at the silent bell
  });
  // 15 "The hand language? Sign language. The lights? I can't hear alarms. The flashing smoke alarm? Mine."
  S(15, 16, 0, { w: 5 }, 'kitchen', 'day', signShot, { look: 'flash' });
  S(15, 16, { w: 5 }, { w: 11 }, 'bed', 'day', flickShot, { look: 'flash' });
  S(15, 16, { w: 11 }, 1, 'living', 'night', alarmShot, { look: 'fire' });

  // ===== E =====
  // 16 "Four. Five. Six. Seven." the whole town lights up, ring by ring
  S(16, 17, 0, 1, 'town', 'night', ({ k, T }) => { tower.setClock(9, 8); tower.setRope(ropeEnd(T)); tower.pivot.rotation.x = bellPulls(T); pullMe(T);
    const n = PULLS.slice(3).filter(r => T > r).length; winLevel(n / 4);
    C(TW(2.6, 15.8, 4.2), [0, 1.5, -40], TW(2.7, 16.2, 4.6), [0, 1.5, -40], k, 52);   // from above the belfry, down Main Street: windows light up ring by ring
  });
  // 17 "The town woke up. The firemen had Mom out in a minute."
  S(17, 18, 0, { w: 4 }, 'town', 'night', ({ k, T }) => { winLevel(1);
    nightSleepers(T, clamp(k * 1.6), ['woman', 'man', 'grey', 'guy']); F([0, .8, -35.0], 7.0, 4.4, .2, .25, k, { push: .08 });
  });
  S(17, 18, { w: 4 }, 1, 'town', 'night', ({ k, T }) => { fireHome(T, .7 - k * .4);
        const c = clamp(k * 1.25), x = lerp(DOOR.x + .9, LAWN.x - .2, c), z = lerp(DOOR.z, LAWN.z, c);
    A.f1({ x: x - .55, y: .05, z, yaw: PI / 2, walk: c < 1 ? 1 : 0, t: T, expr: 'determined' }); A.f2({ x: x + .55, y: .05, z, yaw: PI / 2, walk: c < 1 ? 1 : 0, t: T, phase: T * 7.5 + 1, expr: 'determined' });
    A.mom({ x, y: .82, z: z + .02, yaw: PI / 2, lie: 1, t: T, ...SLEEP }); const mc = cast.mom.anchor('chest');
    grab('f1', [['L', new THREE.Vector3(mc.x - .25, mc.y - .08, mc.z + .12)], ['R', new THREE.Vector3(mc.x - .25, mc.y - .08, mc.z - .12)]]); grab('f2', [['L', new THREE.Vector3(mc.x + .5, mc.y - .1, mc.z + .12)], ['R', new THREE.Vector3(mc.x + .5, mc.y - .1, mc.z - .12)]]);
    A.me({ x: lerp(-4.6, -6.0, ease(k)), y: .05, z: 48.6, yaw: -PI / 2 - .3, walk: k < .8 ? 1 : 0, run: true, t: T, expr: 'worried' });
    F([-7.6, 1.1, 47.3], 4.6, 3.4, PI / 2 + .45, .1, k, { push: .08 });
  }, { allow: [['f1', 'mom'], ['f2', 'mom'], ['f1', 'f2']] });
  // 18 "She signed one word. Proud."
  const tProud = wt(18, 4);
  S(18, 19, 0, 1, 'town', 'night', ({ k, T }) => { fireHome(T, .2); const tr = put('truck2', -2.2, 0, 41.0); tr.rotation.y = PI;
    A.mom({ x: LAWN.x, y: -.04, z: LAWN.z, yaw: PI / 2 + .5, sit: 1, t: T, expr: T > tProud - .3 ? 'happy' : 'smile', ...(T > tProud - .25 ? { armR: [-2.4, -.25], armL: [-.4, .1] } : T > wt(18, 1) ? signing(T) : {}) });
    A.me({ x: LAWN.x + .9, y: .05, z: LAWN.z + .55, yaw: -PI / 2 - .6, t: T, expr: T > tProud ? 'cry' : 'smile', noBlink: T > tProud ? 1 : 0 });
    A.f1({ x: LAWN.x - 1.3, y: .05, z: LAWN.z - 1.2, yaw: PI / 2 + .3, t: T, expr: 'smile' });
    F([LAWN.x + .35, .7, LAWN.z + .2], 2.0, 1.7, PI / 2 + .35, .08, k, { push: .12 });
  });
  // 19 "And Jake finally finished his sentence. Still boring."
  const tBored = wt(19, 6);
  S(19, 20, 0, 1, 'town', 'night', ({ k, T }) => { winLevel(1);
    A.jake({ x: 4.5, y: .05, z: -38.8, yaw: -PI / 2 - .3, t: T, expr: 'talk', talking: spk(T) || T < tBored, armR: [-1.7 + Math.sin(T * 6) * .3, .35], armL: [-.9, -.2] });
    const d = fallK(T, tBored + .15, .6); A.pal({ x: 3.55, y: .05, z: -39.3, yaw: PI / 2 - .5, t: T, expr: d > .1 ? 'closed' : 'blank', noBlink: 1, headPitch: d * .5, headRoll: d * .25, lean: d * .1 });
    F([4.05, .75, -39.0], 2.4, 2.0, -PI / 2 + .25, .06, k, { push: .1 });   // under the street lamp: Jake talks, his friend nods off
  });
  shots.sort((a, b) => a.t0 - b.t0);

  const render = (frame) => {
    const T = frame / TL.fps; let s = shots[0]; for (const x of shots) if (T >= x.t0) s = x;
    const scene = SCN[s.set];
    for (const k of Object.keys(state)) delete state[k];
    for (const o of Object.values(extras)) o.visible = false; puffs.forEach(p => p.visible = false);
    town.mayorShadow.visible = false; town.key.intensity = 0; tower.pivot.rotation.x = 0; tower.setRope(12.95); tower.setClock(9, 0);
    home.win.emissive.set('#ffcf7a'); home.win.color.set('#9fc6e0'); bedLight.intensity = 0; bedroom.hemi.intensity = 2.8; bedroom.lampGlow.material.opacity = 0;
    if (s.set === 'town') {
      const m = town.setMode(s.mode, [0, 0, -20]); renderer.toneMappingExposure = 1.05 * m.exp;
      HEMI.intensity = m.hemi[2] * .5; town.sun.intensity = m.sun[1] * (s.mode === 'night' ? .8 : 1.0);
      if (SKY) SKY.visible = false; if (CLOUDS) CLOUDS.visible = false; TS.background = SKYG[s.mode] || SKYG.gold;
      home.win.emissiveIntensity = s.mode === 'night' ? .9 : 0; winLevel(s.mode === 'night' ? .08 : 0); tower.setNight(s.mode === 'night'); for (const [g, sc] of lampGlows) g.scale.setScalar(sc * .55);
    } else renderer.toneMappingExposure = 1.05;
    const dark = s.mode === 'night'; for (const c of Object.values(cast)) c.faceDim = dark ? (s.set === 'town' ? .6 : .72) : 1;
    washOp = 0; CT = T; const t = T - s.t0, d = s.t1 - s.t0; s.fn({ t, d, k: clamp(t / d), T });
    if (s.set === 'town') { const mo = town.modes[s.mode]; town.sun.position.set(FOC.x + mo.sun[2][0], mo.sun[2][1], FOC.z + mo.sun[2][2]); town.sun.target.position.copy(FOC); town.sun.target.updateMatrixWorld(); }
    for (const [k, c] of Object.entries(cast)) { const st = state[k]; if (st) { if (c.root.parent !== scene) scene.add(c.root); } else c.root.visible = false; }
    if (washOp > 0) { if (wash.parent !== scene) scene.add(wash); wash.visible = true; wash.material.color.set(washCol); wash.material.opacity = washOp; const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); wash.position.copy(cam.position).addScaledVector(fwd, Math.max(.06, cam.near * 1.5)); wash.quaternion.copy(cam.quaternion); } else wash.visible = false;
    const BL = dark ? [.22, .4, 1.05] : [.12, .45, 1.1]; bloom.strength = BL[0]; bloom.radius = BL[1]; bloom.threshold = BL[2];
    const G = GRADES[s.look] || GRADES.day; L.gradeSet(G[0], G[1], G[2], G[3]);
    if (typeof window !== 'undefined' && window.NO_DRAW) return { shot: shots.indexOf(s), anchors: {} };
    const env = s.set !== 'town' ? (dark ? .3 : .5) : dark ? .22 : .5;
    L.setScene(scene, env); L.focus(FD, FD > 9 ? 0 : .0018); L.render();
    return { shot: shots.indexOf(s), anchors: {} };
  };
  // for tools/overlap.cjs: every body that must not pass through another
  const bodies = () => { const out = {}; for (const [k, c] of Object.entries(cast)) if (c.root.visible && c.root.parent) out[k] = c.root; if (truck2.visible) out.truck = truck2; return out; };
  return { render, shots, overlays: [], renderer, cast, bodies, X: { cam } };
}

// a small box helper for interiors (kept local: world.js B needs a material or colour)
function B2(parent, w, h, d, col, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(col)); m.position.set(x, y, z); parent.add(m); return m; }
