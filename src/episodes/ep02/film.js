// Episode 2 "Sorry Shrinks": cast, shots and overlays. Every shot is a pure function of time.
import * as THREE from 'three';
import { createCore, clamp, lerp, ease, eout, snapK, face } from '../../engine/core.js';
import { makeBlocky, makeDog, mat } from '../../engine/blocky.js';
import { makeCrowd, rectPlace } from '../../engine/crowd.js';
import { makeParticles } from '../../engine/fx.js';
import { purse, cake, ruler, INCH, hIn } from '../../engine/props.js';
import { buildSets } from './sets.js';

const PI = Math.PI;
const FLASHBACK = { sat: .55, con: 1.04, tint: [1.12, 1.0, .8], vig: .55 };
const ACT = { A: { sat: 1.14, con: 1.05 }, B: { sat: 1.1, con: 1.04, tint: [1.03, 1, .97] }, C: { sat: 1.0, con: 1.1, tint: [1, .99, 1.02] }, D: { sat: .94, con: 1.12, tint: [.93, 1, 1.07] }, E: { sat: 1.06, con: 1.07 } };

export function createFilm(canvas, TL, opts = {}) {
  const X = createCore(canvas, TL, { ...opts, gradeFor: (s) => ACT[TL.beats[Math.min(s.b0, TL.beats.length - 1)].sec] || {} });
  const { S, F, C, FR, TWO, A, wt, cutAt, cam, renderer, bloom } = X;
  const SET = buildSets();
  const { town, ts } = SET;
  const Sx = () => {}; // a shot replaced in review round 1 (kept for reference, not rendered)

  // ---------- cast ----------
  const kid = (o) => ({ height: hIn(50), blob: 1, litFace: 1, ...o });
  const cast = {
    me: makeBlocky({ skin: '#f2c9a0', hair: 'beanie', hairColor: '#d8302a', beanieBand: '#f6f1e6', hairUnder: '#6a4428', top: '#f2c230', topKind: 'hoodie', topOpts: { plain: 1 }, pants: '#3f6fa8', shoes: '#f1efe9', height: hIn(3), seed: 1, blob: 1, litFace: 1, face: { freckles: 1 } }),
    milo: makeBlocky({ skin: '#f2c9a0', hair: 'messy', hairColor: '#1f1a18', top: '#1d2f5a', topKind: 'tee', topOpts: { letter: 'M', letterColor: '#ffd23a' }, pocket: '#24386a', pocketTrim: '#ffd23a', pants: '#4a4a52', shoes: '#f1efe9', height: hIn(84), seed: 2, blob: 1, litFace: 1 }),
    mom: makeBlocky({ skin: '#f2c9a0', hair: 'bob', hairColor: '#6a4428', top: '#e8746a', topKind: 'cardigan', topOpts: { inner: '#fff1e0' }, pants: '#4a5a7a', shoes: '#c8302a', height: hIn(64), seed: 3, blob: 1, litFace: 1, face: { lashes: 1, blush: 1 } }),
    mayor: makeBlocky({ skin: '#f0c0a0', hair: 'tophat', hairColor: '#1c1c22', top: '#22242e', topKind: 'suit', topOpts: { sash: '#b8262e' }, pants: '#22242e', shoes: '#101014', height: hIn(108), seed: 4, belly: 1, blob: 1, litFace: 1, face: { mustache: '#8c8c8c' } }),
    pike: makeBlocky({ skin: '#e8c4a4', hair: 'old', hairColor: '#d9d9d9', top: '#8a6a4a', topKind: 'coat', topOpts: { scarf: '#3f6fa8' }, pants: '#4a4a52', shoes: '#3a2a20', height: hIn(4), seed: 5, blob: 1, litFace: 1, face: { wrinkles: 1, glasses: 1, brow: '#d9d9d9' } }),
    mrsPike: makeBlocky({ skin: '#f0c8a8', hair: 'bun', hairColor: '#c9c9c9', top: '#8a5a9a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: hIn(62), seed: 6, skirt: '#5a3a6a', pantsUnder: 1, blob: 1, litFace: 1, face: { lashes: 1, glasses: 1, wrinkles: 1 } }),
    woman: makeBlocky({ skin: '#e9b98f', hair: 'long', hairColor: '#a8482c', top: '#4f9a8a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: hIn(66), seed: 7, skirt: '#2f4a5a', pantsUnder: 1, blob: 1, litFace: 1, face: { lashes: 1 } }),
    man: makeBlocky({ skin: '#d9a57a', hair: 'short', hairColor: '#3a2a20', top: '#c8a04a', topKind: 'coat', pants: '#3a4a3a', shoes: '#3a2a20', height: hIn(70), seed: 8, blob: 1, litFace: 1, face: { mustache: '#3a2a20' } }),
    tiny: makeBlocky({ skin: '#c98d62', hair: 'cap', hairColor: '#3f8f5a', top: '#e8843a', topKind: 'tee', pants: '#3a3a44', shoes: '#f1efe9', height: hIn(1), seed: 9, blob: 1, litFace: 1, shortSleeve: 1 }),
    burglar: makeBlocky({ skin: '#f0c8a8', hair: 'beanie', hairColor: '#1a1a1e', beanieBand: '#1a1a1e', top: '#2a2a30', topKind: 'tee', topOpts: { stripe: '#f1efe9' }, pants: '#1a1a1e', shoes: '#101014', height: hIn(70), seed: 10, blob: 1, litFace: 1, face: { mask: '#111' }, backpack: '#5a4634' }),
    fire1: makeBlocky({ skin: '#d9a57a', hair: 'helmet', hairColor: '#c8302a', top: '#2a2a30', topKind: 'raincoat', pants: '#2a2a30', shoes: '#101014', height: hIn(72), seed: 11, blob: 1, litFace: 1, face: { mustache: '#3a2a20' } }),
    fire2: makeBlocky({ skin: '#f0c8a8', hair: 'helmet', hairColor: '#c8302a', top: '#2a2a30', topKind: 'raincoat', pants: '#2a2a30', shoes: '#101014', height: hIn(70), seed: 12, blob: 1, litFace: 1 }),
    k1: makeBlocky(kid({ skin: '#c98d62', hair: 'short', hairColor: '#1c1a1a', top: '#d8483f', topKind: 'tee', topOpts: { stripe: '#f3f0e6' }, pants: '#3a3a44', shoes: '#f1efe9', seed: 13, shortSleeve: 1 })),
    k2: makeBlocky(kid({ skin: '#f2d2b0', hair: 'pigtails', hairColor: '#e8c65a', top: '#6ab0d8', topKind: 'tee', pants: '#8a5a9a', shoes: '#f1efe9', seed: 14, skirt: '#8a5a9a', shortSleeve: 1, face: { lashes: 1 } })),
    k3: makeBlocky(kid({ skin: '#e9b98f', hair: 'cap', hairColor: '#e8843a', top: '#4a5a7a', topKind: 'hoodie', pants: '#6a6a72', shoes: '#22222a', seed: 15 })),
  };
  for (const [k, c] of Object.entries(cast)) X.addCast(k, c);
  const dog = makeDog('#d9a05a');
  const hh = (n, sc = 1) => cast[n].height(sc);
  const ME = hh('me'), MILO = hh('milo');

  // ---------- crowds + particles + extra props ----------
  const crowdTown = makeCrowd({ n: 70, seed: 3, place: (i, r) => { const side = r() < .5 ? -1 : 1; return { x: side * (3.9 + r() * 1.3) + (r() < .35 ? -side * 3 * r() : 0), z: -1 - r() * 22, yaw: r() < .5 ? 0 : PI }; } });
  ts.add(crowdTown.group);
  const crowdPlaza = makeCrowd({ n: 90, seed: 7, place: (i, r) => ({ x: -2 + r() * 8, z: -52 - r() * 10, yaw: 2.27 }) }); ts.add(crowdPlaza.group);
  const crowdBand = makeCrowd({ n: 36, seed: 12, place: (i, r) => ({ x: -1.5 + (i % 4) * 1.0, z: -14 - Math.floor(i / 4) * 1.4, yaw: PI, h: .8 }) }); ts.add(crowdBand.group);
  const crowdParade = makeCrowd({ n: 110, seed: 11, place: (i, r) => { const side = r() < .5 ? -1 : 1; return { x: side * (4.4 + r() * 1.4), z: -8 - r() * 28, yaw: side > 0 ? -PI / 2 : PI / 2 }; } });
  ts.add(crowdParade.group);
  const crowdLobby = makeCrowd({ n: 60, seed: 5, place: (i, r) => ({ x: -5.2 + r() * 10.4, z: -3.4 + r() * 6.5, yaw: PI }) }); SET.lobby.add(crowdLobby.group);
  const crowdRing = makeCrowd({ n: 16, seed: 9, place: (i, r) => { const a = i / 16 * PI * 2; return { x: .9 + Math.cos(a) * 1.3, z: -4.4 + Math.sin(a) * 1.1 + .4, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)) }; } }); SET.lobby.add(crowdRing.group);
  const crowdSchool = makeCrowd({ n: 14, seed: 13, place: (i, r) => ({ x: (r() < .5 ? -1 : 1) * (2.2 + r() * .9), z: -9 + r() * 18, yaw: r() < .5 ? PI / 2 : -PI / 2, h: .56 + r() * .12 }) }); SET.school.add(crowdSchool.group);
  const CROWDS = [crowdTown, crowdPlaza, crowdParade, crowdBand, crowdLobby, crowdRing, crowdSchool];
  const confetti = makeParticles('confetti', 500), rain = makeParticles('rain', 700), puff = makeParticles('puff', 90), dust = makeParticles('dust', 160), sparkle = makeParticles('sparkle', 120);
  const PARTS = [confetti, rain, puff, dust, sparkle];
  const momPurse = purse(ts, { color: '#f2a03a' }), pikePurse = purse(ts, { color: '#c8486a' });
  const cake2 = cake(SET.home, 1.5, 1.05, 1.2, { candles: 9 }); cake2.group.visible = false;
  const extraVis = [momPurse.group, pikePurse.group, dog.root, SET.bunting];
  ts.add(dog.root);

  const use = (scene, obj) => { if (obj.parent !== scene) scene.add(obj); obj.visible = true; return obj; };
  const P = (p, scene, o) => { use(scene, p.points); p.update(X.CT ?? 0, o); };
  const pendingCrowds = []; const crowd = (c, T, o = {}) => { c.group.visible = true; pendingCrowds.push([c, T, o]); };
  X.hooks.after.push(() => { for (const [c, T, o] of pendingCrowds) c.update(T, { cam: cam.position, ...o }); pendingCrowds.length = 0; });

  // ---------- set hooks ----------
  const hideAll = () => { SET.townCoin.position.set(-4.5, .052, -5.75); SET.townCoin.rotation.set(0, 0, 0); SET.vd.wheel.rotation.z = 0; for (const c of CROWDS) c.group.visible = false; for (const p of PARTS) p.points.visible = false; for (const o of extraVis) o.visible = false; cake2.group.visible = false; SET.homeCake.group.visible = true; };
  X.addSet('town', { scene: ts, before: ({ mode }) => { hideAll(); const m = town.setMode(mode || 'noon', [0, 0, -10]); renderer.toneMappingExposure = 1.1 * m.exp; town.key.intensity = 0; bloom.threshold = .92; bloom.strength = .22; },
    after: ({ mode }) => { town.setMode(mode || 'noon', [cam.position.x, 0, cam.position.z]); } });
  X.addSet('lobby', { scene: SET.lobby, bounds: [6.8, 5.8, 4.8], before: () => { hideAll(); SET.lobbyKey.intensity = 0; bloom.threshold = .88; } });
  X.addSet('vault', { scene: SET.vault, bounds: [2.9, 2.9, 3.0], before: () => { hideAll(); SET.vaultKey.intensity = 0; bloom.threshold = .62; bloom.strength = .5; bloom.radius = .5; } });
  X.addSet('lock', { scene: SET.lock, before: () => { hideAll(); bloom.threshold = .82; bloom.strength = .45; bloom.radius = .5; } });
  X.addSet('school', { scene: SET.school, bounds: [3.3, 10.8, 3.4], before: () => { hideAll(); } });
  X.addSet('home', { scene: SET.home, bounds: [4.3, 4.3, 3.6], before: () => { hideAll(); SET.homeKey.intensity = 0; } });
  X.addSet('purse', { scene: SET.purseS, before: () => { hideAll(); bloom.threshold = .9; } });
  const key = (light, x, y, z, i) => { light.position.set(x, y, z); light.intensity = i; };

  // ---------- helpers ----------
  const atT = (b, w) => wt(b, w);
  const talk = (T, b) => X.spk(T);
  const shrinkAt = (T, t0, from, to, dur = .25) => { const k = clamp((T - t0) / dur); const sq = k > 0 && k < 1 ? Math.sin(k * PI) * .12 : 0; return { scale: lerp(from, to, eout(k)), sy: 1 - sq, sx: 1 + sq * .6 }; };
  // step-down shrink driven by a list of "sorry" times
  const shrinkSteps = (T, times, from, step) => { let s = from, sq = 0; for (const t of times) { const k = clamp((T - t) / .22); s -= step * eout(k); if (k > 0 && k < 1) sq = Math.sin(k * PI) * .14; } return { scale: Math.max(.02, s), sy: 1 - sq, sx: 1 + sq * .6 }; };
  const POSE = {
    point: { armR: [-1.55, .08] }, cheer: { armL: [-2.9, .35], armR: [-2.9, .35] }, beg: { armL: [-1.35, -.38], armR: [-1.35, -.38] }, cross: { armL: [-1.25, -.75], armR: [-1.25, -.75] },
    head: { armL: [-2.75, -.32], armR: [-2.75, -.32] }, shrug: { armL: [-.45, .9], armR: [-.45, .9] }, bow: { lean: .55, headPitch: .3, armL: [-.2, .05], armR: [-.2, .05] }, wave: { armR: [-2.8, .5] },
    facepalm: { armR: [-2.45, -.5], headPitch: .35 }, push: { armL: [-1.5, .1], armR: [-1.5, .1], lean: .25 }, fists: { armL: [-.5, .25], armR: [-.5, .25] }, carry: { armL: [.55, .15], armR: [.55, .15], lean: .45 },
  };
  const crawl = (T, sc = 1, spd = 9) => { const ph = Math.sin(T * spd); return { lie: -1, armL: [-1.55 + ph * .45, 0], armR: [-1.55 - ph * .45, 0], legL: -1.45 - ph * .35, legR: -1.45 + ph * .35, y: 0, headPitch: -.5 }; };
  const lieBack = { lie: 1 };

  // Camera convention: FR(..., camYaw, ...) / F(..., yaw, ...) give the direction from the subject to the camera.
  // A character with yaw Y faces (sin Y, cos Y); a frontal shot uses camYaw = Y (plus a small offset).
  // ================= ACT A: the rule =================
  // 0 "In this town, every time you say sorry, you shrink one inch."
  const w0sorry = atT(0, 7), w0shrink = atT(0, 9);
  Sx(0, 1, 0, { w: 7 }, 'town', 'noon', ({ k, T }) => {
    const bump = clamp((T - (w0sorry - .45)) / .2);
    A.woman({ x: 4.0, y: .05, z: -4.4 - k * .5, yaw: PI, walk: 1 - bump, t: T, expr: bump > .5 ? 'gasp' : 'smile', lean: bump * -.1 });
    A.man({ x: 4.15, y: .05, z: -6.0 + k * .5, yaw: 0, walk: 1 - bump, t: T, expr: bump > .5 ? 'angry' : 'neutral' });
    TWO([4.0, .05, -4.4 - k * .5], hh('woman'), [4.15, .05, -6.0 + k * .5], hh('man'), k, { push: .14, low: .15, fov: 40, turn: -.25 });
    crowd(crowdTown, T, { stroll: 1, y: .05, avoid: [[4.1, -5.2, 1.6]], clear: 1.8 });
  });
  S(0, 1, { w: 7 }, { w: 9 }, 'town', 'noon', ({ k, T }) => {
    const sh = shrinkAt(T, w0shrink, 1, .965);
    A.woman({ x: 4.0, y: .05, z: -4.9, yaw: PI + .3, t: T, expr: T < w0shrink ? 'talk' : 'shock', talking: T < w0shrink - .1, ...POSE.beg, ...sh });
    A.man({ x: 4.7, y: .05, z: -5.7, yaw: -.5, t: T, expr: 'angry', ...POSE.cross });
    FR([4.0, .05, -4.9], hh('woman'), 'MCU', PI + .55, k, { push: .12, fov: 36 });
    crowd(crowdTown, T, { stroll: 1, y: .05, avoid: [[4.1, -5.2, 1.6]], clear: 1.8 });
  }, { subject: 'woman' });
  // 1 "You see, the inches never come back. Hit zero, and you vanish."
  S(1, 2, 0, { w: 3 }, 'town', 'noon', ({ k, T }) => {
    const n = [Math.sin(.5) * .1, 0, Math.cos(.5) * .1]; F([-5.4 + n[0], 2.1, -34 + n[2]], 3.3, 2.2, .5, .04, k, { push: .18, fov: 34 });
    crowd(crowdTown, T, { stroll: 1, y: .05 });
  });
  const w1vanish = atT(1, 11) - .05;
  S(1, 2, { w: 7 }, 1, 'town', 'noon', ({ k, T }) => {
    const gone = T > w1vanish + .05;
    A.tiny({ x: -4.6, y: .052, z: -6.0, yaw: .4, t: T, expr: T < w1vanish ? 'worried' : 'shock', visible: !gone, ...POSE.bow, talking: T < w1vanish - .1, ...shrinkAt(T, w1vanish - .2, 1, .2, .25) });
    FR([-4.6, .052, -6.0], hh('tiny'), 'FULL', .4, k, { push: .1, low: .3, zoom: 1.8, fov: 40 });
    P(puff, ts, { center: [-4.6, .052, -6.0], size: .03, height: .025, scale: .012, t0: w1vanish, visible: T > w1vanish - .02 });
  }, { subject: 'tiny' });
  // 2 "So nobody says sorry. Ever."
  S(2, 3, 0, { w: 4 }, 'town', 'noon', ({ k, T }) => {
    A.man({ x: -4.6, y: .05, z: -11.2, yaw: PI / 2, t: T, expr: 'angry', ...POSE.cross, headYaw: -.2 });
    A.woman({ x: -3.8, y: .05, z: -11.2, yaw: -PI / 2, t: T, expr: 'angry', ...POSE.fists, lean: .1 });
    TWO([-4.6, .05, -11.2], hh('man'), [-3.8, .05, -11.2], hh('woman'), k, { push: .1, fov: 38, turn: .15, margin: 1.55 });
    crowd(crowdTown, T, { stroll: 1, y: .05, expr: 'angry', avoid: [[-4.2, -11.2, 1.6]], clear: 1.8 });
  });
  S(2, 3, { w: 4 }, 1, 'town', 'noon', ({ k, T }) => {
    const step = clamp((T - (atT(2, 4) + .05)) / .15);
    use(ts, dog.root); dog.apply({ x: .35, y: .01, z: -14, yaw: -PI / 2, t: T, bark: step > 0, wag: 0 });
    A.man({ x: -.35, y: .01, z: -13.9, yaw: PI / 2, t: T, expr: 'smirk', legR: -.6 * step, ...POSE.shrug, headYaw: .3 });
    TWO([-.35, .01, -13.9], hh('man'), [.35, .01, -14], .75, k, { push: .12, fov: 40, low: .1 });
  });
  // 3 "Mayor Grubb has never said sorry. He's the tallest, rudest man in town."
  S(3, 4, 0, { w: 3 }, 'town', 'noon', ({ k, T }) => {
    A.mayor({ x: 0, y: .01, z: -17 + k * .6, yaw: 0, walk: .8, t: T, expr: 'smirk', headPitch: .12 });
    FR([0, .01, -17 + k * .6], hh('mayor'), 'FULL', 0, k, { push: .12, low: .9, zoom: 1.05, fov: 46 });
    crowd(crowdTown, T, { stroll: 1, y: .05, expr: 'shock', avoid: [[0, -16.5, 1.4]] });
  }, { subject: 'mayor' });
  S(3, 4, { w: 6 }, 1, 'town', 'noon', ({ k, T }) => {
    const sh = clamp((T - (atT(3, 8) - .1)) / .25);
    A.mayor({ x: .2, y: .01, z: -16 + k * .5, yaw: .2, walk: .5, t: T, expr: 'smirk', ...POSE.push });
    A.man({ x: .9 + sh * .3, y: .01, z: -15.1 + sh * .2, yaw: PI + .4, t: T, expr: 'shock', lie: sh * .55, tilt: -sh * .2 });
    FR([.4, .01, -15.6], hh('mayor'), 'MS', .55, k, { push: .1, fov: 38 });
    crowd(crowdTown, T, { stroll: 1, y: .05, expr: 'shock', avoid: [[.4, -15.6, 1.4]] });
  }, { subject: 'mayor' });
  // 4 "Mr. Pike said sorry to his wife for forty years. She carries him in her purse."
  const pikeYaw = -PI / 2 + .3;
  S(4, 5, 0, { w: 5 }, 'town', 'noon', ({ k, T }) => {
    A.mrsPike({ x: 4.4, y: .05, z: -13, yaw: pikeYaw, t: T, expr: 'smile', armR: [-1.35, -.15], headPitch: .25 });
    const hand = cast.mrsPike.anchor('handR');
    A.pike({ x: hand.x, y: hand.y + .02, z: hand.z, yaw: pikeYaw + PI - .6, t: T, expr: 'talk', talking: X.spk(T), ...POSE.bow });
    FR([4.4, .05, -13], hh('mrsPike'), 'MCU', pikeYaw + .55, k, { push: .14, side: .12, fov: 36, dy: -.06 });
  }, { subject: 'mrsPike' });
  S(4, 5, { w: 10 }, 1, 'town', 'noon', ({ k, T }) => {
    A.mrsPike({ x: 4.4, y: .05, z: -13, yaw: pikeYaw, t: T, expr: 'happy', armR: [-.35, .25] });
    const hand = cast.mrsPike.anchor('handR'); use(ts, pikePurse.group); pikePurse.group.position.set(hand.x, hand.y - .24, hand.z); pikePurse.group.rotation.y = pikeYaw + PI / 2;
    const pp = pikePurse.group.position;
    A.pike({ x: pp.x, y: pp.y + .025, z: pp.z, yaw: pikeYaw + .3, t: T, expr: 'smile', armR: [-2.8 + Math.sin(T * 9) * .3, .5] });
    F([pp.x, pp.y + .12, pp.z], .34, .4, pikeYaw + .3, .7, k, { push: .16, fov: 34 });
  }, { subject: 'pike' });
  // 5 "And burglars? They say sorry seventy times and walk in under the door."
  const w5say = atT(5, 3), w5walk = atT(5, 8);
  S(5, 6, 0, { w: 3 }, 'town', 'noon', ({ k, T }) => {
    const sc = lerp(1, 2 / 70, ease((T - w5say) / (w5walk - w5say - .1)));
    A.burglar({ x: -7.35, y: .121, z: -12.25, yaw: -PI / 2 + .35, t: T, expr: 'smirk', talking: X.spk(T), scale: sc, ...(T > w5say ? POSE.bow : {}) });
    FR([-7.6, .121, -12.2], hh('burglar'), 'FULL', -PI / 2 + 1.25, k, { push: .08, zoom: 1.3, fov: 40, dy: -.1 });
  }, { subject: 'burglar' });
  S(5, 6, { w: 8 }, 1, 'town', 'noon', ({ k, T }) => {
    const x = lerp(-7.45, -8.3, ease(k));
    A.burglar({ x, y: .121, z: -12.15, yaw: -PI / 2, walk: 1, t: T, expr: 'smirk', scale: 2 / 70 });
    FR([x, .121, -12.15], hh('burglar', 2 / 70), 'WIDE', -PI / 2 + 1.3, k, { push: .1, fov: 40, zoom: 1.4 });
  }, { subject: 'burglar' });

  // ================= ACT B: me, Milo =================
  // 6 "But me? I used to say sorry for everything."
  S(6, 7, 0, { w: 2 }, 'town', 'noon', ({ k, T }) => {
    A.me({ x: -4.6, y: .052, z: -6.6, yaw: .25, t: T, expr: 'smile', headPitch: -.1, ...POSE.wave, armR: [-2.7 + Math.sin(T * 8) * .3, .4] });
    FR([-4.6, .052, -6.6], ME, 'MCU', .25, k, { push: .2, low: .35, fov: 38 });
    crowd(crowdTown, T, { stroll: 1, y: .05 });
  }, { subject: 'me' });
  S(6, 7, { w: 2 }, 1, 'town', 'noon', ({ k, T }) => {
    A.me({ x: -4.62, y: .052, z: -6.62, yaw: .9, t: T, expr: 'worried', ...POSE.bow, talking: X.spk(T) });
    FR([-4.62, .052, -6.62], ME, 'FULL', .7, k, { push: .12, low: .2, zoom: 1.6, side: -.15, fov: 40 });
  }, { subject: 'me' });
  // 7 "Sorry to doors. Sorry to the rain. I once said sorry to a sandwich."
  S(7, 8, 0, { w: 3 }, 'home', null, ({ k, T }) => {
    const bump = Math.max(0, Math.sin(clamp(k * 2) * PI)) * .3;
    A.me({ x: -4.25, y: 0, z: 1.0, yaw: -PI / 2, t: T, expr: 'worried', ...POSE.bow, lean: .55 - bump, talking: X.spk(T) });
    FR([-4.25, 0, 1.0], ME, 'FULL', -PI / 2 + 1.2, k, { push: .14, low: .2, zoom: 2.0, fov: 40 });
  }, { subject: 'me' });
  S(7, 8, { w: 3 }, { w: 7 }, 'town', 'morning', ({ k, T }) => {
    A.me({ x: 4.5, y: .052, z: -9.9, yaw: -.6, t: T, expr: 'worried', ...POSE.bow, headPitch: -.6, talking: X.spk(T) });
    FR([4.5, .052, -9.9], ME, 'FULL', -.6, k, { push: .1, low: .3, zoom: 1.5, fov: 40 });
    P(rain, ts, { center: [4.5, .05, -9.9], size: .3, height: .25, scale: .05 });
  }, { subject: 'me', grade: { sat: .8, tint: [.92, .98, 1.08] } });
  S(7, 8, { w: 7 }, 1, 'home', null, ({ k, T }) => {
    A.me({ x: 2.24, y: 1.06, z: 1.12, yaw: 2.11, t: T, expr: 'worried', ...POSE.bow, talking: X.spk(T) });
    TWO([2.24, 1.06, 1.12], ME, [2.4, 1.06, 1.0], .07, k, { push: .14, fov: 38, flip: 1, turn: -.35 });
  }, { subject: 'me' });
  // 8 "Forty-seven sorries later, I'm three inches tall. Three more, and I'm gone."
  S(8, 9, { w: 3 }, { w: 7 }, 'town', 'noon', ({ k, T }) => {
    A.me({ x: -4.4, y: .052, z: -6.02, yaw: .6, t: T, expr: 'smile', headYaw: -.6, ...POSE.point, armR: [-1.4, .9] });
    TWO([-4.4, .052, -6.02], ME, [-4.25, .052, -6.15], 6 * INCH, k, { push: .14, low: .15, fov: 38, turn: .2 });
  }, { subject: 'me' });
  S(8, 9, { w: 7 }, 1, 'town', 'noon', ({ k, T }) => {
    A.me({ x: -4.6, y: .052, z: -6.6, yaw: .2, t: T, expr: k > .45 ? 'scared' : 'worried', noBlink: 1 });
    FR([-4.6, .052, -6.6], ME, 'CU', .2, k, { push: .22, low: .15, fov: 34 });
  }, { subject: 'me' });
  // 9 "Kids call me Pocket. My big brother started it. I ride to school in his shirt pocket."
  S(9, 10, 0, { w: 2 }, 'school', null, ({ k, T }) => {
    A.k1({ x: -.9, z: 2.0, yaw: .3, t: T, expr: 'laugh', ...POSE.point, armR: [-1.6, .25] });
    A.k2({ x: .1, z: 2.5, yaw: 0, t: T, expr: 'laugh', armL: [-.9, -.3], armR: [-.9, -.3], lean: .15 });
    A.k3({ x: 1.1, z: 2.1, yaw: -.4, t: T, expr: 'laugh', ...POSE.point, armR: [-1.6, -.15] });
    F([.1, .85, 2.2], 2.8, 2.4, .05, .05, k, { push: .14, fov: 40 });
    crowd(crowdSchool, T, { expr: 'laugh', mode: 'point', look: [0, 6] });
  });
  const miloWalk = (T, z0, z1, k, o = {}) => ({ x: 0, z: lerp(z0, z1, k), yaw: PI, walk: 1, t: T, phase: T * 6.4, expr: 'neutral', ...o });
  const inPocket = (T, o = {}) => { const p = cast.milo.anchor('pocket'); return { x: p.x, y: p.y - ME * .55, z: p.z - .02, yaw: cast.milo.root.rotation.y, t: T, idle: 0, ...o }; };
  S(9, 10, { w: 4 }, { w: 9 }, 'school', null, ({ k, T }) => {
    A.milo(miloWalk(T, 6, 4.5, k, { expr: 'smirk' }));
    A.me(inPocket(T, { expr: 'smile' }));
    FR([0, 0, lerp(6, 4.5, k)], MILO, 'MS', PI + .35, k, { push: .1, low: .25, fov: 40 });
    crowd(crowdSchool, T, { expr: 'smile' });
  }, { subject: 'milo' });
  S(9, 10, { w: 9 }, 1, 'school', null, ({ k, T }) => {
    A.milo(miloWalk(T, 4.5, 3.2, k, { expr: 'neutral' }));
    A.me(inPocket(T, { expr: 'happy', armL: [-1.2, .2], armR: [-1.2, .2] }));
    const p = cast.milo.anchor('pocket'); F([p.x, p.y, p.z], .3, .3, PI + .25, .05, k, { push: .14, fov: 34 });
  }, { subject: 'me' });
  // 10 "Milo is seventeen and seven feet tall."
  S(10, 11, 0, 1, 'school', null, ({ k, T }) => {
    const z = lerp(-2.4, -5.2, k); const duck = clamp(1 - Math.abs(z + 4) / 1.0);
    A.milo({ x: 0, z, yaw: PI, walk: 1, t: T, phase: T * 6.4, lean: duck * .45, headPitch: duck * .3, expr: 'neutral' });
    FR([0, 0, -4.6], MILO, 'FULL', PI, k, { push: .1, low: .9, zoom: 1.15, fov: 48 });
  }, { subject: 'milo' });
  // 11 "And Milo has never said sorry. Not once."
  S(11, 12, 0, { w: 6 }, 'school', null, ({ k, T }) => {
    const bump = clamp((T - (atT(11, 2) + .1)) / .2);
    A.milo({ x: .3, z: lerp(1.4, .6, k), yaw: PI, walk: 1, t: T, phase: T * 6.4, expr: 'neutral' });
    A.k3({ x: -.3 - bump * .25, z: -.15, yaw: 0, t: T, expr: bump > .3 ? 'shock' : 'neutral', lie: bump * .9 });
    FR([0, 0, .4], MILO, 'FULL', PI - .8, k, { push: .1, zoom: 1.25, fov: 40 });
  });
  S(11, 12, { w: 6 }, 1, 'school', null, ({ k, T }) => {
    A.milo({ x: .3, z: .4, yaw: PI + .5, t: T, expr: 'smirk', headYaw: -.3 });
    FR([.3, 0, .4], MILO, 'CU', PI + .2, k, { push: .14, low: .3, fov: 34 });
  }, { subject: 'milo' });
  // 12 "Not when he sat on me at the parade. Not when he ate my birthday cake. Twice. He says sorry is for small people."
  const parade = (T, o = {}) => { use(ts, SET.bunting); crowd(crowdParade, T, { y: .05, mode: 'cheer', wave: .6, ...o }); crowd(crowdBand, T, { stroll: 1, loop: 18, speed: 1.0, y: .01, mode: 'walk', ...(o.band || {}) }); P(confetti, ts, { center: [-1, 0, -21], size: 9, height: 5, scale: 1.2 }); };
  const miloCurb = (T, o = {}) => ({ x: -3.8, y: -.28, z: -22, yaw: PI / 2, sit: 1, t: T, ...o });
  S(12, 13, 0, { w: 9 }, 'town', 'gold', ({ k, T }) => {
    A.milo(miloCurb(T, { expr: 'happy', armL: [-.4, .3], armR: [-2.6 + Math.sin(T * 8) * .3, .4] }));
    const kick = Math.sin(T * 14) * .5;
    A.me({ x: -3.62, y: .15, z: -21.95, yaw: PI / 2, lie: 1, t: T, legL: kick, legR: -kick, expr: 'shock' });
    F([-3.55, .55, -22], 1.6, 1.5, PI / 2 + .35, .08, k, { push: .1, fov: 40 });
    parade(T, { avoid: [[-3.8, -22, 1.2]] });
  });
  S(12, 13, { w: 9 }, { w: 16 }, 'home', null, ({ k, T }) => {
    const tw = atT(12, 16) - .05, second = T > tw;
    cake2.group.visible = second; SET.homeCake.group.visible = !second;
    A.milo({ x: 1.45, z: 2.15, yaw: PI, t: T, expr: 'grin', armR: [-1.6 + Math.sin(T * 10) * .2, -.1], armL: [-1.2, .1], lean: .25 });
    A.me({ x: 2.25, y: 1.06, z: 1.25, yaw: -1.9, t: T, expr: second ? 'angry' : 'shock', ...(second ? POSE.facepalm : POSE.head) });
    F([1.85, 1.4, 1.65], 1.1, 1.5, PI + .45, .12, k, { push: .12, fov: 36 });
  });
  S(12, 13, { w: 17 }, 1, 'home', null, ({ k, T }) => {
    A.milo({ x: 1.45, z: 2.15, yaw: PI - .3, t: T, expr: 'smirk', talking: X.spk(T), ...POSE.cross });
    FR([1.45, 0, 2.15], MILO, 'MCU', PI - .3, k, { push: .14, fov: 34, side: -.08 });
  }, { subject: 'milo' });
  // 13 "Being tiny is good for one thing."
  S(13, 14, 0, 1, 'town', 'noon', ({ k, T }) => {
    A.me({ x: -7.7, y: .121, z: -11.85, yaw: PI / 2 - .4, t: T, expr: k > .4 ? 'grin' : 'smirk', ...POSE.point, armR: [-2.6, .3] });
    FR([-7.7, .121, -11.85], ME, 'MS', PI / 2 - .2, k, { push: .2, low: .45, fov: 36 });
  }, { subject: 'me' });
  // 14 "I crawl through keyholes when people get locked out. One coin a door."
  const KH = new THREE.Vector3(); const kh = () => { SET.vd.keyhole.getWorldPosition(KH); return KH; };
  S(14, 15, 0, { w: 8 }, 'lobby', null, ({ k, T }) => {
    const h = kh(); const z = lerp(h.z + ME * 1.4, h.z + ME * .25, ease(k));
    A.me({ x: h.x, z, yaw: PI, t: T, ...crawl(T), y: h.y - .012 + ME * .2 });
    F([h.x, h.y, h.z + .04], .3, .36, -.6, .12, k, { push: .14, fov: 36 });
  }, { subject: 'me' });
  S(14, 15, { w: 8 }, 1, 'town', 'noon', ({ k, T }) => {
    const sag = .3 + Math.sin(T * 5) * .05;
    A.me({ x: -7.7, y: .121, z: -11.85, yaw: PI / 2 + .3, t: T, expr: 'grin', armL: [-2.95, -.15], armR: [-2.95, -.15], legL: .1, legR: -.1, lean: -.05, sy: 1 - sag * .1 });
    SET.townCoin.position.set(-7.7, .121 + ME * 1.12, -11.85); SET.townCoin.rotation.set(PI / 2 - .25, 0, .2);
    FR([-7.7, .121, -11.85], ME * 1.45, 'FULL', PI / 2 + .3, k, { push: .14, low: .3, fov: 38 });
  }, { subject: 'me' });

  // ================= ACT C: the vault =================
  // 15 "Until one Saturday, Milo got locked in the bank vault."
  S(15, 16, 0, { w: 3 }, 'town', 'gold', ({ k, T }) => {
    F([14.5, 5, -66], 14, 11, -PI / 2 + .25, .12, k, { push: .14, fov: 42 });
  });
  S(15, 16, { w: 3 }, 1, 'lobby', null, ({ k, T }) => {
    const sw = clamp((T - (atT(15, 9) - .2)) / .25);
    F([0, 1.6, -5.6], 4.2, 4.4, 0, .04, k, { push: .1, shake: sw > 0 && sw < 1 ? 2.5 : 0, fov: 40 });
    SET.vd.wheel.rotation.z = sw * 2;
  });
  // 16 "The door slammed, and the time lock wouldn't open until Monday."
  S(16, 17, 0, { w: 4 }, 'lobby', null, ({ k, T }) => {
    SET.vd.wheel.rotation.z = 2 + eout(k) * 3;
    F([0, 1.6, -5.4], 1.6, 1.6, .3, .1, k, { push: .14, shake: k < .3 ? 2 : 0, fov: 36 });
  });
  S(16, 17, { w: 4 }, 1, 'lobby', null, ({ k, T }) => { F([-.725, 2.3, -5.42], .7, .44, 0, 0, k, { push: .12, fov: 32 }); });
  // 17 "And the vault only had twenty minutes of air."
  S(17, 18, 0, 1, 'vault', null, ({ k, T }) => {
    A.milo({ x: .3, z: 2.2, yaw: .9, t: T, expr: 'scared', armL: [-2.4 + Math.abs(Math.sin(T * 9)) * .5, .1], armR: [-2.4 + Math.abs(Math.sin(T * 9 + 1.5)) * .5, .1] });
    FR([.3, 0, 2.2], MILO, 'MS', 1.05, k, { push: .14, fov: 40, low: .15 });
  }, { subject: 'milo' });
  // 18 "The whole town ran to the bank. The only way in was a one-inch keyhole."
  S(18, 19, 0, { w: 3 }, 'town', 'gold', ({ k, T }) => {
    F([7, 1.2, -60], 10, 8, -1.2, .2, k, { push: .1, fov: 44 });
    crowd(crowdPlaza, T, { walkDir: 2.27, speed: 3.2, loop: 14, mode: 'walk', expr: 'shock' });
  });
  S(18, 19, { w: 7 }, 1, 'lobby', null, ({ k, T }) => { const h = kh(); F([h.x, h.y, h.z], .22, .26, .15, .05, k, { push: .35, fov: 32 }); });
  // 19 "We all yelled, Milo, just say sorry! He wouldn't. Not once."
  S(19, 20, 0, { w: 3 }, 'lobby', null, ({ k, T }) => {
    F([0, 1.8, -3.0], 8, 6, PI + .25, .18, k, { push: .1, fov: 44 });
    crowd(crowdLobby, T, { mode: 'yell', expr: 'yell', look: [0, -5.7] });
  });
  S(19, 20, { w: 7 }, 1, 'vault', null, ({ k, T }) => {
    A.milo({ x: -.2, z: 1.5, yaw: PI + .2, t: T, expr: 'determined', ...POSE.cross, headYaw: Math.sin(T * 7) * .3 * clamp(k * 3) });
    FR([-.2, 0, 1.5], MILO, 'MCU', PI + .2, k, { push: .14, fov: 36, low: .2 });
  }, { subject: 'milo', grade: { sat: .9 } });
  // 20 "Mayor Grubb wouldn't say one either. So the firemen did. Ten sorries. Forty. Seventy."
  S(20, 21, 0, { w: 6 }, 'lobby', null, ({ k, T }) => {
    A.mayor({ x: -2.6, z: -2.4, yaw: .4, t: T, expr: 'smirk', armL: [-.95, -.7], armR: [-.95, -.7], headYaw: .1, headPitch: .15 });
    FR([-2.6, 0, -2.4], hh('mayor'), 'MS', .45, k, { push: .14, low: .2, fov: 38 });
    crowd(crowdLobby, T, { look: [0, -5.7], avoid: [[-2.6, -2.4, 2.0]], clear: 2.2 });
  }, { subject: 'mayor' });
  const fireTimes = [atT(20, 10), atT(20, 12), atT(20, 13)];
  const fireScale = (T) => { const s = [1, 1 - 10 / 72, 1 - 40 / 72, 2 / 72]; let v = 1; fireTimes.forEach((t, i) => { const kk = eout(clamp((T - t + .05) / .3)); v = lerp(v, s[i + 1], kk); }); return v; };
  S(20, 21, { w: 10 }, 1, 'lobby', null, ({ k, T }) => {
    const sc = fireScale(T);
    A.fire1({ x: .55, z: -4.7, yaw: .35, t: T, expr: 'determined', talking: X.spk(T), scale: sc, ...POSE.beg });
    A.fire2({ x: 1.35, z: -4.65, yaw: -.15, t: T, expr: 'worried', talking: X.spk(T), scale: Math.min(1, sc * 1.05), ...POSE.beg });
    TWO([.55, 0, -4.7], hh('fire1', sc), [1.35, 0, -4.65], hh('fire2', Math.min(1, sc * 1.05)), k, { push: .1, fov: 40, low: .2, flip: 1, turn: .2 });
    crowd(crowdLobby, T, { look: [.9, -4.6], expr: 'shock', avoid: [[.95, -4.65, 1.8]], clear: 2 });
  }, { subject: 'fire1' });
  // 21 "They got stuck in the keyhole like corks."
  S(21, 22, 0, { w: 3 }, 'lobby', null, ({ k, T }) => {
    const h = kh(); const L = hh('fire1', 2 / 72), kick = Math.sin(T * 16) * .7;
    A.fire1({ x: h.x, y: h.y - .006, z: h.z + L * .55, yaw: PI, lie: -1, t: T, scale: 2 / 72, legL: kick, legR: -kick, expr: 'scared' });
    F([h.x, h.y, h.z + .03], .08, .1, .5, .15, k, { push: .14, fov: 34 });
  });
  // 22 "Fifteen minutes left. Everyone turned and looked at me."
  S(22, 23, 0, { w: 3 }, 'lobby', null, ({ k, T }) => {
    F([0, 1.6, -1.0], 5, 3.4, PI + .15, .1, k, { push: .14, fov: 40 });
    crowd(crowdLobby, T, { look: [0, -5.7], expr: 'shock' });
  });
  S(22, 23, { w: 3 }, 1, 'lobby', null, ({ k, T }) => {
    A.me({ x: .9, y: .004, z: -4.0, yaw: PI * .9, t: T, expr: 'worried', headPitch: -.6 });
    C([.95, .03, -3.86], [.85, 1.7, -4.7], [.95, .035, -3.88], [.85, 1.9, -4.7], k, 64);
    crowd(crowdRing, T, { expr: 'shock', clear: 0 });
  });
  // 23 "Two sorries would make me one inch. Three would make me nothing."
  S(23, 24, 0, { w: 7 }, 'lobby', null, ({ k, T }) => {
    A.me({ x: .9, y: .004, z: -4.0, yaw: .2, t: T, expr: 'worried', headPitch: -.2 });
    FR([.9, .004, -4.0], ME, 'MCU', .2, k, { push: .18, low: .2, fov: 36 });
  }, { subject: 'me' });
  S(23, 24, { w: 7 }, 1, 'lobby', null, ({ k, T }) => {
    A.me({ x: .9, y: .004, z: -4.0, yaw: .2, t: T, expr: 'scared', noBlink: 1 });
    FR([.9, .004, -4.0], ME, 'CU', .2, k, { push: .24, fov: 32 });
  }, { subject: 'me' });
  // 24 "So I said it. Sorry. Two inches. Sorry. One. And I crawled in."
  const sorry24 = [atT(24, 4), atT(24, 7)];
  const meScale24 = (T) => shrinkSteps(T, sorry24, 1, 1 / 3);
  Sx(24, 25, 0, { w: 7 }, 'lobby', null, ({ k, T }) => {
    A.me({ x: .9, y: .004, z: -4.0, yaw: .1, t: T, expr: T < sorry24[0] ? 'determined' : 'talk', talking: X.spk(T), ...meScale24(T) });
    FR([.9, .004, -4.0], ME, 'FULL', .1, k, { push: .14, low: .25, fov: 38, zoom: 1.2 });
  }, { subject: 'me' });
  Sx(24, 25, { w: 7 }, { w: 9 }, 'lobby', null, ({ k, T }) => {
    A.me({ x: .9, y: .004, z: -4.0, yaw: -.4, t: T, expr: 'determined', talking: X.spk(T), ...meScale24(T) });
    FR([.9, .004, -4.0], ME * .66, 'FULL', -.4, k, { push: .14, low: .3, fov: 38, zoom: 1.3 });
  }, { subject: 'me' });
  S(24, 25, { w: 9 }, 1, 'lobby', null, ({ k, T }) => {
    const h = kh(); const m = hh('me', 1 / 3); const z = lerp(h.z + m * 1.6, h.z + m * .1, ease(k));
    A.me({ x: h.x, z, yaw: PI, t: T, scale: 1 / 3, ...crawl(T), y: h.y - .009 + m * .2 });
    F([h.x, h.y, h.z + .02], .12, .14, -.5, .1, k, { push: .16, fov: 34 });
  }, { subject: 'me' });
  // 25 "Milo was on the floor, breathing fast. Ten minutes left."
  // Milo lies on his back along +x (feet at x=-1.1, head toward +x), face up.
  // (review round 3) Milo sits slumped on the vault floor, facing +x, so his face is upright on camera; name kept for the existing shots
  const miloLying = (T, o = {}) => { const sc = o.scale ?? 1; return { x: -.3, y: -.235 * sc, z: 1.55, yaw: PI / 2, sit: 1, lean: -.12, t: T, expr: 'worried', sy: 1 + Math.sin(T * 10) * .012, ...o }; };
  const faceShot = (k, o = {}) => { const f = cast.milo.anchor('face'); F([f.x, f.y - .03, f.z], .55, .6, PI / 2 + Math.max(-.45, Math.min(.45, o.yaw || 0)), Math.min(o.pitch ?? .05, .3), k, { push: .12, fov: 34, minY: .05, ...o }); };
  S(25, 26, 0, { w: 7 }, 'vault', null, ({ k, T }) => {
    A.milo(miloLying(T));
    vaultWide(k);
    P(dust, SET.vault, { center: [0, 0, 1], size: 3, height: 2.2, scale: .25, opacity: .4 });
  }, { subject: 'milo' });
  S(25, 26, { w: 7 }, 1, 'vault', null, ({ k, T }) => {
    const kh2 = SET.khIn; A.me({ x: kh2.x, y: kh2.y - .01, z: kh2.z - .02, yaw: PI, t: T, scale: 1 / 3, expr: 'determined', ...POSE.fists });
    F([kh2.x, kh2.y + .01, kh2.z - .02], .06, .08, PI + .35, .05, k, { push: .16, fov: 34 });
  }, { subject: 'me' });
  // the hero stands on Milo's chest, facing his feet (camera from the feet side sees the hero with Milo's face behind)
  const vaultWide = (k, o = {}) => F([-.05, .75, 1.55], 1.5, 1.7, PI / 2 + (o.yaw ?? .55), .2, k, { push: .14, fov: 40, ...o });
  const thigh = () => { const L = cast.milo.legs.L; L.updateMatrixWorld(true); return L.localToWorld(new THREE.Vector3(0, -cast.milo.U * 1.25, 0)); };
  const onChest = (T, o = {}) => { const p = thigh(), HS = cast.milo.body.scale.x; return { x: p.x, y: p.y + cast.milo.U * .48 * HS, z: p.z, yaw: PI / 2 + .25, t: T, scale: 1 / 3, ...o }; };  // on Milo's knee, facing the camera
  // hero in the foreground on Milo's knee, Milo's upright face behind him
  const chestShot = (k, o = {}) => { const p = cast.me.anchor('head'), f = cast.milo.anchor('face'); const y = PI / 2 + (o.yaw ?? .25) * .6, d = (o.w || .05) * 5;
    const look = [lerp(p.x, f.x, .1), lerp(p.y - .02, f.y, .1), lerp(p.z, f.z, .1)]; const e = ease(k) * (o.push ?? .18);
    C([p.x + Math.sin(y) * d * (1 - e), p.y - .004, p.z + Math.cos(y) * d * (1 - e)], look, [p.x + Math.sin(y) * d * (1 - e), p.y - .004, p.z + Math.cos(y) * d * (1 - e)], look, 0, 58); };
  // 26 "Say it, I begged. He shook his head."
  S(26, 27, 0, { w: 4 }, 'vault', null, ({ k, T }) => {
    A.milo(miloLying(T)); A.me(onChest(T, { expr: 'beg', ...POSE.beg, talking: X.spk(T), headYaw: .5 }));
    chestShot(k);
  }, { subject: 'me' });
  S(26, 27, { w: 4 }, 1, 'vault', null, ({ k, T }) => {
    A.milo(miloLying(T, { expr: 'sad', headYaw: Math.sin(T * 6) * .35 })); faceShot(k);
  });
  // 27 "Why would my brother rather run out of air than say one word?"  (hold)
  S(27, 28, 0, { w: 5 }, 'vault', null, ({ k, T }) => {
    A.milo(miloLying(T, { expr: 'sad' })); A.me(onChest(T, { expr: 'sad', headPitch: -.2 }));
    chestShot(k, { w: .045, yaw: .55, push: .22 });
  }, { subject: 'me' });
  // 28 "He said, If I shrink, whose pocket do you ride in?"
  S(28, 29, 0, 1, 'vault', null, ({ k, T }) => {
    A.milo(miloLying(T, { expr: 'smile', talking: X.spk(T), talkExpr: 'talk' })); faceShot(k, { yaw: .2 });
  });

  // ================= ACT D: the twist =================
  // 29 "That's when I realized. He stayed big on purpose. For me."
  const w29stayed = atT(29, 5);
  S(29, 30, 0, { w: 4 }, 'vault', null, ({ k, T }) => {
    A.milo(miloLying(T, { expr: 'smile' })); A.me(onChest(T, { expr: 'gasp', noBlink: 1 }));
    chestShot(k, { w: .035, yaw: .45, push: .22 });
  }, { subject: 'me' });
  Sx(29, 30, { w: 4 }, 1, 'vault', null, ({ k, T }) => {
    A.milo(miloLying(T, { expr: 'smile', noBlink: 1 })); A.me(onChest(T, { expr: 'cry', noBlink: 1, yaw: PI / 2 }));
    const f = cast.milo.anchor('face'); key(SET.vaultKey, f.x - .4, f.y + .9, f.z + .3, .9);
    faceShot(k, { push: .26, yaw: .1, pitch: 1.0 });
  }, { flash: [w29stayed, .12], grade: { sat: 1.0, tint: [1.08, 1.0, .9] } });
  // 30 "Sorry is for small people. Small people need someone big." (flashback)
  S(30, 31, 0, { w: 5 }, 'school', null, ({ k, T }) => {
    A.milo({ x: 0, z: 1.0, yaw: PI + .3, t: T, expr: 'angry', ...POSE.cross });
    A.me(inPocket(T, { expr: 'smile' }));
    A.k1({ x: -.9, z: -.6, yaw: .3, t: T, expr: 'scared', lean: -.15 }); A.k3({ x: .7, z: -.8, yaw: -.3, t: T, expr: 'scared', lean: -.15 });
    FR([0, 0, 1.0], MILO, 'MS', PI + .7, k, { push: .12, low: .4, fov: 40 });
  }, { grade: FLASHBACK, subject: 'milo' });
  S(30, 31, { w: 5 }, 1, 'town', 'gold', ({ k, T }) => {
    A.milo({ x: -4.4, y: .05, z: -18, yaw: PI / 2, t: T, expr: 'happy', armR: [-2.95, .05], headPitch: -.35 });
    const h = cast.milo.anchor('handR'); A.me({ x: h.x, y: h.y + .03, z: h.z, yaw: PI / 2, t: T, expr: 'laugh', ...POSE.cheer });
    FR([-4.4, .05, -18], MILO * 1.05, 'MS', PI / 2 + .4, k, { push: .1, fov: 42, low: .5, dy: .05 });
    parade(T, { avoid: [[-4.4, -18, 1.4]] });
  }, { grade: FLASHBACK });
  // 31 "At the parade, he wasn't sitting on me. He was hiding me."
  S(31, 32, 0, { w: 8 }, 'town', 'gold', ({ k, T }) => {
    A.milo(miloCurb(T, { expr: 'determined', armL: [-.6, -.2], armR: [-1.0, -.4], lean: .15 }));
    C([-3.3, .1, -20.6], [-1.2, .35, -22.4], [-3.3, .1, -20.75], [-1.2, .35, -22.4], k, 50);
    parade(T, { band: { clear: .6 } });
  }, { grade: FLASHBACK });
  S(31, 32, { w: 8 }, 1, 'town', 'gold', ({ k, T }) => {
    A.milo(miloCurb(T, { expr: 'determined', armL: [-.9, -.1], armR: [-1.2, .35], lean: .2 }));
    A.me({ x: -3.6, y: .14, z: -21.55, yaw: PI / 2 - .3, t: T, expr: 'smile', headPitch: -.4 });
    FR([-3.6, .14, -21.55], ME, 'FULL', PI / 2 + .1, k, { push: .14, low: .2, zoom: 3.0, fov: 44 });
    parade(T, { band: { clear: .6 } });
  }, { grade: FLASHBACK, subject: 'me' });
  // 32 "And that's why he named me Pocket. So everyone knew I was his."
  S(32, 33, 0, { w: 7 }, 'school', null, ({ k, T }) => {
    A.milo({ x: 0, z: 1.6, yaw: PI, t: T, expr: 'angry', ...POSE.point, armR: [-1.6, .1] });
    A.me(inPocket(T, { expr: 'smile' }));
    A.k1({ x: -.8, z: -.4, yaw: 0, t: T, expr: 'scared', lean: -.2 }); A.k2({ x: .1, z: -.7, yaw: 0, t: T, expr: 'scared' }); A.k3({ x: .9, z: -.4, yaw: -.2, t: T, expr: 'scared', walk: .5 });
    C([1.7, 1.45, 3.2], [-.3, .8, -.5], [1.65, 1.4, 3.0], [-.3, .8, -.5], k, 44);
  }, { grade: FLASHBACK });
  S(32, 33, { w: 7 }, 1, 'school', null, ({ k, T }) => {
    A.milo({ x: 0, z: 1.6, yaw: PI, t: T, expr: 'smile', armL: [-.25, .1] });
    A.me(inPocket(T, { expr: 'happy' }));
    const p = cast.milo.anchor('pocket'); F([p.x, p.y + .05, p.z], .45, .5, PI + .2, .1, k, { push: .14, fov: 34 });
  }, { grade: FLASHBACK, subject: 'me' });

  // ================= ACT E: the climax =================
  // 33 "Five minutes of air. I said, No air, no pocket. I'll carry you."
  S(33, 34, 0, { w: 4 }, 'vault', null, ({ k, T }) => {
    A.milo(miloLying(T, { expr: 'worried' })); A.me(onChest(T, { expr: 'determined' }));
    vaultWide(k, { shake: .3, yaw: .35 });
  });
  S(33, 34, { w: 4 }, { w: 10 }, 'vault', null, ({ k, T }) => {
    A.milo(miloLying(T, { expr: 'worried' })); A.me(onChest(T, { expr: 'determined', talking: X.spk(T), ...POSE.point, armR: [-1.7, .1], yaw: PI / 2 }));
    const p = cast.me.anchor('head'); F([p.x, p.y - .008, p.z], .045, .05, PI / 2 + .3, .05, k, { push: .2, fov: 32 });
  }, { subject: 'me' });
  // 34 "So he said it. Seventeen years of sorry. Sorry for the cake. Both times. Sorry to the sandwich."
  const miloScale = (T) => { // 84 in -> 1 in over beats 34-37
    const a = atT(34, 0), b = atT(36, 0), c = atT(37, 0);
    if (T < a) return 1; if (T < b) return lerp(1, .86, (T - a) / (b - a));
    if (T < c) { const pts = [[atT(36, 0), .86], [atT(36, 2), 48 / 84], [atT(36, 4), 12 / 84], [c - .35, 12 / 84], [c, 1 / 84]]; for (let i = 1; i < pts.length; i++) if (T < pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], eout((T - pts[i - 1][0]) / Math.max(.1, pts[i][0] - pts[i - 1][0]))); }
    return 1 / 84; };
  const shrinkMilo = (T, o = {}) => miloLying(T, { ...o, scale: miloScale(T) });
  S(34, 35, 0, { w: 4 }, 'vault', null, ({ k, T }) => { A.milo(shrinkMilo(T, { expr: 'cry', talking: X.spk(T) })); faceShot(k); });
  S(34, 35, { w: 8 }, { w: 14 }, 'vault', null, ({ k, T }) => {
    A.milo(shrinkMilo(T, { expr: 'laugh', talking: X.spk(T) })); A.me(onChest(T, { expr: 'cry' }));
    vaultWide(k, { yaw: .8 });
  });
  S(34, 35, { w: 14 }, 1, 'vault', null, ({ k, T }) => {
    A.milo(shrinkMilo(T, { expr: 'cry' })); A.me(onChest(T, { expr: 'laugh' }));
    chestShot(k, { w: .045, yaw: .6 });
  }, { subject: 'me' });
  // 35 "Sorry. Sorry. Sorry. Eighty-three times." (fast cuts)
  for (const [w0, w1, yo, pitch] of [[0, 1, -.4, 1.1], [1, 2, .5, .8], [2, 3, 0, 1.3]]) {
    S(35, 36, w0 === 0 ? 0 : { w: w0 }, { w: w1 }, 'vault', null, ({ k, T }) => { A.milo(shrinkMilo(T, { expr: 'cry', talking: X.spk(T) })); faceShot(k, { yaw: yo, pitch, push: .2, shake: .4 }); });
  }
  S(35, 36, { w: 3 }, 1, 'vault', null, ({ k, T }) => {
    A.milo(shrinkMilo(T, { expr: 'cry' })); vaultWide(k, { yaw: .2, push: .2 });
    P(sparkle, SET.vault, { center: [-.2, 0, 1], size: 2, height: .6, scale: .3 });
  });
  // 36 "Seven feet. Four feet. One foot. Two minutes of air."
  const meFloor = (T, o = {}) => ({ x: .5, y: .003, z: 1.66, yaw: PI, t: T, scale: 1 / 3, expr: 'gasp', ...o });
  const miloFloor = (T, o = {}) => ({ x: .5, y: .003, z: 1.6, yaw: 0, t: T, scale: miloScale(T), expr: 'worried', ...o });
  [[0, 2, .9], [2, 4, -.7], [4, 6, .5], [6, 99, -.2]].forEach(([w0, w1, cy], i) => {
    Sx(36, 37, w0 === 0 ? 0 : { w: w0 }, w1 === 99 ? 1 : { w: w1 }, 'vault', null, ({ k, T }) => {
      const sc = miloScale(T); A.milo(miloFloor(T, { expr: i < 3 ? 'shock' : 'worried' })); A.me(meFloor(T));
      const h = Math.max(hh('milo', sc), hh('me', 1 / 3));
      TWO([.5, .003, 1.6], hh('milo', sc), [.5, .003, 1.66], hh('me', 1 / 3), k, { push: .14, low: .25, fov: 40, turn: cy * .5, flip: i % 2 });
      P(sparkle, SET.vault, { center: [.5, 0, 1.6], size: h * 1.4, height: h, scale: h * .04 });
    }, { subject: 'milo' });
  });
  // 37 "One inch. My size. Too weak to crawl."
  S(37, 38, 0, { w: 4 }, 'vault', null, ({ k, T }) => {
    A.milo(miloFloor(T, { x: .47, z: 1.57, yaw: PI / 2 - .5, expr: 'smile' })); A.me(meFloor(T, { x: .5, z: 1.605, yaw: PI / 2 + .6, expr: 'cry' }));
    TWO([.47, .003, 1.57], hh('milo', 1 / 84), [.5, .003, 1.605], hh('me', 1 / 3), k, { push: .14, fov: 34, margin: 1.7, flip: 1 });
  }, { subject: 'me' });
  S(37, 38, { w: 4 }, 1, 'vault', null, ({ k, T }) => {
    const col = ease(k * 1.6);
    A.milo(miloFloor(T, { x: .47, z: 1.57, yaw: PI / 2 - .5, expr: 'closed', lie: col * .95 })); A.me(meFloor(T, { x: .5, z: 1.605, yaw: PI / 2 + .6, expr: 'scared', ...POSE.beg }));
    TWO([.47, .003, 1.57], hh('milo', 1 / 84), [.5, .003, 1.605], hh('me', 1 / 3), k, { push: .14, fov: 36, high: .2, margin: 1.7, flip: 1 });
  });
  // 38 "So I carried him out on my back. His breath was warm on my neck."
  const onBack = (T, yaw, o = {}) => { const b = cast.me.anchor('back'), H = hh('milo', 1 / 84); return { x: b.x - Math.sin(yaw) * H * .05, y: b.y - H * .62, z: b.z - Math.cos(yaw) * H * .05, yaw, lean: .55, t: T, scale: 1 / 84, expr: 'closed', armL: [-1.7, -.5], armR: [-1.7, -.5], legL: -.9, legR: -.9, ...o }; };
  const piggy = (T, me, o = {}) => { A.me({ ...me, ...POSE.carry, ...o }); A.milo(onBack(T, me.yaw)); };
  Sx(38, 39, 0, { w: 8 }, 'vault', null, ({ k, T }) => {
    piggy(T, meFloor(T, { expr: 'determined', yaw: .1, z: 1.7 + k * .03, walk: .6, phase: T * 8 }));
    FR([.5, .003, 1.71], hh('me', 1 / 3), 'FULL', .7, k, { push: .14, low: .3, fov: 38, zoom: 1.3 });
  }, { subject: 'me' });
  Sx(38, 39, { w: 8 }, { w: 11 }, 'lock', null, ({ k, T }) => {
    const z = lerp(-.03, -.07, k);
    piggy(T, { x: 0, y: .002, z, yaw: PI, t: T, scale: 1 / 3, expr: 'cry', walk: .7, phase: T * 7 });
    const p = cast.me.anchor('head'); SET.lockCam.position.set(p.x, p.y + .006, p.z - .02);
    F([p.x, p.y - .002, p.z], .02, .024, PI + .35, .05, k, { push: .12, fov: 40 });
  }, { subject: 'me' });

  // ================= ending =================
  // 39 "Now Mom carries us both in her purse. Like Mr. Pike."
  const momAt = (T, o = {}) => ({ x: -1.4, y: .01, z: -16, yaw: .3, t: T, expr: 'happy', armR: [-.55, .25], ...o });
  S(39, 40, 0, { w: 8 }, 'town', 'gold', ({ k, T }) => {
    A.mom(momAt(T, { z: -16 + k * 1.2, walk: 1, phase: T * 6.5 }));
    const h = cast.mom.anchor('handR'); use(ts, momPurse.group); momPurse.group.position.set(h.x, h.y - .24, h.z + .02); momPurse.group.rotation.y = .3;
    FR([-1.4, .01, -16 + k * 1.2], hh('mom'), 'FULL', .3, k, { push: .1, fov: 42, low: .25, zoom: 1.4 });
    parade(T, { mode: 'cheer', wave: .9, avoid: [[-1.4, -15.5, 1.5]], band: { visible: false } });
  }, { subject: 'mom' });
  Sx(39, 40, { w: 8 }, 1, 'purse', null, ({ k, T }) => {
    const y = SET.P.innerY;
    A.me({ x: -.04, y, z: .0, yaw: .2, t: T, scale: 1 / 3, expr: 'happy', ...POSE.wave }); A.milo({ x: -.015, y, z: .005, yaw: -.1, t: T, scale: 1 / 84, expr: 'grin' });
    A.pike({ x: .06, y, z: -.01, yaw: -.4, t: T, expr: 'smile', ...POSE.wave, armR: [-2.8 + Math.sin(T * 9) * .3, .5] });
    F([-.025, y + .015, .003], .1, .09, .15, 1.0, k, { push: .14, fov: 32 });
  });
  // 40 "Milo hasn't said sorry since. Not once."
  Sx(40, 41, 0, { w: 5 }, 'purse', null, ({ k, T }) => {
    const y = SET.P.innerY;
    A.me({ x: -.04, y, z: .0, yaw: .5, t: T, scale: 1 / 3, expr: 'smile', headYaw: .4 }); A.milo({ x: -.015, y, z: .005, yaw: -.2, t: T, scale: 1 / 84, expr: k > .5 ? 'smirk' : 'smile', ...POSE.cross });
    FR([-.015, y, .005], hh('milo', 1 / 84), 'MCU', -.1, k, { push: .2, fov: 32, low: .15 });
  }, { subject: 'milo' });
  // 41 "He's one inch tall. Still the biggest guy in town."
  S(41, 42, 0, { w: 4 }, 'town', 'gold', ({ k, T }) => {
    A.mom(momAt(T, { z: -14.8, armR: [-1.5, .1], expr: 'happy', headPitch: .4 }));
    const h = cast.mom.anchor('handR');
    A.milo({ x: h.x, y: h.y + .01, z: h.z + .01, yaw: .3, t: T, scale: 1 / 84, expr: 'grin', ...POSE.cheer }); A.me({ x: h.x + .02, y: h.y + .01, z: h.z, yaw: .1, t: T, scale: 1 / 3, expr: 'laugh', ...POSE.cheer });
    F([h.x, h.y + .03, h.z], .12, .14, .35, .3, k, { push: .16, fov: 36 });
    parade(T, { mode: 'cheer', wave: .95, band: { visible: false } });
  }, { subject: 'milo' });
  Sx(41, 42, { w: 4 }, 1, 'town', 'gold', ({ k, T }) => {
    A.mom(momAt(T, { z: -14.8, armR: [-2.2, .1], expr: 'happy', headPitch: -.3 }));
    const h = cast.mom.anchor('handR');
    A.milo({ x: h.x, y: h.y + .01, z: h.z + .01, yaw: .3, t: T, scale: 1 / 84, expr: 'grin', ...POSE.cheer }); A.me({ x: h.x + .02, y: h.y + .01, z: h.z, yaw: .1, t: T, scale: 1 / 3, expr: 'laugh', ...POSE.wave });
    FR([h.x, h.y + .01, h.z + .01], hh('milo', 1 / 84), 'FULL', .3, k, { push: .14, low: .9, fov: 44, zoom: 1.8 });
    parade(T, { mode: 'cheer', wave: 1, band: { visible: false } });
  }, { subject: 'milo' });

  // ---------- extra cuts added for the 2:32 timeline (mean shot 1.1-1.5 s) ----------
  Sx(0, 1, { w: 9 }, 1, 'town', 'noon', ({ k, T }) => {
    const sh = shrinkAt(T, w0shrink, 1, .965);
    A.woman({ x: 4.0, y: .05, z: -4.9, yaw: PI + .3, t: T, expr: 'shock', ...POSE.head, ...sh }); A.man({ x: 4.7, y: .05, z: -5.7, yaw: -.5, t: T, expr: 'smirk', ...POSE.cross });
    FR([4.0, .05, -4.9], hh('woman'), 'FULL', PI + .5, k, { push: .14, low: .5, fov: 42 });
    crowd(crowdTown, T, { stroll: 1, y: .05, expr: 'shock', avoid: [[4.1, -5.2, 1.6]], clear: 1.8 });
  }, { subject: 'woman' });
  S(3, 4, { w: 3 }, { w: 6 }, 'town', 'noon', ({ k, T }) => {
    A.mayor({ x: 0, y: .01, z: -16.6, yaw: 0, t: T, expr: 'smirk', headPitch: .2, ...POSE.cross });
    FR([0, .01, -16.6], hh('mayor'), 'MCU', .15, k, { push: .16, low: .6, fov: 38 });
  }, { subject: 'mayor' });
  S(4, 5, { w: 5 }, { w: 10 }, 'town', 'noon', ({ k, T }) => {
    A.mrsPike({ x: 4.4, y: .05, z: -13, yaw: pikeYaw, t: T, expr: 'smile', armR: [-1.35, -.15], headPitch: .25 });
    const hand = cast.mrsPike.anchor('handR');
    A.pike({ x: hand.x, y: hand.y + .02, z: hand.z, yaw: pikeYaw + .9, t: T, expr: 'talk', talking: X.spk(T), ...POSE.bow });
    FR([hand.x, hand.y + .02, hand.z], hh('pike'), 'FULL', pikeYaw + .9, k, { push: .16, fov: 38, zoom: 1.2 });
  }, { subject: 'pike' });
  S(5, 6, { w: 3 }, { w: 8 }, 'town', 'noon', ({ k, T }) => {
    const sc = lerp(1, 2 / 70, ease((T - w5say) / (w5walk - w5say - .1)));
    A.burglar({ x: -7.35, y: .121, z: -12.25, yaw: -PI / 2 + .9, t: T, expr: 'grin', talking: X.spk(T), scale: sc, ...POSE.bow });
    FR([-7.35, .121, -12.25], hh('burglar', sc), 'FULL', -PI / 2 + .9, k, { push: .1, fov: 40, zoom: 1.15, low: .2 });
  }, { subject: 'burglar' });
  S(8, 9, 0, { w: 3 }, 'town', 'noon', ({ k, T }) => {
    A.me({ x: -4.6, y: .052, z: -6.6, yaw: .15, t: T, expr: 'sad', headPitch: .2, ...POSE.shrug });
    FR([-4.6, .052, -6.6], ME, 'FULL', .15, k, { push: .18, high: .6, fov: 40, zoom: 1.4 });
  }, { subject: 'me' });
  S(9, 10, { w: 2 }, { w: 4 }, 'school', null, ({ k, T }) => {
    A.k1({ x: -.9, z: 2.0, yaw: .3, t: T, expr: 'laugh', ...POSE.point, armR: [-1.6, .25] }); A.k3({ x: 1.1, z: 2.1, yaw: -.4, t: T, expr: 'laugh', armL: [-1.0, -.3], armR: [-1.0, -.3], lean: .3 });
    FR([-.9, 0, 2.0], hh('k1'), 'MCU', .4, k, { push: .16, fov: 36 });
  }, { subject: 'k1' });
  S(12, 13, { w: 16 }, { w: 17 }, 'home', null, ({ k, T }) => {
    cake2.group.visible = true; SET.homeCake.group.visible = false;
    A.me({ x: 2.25, y: 1.06, z: 1.25, yaw: -1.9, t: T, expr: 'angry', ...POSE.facepalm });
    FR([2.25, 1.06, 1.25], ME, 'MCU', -1.9, k, { push: .2, fov: 34 });
  }, { subject: 'me' });
  S(18, 19, { w: 3 }, { w: 7 }, 'town', 'gold', ({ k, T }) => {
    F([13.2, 1.6, -66], 7, 6, -PI / 2 - .45, .1, k, { push: .14, fov: 44 });
    crowd(crowdPlaza, T, { walkDir: 2.27, speed: 3.2, loop: 14, mode: 'walk', expr: 'shock' });
  });
  S(19, 20, { w: 3 }, { w: 7 }, 'lobby', null, ({ k, T }) => {
    A.mom({ x: -1.2, z: -2.6, yaw: PI - .3, t: T, expr: 'yell', talking: X.spk(T), armL: [-1.4, -.4], armR: [-1.4, -.4] });
    FR([-1.2, 0, -2.6], hh('mom'), 'MCU', PI - .5, k, { push: .16, fov: 36 });
    crowd(crowdLobby, T, { mode: 'yell', expr: 'yell', look: [0, -5.7], avoid: [[-1.2, -2.6, 1.6]], clear: 2 });
  }, { subject: 'mom' });
  S(20, 21, { w: 6 }, { w: 10 }, 'lobby', null, ({ k, T }) => {
    A.fire1({ x: .55, z: -4.7, yaw: .35, t: T, expr: 'determined', t: T, ...POSE.fists }); A.fire2({ x: 1.35, z: -4.65, yaw: -.15, t: T, expr: 'worried' });
    TWO([.55, 0, -4.7], hh('fire1'), [1.35, 0, -4.65], hh('fire2'), k, { push: .12, fov: 40, low: .3, flip: 1, turn: .2 });
    crowd(crowdLobby, T, { look: [.9, -4.6], avoid: [[.95, -4.65, 1.8]], clear: 2 });
  });
  S(21, 22, { w: 3 }, 1, 'lobby', null, ({ k, T }) => {
    const h = kh(); const L = hh('fire1', 2 / 72), kick = Math.sin(T * 16) * .7;
    A.fire1({ x: h.x, y: h.y - .006, z: h.z + L * .55, yaw: PI, lie: -1, t: T, scale: 2 / 72, legL: kick, legR: -kick, expr: 'scared' });
    A.fire2({ x: h.x + .012, y: h.y - .03, z: h.z + .012, yaw: PI - .4, t: T, scale: 2 / 72, expr: 'worried', ...POSE.push });
    F([h.x, h.y - .01, h.z + .02], .06, .08, -.6, .05, k, { push: .16, fov: 34 });
  });
  S(27, 28, { w: 5 }, 1, 'vault', null, ({ k, T }) => { A.milo(miloLying(T, { expr: 'sad', noBlink: 1 })); faceShot(k, { yaw: -.3, push: .2 }); });
  S(33, 34, { w: 10 }, 1, 'vault', null, ({ k, T }) => { A.milo(miloLying(T, { expr: 'cry' })); faceShot(k, { yaw: .3, push: .2 }); });
  S(34, 35, { w: 4 }, { w: 8 }, 'vault', null, ({ k, T }) => { A.milo(shrinkMilo(T, { expr: 'cry', talking: X.spk(T) })); faceShot(k, { yaw: -.35, pitch: .95 }); });
  Sx(38, 39, { w: 11 }, 1, 'lock', null, ({ k, T }) => {
    const z = lerp(-.06, -.08, k); piggy(T, { x: 0, y: .002, z, yaw: PI, t: T, scale: 1 / 3, expr: 'smile', walk: .5, phase: T * 7 });
    const p = cast.me.anchor('head'); SET.lockCam.position.set(p.x + .01, p.y + .006, p.z - .02);
    F([p.x, p.y - .002, p.z], .016, .019, PI - .7, .05, k, { push: .14, fov: 38 });
  }, { subject: 'me' });
  S(40, 41, { w: 5 }, 1, 'purse', null, ({ k, T }) => {
    const y = SET.P.innerY;
    A.me({ x: -.04, y, z: .0, yaw: .5, t: T, scale: 1 / 3, expr: 'laugh' }); A.milo({ x: -.015, y, z: .005, yaw: -.2, t: T, scale: 1 / 84, expr: 'smirk', ...POSE.cross });
    FR([-.015, y, .005], hh('milo', 1 / 84), 'CU', -.2, k, { push: .22, fov: 32 });
  }, { subject: 'milo' });

  // ---------- review round 1: visible shrinks, hook, twist, carry, ending ----------
  const lobbyRuler = ruler(SET.lobby, 4, { x: 1.0, z: -4.04, rot: .1 });
  S(0, 1, 0, { w: 7 }, 'town', 'noon', ({ k, T }) => {  // frame 0: a busy street living the rule
    const bump = clamp((T - (w0sorry - .45)) / .2);
    A.woman({ x: 4.0, y: .05, z: -4.4 - k * .5, yaw: PI, walk: 1 - bump, t: T, expr: bump > .5 ? 'gasp' : 'smile', lean: bump * -.1 });
    A.man({ x: 4.15, y: .05, z: -6.0 + k * .5, yaw: 0, walk: 1 - bump, t: T, expr: bump > .5 ? 'angry' : 'neutral' });
    C([.6, 1.5, 3.2], [3.3, .9, -6.2], [.9, 1.4, 2.4], [3.5, .9, -5.6], k, 46);
    crowd(crowdTown, T, { stroll: 1, y: .05, avoid: [[4.1, -5.2, 1.2], [1.3, 1.6, 2.2], [2.2, -1.2, 1.6]], clear: 3.2 });
  });
  S(0, 1, { w: 9 }, 1, 'town', 'noon', ({ k, T }) => {  // locked camera: the shrink is visible
    const sh = shrinkAt(T, w0shrink, 1, .9, .3);
    A.woman({ x: 4.0, y: .05, z: -4.9, yaw: PI + .3, t: T, expr: 'shock', ...POSE.head, ...sh }); A.man({ x: 4.7, y: .05, z: -5.7, yaw: -.5, t: T, expr: 'smirk', ...POSE.cross });
    FR([4.0, .05, -4.9], hh('woman'), 'FULL', PI + .5, 0, { push: 0, still: 1, low: .3, fov: 42, zoom: 1.08 });
    crowd(crowdTown, T, { stroll: 1, y: .05, expr: 'shock', avoid: [[4.1, -5.2, 1.6]], clear: 1.8 });
  }, { subject: 'woman' });
  S(24, 25, 0, { w: 9 }, 'lobby', null, ({ k, T }) => {  // locked: 3 -> 2 -> 1 inch next to a ruler
    A.me({ x: .9, y: .004, z: -4.0, yaw: .15, t: T, expr: T < sorry24[0] ? 'determined' : T < sorry24[1] + .3 ? 'talk' : 'scared', talking: X.spk(T), ...meScale24(T) });
    TWO([.9, .004, -4.0], ME, [1.0, .004, -4.04], 4 * INCH, 0, { push: 0, still: 1, low: .15, fov: 38, margin: 1.3 });
  }, { subject: 'me' });
  S(29, 30, { w: 4 }, { w: 9 }, 'vault', null, ({ k, T }) => {  // "He stayed big on purpose": the hero breaks
    A.milo(miloLying(T, { expr: 'smile' })); A.me(onChest(T, { expr: 'cry', noBlink: 1 }));
    chestShot(k, { w: .032, yaw: .3, push: .25 });
  }, { flash: [w29stayed, .12], subject: 'me', grade: { sat: 1.0, tint: [1.08, 1.0, .9] } });
  S(29, 30, { w: 9 }, 1, 'vault', null, ({ k, T }) => {  // "For me.": fast push on Milo, eyes close, tear
    A.milo(miloLying(T, { expr: k > .35 ? 'cry' : 'smile', noBlink: 1 })); key(SET.vaultKey, 0, 1.4, 1.4, .9);
    faceShot(eout(k * 1.4), { push: .4, yaw: .1, pitch: 1.0 });
  }, { grade: { sat: 1.0, tint: [1.08, 1.0, .9] } });
  S(36, 37, 0, 1, 'vault', null, ({ k, T }) => {  // locked wide: Milo 7 ft -> 1 ft, head in frame the whole time
    A.milo(miloFloor(T, { expr: 'shock', x: .45, z: 1.55, yaw: PI / 2 + .1, headPitch: lerp(-.1, .5, clamp((T - atT(36, 0)) / 2.5)) })); A.me(meFloor(T, { x: .62, z: 1.72, yaw: PI + .4, expr: 'gasp' }));
    const hM = hh('milo', miloScale(T)), fh = Math.max(.5, Math.sqrt(hM / 2.13) * 2.45);  // frame shrinks slower than Milo: he visibly drops, his face stays in frame
    F([.5, fh * .48, 1.6], fh * .57, fh, PI / 2 + .25, .03, 0, { push: 0, still: 1, fov: 40, minY: .02 });
    P(sparkle, SET.vault, { center: [.45, 0, 1.55], size: 1.2, height: 2.2, scale: .08 });
  }, { subject: 'milo' });
  Sx(36, 37, { w: 6 }, 1, 'vault', null, ({ k, T }) => {
    A.milo(miloFloor(T, { expr: 'worried', x: .45, z: 1.55, yaw: .3 })); A.me(meFloor(T, { x: .49, z: 1.6, yaw: PI + .3, expr: 'gasp' }));
    TWO([.45, .003, 1.55], hh('milo', miloScale(T)), [.49, .003, 1.6], hh('me', 1 / 3), k, { push: .14, low: .25, fov: 40 });
  }, { subject: 'me' });
  S(38, 39, 0, { w: 8 }, 'vault', null, ({ k, T }) => {  // carry: both faces visible, walking to the door
    const me = meFloor(T, { expr: 'determined', yaw: .1, z: 1.7 + k * .06, walk: .6, phase: T * 8 });
    A.me({ ...me, ...POSE.carry }); A.milo(onBack(T, me.yaw, { expr: 'smile' }));
    FR([.5, .003, 1.73], hh('me', 1 / 3) * 1.25, 'FULL', .55, k, { push: .14, low: .2, fov: 38 });
  }, { subject: 'me' });
  S(38, 39, { w: 8 }, { w: 11 }, 'lobby', null, ({ k, T }) => {  // out through the keyhole into the light, the town waiting
    const h = kh(); const m = hh('me', 1 / 3); const z = lerp(h.z - m * .3, h.z + m * 1.2, ease(k));
    const me = { x: h.x, y: h.y - .009, z, yaw: 0, t: T, scale: 1 / 3, expr: 'smile', walk: .7, phase: T * 7 };
    A.me({ ...me, ...POSE.carry }); A.milo(onBack(T, 0));
    key(SET.lobbyKey, h.x, h.y + .02, h.z - .05, .25);
    F([h.x, h.y + .01, h.z + m], .09, .1, .35, .12, k, { push: .14, fov: 40 });
    crowd(crowdRing, T, { expr: 'happy', mode: 'cheer', clear: 0 });
  }, { subject: 'me' });
  SET.P.group.traverse(o => { if (o.isMesh && o.geometry.type === 'TorusGeometry') o.visible = false; });  // no handle inside the purse set
  const purseShot = (k, T, w = .13, o = {}) => { const y = SET.P.innerY; F([-.015, y + .02, 0], w, w * 1.1, PI / 2, .85, k, { push: .16, fov: 40, ...o }); };  // camera along the purse's long axis
  S(39, 40, { w: 8 }, 1, 'purse', null, ({ k, T }) => {
    const y = SET.P.innerY;
    A.me({ x: -.01, y, z: .018, yaw: PI / 2, t: T, scale: 1 / 3, expr: 'happy', headPitch: -.4, ...POSE.wave }); A.milo({ x: -.01, y, z: -.008, yaw: PI / 2, t: T, scale: 1 / 84, expr: 'grin', headPitch: -.4, ...POSE.cheer });
    A.pike({ x: -.07, y, z: .0, yaw: PI / 2, t: T, expr: 'smile', headPitch: -.3, ...POSE.wave, armR: [-2.8 + Math.sin(T * 9) * .3, .5] });
    purseShot(k, T, .16);
  });
  S(40, 41, 0, { w: 5 }, 'purse', null, ({ k, T }) => {
    const y = SET.P.innerY;
    A.me({ x: -.01, y, z: .018, yaw: PI / 2 - .5, t: T, scale: 1 / 3, expr: 'smile', headYaw: -.5 }); A.milo({ x: -.01, y, z: -.008, yaw: PI / 2, t: T, scale: 1 / 84, expr: 'smirk', headPitch: -.4, ...POSE.cross });
    FR([-.01, y, -.008], hh('milo', 1 / 84), 'FULL', PI / 2, k, { push: .2, fov: 36, low: .1, zoom: 1.3 });
  }, { subject: 'milo' });
  S(41, 42, { w: 4 }, 1, 'town', 'gold', ({ k, T }) => {  // tiny Milo on Mom's palm, her face behind for scale
    A.mom(momAt(T, { z: -14.8, armR: [-1.55, .05], expr: 'happy', headPitch: .45 }));
    const h = cast.mom.anchor('handR'), f = cast.mom.anchor('face');
    A.milo({ x: h.x, y: h.y + .01, z: h.z + .01, yaw: .3, t: T, scale: 1 / 84, expr: 'grin', ...POSE.cheer }); A.me({ x: h.x + .02, y: h.y + .01, z: h.z, yaw: .1, t: T, scale: 1 / 3, expr: 'laugh', ...POSE.wave });
    const d = [Math.sin(-.45), Math.cos(-.45)], look = [lerp(h.x, f.x, .15), lerp(h.y + .05, f.y, .15), lerp(h.z, f.z, .15)];  // front-left of Mom, below her palm, looking up: boys on the palm, her smile behind
    C([h.x + d[0] * .34, h.y - .07, h.z + d[1] * .34], look, [h.x + d[0] * .29, h.y - .06, h.z + d[1] * .29], look, k, 42);
    parade(T, { mode: 'cheer', wave: 1, clear: 3.5, band: { visible: false } });
  }, { subject: 'milo' });

  // ---------- review round 2 ----------
  S(1, 2, { w: 3 }, { w: 7 }, 'school', null, ({ k, T }) => {  // plant: the tiny hero rides in his big brother's pocket
    A.milo(miloWalk(T, 5.4, 4.8, k, { expr: 'neutral' }));
    A.me(inPocket(T, { expr: 'worried', headYaw: .3 }));
    const p = cast.milo.anchor('pocket'), f = cast.milo.anchor('face'); const yw = PI + .25;
    C([p.x + Math.sin(yw) * .32, p.y - .1, p.z + Math.cos(yw) * .32], [lerp(p.x, f.x, .35), lerp(p.y, f.y, .35), lerp(p.z, f.z, .35)], [p.x + Math.sin(yw) * .27, p.y - .09, p.z + Math.cos(yw) * .27], [lerp(p.x, f.x, .35), lerp(p.y, f.y, .35), lerp(p.z, f.z, .35)], k, 50);
    crowd(crowdSchool, T, {});
  }, { subject: 'me' });
  S(38, 39, { w: 11 }, 1, 'lobby', null, ({ k, T }) => {  // out of the vault: the whole town cheers the two tiny boys
    const h = kh(); const me = { x: h.x, y: .004, z: h.z + .3 + k * .05, yaw: 0, t: T, scale: 1 / 3, expr: 'cry', walk: .4, phase: T * 6 };
    A.me({ ...me, ...POSE.carry }); A.milo(onBack(T, 0, { expr: 'smile' }));
    C([h.x + .4, 2.3, h.z - .05], [h.x - .1, .2, h.z + 2.6], [h.x + .4, 2.1, h.z + .05], [h.x - .1, .1, h.z + 2.2], k, 66);  // from the vault door: the boys walk out toward the cheering town
    crowd(crowdRing, T, { expr: 'happy', mode: 'cheer', clear: 0 }); crowd(crowdLobby, T, { expr: 'happy', mode: 'cheer', look: [h.x, h.z], clear: .6 });
    P(confetti, SET.lobby, { center: [h.x, 0, h.z + .3], size: 3, height: 2.5, scale: .5 });
  });
  X.finalize();

  // ---------- overlays ----------
  const O = [];
  const wE = (b, w) => wt(b, w, true);
  const sayBubble = (b, w0, w1, who, text, o = {}) => O.push({ type: 'bubble', t0: wt(b, w0) - .08, t1: wE(b, w1) + .35, who, text, ...o });
  O.push({ type: 'tag', t0: wt(0, 0), t1: wt(0, 8) + .7, who: 'woman', text: (T) => (T < w0shrink + .1 ? `5' 6"` : `5' 5"`), color: '#ffffff' });
  sayBubble(0, 6, 6, 'woman', 'Sorry!', { size: 56 });
  O.push({ type: 'pop', t: w0shrink + .05, text: '-1 INCH', who: 'woman', size: 72, dx: .16 });
  sayBubble(1, 7, 7, 'tiny', 'Sorry...', { size: 44 });
  O.push({ type: 'pop', t: w1vanish + .05, text: 'POOF!', pos: [.5, .5], size: 96, color: '#ffffff' });
  O.push({ type: 'tag', t0: wt(3, 0), t1: wt(4, 0), who: 'mayor', text: 'MAYOR GRUBB · 9 FT' });
  O.push({ type: 'tag', t0: wt(4, 0), t1: wt(5, 0), who: 'pike', text: 'MR. PIKE · 4 IN' });
  sayBubble(4, 2, 4, 'pike', 'Sorry, dear.', { size: 46 });
  O.push({ type: 'counter', t0: wt(5, 2), t1: wt(5, 7) + .3, label: 'SORRIES', keys: [[wt(5, 3), 0], [wt(5, 7) - .1, 70]] });
  O.push({ type: 'tag', t0: wt(1, 3), t1: wt(1, 7), who: 'me', text: 'ME · 3 IN' });
  O.push({ type: 'tag', t0: wt(6, 0), t1: wt(7, 0), who: 'me', text: 'ME · 3 IN' });
  sayBubble(6, 6, 6, 'me', 'Sorry!', { size: 46 });
  sayBubble(7, 0, 0, 'me', 'Sorry!', { size: 46 }); sayBubble(7, 3, 3, 'me', 'Sorry!', { size: 46 }); sayBubble(7, 10, 10, 'me', 'Sorry!', { size: 46 });
  O.push({ type: 'counter', t0: wt(8, 0), t1: wt(8, 7), label: 'SORRIES', keys: [[wt(8, 0), 40], [wt(8, 1), 47]] });
  O.push({ type: 'pop', t: wt(8, 7), text: '3 MORE = GONE', pos: [.5, .2], size: 92, color: '#ffd23a', dur: 1.6, rot: 0 });
  sayBubble(9, 0, 3, 'k1', 'POCKET!', { size: 54 });
  O.push({ type: 'tag', t0: wt(10, 0), t1: wt(11, 0), who: 'milo', text: 'MILO · 7 FT' });
  sayBubble(12, 17, 23, 'milo', 'Sorry is for\nsmall people.', { size: 48 });
  O.push({ type: 'pop', t: wt(14, 9), text: '+1 COIN', who: 'me', size: 64, dx: .1 });
  O.push({ type: 'title', t0: wt(15, 0), t1: wt(15, 2, true) + .2, text: 'SATURDAY', size: 110, y: .14 });
  const air = [[wt(17, 0), 1200], [wt(22, 0), 900], [wt(25, 7), 600], [wt(33, 0), 300], [wt(36, 6), 120], [wt(39, 0) - .3, 100]];
  O.push({ type: 'timer', t0: wt(17, 3), t1: wt(30, 0) - .05, label: 'AIR', keys: air });
  O.push({ type: 'timer', t0: wt(33, 0), t1: wt(39, 0) - .05, label: 'AIR', keys: air });
  O.push({ type: 'tag', t0: wt(18, 7), t1: wt(19, 0), pos: [.5, .36], text: '1 INCH' });
  sayBubble(19, 3, 6, null, 'MILO, JUST\nSAY SORRY!', { pos: [.5, .3], size: 58 });
  sayBubble(20, 0, 4, 'mayor', 'Never.', { size: 54, pos: [.74, .6] });
  O.push({ type: 'counter', t0: wt(20, 6), t1: wt(21, 0), label: 'SORRIES', keys: [[wt(20, 10), 0], [wt(20, 10) + .3, 10], [wt(20, 12), 10], [wt(20, 12) + .3, 40], [wt(20, 13), 40], [wt(20, 13) + .3, 70]] });
  O.push({ type: 'pop', t: wt(21, 2), text: 'STUCK!', pos: [.5, .3], size: 96, color: '#ffffff' });
  O.push({ type: 'tag', t0: wt(23, 0), t1: wt(24, 0), who: 'me', text: '3 IN' });
  O.push({ type: 'pop', t: sorry24[0] + .05, text: '-1 INCH', pos: [.5, .2], size: 80 });
  O.push({ type: 'pop', t: sorry24[1] + .05, text: '-1 INCH', pos: [.5, .2], size: 80 });
  O.push({ type: 'tag', t0: wt(24, 5), t1: wt(24, 9), who: 'me', text: (T) => (T < sorry24[1] + .1 ? '2 IN' : '1 IN'), color: '#ff8a5a' });
  sayBubble(26, 0, 1, 'me', 'Say it!', { size: 56 });
  sayBubble(28, 2, 10, 'milo', 'If I shrink, whose\npocket do you ride in?', { size: 44, pos: [.5, .22] });
  sayBubble(30, 0, 4, 'milo', 'Sorry is for\nsmall people.', { size: 48 });
  O.push({ type: 'bubble', t0: wt(33, 6) - .08, t1: cutAt(33, 10), who: 'me', text: 'No air,\nno pocket.', size: 54 });
  sayBubble(34, 8, 13, 'milo', 'Sorry for the cake.\nBoth times.', { size: 46, pos: [.5, .22] });
  sayBubble(34, 14, 17, 'milo', 'Sorry to the\nsandwich.', { size: 46, pos: [.5, .22] });
  O.push({ type: 'counter', t0: wt(34, 4), t1: wt(36, 0), label: 'SORRIES', y: .17, keys: [[wt(34, 4), 0], [wt(34, 17), 6], [wt(35, 3), 60], [wt(35, 4) + .4, 83]] });
  for (const w of [0, 1, 2]) O.push({ type: 'pop', t: wt(35, w) + .05, text: '-1', pos: [.3 + w * .2, .4], size: 90 });
  O.push({ type: 'tag', t0: wt(36, 0), t1: wt(37, 0), who: 'milo', text: (T) => (T < wt(36, 2) ? '7 FT' : T < wt(36, 4) ? '4 FT' : '1 FT'), color: '#ffffff' });
  O.push({ type: 'tag', t0: wt(37, 0), t1: wt(37, 4), who: 'milo', text: '1 IN' });
  O.push({ type: 'tag', t0: wt(41, 0), t1: TL.duration, who: 'milo', text: (T) => (T < wt(41, 4) ? 'MILO · 1 IN' : 'BIGGEST GUY IN TOWN'), color: '#ffd23a', size: 42 });

  const render = (frame) => { X.CT = frame / TL.fps; return X.render(frame); };
  return { render, shots: X.shots, overlays: O, renderer, X, cast };
}
