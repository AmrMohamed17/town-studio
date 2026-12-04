// Episode 4 "Except Me". Built on episode 3 (look 2: soft light, ambient occlusion, depth of field, reference-style captions),
// with episode 1's shot grammar: about one shot per sentence, every place opens wide, whole bodies with the set.
// The rule on screen: the tower bell rings nine at night and everyone drops asleep where they stand; it rings seven at 7 a.m.
// The twist (he is deaf) is never shown before it is said: no hearing aid, he never reacts to a sound.
import * as THREE from 'three';
import { makeBlocky, mat, BLOCKY } from '../../engine/blocky.js';
import { makeLook2 } from '../../engine/look2.js';
import { makeTown, makeKitchen, makeBedroom, glow } from '../../engine/world.js';
import { makeHome, HOME } from '../ep03/sets.js';
import { makeTower, TOWER, makeLiving, makeStation, STATION, makeCafe, makeBird, openWindow, makeTownLine, makeField, makeCow, makeHedge } from './sets.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eout = t => 1 - Math.pow(1 - clamp(t), 3);
const PI = Math.PI;

const GRADES = {  // [contrast, saturation, vignette, tint]
  day: [1.07, 1.06, .3, [1, 1, 1]], night: [1.1, .95, .36, [.93, .97, 1.07]], flash: [1.03, .95, .34, [1.08, 1.0, .86]], fire: [1.05, .82, .28, [1.0, .98, .97]],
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
  const nook = openWindow(home, HOME);            // his window, seen from the street (local x 1.4 -> world z 43.6)
  const LINEZ = 44.35; const townLine = makeTownLine(TS, LINEZ);   // hidden until the reveal
  const field = makeField(TS); const cow = makeCow(); cow.position.set(-30, 0, 67.5); cow.rotation.y = -PI / 2; TS.add(cow);
  const hedge = makeHedge(TS, 5.7, 43.6);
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
  const phone = new THREE.Mesh(new THREE.BoxGeometry(.05, .11, .02), new THREE.MeshStandardMaterial({ color: '#1a1a20', roughness: .3 })); living.scene.add(phone);
  const extras = { bird, web, truck2, phone, sled: field.sled };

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
  const state = {}; const A = {}; let seedK = 0;
  // acting layer (the user: "stiff, frozen movement"): awake bodies sway, breathe and look around about twice as much as the engine default;
  // sleepers breathe (the chest widens and narrows) and twitch now and then
  for (const k of Object.keys(cast)) { const sd = seedK++ * 1.7; A[k] = (st) => { const t = st.t || 0, s2 = { ...st };
    if (s2.idle === undefined && !s2.walk) s2.idle = s2.lie || s2.sit ? 0 : 2.2;
    if (s2.expr === 'closed' && s2.noBlink) { s2.sx = (s2.sx ?? 1) * (1 + .03 * Math.sin(t * 1.7 + sd)); s2.headRoll = (s2.headRoll || 0) + (Math.sin(t * .31 + sd) > .97 ? .08 : 0); }
    else if (!s2.walk && !s2.lie) { s2.headYaw = (s2.headYaw || 0) + .12 * Math.sin(t * .6 + sd) * Math.sin(t * .23 + sd * 2); s2.sy = (s2.sy ?? 1) * (1 + .012 * Math.sin(t * 2.1 + sd)); }
    if (s2.dy) s2.y = (s2.y || 0) + s2.dy;
    state[k] = s2; cast[k].apply(s2); return cast[k]; }; }
  const ASP = W / H; let CT = 0; const FOC = new THREE.Vector3(); let FD = 5;
  const F = (c, w, h, yaw, pitch, k, o = {}) => {
    const fov = o.fov || 40, th = Math.tan(fov * PI / 360), tw = th * ASP; const e = ease(k);
    let dist = Math.max(w / (2 * tw), h / (2 * th)) * (o.pad || 1.06) * (1 - (o.push ?? .08) * e);
    const y = yaw + (o.orbit || 0) * (e - .5), p = pitch + (o.tilt || 0) * (e - .5);
    cam.position.set(c[0] + Math.sin(y) * Math.cos(p) * dist, Math.max(.12, c[1] + Math.sin(p) * dist), c[2] + Math.cos(y) * Math.cos(p) * dist);
    if (!o.still) { const D = dist * .02; cam.position.x += Math.sin(CT * .9 + 1) * D; cam.position.y += Math.sin(CT * .73 + 2) * D * .7; }
    if (o.shake) { cam.position.x += Math.sin(CT * 31) * .014 * o.shake; cam.position.y += Math.sin(CT * 37 + 1) * .014 * o.shake; }
    cam.up.set(0, 1, 0); cam.lookAt(c[0], c[1], c[2]); cam.fov = fov; cam.updateProjectionMatrix(); FOC.set(c[0], 0, c[2]); FD = cam.position.distanceTo(new THREE.Vector3(c[0], c[1], c[2]));
  };
  const C = (p0, l0, p1, l1, k, fov = 40) => { const e = ease(k); const dd = Math.hypot(p0[0] - l0[0], p0[1] - l0[1], p0[2] - l0[2]) * .018; cam.position.set(lerp(p0[0], p1[0], e) + Math.sin(CT * .9 + 1) * dd, lerp(p0[1], p1[1], e) + Math.sin(CT * .73 + 2) * dd * .7, lerp(p0[2], p1[2], e) + Math.sin(CT * .61) * dd * .5); cam.up.set(0, 1, 0); const lx = lerp(l0[0], l1[0], e), ly = lerp(l0[1], l1[1], e), lz = lerp(l0[2], l1[2], e); cam.lookAt(lx, ly, lz); cam.fov = fov; cam.updateProjectionMatrix(); FOC.set(lx, 0, lz); FD = cam.position.distanceTo(new THREE.Vector3(lx, ly, lz)); };
  const put = (name, x, y, z) => { const o = extras[name]; o.visible = true; o.position.set(x, y, z); return o; };
  const grab = (who, pts) => { const st = { ...state[who] }; for (const [side, p] of pts) { const r = cast[who].reach(side, p); st['arm' + side] = r.arm; } A[who](st); };
  const grabNear = (who, p) => { const rL = cast[who].reach('L', p), rR = cast[who].reach('R', p); grab(who, [[rL.dist <= rR.dist ? 'L' : 'R', p]]); };
  const face = (who, k, w, yaw, o = {}) => { const f = cast[who].anchor('face'); F([f.x, f.y - (o.dy ?? .3), f.z], w, w * (o.ar ?? 1.05), yaw, o.pitch ?? 0, k, { push: .1, ...o }); };

  // ---------- poses and helpers ----------
  const SLEEP = { expr: 'closed', noBlink: 1, idle: 0 };
  const fallK = (T, t0, dur = .4) => eout(clamp((T - t0) / dur));
  // drop asleep where they stand: dir -1 face down (forward), +1 on the back; f = 0 standing .. 1 lying
  const dropped = (f, dir = -1) => (f <= 0 ? {} : { lie: dir * Math.min(1, f * 1.08), dy: (f < .35 ? -.05 * Math.sin(PI * f / .35) : 0) + (f > .82 ? .035 * Math.sin(PI * (f - .82) / .18) : 0), sy: f < .35 ? 1 - .1 * Math.sin(PI * f / .35) : 1, ...SLEEP, armL: [dir < 0 ? -2.6 * f : .3 * f, .3 * f], armR: [dir < 0 ? -2.6 * f : .3 * f, .3 * f] });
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

  const SW = station.W; const station4 = (T) => {
    const p1 = SW(1.35, 0, .6), p2 = SW(-1.9, 0, -.2), p3 = SW(-1.3, 0, 2.6), p4 = SW(-3.1, 0, -1.25);
    A.f1({ x: p1[0], y: .05, z: p1[2], yaw: 0, t: T, ...SLEEP, tilt: .12, headRoll: .35, armL: [-.2, .2], armR: [-.2, .2] });
    A.f2({ x: p2[0], y: -.06, z: p2[2], yaw: -PI / 2 + .3, sit: 1, t: T, ...SLEEP, lean: -.25, headPitch: -.45, armL: [-.6, .5], armR: [-.6, .5] });
    A.f3({ x: p3[0], y: .06, z: p3[2], yaw: -PI / 2 + 1.3, t: T, ...dropped(1, 1) });
    A.f4({ x: p4[0] - .22, y: .05, z: p4[2], yaw: 0, t: T, ...SLEEP, headRoll: -.3 }); const pl = SW(-3.1, 1.25, -1.6); grab('f4', [['L', new THREE.Vector3(pl[0], pl[1], pl[2])], ['R', new THREE.Vector3(pl[0], pl[1] - .25, pl[2])]]);
  };
  // ===== the reveal switches: the town line (hall floor, lawn, sign at the field) is never seen before beat 9 =====
  const tReveal = bt(9) - .05, tFieldSign = bt(11) - .05;
  const reveal = (T) => { living.line.visible = T >= tReveal; townLine.visible = T >= tReveal; field.sign.visible = T >= tFieldSign; };
  const NOOK = (lx) => nook.at(lx);   // a point in his room behind the window: [x, y, z]
  const atWindow = (who, lx, T, o = {}) => { const p = NOOK(lx); A[who]({ x: p[0], y: p[1], z: p[2], yaw: PI / 2, t: T, ...o }); };
  const HEDGE = { x: 5.7, z: 43.6 };
  const raySide = (T, f) => A.ray({ x: lerp(4.75, 4.95, f), y: .05 + .55 * f, z: HEDGE.z - .2, yaw: PI / 2, t: T, ...(f > 0 ? { lie: -f, ...SLEEP, armL: [-2.6 * f, .4], armR: [-2.6 * f, .4] } : { walk: 1 }) });
  const BEDX = living.BED;

  // ===== A =====
  // 0 "In this town, when the bell rings nine, everyone falls asleep. Except me."
  const tNine = wt(0, 5), tDrop0 = wt(0, 9);
  S(0, 1, 0, { w: 8 }, 'town', 'night', ({ k, T }) => {
    tower.setClock(9, 0); tower.pivot.rotation.x = swing(T, tNine - .3);
    A.woman({ x: -4.5, y: .05, z: -37.5 + k * .8, yaw: 0, walk: 1, t: T }); A.man({ x: 4.4, y: .05, z: -35.4 - k * .6, yaw: PI, walk: 1, t: T }); A.guy({ x: 1.6, y: .02, z: -33.0 + k * .7, yaw: .1, walk: 1, t: T });
    C([0.5, 1.6, -25.5], [0, 7.5, -60], [0.4, 1.7, -26.3], [0, 8.5, -60], k, 44);   // down Main Street at night: the tower at the end, the clock on nine
  });
  S(0, 1, { w: 8 }, { w: 11 }, 'town', 'night', ({ k, T }) => {
    tower.setClock(9, 0); tower.pivot.rotation.x = swing(T, tNine - .3);
    A.woman({ x: -1.9, y: .02, z: -36.4, yaw: .3, t: T, ...dropped(fallK(T, tDrop0), -1) }); A.man({ x: 1.2, y: .02, z: -36.9, yaw: -.4, t: T, ...dropped(fallK(T, tDrop0 + .12), 1) });
    A.guy({ x: -.7, y: .02, z: -38.7, yaw: .2, t: T, ...dropped(fallK(T, tDrop0 + .25), -1) });
    F([-.2, .7, -37.0], 4.4, 3.0, .15, .18, k, { push: .06 });
  });
  S(0, 1, { w: 11 }, 1, 'town', 'night', ({ k, T }) => {   // except me: awake at my window, the street asleep below
    atWindow('me', 1.4, T, { expr: 'smirk', armL: [-.5, .7], armR: [-.5, .7], headRoll: .1 });
    A.grey({ x: -5.4, y: .05, z: 45.2, yaw: 2.2, t: T, ...dropped(1, -1) }); A.woman({ x: -4.4, y: .05, z: 42.4, yaw: .6, t: T, ...dropped(1, 1) });
    C([-6.0, 1.55, 45.4], [-10.0, 2.05, 43.6], [-6.3, 1.6, 45.2], [-10.0, 2.05, 43.6], k, 40);
  });
  // 1 "You see, the old tower clock rings it every night. Hear it, and you drop. Nobody in town wakes until it rings seven."
  S(1, 2, 0, { w: 10 }, 'town', 'night', ({ k, T }) => {
    tower.setClock(9, 0); tower.pivot.rotation.x = swing(T, tNine - .3);
    F(TW(0, 12.2, 0), 6.2, 8.8, .25, .12, k, { push: .08, fov: 38 });
  });
  const tDrop1 = wt(1, 14) - .05;
  S(1, 2, { w: 10 }, { w: 15 }, 'town', 'night', ({ k, T }) => {
    const f = fallK(T, tDrop1, .3); A.grey({ x: -4.4, y: .05, z: -34.0 + (f > 0 ? .25 : k * .9), yaw: 0, walk: f > 0 ? 0 : 1, t: T, ...dropped(f, -1) });
    F([-4.4, .7, -33.4], 2.6, 2.4, .9, .1, k, { push: .06 });
  });
  const tSeven = wt(1, 21);
  S(1, 2, { w: 15 }, 1, 'town', 'morning', ({ k, T }) => {
    tower.setClock(7, 0); tower.pivot.rotation.x = swing(T, tSeven - .25, .38);
    const w = clamp((T - (wt(1, 22) + .05)) / .6);
    A.woman({ x: -4.6, y: .05, z: -33.0, yaw: .3, t: T, ...(w > 0 ? { lie: -1 * (1 - ease(w)), ...STRETCH } : dropped(1, -1)) }); A.man({ x: -3.3, y: .05, z: -35.5, yaw: -2.6, t: T, ...(w > 0 ? { lie: 1 - ease(w), ...STRETCH } : dropped(1, 1)) });
    A.grey({ x: -4.6, y: .05, z: -37.6, yaw: .5, t: T, ...(w > .3 ? { lie: -1 * (1 - ease((w - .3) / .7)), ...STRETCH } : dropped(1, -1)) });
    C([-2.0, 1.4, -28.5], [-3.6, 2.6, -60], [-2.1, 1.5, -29.3], [-3.4, 3.2, -60], k, 46);
  });
  // 2 "Mom says I'm just built different."
  S(2, 3, 0, 1, 'kitchen', 'day', ({ k, T }) => {
    A.me({ x: .55, y: 0, z: -.75, yaw: -.95, t: T, expr: 'smirk', armR: [-1.6, -.9], armL: [-.2, .1] });   // a flex
    A.mom({ x: -.55, y: 0, z: -1.0, yaw: .95, t: T, expr: 'happy' }); const h = cast.me.anchor('head'); grabNear('mom', new THREE.Vector3(h.x, h.y + .2, h.z));
    C([.05, 1.25, 2.3], [0, .9, -.9], [.05, 1.2, 2.0], [0, .9, -.9], k, 46);
  }, { touch: [['me', 'mom']] });
  // 3 "Every night at nine, I watch the whole street drop from my window. Uncle Ray always lands in his hedge."
  const tDrop3 = wt(3, 9);
  S(3, 4, 0, { w: 13 }, 'town', 'night', ({ k, T }) => {
    atWindow('me', 1.4, T, { expr: 'happy' });
    for (const [n, x, z, yaw, dir, dt] of [['woman', -4.6, 46.5, PI, -1, 0], ['man', -3.4, 42.0, 0, 1, .15], ['grey', -1.2, 44.8, 1.2, -1, .3], ['guy', 1.6, 47.5, -2.4, 1, .1]]) A[n]({ x, y: .05, z, yaw, t: T, ...(T < tDrop3 + dt ? { walk: 1 } : dropped(fallK(T, tDrop3 + dt), dir)) });
    C([3.2, 4.2, 51.0], [-6.5, 1.2, 44.5], [3.0, 4.0, 50.4], [-6.5, 1.2, 44.5], k, 46);   // over the street: the sleepers drop, my lit window behind them
  });
  const tHedge = wt(3, 16);
  S(3, 4, { w: 13 }, 1, 'town', 'night', ({ k, T }) => {
    raySide(T, fallK(T, tHedge - .1, .45));
    F([HEDGE.x - .2, .8, HEDGE.z], 3.2, 2.6, -PI / 2 + .55, .12, k, { push: .08 });
  });
  // 4 "And my cousin Jake fell asleep on his sled at nine. Woke up in a cow field, hugging a cow."
  const tSled = wt(4, 4), sl = field.slope;
  S(4, 5, 0, { w: 11 }, 'town', 'night', ({ k, T }) => {
    const u = clamp((T - tSled - .3) / 1.3), e = u * u; const x = lerp(sl.top[0], sl.bottom[0], e), y = lerp(sl.top[1], sl.bottom[1], e), z = lerp(sl.top[2] + .4, sl.bottom[2], e);
    const sd = put('sled', x, y, z); sd.rotation.set(u > 0 && u < 1 ? .28 : 0, 0, 0);
    A.jake({ x, y: y - .02, z: z - .1, yaw: 0, sit: 1, t: T, ...(T > tSled ? { ...SLEEP, lean: -.35, headPitch: -.4, armL: [-.3, .5], armR: [-.3, .5] } : { expr: 'happy', armL: [-1.2, .2], armR: [-1.2, .2] }) });
    F([x, y + .45, z], 3.0, 2.6, PI / 2 + .35, .14, k, { push: .04 });   // the hill at night: he drops, the sled carries him off (the camera rides along)
  });
  const jakeCow = (T, awake) => { A.jake({ x: -30.8, y: -.05, z: 68.55, yaw: PI, sit: 1, t: T, ...(awake ? { expr: T > wt(4, 17) ? 'shock' : 'blank', noBlink: 1 } : SLEEP) }); const c = cow.localToWorld(new THREE.Vector3(0, 1.05, .6)); grab('jake', [['L', new THREE.Vector3(c.x - .22, c.y, c.z + .3)], ['R', new THREE.Vector3(c.x + .22, c.y, c.z + .3)]]); };   // arms round her neck
  const fieldShot = ({ k, T }) => { cow.visible = true; jakeCow(T, T > wt(4, 11) || T > bt(5));
    C([-33.8, 1.3, 69.6], [-30.8, .8, 68.0], [-33.6, 1.25, 69.4], [-30.8, .8, 68.0], k, 44); };   // from the cow's head: Jake hugging her neck
  S(4, 5, { w: 11 }, 1, 'town', 'morning', fieldShot, { touch: [['jake', 'cow']] });

  // ===== C =====
  // 5 "Until one night, at 9:03, I smelled smoke. Mom had left a pan on. She was asleep on the couch."
  S(5, 6, 0, { w: 8 }, 'living', 'night', ({ k, T }) => { living.update(T, { fire: .5, smoke: .12 });
    A.me({ x: 9.6, y: 0, z: .35, yaw: -1.08, t: T, expr: T > wt(5, 6) ? 'worried' : 'neutral', headPitch: T > wt(5, 6) ? -.2 : 0 });
    C([8.0, 1.45, 1.35], [9.6, .95, .3], [8.05, 1.4, 1.25], [9.6, .95, .3], k, 52);   // my room, after nine: I smell smoke
  }, { look: 'fire' });
  S(5, 6, { w: 8 }, 1, 'living', 'night', ({ k, T }) => { living.update(T, { fire: .75, smoke: .2 });
    momCouch(T); C([2.9, 1.7, 2.7], [-1.6, .9, -1.1], [2.7, 1.6, 2.4], [-1.6, .9, -1.1], k, 58);
  }, { look: 'fire' });
  // 6 "I could drag her. Not lift her. And the only door was through the kitchen fire."
  S(6, 7, 0, { w: 7 }, 'living', 'night', ({ k, T }) => { living.update(T, { fire: .85, smoke: .28 });
    momCouch(T, { armR: [-.45, .25] }); A.me({ x: SEAT.x - .7, y: 0, z: SEAT.z + 1.38, yaw: PI - .2, t: T, expr: 'scared', lean: -.2 });   // her arm hangs off the couch: my grip is low, my face clear
    const hm = cast.mom.anchor('handR'); grab('me', [['L', new THREE.Vector3(hm.x - .06, hm.y + .03, hm.z + .27)], ['R', new THREE.Vector3(hm.x + .12, hm.y + .01, hm.z + .27)]]);   // holding her wrist from outside
    C([.35, 1.5, -2.3], [-.3, .9, -1.3], [.35, 1.48, -2.27], [-.3, .88, -1.3], k, 64);   // from her side of the couch: my face straining, her arm in the foreground
  }, { look: 'fire', touch: [['me', 'mom']] });
  S(6, 7, { w: 7 }, 1, 'living', 'night', ({ k, T }) => { living.update(T, { fire: 1.0, smoke: .35 });
    momCouch(T); A.me({ x: -1.3, y: 0, z: .2, yaw: -PI / 2 - .3, t: T, expr: 'scared' });
    C([1.4, 1.25, 1.3], [-3.6, 1.0, -1.4], [1.25, 1.2, 1.15], [-3.6, 1.0, -1.4], k, 50);   // the only door: through the kitchen fire
  }, { look: 'fire' });
  // 7 "I called. Our firemen? Asleep. The next town's trucks? Forty minutes out. Mom didn't have four."
  const onPhone = (T, o = {}) => { A.me({ x: -.4, y: 0, z: -.9, yaw: .5, t: T, expr: 'worried', armL: [-.3, .1], ...o }); const hd = cast.me.anchor('head'); grab('me', [['R', new THREE.Vector3(hd.x - .17, hd.y - .02, hd.z + .04)]]); const h = cast.me.anchor('handR'); put('phone', h.x, h.y + .06, h.z).lookAt(hd.x, hd.y, hd.z); };
  S(7, 8, 0, { w: 2 }, 'living', 'night', ({ k, T }) => { living.update(T, { fire: 1.0, smoke: .42 }); momCouch(T); onPhone(T);
    face('me', k, 1.5, .6, { dy: .25 });
  }, { look: 'fire' });
  S(7, 8, { w: 2 }, { w: 5 }, 'town', 'night', ({ k, T }) => { station4(T);
    const c = SW(-.6, 1.0, 1.6); F(c, 4.6, 3.4, -PI / 2 + .25, .06, k, { push: .1 });
  });
  S(7, 8, { w: 5 }, 1, 'living', 'night', ({ k, T }) => { living.update(T, { fire: 1.05, smoke: .55 }); momCouch(T); onPhone(T, { expr: 'scared' });
    C([2.2, 1.4, 1.6], [-.2, .9, -1.6], [2.0, 1.35, 1.4], [-.2, .9, -1.6], k, 50);
  }, { look: 'fire' });
  // 8 "So how do I wake someone nobody can wake?"
  S(8, 9, 0, 1, 'living', 'night', ({ k, T }) => { living.update(T, { fire: 1.1, smoke: .65 }); momCouch(T);
    A.me({ x: SEAT.x - .4, y: 0, z: SEAT.z + 1.2, yaw: .35, t: T, expr: 'scared', headPitch: .1 });
    face('me', k, 1.6, .35, { dy: .3, pitch: .1 });   // turned from her: what now?
  }, { look: 'fire' });

  // ===== D: the reveal =====
  // 9 "Here's the thing. My room isn't in this town."
  S(9, 10, 0, 1, 'living', 'night', ({ k, T }) => { living.update(T, { fire: 1.1, smoke: .7 }); momCouch(T);
    A.me({ x: 2.6, y: 0, z: -.6, yaw: PI / 2 + .25, t: T, expr: 'determined' });
    C([1.5, 1.3, .15], [7.6, .4, 0], [1.8, 1.25, .12], [7.6, .4, 0], k, 50);   // down the hall to my door: the town line on the floor
  }, { look: 'fire' });
  // 10 "The town line cuts through our hall. Past it, the bell's just a bell."
  S(10, 11, 0, 1, 'town', 'night', ({ k, T }) => { fireHome(T, .6);
    C([1.5, 9.5, 53.0], [-9.5, 0, 44.4], [1.0, 9.0, 52.0], [-9.5, 0, 44.4], k, 48);   // from above: the line across the road, the lawn, through our house
  });
  // 11 "Jake's cow field? Out of town too. Out there, you wake up."
  S(11, 12, 0, 1, 'town', 'morning', ({ k, T }) => { cow.visible = true; jakeCow(T, true);
    C([-34.6, 1.7, 72.2], [-29.9, .9, 66.6], [-34.3, 1.65, 71.9], [-29.9, .9, 66.6], k, 52);   // the field, and the town limit sign at its edge
  }, { look: 'flash', touch: [['jake', 'cow']] });
  // 12 "Built different? Built past the line."
  S(12, 13, 0, 1, 'living', 'night', ({ k, T }) => { living.update(T, { fire: 0, smoke: 0 });
    A.me({ x: 10.1, y: 0, z: .35, yaw: PI / 2 + .6, t: T, expr: 'smile', headYaw: -.6 });
    C([5.3, 1.1, .3], [9.4, .35, .2], [5.45, 1.05, .3], [9.4, .35, .2], k, 50);   // across the line on the floor, into my room
  }, { look: 'flash' });
  // 13 "There's room for one bed out there. Mom gave it to me. Said the couch was fine."
  S(13, 14, 0, { w: 7 }, 'living', 'night', ({ k, T }) => { living.update(T, { fire: 0, smoke: 0 });
    A.me({ x: BEDX.x - .7, y: BEDX.y + .02, z: BEDX.z, yaw: -PI / 2, lie: 1, t: T, ...SLEEP });
    A.mom({ x: BEDX.x + .85, y: 0, z: BEDX.z + .85, yaw: PI + .6, t: T, expr: 'smile', headPitch: .3 }); const b = new THREE.Vector3(BEDX.x + .4, .66, BEDX.z + .3); grabNear('mom', b);
    C([8.0, 1.7, .95], [9.0, .6, -1.0], [8.05, 1.65, .85], [9.0, .6, -1.0], k, 54);
  }, { look: 'flash' });
  S(13, 14, { w: 7 }, 1, 'living', 'night', ({ k, T }) => { living.update(T, { fire: 0, smoke: 0 });
    A.mom({ x: SEAT.x - .2, y: SEAT.y - .48, z: SEAT.z + .1, yaw: 0, sit: 1, t: T, expr: 'smile', armL: [-.5, .3], armR: [-.5, .3] });
    C([1.6, 1.15, -.4], [SEAT.x - .2, .8, SEAT.z], [1.5, 1.1, -.55], [SEAT.x - .2, .8, SEAT.z], k, 48);   // Mom on the couch: "it's fine"
  }, { look: 'flash' });

  // ===== E =====
  // 14 "So I dragged her down the hall. Twelve feet. Six. Three. One."
  const CD = [[bt(14), 3.2], [wt(14, 7), 4.0], [wt(14, 9), 5.6], [wt(14, 10), 6.6], [wt(14, 11), 7.2], [bt(15) - .05, 7.7]];
  const dragX = (T) => { for (let i = 1; i < CD.length; i++) if (T < CD[i][0]) return lerp(CD[i - 1][1], CD[i][1], ease((T - CD[i - 1][0]) / (CD[i][0] - CD[i - 1][0]))); return CD[CD.length - 1][1]; };
  S(14, 15, 0, 1, 'living', 'night', ({ k, T }) => { living.update(T, { fire: 1.2, smoke: .75 });
    const x = dragX(T); A.mom({ x, y: 0, z: 0, yaw: -PI / 2, lie: 1, t: T, ...SLEEP, armL: [-3.0, .1], armR: [-3.0, .1] });
    const hl = cast.mom.anchor('handL'), hr = cast.mom.anchor('handR'); A.me({ x: x + 1.75, y: 0, z: -.05, yaw: -PI / 2, t: T, walk: .6, phase: -T * 6, expr: 'determined', lean: -.25 });
    grab('me', [['L', new THREE.Vector3(hl.x, hl.y, hl.z)], ['R', new THREE.Vector3(hr.x, hr.y, hr.z)]]);
    C([2.3, .85, .35], [7.2, .45, 0], [2.6, .8, .3], [7.6, .45, 0], k, 50);   // down the hall: the line on the floor, me pulling her over it
  }, { look: 'fire', touch: [['me', 'mom']], allow: [['me', 'mom']] });
  // 15 "Mom woke on my floor. We climbed out my window."
  S(15, 16, 0, { w: 5 }, 'living', 'night', ({ k, T }) => { living.update(T, { fire: 1.2, smoke: .5 });
    const up = clamp((T - wt(15, 1)) / .6); A.mom({ x: 7.8, y: 0, z: 0, yaw: -PI / 2, lie: 1 - up * .85, t: T, expr: up > .1 ? 'shock' : 'closed', noBlink: up < .1 ? 1 : 0, armL: [-.5, .3], armR: [-.5, .3] });
    A.me({ x: 9.6, y: 0, z: -.95, yaw: -PI / 2 + .5, t: T, expr: up > .3 ? 'happy' : 'worried' });
    C([6.0, 1.3, .45], [8.5, .6, -.05], [6.1, 1.28, .42], [8.5, .6, -.05], k, 54);   // past the line: she wakes on my floor
  }, { look: 'fire' });
  S(15, 16, { w: 5 }, 1, 'town', 'night', ({ k, T }) => { fireHome(T, .9);
    const w = NOOK(1.4); A.me({ x: w[0] + 1.1, y: .05, z: w[2] + .45, yaw: -PI / 2 - .3, t: T, expr: 'worried', armL: [-2.5, .2], armR: [-2.5, .2] });
    A.mom({ x: w[0] + .55, y: 1.25, z: w[2], yaw: PI / 2, sit: 1, t: T, expr: 'determined', armL: [-.4, .5], armR: [-.4, .5] });
    C([-6.4, 1.6, 46.6], [-9.6, 1.4, 43.7], [-6.6, 1.6, 46.3], [-9.6, 1.4, 43.7], k, 46);   // out of my window onto the lawn
  }, { allow: [['me', 'mom']] });
  // 16 "Now Mom watches Ray hit the hedge with me."
  S(16, 17, 0, 1, 'town', 'night', ({ k, T }) => {
    atWindow('me', .8, T, { expr: 'laugh', armL: [-.1, .05], armR: [-.1, .05] }); atWindow('mom', 2.05, T, { expr: 'laugh', armL: [-.1, .05], armR: [-.1, .05] });
    raySide(T, fallK(T, wt(16, 4), .4));
    C([-5.2, 1.85, 41.6], [-10.0, 2.0, 43.7], [-5.5, 1.85, 41.8], [-10.0, 2.0, 43.7], k, 40);   // the two of us at my window, laughing
  });
  // 17 "And Jake still visits that cow."
  S(17, 18, 0, 1, 'town', 'gold', ({ k, T }) => { cow.visible = true;
    A.jake({ x: -31.4, y: .05, z: 68.6, yaw: PI - .6, t: T, expr: 'happy' }); const c = cow.localToWorld(new THREE.Vector3(0, 1.25, .9)); grabNear('jake', new THREE.Vector3(c.x - .05, c.y + .1, c.z));
    C([-34.2, 1.45, 70.4], [-31.0, .95, 68.0], [-34.0, 1.4, 70.1], [-31.0, .95, 68.0], k, 44);
  }, { touch: [['jake', 'cow']] });
  shots.sort((a, b) => a.t0 - b.t0);

  const render = (frame) => {
    const T = frame / TL.fps; let s = shots[0]; for (const x of shots) if (T >= x.t0) s = x;
    const scene = SCN[s.set];
    for (const k of Object.keys(state)) delete state[k];
    for (const o of Object.values(extras)) o.visible = false; puffs.forEach(p => p.visible = false); cow.visible = false; reveal(T);
    town.mayorShadow.visible = false; town.key.intensity = 0; tower.pivot.rotation.x = 0; tower.setRope(12.95); tower.setClock(9, 0);
    home.win.emissive.set('#ffcf7a'); home.win.color.set('#9fc6e0'); bedLight.intensity = 0; bedroom.hemi.intensity = 2.8; bedroom.lampGlow.material.opacity = 0;
    if (s.set === 'town') {
      const m = town.setMode(s.mode, [0, 0, -20]); renderer.toneMappingExposure = 1.05 * m.exp;
      HEMI.intensity = m.hemi[2] * .5; town.sun.intensity = m.sun[1] * (s.mode === 'night' ? .55 : 1.0);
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
    const env = s.set !== 'town' ? (dark ? .55 : .5) : dark ? .22 : .5;   // night interiors as bright as episode 3 (tools/match_episode.py)
    L.setScene(scene, env); L.focus(FD, FD > 9 ? 0 : .0018); L.render();
    return { shot: shots.indexOf(s), anchors: {} };
  };
  // for tools/overlap.cjs: every body that must not pass through another
  const bodies = () => { const out = {}; for (const [k, c] of Object.entries(cast)) if (c.root.visible && c.root.parent) out[k] = c.root; if (truck2.visible) out.truck = truck2; if (cow.visible) out.cow = cow; return out; };
  return { render, shots, overlays: [], renderer, cast, bodies, X: { cam } };
}

// a small box helper for interiors (kept local: world.js B needs a material or colour)
function B2(parent, w, h, d, col, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(col)); m.position.set(x, y, z); parent.add(m); return m; }
