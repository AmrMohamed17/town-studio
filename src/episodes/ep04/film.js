// Episode 4 "The Mirror". Built only with the shot and action kit (src/engine/kit.js = episode 3's code) and approved sets.
// Beat numbers below are the story numbers ("i") in narration2.json / timeline.json.
import * as THREE from 'three';
import { makeKit } from '../../engine/kit.js';
import { makeHome } from '../ep03/sets.js';
import { snowTown, makePond, POND, makeBathroom, BATH, blackEye, makeKidsRoom, KR, makeKitchen2, veil, ring } from './sets.js';

const WINTER = { cuff: null };
export function createFilm(canvas, TL, opts = {}) {
  const coat = (top, cuff, hem, scarf) => ({ top, topKind: 'coat', topOpts: scarf ? { scarf } : undefined, cuff, hem });
  const K = makeKit(canvas, TL, opts, {
    town: { rule: [['TOWN RULE', 'bold 54px Georgia, serif', '#ffe9b0'], ['MIRRORS SHOW', 'bold 46px Georgia, serif'], ['TOMORROW', 'bold 50px Georgia, serif']] },
    cast: {
      leo: { skin: '#f2c9a0', hair: 'messy', hairColor: '#6a4428', ...coat('#2f6fb0', '#24578c', '#1f2440', '#e8c65a'), pants: '#2f3550', shoes: '#f1efe9', height: .64, seed: 1, face: { freckles: 1 } },
      bea: { skin: '#f2d2b0', hair: 'pigtails', hairColor: '#8a4a2a', ...coat('#f2c230', '#d0a020', '#6a3a7a'), pants: '#8a5a9a', shoes: '#f1efe9', height: .55, seed: 22, face: { lashes: 1, blush: 1 }, mittens: '#d8302a' },
      woman: { skin: '#e9b98f', hair: 'long', hairColor: '#a8482c', top: '#4f9a8a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: .82, seed: 7, face: { lashes: 1 }, cuff: '#3a7a6a' },
      womanT: { skin: '#e9b98f', hair: 'bob', hairColor: '#a8482c', top: '#4f9a8a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: .82, seed: 7, face: { lashes: 1 }, cuff: '#3a7a6a' },
      jake: { skin: '#c98d62', hair: 'cap', hairColor: '#e8843a', top: '#6ab0d8', topKind: 'hoodie', pants: '#2f3550', shoes: '#f1efe9', height: .7, seed: 21, cuff: '#4a90b8', hem: '#1f2540' },
      jakeT: { skin: '#c98d62', hair: 'cap', hairColor: '#e8843a', top: '#6ab0d8', topKind: 'hoodie', pants: '#2f3550', shoes: '#f1efe9', height: .7, seed: 21, cuff: '#4a90b8', hem: '#1f2540' },
      grey: { skin: '#e8c4a4', hair: 'old', hairColor: '#d9d9d9', top: '#8a6a4a', topKind: 'coat', topOpts: { scarf: '#b8463a' }, pants: '#4a4a52', shoes: '#3a2a20', height: .8, seed: 6, face: { wrinkles: 1, glasses: 1, brow: '#d9d9d9' }, cuff: '#6a4a30', hem: '#3a3a42' },
      man: { skin: '#d9a57a', hair: 'short', hairColor: '#3a2a20', ...coat('#c8a04a', '#a8823a', '#2a3a2a', '#3a6fb0'), pants: '#3a4a3a', shoes: '#3a2a20', height: .86, seed: 8 },
      beaH: { skin: '#f2d2b0', hair: 'pigtails', hairColor: '#8a4a2a', top: '#8ec8e8', topKind: 'tee', pants: '#8ec8e8', shoes: '#f6f2ea', height: .55, seed: 22, face: { lashes: 1, blush: 1 }, cuff: '#6aaed8' },   // Bea at home, in pyjamas
      beaHT: { skin: '#f2d2b0', hair: 'pigtails', hairColor: '#8a4a2a', top: '#8ec8e8', topKind: 'tee', pants: '#8ec8e8', shoes: '#f6f2ea', height: .55, seed: 22, face: { lashes: 1, blush: 1 }, cuff: '#6aaed8' },
      mom: { skin: '#efc4a0', hair: 'bun', hairColor: '#6a4428', top: '#c86a5a', topKind: 'cardigan', pants: '#3a3a4a', shoes: '#2a2a30', height: .84, seed: 31, face: { lashes: 1 }, cuff: '#a8504a' },
      momT: { skin: '#efc4a0', hair: 'bun', hairColor: '#6a4428', top: '#c86a5a', topKind: 'cardigan', pants: '#3a3a4a', shoes: '#2a2a30', height: .84, seed: 31, face: { lashes: 1 }, cuff: '#a8504a' },
      dad: { skin: '#e2b088', hair: 'short', hairColor: '#4a3020', top: '#5a6a8a', topKind: 'hoodie', pants: '#2f3440', shoes: '#3a2a20', height: .9, seed: 32, face: { brow: '#4a3020' }, cuff: '#4a5a78', hem: '#3a4a68' },
      doctor: { skin: '#c98d62', hair: 'short', hairColor: '#9a9a9a', top: '#f4f4f0', topKind: 'coat', pants: '#3a4a6a', shoes: '#2a2a30', height: .86, seed: 33, face: { glasses: 1, brow: '#9a9a9a' }, cuff: '#d8d8d0' },
      bride: { skin: '#f2c9a8', hair: 'long', hairColor: '#e0b860', top: '#fbf8f2', topKind: 'cardigan', pants: '#fbf8f2', shoes: '#fbf8f2', height: .8, seed: 34, face: { lashes: 1, blush: 1 }, cuff: '#ece6da' },
      brideT: { skin: '#f2c9a8', hair: 'long', hairColor: '#e0b860', top: '#fbf8f2', topKind: 'cardigan', pants: '#fbf8f2', shoes: '#fbf8f2', height: .8, seed: 34, face: { lashes: 1, blush: 1 }, cuff: '#ece6da' },
      ray: { skin: '#e8b48c', hair: 'old', hairColor: '#7a5a3a', top: '#4f7a4a', topKind: 'hoodie', pants: '#3a3a44', shoes: '#3a2a20', height: .86, seed: 35, face: { brow: '#7a5a3a' }, cuff: '#3f6a3a', hem: '#2f5a2a' },
      rayT: { skin: '#e8b48c', hair: 'old', hairColor: '#7a5a3a', top: '#4f7a4a', topKind: 'hoodie', pants: '#3a3a44', shoes: '#3a2a20', height: .86, seed: 35, face: { brow: '#7a5a3a' }, cuff: '#3f6a3a', hem: '#2f5a2a' },
      lady: { skin: '#f0c8a8', hair: 'bob', hairColor: '#2c2320', ...coat('#d86a9a', '#b84a7a', '#3a4a6a', '#f3f0e6'), pants: '#4a5a7a', shoes: '#f1efe9', height: .8, seed: 20, face: { lashes: 1, blush: 1 } },
    },
  });
  const { S, A, FR: FR0, ACT, cast, wt, BE, ix, lerp, clamp, ease, PI } = K;
  // match episode 3's motion inside shots (tools/match_episode.py, RECIPE 0b): every explicit camera travels MOVE times further, about the
  // same midpoint, so the mid-shot framing checked on the contact sheets stays the same
  const MOVE = 3.0, ex = (a, b, s) => a.map((v, i) => (v + b[i]) / 2 + (v - b[i]) / 2 * s);
  const C = (p0, l0, p1, l1, k, fov) => K.C(ex(p0, p1, MOVE), ex(l0, l1, MOVE), ex(p1, p0, MOVE), ex(l1, l0, MOVE), k, fov);
  // the framed shots push in and orbit a little more for the same reason (episode 3's push is .08)
  const FR = { ...FR0, wide: (c, w, h, yaw, k, o = {}) => FR0.wide(c, w, h, yaw, k, { push: .2, orbit: .12, ...o }), full: (who, yaw, k, o = {}) => FR0.full(who, yaw, k, { push: .22, orbit: .12, ...o }), establish: (p0, l0, p1, l1, k) => C(p0, l0, p1, l1, k, 50) };
  // match episode 3's brightness: snow, the white bathroom and the day kitchen expose down
  K.hooks.post.push((s) => { K.renderer.toneMappingExposure *= ({ town: .78, bath: .78, kitchen: .84 })[s.set] ?? 1; });

  // ---------- sets ----------
  const home = makeHome(K.town.scene); snowTown(K.town);
  const pond = makePond(K.town.scene);
  const bath = makeBathroom(); K.SCN.bath = bath;
  for (const t of ['womanT', 'jakeT']) { cast[t].keepParent = true; bath.mirror.add(cast[t].root); }   // reflections live in the mirrored room
  blackEye(cast.jakeT); veil(cast.bride); veil(cast.brideT); ring(cast.brideT, 'L');
  for (const t of ['brideT', 'rayT', 'momT']) { cast[t].keepParent = true; bath.mirror.add(cast[t].root); }
  const kids = makeKidsRoom(); cast.beaHT.keepParent = true; kids.mirror.add(cast.beaHT.root); K.SCN.kids = { scene: kids.scene, exp: kids.exp, env: kids.env, setup: (s) => kids.light(s.mode || 'night') };
  const kit = makeKitchen2(); K.SCN.kitchen = { scene: kit.scene, exp: kit.exp, env: kit.env, setup: (s) => kit.light(s.mode || 'day') };
  const stool = []; for (const g of [bath.real, bath.mirror]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.5, .58, .38), new THREE.MeshStandardMaterial({ color: '#f0c050', roughness: .6 })); m.position.set(-.25, .29, BATH.ZW + .76); m.castShadow = m.receiveShadow = true; g.add(m); stool.push(m); }
  const prop = (w, h, d, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: .8 })); m.castShadow = true; K.town.scene.add(m); return m; };
  const mitten = prop(.1, .05, .13, '#d8302a'), scarf = prop(.32, .025, .09, '#e8c65a');
  K.hooks.reset.push(() => { kids.slide(0); kids.cloth.rotation.z = 0; kids.clock('7:40'); for (const m of stool) m.visible = false; mitten.visible = scarf.visible = false; bath.cloth.visible = false; bath.cloth.scale.y = 1; bath.cloth.position.y = (BATH.mir.y0 + BATH.mir.y1) / 2 - .05; });
  K.hooks.reset.push(() => { pond.set(0, 0, 0, 0); bath.cloth.visible = false; });

  // in the bathroom: the person stands at the sink facing the mirror (yaw PI); the twin takes the same state inside the mirror group
  const MZ = BATH.ZW + .78;                                 // where a person stands, 78 cm from the mirror wall
  const atMirror = (who, twin, st) => { A[who](st); if (twin) A[twin](st); };
  const SIDE = 4.4, Y0 = .05;

  // ===== A =====
  // 0 "In this town, every mirror shows you as you'll be tomorrow."
  S(0, 1, 0, { w: 5 }, 'town', 'snow', ({ k, T }) => {
    FR.establish([10, 15, 2], [1.5, 0, -12], [8.5, 12.5, -.5], [1.5, 0, -13], k);
    A.man({ x: SIDE + .9, y: Y0, z: -11.4 + k * .9, yaw: 0, walk: 1, t: T }); A.lady({ x: SIDE - 1.7, y: .01, z: -12.2 + k * 1.2, yaw: 0, walk: 1, t: T });
    A.grey({ x: -SIDE, y: Y0, z: -9 - k * .8, yaw: PI, walk: .7, t: T });
  });
  S(0, 2, { w: 5 }, 1, 'bath', 'day', ({ k, T }) => {
    const touch = T > wt(1, 0) - .1, lean = ease(clamp((T - wt(0, 9)) / .5)) * .12;
    atMirror('woman', 'womanT', { x: -.28, y: 0, z: MZ, yaw: PI, t: T, expr: touch ? 'shock' : 'neutral', lean, ...(touch ? { armR: [-2.6, .35] } : { armR: [-.2, .1] }) });
    // over her right shoulder: her back, the mirror, her reflection with tomorrow's haircut
    C([.95, 1.72, 1.45], [-.05, 1.5, BATH.ZW - .3], [.85, 1.7, 1.25], [-.05, 1.52, BATH.ZW - .3], k, 42);
 }, { allow: [['woman', 'womanT']] });   // a person and their reflection: the wall is between them
  // 2 "Black eye tomorrow? The mirror has it today."
  S(2, 3, 0, 1, 'bath', 'day', ({ k, T }) => {
    const late = T > wt(2, 5) - .1;   // "today": he touches the eye that is still fine
    atMirror('jake', 'jakeT', { x: -.2, y: 0, z: MZ - .05, yaw: PI + .25, t: T, expr: late ? 'worried' : 'shock', headYaw: .15, lean: .08, ...(late ? { armL: [-2.75, -.1] } : {}) });
    // from the side, so his face and the mirror are both in view
    C([1.3, 1.55, .9], [-.25, 1.4, BATH.ZW - .2], [1.2, 1.52, .7], [-.25, 1.42, BATH.ZW - .2], k, 42);
 }, { allow: [['jake', 'jakeT']] });
  // 3 "Won't live to see tomorrow? The mirror is empty. That gives you one day."
  S(3, 4, 0, { w: 5 }, 'bath', 'day', ({ k, T }) => {
    A.grey({ x: -.3, y: 0, z: MZ, yaw: PI, t: T, expr: 'neutral' });                  // no twin: the mirror shows the room only
    C([1.05, 1.72, 1.45], [-.2, 1.45, BATH.ZW - .1], [.95, 1.7, 1.2], [-.2, 1.47, BATH.ZW - .1], k, 44);
  });
  S(3, 4, { w: 5 }, 1, 'bath', 'day', ({ k, T }) => {
    const turn = ease(clamp((T - wt(3, 9)) / .6));   // "That gives you one day": he turns from the mirror
    A.grey({ x: -.3, y: 0, z: MZ, yaw: PI - turn * (PI - .4), t: T, expr: turn > .5 ? 'sad' : 'shock', headPitch: turn * .2, noBlink: 1 });
    C([.75, 1.6, 1.45], [-.2, 1.42, -1.4], [.7, 1.58, 1.2], [-.2, 1.44, -1.4], k, 44);   // he turns from the empty mirror to us
  });

  // ===== B =====
  // 6 "Me? I don't do mirrors. Mom covered mine the winter I turned six. Nobody's answered me since the pond thing. Guess I'm still grounded."
  S(6, 7, 0, { w: 13 }, 'kids', 'day', ({ k, T }) => {
    const show = T > wt(6, 5) - .2;
    A.leo({ x: 3.15, y: 0, z: 1.15, yaw: -.7, t: T, expr: show ? 'smirk' : 'neutral', ...(show ? ACT.SHOW : {}), ...ACT.talk(T) });
    C([-2.4, 1.7, 3.7], [3.4, .95, 1.5], [-2.1, 1.65, 3.55], [3.4, .95, 1.55], k, 44);
  });
  S(6, 7, { w: 13 }, { w: 20 }, 'kitchen', 'day', ({ k, T }) => {
    A.mom({ x: 2.2, y: .45, z: 2.65, yaw: PI, sit: 1, t: T, expr: 'neutral', headPitch: .35, armL: [-1.2, -.3], armR: [-1.2, -.3] });   // reading at the table
    A.leo({ x: 3.7, y: 0, z: .75, yaw: -.75, headPitch: -.25, t: T, expr: 'talk', ...ACT.talk(T), armR: [-1.0, .3] });
    C([1.0, 2.0, -3.7], [3.3, .75, 1.6], [1.15, 1.95, -3.4], [3.3, .75, 1.6], k, 44);
  });
  S(6, 7, { w: 20 }, 1, 'kids', 'day', ({ k, T }) => {
    A.leo({ x: 1.4, y: .95, z: -.85, yaw: 0, sit: 1, t: T, expr: 'smirk', ...ACT.talk(T), armL: [-.4, .5], armR: [-.4, .5] });
    C([-.6, 2.0, 3.7], [1.3, .9, -1.4], [-.4, 1.95, 3.5], [1.3, .9, -1.4], k, 44);
  });

  // the people in a room with a mirror: each twin takes its person's state (the mirror group flips it)
  const both = (who, st) => { A[who](st); if (cast[who + 'T']) A[who + 'T'](st); };

  // ===== A (cont.) =====
  // 4 "Brides check for rings. Uncle Ray checks for hair. Still bald."
  S(4, 5, 0, { w: 4 }, 'bath', 'day', ({ k, T }) => {
    const up = ease(clamp((T - wt(4, 1) + .1) / .4));
    both('bride', { x: -.25, y: 0, z: MZ, yaw: PI, t: T, expr: up > .5 ? 'happy' : 'smile', armL: [-.2 - up * 1.2, .1 + up * .35], headPitch: up * .15 });
    C([.95, 1.72, 1.45], [-.1, 1.4, BATH.ZW - .3], [.85, 1.7, 1.25], [-.1, 1.42, BATH.ZW - .3], k, 42);   // her hand bare, the reflection's hand ringed
  }, { allow: [['bride', 'brideT']] });
  S(4, 5, { w: 4 }, 1, 'bath', 'day', ({ k, T }) => {
    const lean = ease(clamp((T - wt(4, 6) + .1) / .5)) * .18, sag = ease(clamp((T - wt(4, 9) + .05) / .4));
    both('ray', { x: -.2, y: 0, z: MZ - .05, yaw: PI + .2, t: T, lean: lean * (1 - sag), expr: sag > .5 ? 'sad' : 'worried', headPitch: sag * .3, ...(sag < .5 && T > wt(4, 6) ? { armL: [-2.75, -.2] } : {}) });
    C([1.35, 1.68, 1.3], [-.25, 1.4, BATH.ZW - .2], [1.25, 1.65, 1.1], [-.25, 1.42, BATH.ZW - .2], k, 42);
  }, { allow: [['ray', 'rayT']] });
  // 5 MOM "The mirror is never wrong."
  S(5, 6, 0, 1, 'kitchen', 'day', ({ k, T }) => {
    const turn = ease(clamp((T - BE[5].start + .1) / .5));
    A.mom({ x: .3, y: 0, z: -2.85, yaw: PI - turn * (PI - .15), t: T, expr: 'neutral', ...ACT.talk(T, 'MOM'), talkExpr: 'neutral', armL: [-1.1, -.3], armR: [-1.1, -.3] });   // turns from the sink, flat
    C([-.4, 1.55, 1.6], [.3, 1.05, -2.85], [-.3, 1.5, 1.3], [.3, 1.05, -2.85], k, 42);
  });

  // ===== B (cont.) =====
  // 7 "Instead, I skate. Behind our house there's a pond. Bea was three when I taught her, counting steps."
  const skate = (T, x0, x1, t0, dur) => { const u = clamp((T - t0) / dur); return { x: lerp(x0, x1, u), walk: 0, lean: .14, armL: [-.6, .7 + Math.sin(T * 3) * .1], armR: [-.6, .7 - Math.sin(T * 3) * .1], legL: Math.sin(T * 3.2) * .35, legR: -Math.sin(T * 3.2) * .35 }; };
  S(7, 8, 0, { w: 3 }, 'town', 'snow', ({ k, T }) => {
    A.leo({ ...skate(T, POND.x + 2.2, POND.x - .6, BE[7].start - .3, 2.4), y: .06, z: POND.z + .3, yaw: -PI / 2, t: T, expr: 'happy' });
    FR.wide([POND.x + .8, .5, POND.z + .3], 3.6, 2.6, -PI / 2 + .5, k, { pitch: .2 });
  });
  S(7, 8, { w: 3 }, { w: 9 }, 'town', 'snow', ({ k, T }) => {
    A.leo({ ...skate(T, POND.x + 1.5, POND.x - 1.5, wt(7, 3) - .3, 2.6), y: .06, z: POND.z - .5, yaw: -PI / 2, t: T, expr: 'happy' });
    C([POND.x - 7, 4.6, POND.z + 1.5], [-17, 1.3, POND.z], [POND.x - 6.4, 4.3, POND.z + 1.3], [-17, 1.4, POND.z], k, 46);   // the house's back and the pond behind it
  });
  S(7, 8, { w: 9 }, 1, 'town', 'snow', ({ k, T }) => {   // four years ago: little Bea's first steps on the ice, Leo counting
    const n = [13, 15, 16, 17].reduce((a, w) => a + ease(clamp((T - wt(7, w) + .1) / .3)), 0);
    A.bea({ x: POND.x + 1.6 - n * .35, y: .06, z: POND.z + .2, yaw: -PI / 2, t: T, scale: .72, walk: 0, expr: 'happy', armL: [-.6, .8], armR: [-.6, .8] });
    A.leo({ x: POND.x + .6 - n * .35, y: .06, z: POND.z + .5, yaw: PI / 2 + .3, t: T, expr: 'smile', ...ACT.talk(T), armL: [-1.1, .3], armR: [-1.1, .3] });   // walking backwards in front of her
    const cx = POND.x + 1.1 - n * .35; C([cx + .3, 1.15, POND.z + 3.7], [cx, .38, POND.z + .35], [cx + .2, 1.1, POND.z + 3.5], [cx, .38, POND.z + .35], k, 44);
  });
  // 8 "My sister still wears Grandma's red mittens, way too big. Every night she peeks under my cloth. I look away."
  S(8, 9, 0, { w: 10 }, 'kitchen', 'day', ({ k, T }) => {
    const flap = Math.sin(T * 7) * .35 * clamp((T - wt(8, 5)) / .3);
    A.bea({ x: -2.6, y: 0, z: 1.0, yaw: PI / 2 + .5, t: T, expr: 'laugh', armL: [-1.4 + flap, .5], armR: [-1.4 - flap, .5] });
    C([1.2, 1.3, 3.4], [-2.6, .55, 1.0], [1.0, 1.25, 3.1], [-2.6, .55, 1.0], k, 42);
  });
  S(8, 9, { w: 10 }, 1, 'kids', 'night', ({ k, T }) => {
    const lift = ease(clamp((T - wt(8, 13) + .1) / .5)), away = ease(clamp((T - wt(8, 17) + .1) / .5));
    kids.cloth.rotation.z = -lift * .35;
    both('beaH', { x: 3.3, y: 0, z: KR.mir.z - .7, yaw: .75, t: T, expr: 'smile', armL: [-1.3 - lift * .5, .1], headPitch: -.1 });
    A.leo({ x: 2.55, y: 0, z: .35, yaw: .9 - away * 2.4, t: T, expr: away > .5 ? 'sad' : 'neutral', headPitch: away * .2 });
    C([-.2, 1.6, -.4], [3.1, .8, 1.3], [0, 1.58, -.3], [3.1, .8, 1.3], k, 44);   // from along the wall: the cloth lifts, we never see into the mirror
  }, { allow: [['beaH', 'beaHT']] });
  // 9 BEA "Goodnight, Leo."
  S(9, 10, 0, 1, 'kids', 'night', ({ k, T }) => {
    A.beaH({ x: -2.0, y: .95, z: -1.7, yaw: 1.0, sit: 1, t: T, expr: 'smile', ...ACT.talk(T, 'BEA'), talkExpr: 'smile' });
    A.leo({ x: -.75, y: 0, z: -.9, yaw: -1.9, t: T, expr: 'smile' });
    C([-.3, 1.55, 3.6], [-1.4, .95, -1.4], [-.35, 1.5, 3.35], [-1.4, .95, -1.4], k, 42);
  });

  // ===== C =====
  // 10 "Until one morning in March, Bea screamed at the bathroom sink. Her reflection was gone. Seven forty. She had one day."
  S(10, 11, 0, { w: 5 }, 'kitchen', 'day', ({ k, T }) => {
    A.mom({ x: .3, y: 0, z: -2.85, yaw: PI, t: T, expr: 'neutral', armL: [-1.1, -.3], armR: [-1.1, -.3] });
    A.dad({ x: 2.2, y: .45, z: .55, yaw: 0, sit: 1, t: T, expr: 'neutral', headPitch: .25 });
    C([-2.2, 2.0, 3.6], [2.2, 1.1, -.6], [-2.0, 1.95, 3.3], [2.4, 1.1, -.8], k, 44);   // the morning kitchen, March on the calendar
  });
  const beaSink = (T, extra = {}) => ({ x: -.25, y: .58, z: MZ, yaw: PI, t: T, ...extra });
  S(10, 11, { w: 5 }, { w: 15 }, 'bath', 'day', ({ k, T }) => {
    for (const m of stool) m.visible = true;
    const scream = T > wt(10, 6) - .05;
    A.beaH(beaSink(T, { yaw: PI + .3, expr: scream ? 'yell' : 'neutral', noBlink: 1, ...(scream ? ACT.HANDS_UP : {}), headYaw: .1 }));
    C([1.35, 1.8, 1.3], [-.3, 1.4, BATH.ZW - .2], [1.25, 1.78, 1.12], [-.3, 1.42, BATH.ZW - .2], k, 44);   // her face and the mirror: the room, no Bea
  });
  S(10, 11, { w: 15 }, { w: 17 }, 'kids', 'day', ({ k, T }) => {
    C([.3, 1.25, -1.3], [-.5, .9, -3.3], [.25, 1.22, -1.5], [-.5, .9, -3.3], k, 40);   // the clock on the nightstand between the beds
  });
  S(10, 11, { w: 17 }, 1, 'bath', 'day', ({ k, T }) => {
    for (const m of stool) m.visible = true;
    const turn = ease(clamp((T - wt(10, 17) + .1) / .6));
    A.beaH(beaSink(T, { yaw: PI - turn * (PI - .35), expr: 'scared', noBlink: 1, headPitch: turn * .1 }));
    C([.75, 1.45, 1.45], [-.25, 1.2, -1.4], [.7, 1.43, 1.2], [-.25, 1.22, -1.4], k, 44);   // like Mr Grey: she turns from the empty mirror to us
  });
  // 11 MOM "No. No, no, no!"
  S(11, 12, 0, 1, 'bath', 'day', ({ k, T }) => {
    for (const m of stool) m.visible = true;
    const inn = ease(clamp((T - BE[11].start + .35) / .6));
    A.beaH(beaSink(T, { yaw: .35, expr: 'cry', noBlink: 1 }));
    both('mom', { x: -1.05, y: 0, z: lerp(1.3, -.05, inn), yaw: PI + .2, t: T, walk: inn < 1 ? 1 : 0, expr: 'yell', ...ACT.talk(T, 'MOM'), talkExpr: 'yell', armL: [-.5, .3], armR: [-.5, .3], headYaw: Math.sin(T * 13) * .28 * clamp((T - wt(11, 1)) / .2), noBlink: 1 });   // she shakes her head
    C([1.2, 1.8, 1.5], [-.65, 1.3, BATH.ZW], [1.1, 1.78, 1.38], [-.65, 1.32, BATH.ZW], k, 46);   // over Mom: in the mirror, Mom, and no Bea
  }, { allow: [['mom', 'momT']] });
  // 12 DOCTOR "She's perfectly healthy."
  S(12, 13, 0, 1, 'kitchen', 'day', ({ k, T }) => {
    const down = ease(clamp((T - BE[12].start) / .6));
    A.beaH({ x: -3.6, y: .45, z: 1.6, yaw: PI / 2, sit: 1, t: T, expr: 'sad' });
    A.doctor({ x: -3.0, y: 0, z: 2.55, yaw: -2.55, t: T, expr: 'neutral', ...ACT.talk(T, 'DOCTOR'), armR: [-1.2 + down * 1.0, .1] });
    A.mom({ x: -2.5, y: 0, z: .7, yaw: -PI / 2 + .5, t: T, expr: 'worried' }); A.dad({ x: -3.25, y: 0, z: -.15, yaw: .3, t: T, expr: 'worried' });
    C([1.3, 1.7, 2.6], [-3.0, .8, 1.4], [1.1, 1.65, 2.4], [-3.0, .8, 1.4], k, 44);
  });
  // 13 "I begged Dad to take her away. He wouldn't even answer."
  S(13, 14, 0, 1, 'kitchen', 'day', ({ k, T }) => {
    A.dad({ x: -3.3, y: 0, z: .7, yaw: PI / 2, t: T, expr: 'sad', headPitch: .1 });
    A.leo({ x: -2.35, y: 0, z: 1.15, yaw: -PI / 2 - .55, t: T, expr: 'worried', ...ACT.talk(T), armL: [-1.5, .2], armR: [-1.3 + Math.sin(T * 6) * .1, .25] });
    C([-1.2, 1.5, -2.4], [-2.9, .85, .9], [-1.3, 1.48, -2.15], [-2.9, .85, .9], k, 42);
  });
  // 14 DAD "Wherever she goes, the mirror finds her."
  S(14, 15, 0, 1, 'kitchen', 'day', ({ k, T }) => {
    A.dad({ x: -3.3, y: 0, z: .7, yaw: PI / 2 + .2, t: T, expr: 'sad', ...ACT.talk(T, 'DAD'), talkExpr: 'sad' });
    A.leo({ x: -2.35, y: 0, z: 1.15, yaw: -PI / 2 - .55, t: T, expr: 'sad' });
    C([-1.6, 1.5, -.8], [-3.3, 1.15, .8], [-1.7, 1.5, -.65], [-3.3, 1.17, .8], k, 40);
  });
  // 15 "That night, Dad dozed by the back door. Mom fell asleep on Bea's floor. I sat by her bed, silent, and counted. Eight hours. Six. Three."
  S(15, 16, 0, { w: 8 }, 'kitchen', 'night', ({ k, T }) => {
    A.dad({ x: -3.6, y: .45, z: 1.6, yaw: PI / 2, sit: 1, t: T, expr: 'closed', noBlink: 1, headPitch: .45 });
    C([.5, 1.9, 3.9], [-3.4, .8, 1.5], [.35, 1.85, 3.65], [-3.4, .8, 1.5], k, 44);
  });
  const night = (T) => { A.beaH({ x: -2.0, y: 1.06, z: -2.2, yaw: 0, lie: 1, t: T, expr: 'closed', noBlink: 1 }); A.mom({ x: -1.9, y: 0, z: .35, yaw: PI / 2, lie: 1, t: T, expr: 'closed', noBlink: 1 }); };
  S(15, 16, { w: 8 }, { w: 14 }, 'kids', 'night', ({ k, T }) => {
    night(T); A.leo({ x: -.6, y: .12, z: -1.7, yaw: -PI / 2, sit: 1, t: T, expr: 'sad' });
    C([-.5, 2.8, 3.6], [-2.7, .35, -.3], [-.6, 2.7, 3.4], [-2.7, .35, -.3], k, 46);
  });
  S(15, 16, { w: 14 }, 1, 'kids', 'night', ({ k, T }) => {
    night(T); A.leo({ x: -.6, y: .12, z: -1.7, yaw: -PI / 2 + .5, t: T, sit: 1, expr: 'sad', headYaw: T > wt(15, 22) - .2 ? -.5 : 0 });
    kids.clock(T > wt(15, 25) - .05 ? '4:40' : T > wt(15, 24) - .05 ? '1:40' : T > wt(15, 22) - .05 ? '11:40' : '11:38');
    C([.35, 1.3, .9], [-.62, .75, -2.6], [.3, 1.28, .7], [-.78, .75, -2.6], k, 42);   // Leo, her bed and the clock (a slow pan through the count)
  });

  // ===== D: the pond at dawn =====
  const BEA0 = { x: POND.x + POND.r + .4, z: POND.z + .2 }, STEP = .62;     // Bea starts on the snowy rim, steps toward Leo
  const we = (b, w) => BE[b].words[w][2];
  const beaX = (T) => { let n = 0; for (let w = 0; w < 4; w++) { const t0 = we(20, w) - .2; n += ease(clamp((T - t0) / .35)); } return BEA0.x - n * STEP; };   // she counts, then steps: each foot lands in the gap after the word
  const LEO = { x: POND.x + .4, z: POND.z + .75 };
  // 20 "One. Two. Three. Four."
  S(20, 21, 0, 1, 'town', 'dawn', ({ k, T }) => {
    const x = beaX(T), stepping = [0, 1, 2, 3].some(w => Math.abs(T - we(20, w) + .03) < .2);
    A.bea({ x, y: .06, z: BEA0.z, yaw: -PI / 2, t: T, walk: stepping ? .6 : 0, expr: 'worried', armL: [-.5, .9], armR: [-.5, .9], headPitch: .25 });   // arms out for balance, eyes on the ice
    A.leo({ x: LEO.x, y: .06, z: LEO.z, yaw: PI / 2 - .2, t: T, expr: 'smile', armR: [-1.4, -.2] });           // waiting for her, a hand out
    FR.wide([POND.x + 1.4, .75, POND.z + .45], 3.4, 2.6, PI / 2 - .35 + PI, k, { pitch: .2 });                     // from the far bank: both whole, the house behind them
  });
  // 21 "Seven forty. Crack. I grabbed for her red mitten. My hand went straight through it."
  const tCrack = we(21, 1) + .05;   // in the pause after "Seven forty", with the sound
  S(21, 22, 0, { w: 3 }, 'town', 'dawn', ({ k, T }) => {
    const c = clamp((T - tCrack + .05) / .5); const x = beaX(T);
    pond.set(x, BEA0.z, c, 0);
    A.bea({ x, y: .06, z: BEA0.z, yaw: -PI / 2 + .2, t: T, expr: c > 0 ? 'scared' : 'worried', headPitch: c > 0 ? .55 : .25, armL: [-.5, .9], armR: [-.5, .9], noBlink: c > 0 ? 1 : 0 });
    FR.full('bea', -PI / 2 + .45, k, { pitch: .28, shake: c > 0 && c < 1 ? 1.2 : 0, w: 1.6 });            // from above-front: her, and the crack under her feet
  });
  S(21, 22, { w: 3 }, 1, 'town', 'dawn', ({ k, T }) => {
    // "I grabbed for her red mitten": he lunges and his hand closes on it. "My hand went straight through it": his fist stays
    // where it closed while she drops, so the mitten slides down through his fingers
    const tGrab = wt(21, 8), tThru = wt(21, 12) - .05;
    const x = beaX(T), lunge = ease(clamp((T - wt(21, 3) + .2) / (tGrab - wt(21, 3) + .2)));
    const sinkAt = t => ease(clamp((t - wt(21, 3)) / (tThru - wt(21, 3)))) * .22 + ease(clamp((t - tThru) / .55)) * .8;   // slips to her waist, then drops
    const beaAt = t => ({ x, y: .06 - sinkAt(t), z: BEA0.z, yaw: -PI / 2 + .9, t: T, expr: 'scared', ...ACT.HANDS_UP, noBlink: 1 });
    pond.set(x, BEA0.z, 1, clamp(sinkAt(T) * 4));
    A.leo({ x: lerp(LEO.x, x - .62, lunge), y: .06, z: lerp(LEO.z, BEA0.z + .35, lunge), yaw: PI / 2, t: T, expr: T > tThru ? 'shock' : 'scared', lean: lunge * .25, noBlink: 1 });
    const mitten = () => { const sh = cast.leo.anchor('chest'), hL = cast.bea.anchor('handL'), hR = cast.bea.anchor('handR'); return hL.distanceTo(sh) < hR.distanceTo(sh) ? hL : hR; };
    let h;
    if (T > tThru) { A.bea(beaAt(tThru)); h = mitten(); h.y -= ease(clamp((T - tThru - .25) / .6)) * .28; }   // where his hand closed on it; then it reaches after her, too late
    A.bea(beaAt(T)); if (!h) h = mitten();
    K.grab('leo', [['L', h]]);   // his left arm: the camera-side one in this shot
    // from beyond Bea: Leo's face as he lunges, his hand on her mitten, the hole under her
    const bx = x, bz = BEA0.z;
    C([bx + 2.9, 1.55, bz + 2.1], [bx - .35, .55, bz + .1], [bx + 2.7, 1.45, bz + 1.95], [bx - .3, .5, bz + .1], k, 44);
  }, { allow: [['leo', 'bea']] });

  // ===== D (cont.) =====
  const nightBea = (T, o = {}) => A.beaH({ x: -2.0, y: 1.06, z: -2.2, yaw: 0, lie: 1, t: T, expr: 'closed', noBlink: 1, ...o });
  const floorMom = (T) => A.mom({ x: -1.9, y: 0, z: .35, yaw: PI / 2, lie: 1, t: T, expr: 'closed', noBlink: 1 });
  // 16 "Then it hit me. Nothing bad has happened to me on that pond since. Four years, every morning. If she was out there with me at seven forty, she'd be safe too."
  S(16, 17, 0, { w: 4 }, 'kids', 'night', ({ k, T }) => {
    nightBea(T); floorMom(T); kids.clock('5:10');
    const up = ease(clamp((T - wt(16, 2) + .1) / .5));
    A.leo({ x: -.6, y: up < .5 ? .12 : 0, z: -1.7, yaw: -PI / 2 + .5 + up * .6, sit: up < .5 ? 1 : 0, t: T, expr: up > .3 ? 'shock' : 'sad', noBlink: up > .3 ? 1 : 0 });
    C([1.2, 1.45, 1.4], [-.8, .65, -1.9], [1.1, 1.42, 1.25], [-.8, .65, -1.9], k, 42);
  });
  S(16, 17, { w: 4 }, { w: 18 }, 'town', 'dawn', ({ k, T }) => {   // every morning on the pond: the ice holds under him
    A.leo({ ...skate(T, POND.x - 2.0, POND.x + 2.0, wt(16, 4) - .3, 4.5), y: .06, z: POND.z + .4, yaw: PI / 2, t: T, expr: 'happy' });
    FR.wide([POND.x, .5, POND.z + .4], 4.6, 3.0, PI / 2 + .55, k, { pitch: .2 });
  });
  S(16, 17, { w: 18 }, 1, 'kids', 'night', ({ k, T }) => {
    nightBea(T); floorMom(T); kids.clock('5:12');
    A.leo({ x: -.7, y: 0, z: -1.6, yaw: .35, headYaw: -.7, t: T, expr: 'determined' });
    C([.5, 1.45, 1.9], [-1.0, .75, -1.9], [.42, 1.4, 1.6], [-1.0, .75, -1.9], k, 44);
  });
  // 17 "At dawn, I whispered, come with me. And she heard me."
  S(17, 18, 0, { w: 7 }, 'kids', 'dawn', ({ k, T }) => {
    nightBea(T); floorMom(T); kids.clock('7:00');
    A.leo({ x: -2.87, y: .95, z: -3.2, yaw: .35, sit: 1, t: T, expr: 'smile', lean: .15, headYaw: .55, headPitch: .3, ...ACT.talk(T) });   // beside her on the bed, at her ear
    C([-.6, 1.95, -2.75], [-2.3, 1.35, -3.3], [-.65, 1.9, -2.85], [-2.3, 1.35, -3.3], k, 42);
  });
  S(17, 18, { w: 7 }, 1, 'kids', 'dawn', ({ k, T }) => {
    nightBea(T, { expr: T > wt(17, 9) - .15 ? 'neutral' : 'closed', noBlink: 1 });   // her eyes open
    A.leo({ x: -2.87, y: .95, z: -3.2, yaw: .35, sit: 1, t: T, expr: 'smile', lean: .15, headYaw: .55, headPitch: .3 });
    C([.4, 2.2, -1.1], [-2.4, 1.35, -3.2], [.3, 2.18, -1.2], [-2.4, 1.35, -3.2], k, 38);   // both of them: Leo at her ear, her eyes opening
  });
  // 18 BEA "Leo? Leo? I knew you were here."
  S(18, 19, 0, 1, 'kids', 'dawn', ({ k, T }) => {
    floorMom(T); kids.clock('7:01');
    const look = T < wt(18, 1) + .1 ? Math.sin((T - BE[18].start) * 5) * .6 : .25;
    A.beaH({ x: -2.0, y: .95, z: -2.7, yaw: .5, sit: 1, t: T, expr: T > wt(18, 2) ? 'smile' : 'worried', headYaw: look, ...ACT.talk(T, 'BEA'), talkExpr: T > wt(18, 2) ? 'smile' : 'worried' });   // she looks round the room, not quite at him
    A.leo({ x: -2.68, y: .95, z: -3.2, yaw: .9, sit: 1, t: T, expr: 'happy' });
    C([.2, 1.6, 1.0], [-1.7, 1.0, -2.5], [.1, 1.58, .8], [-1.7, 1.0, -2.5], k, 42);
  });
  // 19 "We slipped out the front. She followed my voice to the pond. The ice looked fine to me. It never creaks under me."
  const DOOR = [-9.85, 46.4];   // the house's front door (episode 3's house faces +x)
  S(19, 20, 0, { w: 5 }, 'town', 'dawn', ({ k, T }) => {
    const u = clamp((T - BE[19].start + .2) / 2.2);
    A.leo({ ...ACT.walkTo([DOOR[0] + 1.7, DOOR[1] + .9], [DOOR[0] + 2.3, DOOR[1] + 2.5], u), y: .06, t: T, expr: 'smile' });
    A.bea({ ...ACT.walkTo([DOOR[0] + .35, DOOR[1]], [DOOR[0] + 1.2, DOOR[1] + .9], u), y: .22, t: T, expr: 'neutral', headYaw: .3 });
    C([DOOR[0] + 6, 1.6, DOOR[1] + 1.5], [DOOR[0] + .6, .8, DOOR[1] + .3], [DOOR[0] + 5.6, 1.55, DOOR[1] + 1.4], [DOOR[0] + .6, .8, DOOR[1] + .4], k, 44);
  });
  S(19, 20, { w: 5 }, { w: 12 }, 'town', 'dawn', ({ k, T }) => {   // round the house to the pond behind it, Bea a few steps behind his voice
    const u = clamp((T - wt(19, 5) + .2) / 3.2);
    A.leo({ ...ACT.walkTo([-14, 50.5], [POND.x + 3.2, POND.z + 1.0], u), y: .06, t: T, expr: 'smile', ...ACT.talk(T) });
    A.bea({ ...ACT.walkTo([-12.6, 51.0], [POND.x + 4.4, POND.z + .6], u), y: .06, t: T, expr: 'neutral', headYaw: -.2 });
    C([-24.5, 2.0, 52.5], [-16.5, .6, 49.5], [-24.0, 1.9, 52.2], [-17.5, .6, 49.0], k, 44);
  });
  S(19, 20, { w: 12 }, 1, 'town', 'dawn', ({ k, T }) => {
    A.leo({ x: LEO.x, y: .06, z: LEO.z, yaw: PI / 2 - .2, t: T, expr: 'smile', armR: [-1.4, -.2] });
    A.bea({ x: BEA0.x, y: .06, z: BEA0.z, yaw: -PI / 2, t: T, expr: 'worried', headPitch: .25 });
    C([LEO.x - 3.3, .65, LEO.z + 1.6], [BEA0.x - 1.2, .35, BEA0.z], [LEO.x - 3.0, .62, LEO.z + 1.42], [BEA0.x - 1.2, .35, BEA0.z], k, 44);   // low behind him on the ice: it holds; Bea on the bank
  });

  // 22 "Then I remembered. The same spot. I fell through it, the winter I turned six. That's why Mom covered my mirror. Empty mirrors can hear each other."
  const HX = BEA0.x - 4 * STEP, HZ = BEA0.z;   // the hole
  const hole = (T) => { pond.set(HX, HZ, 1, 1); mitten.visible = true; mitten.position.set(HX + .12, .085 + Math.sin(T * 2) * .006, HZ - .1); mitten.rotation.y = .6; };
  S(22, 23, 0, { w: 6 }, 'town', 'dawn', ({ k, T }) => {
    hole(T); A.leo({ x: HX - .75, y: .06, z: HZ + .3, yaw: PI / 2 - .3, t: T, expr: 'shock', headPitch: .45, noBlink: 1 });
    C([HX + 2.2, 1.6, HZ + 2.6], [HX - .35, .55, HZ + .1], [HX + 2.0, 1.55, HZ + 2.45], [HX - .35, .55, HZ + .1], k, 44);
  });
  S(22, 23, { w: 6 }, { w: 15 }, 'town', 'night', ({ k, T }) => {   // four years ago: the same hole, his scarf on the ice
    pond.set(HX, HZ, 1, 1); scarf.visible = true; scarf.position.set(HX - .95, .085, HZ - .25); scarf.scale.set(1.6, 1, 1.4); scarf.rotation.y = .4;
    C([HX + 2.2, 1.5, HZ + 2.4], [HX - .1, .1, HZ], [HX + 2.0, 1.4, HZ + 2.2], [HX - .1, .1, HZ], k, 44);
  });
  const MIRX = KR.XW - .78;   // where Leo stands at his mirror
  S(22, 23, { w: 15 }, { w: 21 }, 'kids', 'day', ({ k, T }) => {   // the reveal: the cloth slides off and the mirror is empty
    kids.slide(ease(clamp((T - wt(22, 17)) / .8)));
    A.leo({ x: MIRX, y: 0, z: KR.mir.z, yaw: PI / 2, t: T, expr: 'sad' });
    C([1.35, 1.5, .55], [KR.XW, 1.05, KR.mir.z + .05], [1.5, 1.48, .65], [KR.XW, 1.05, KR.mir.z + .05], k, 44);   // from his left: the mirror where his reflection should be, and nobody
  });
  S(22, 23, { w: 21 }, { w: 24 }, 'bath', 'day', ({ k, T }) => {
    for (const m of stool) m.visible = true;
    C([.2, 1.6, 1.2], [-.1, 1.5, BATH.ZW], [.15, 1.6, 1.0], [-.1, 1.52, BATH.ZW], k, 40);   // Bea's mirror, nobody
  });
  S(22, 23, { w: 24 }, 1, 'kids', 'day', ({ k, T }) => {
    kids.slide(1); A.leo({ x: MIRX, y: 0, z: KR.mir.z, yaw: PI / 2, t: T, expr: 'sad', headPitch: .1 });
    C([1.4, 1.5, 3.25], [KR.XW, 1.05, KR.mir.z - .05], [1.55, 1.48, 3.15], [KR.XW, 1.05, KR.mir.z - .05], k, 44);
  });
  // 23 "I brought her here. Mom was right. The mirror is never wrong."
  S(23, 24, 0, 1, 'town', 'dawn', ({ k, T }) => {
    hole(T); A.leo({ x: HX - 1.0, y: .12, z: HZ + .25, yaw: PI / 2 - .2, sit: 1, t: T, expr: 'cry', headPitch: .4 });
    C([HX - 1.9, 1.9, HZ + 3.6], [HX - .55, .5, HZ + .15], [HX - 1.75, 1.74, HZ + 3.25], [HX - .55, .5, HZ + .15], k, 44);
  });

  // ===== E =====
  // 24 "The water went still. Then a small, cold hand found mine. The first hand I've held in four years."
  S(24, 25, 0, { w: 4 }, 'town', 'dawn', ({ k, T }) => {
    hole(T); A.leo({ x: HX - 1.0, y: .12, z: HZ + .25, yaw: PI / 2 - .2, sit: 1, t: T, expr: 'sad', headPitch: .45 });
    C([HX + 2.6, 2.2, HZ + .9], [HX - .2, .1, HZ], [HX + 2.4, 2.1, HZ + .85], [HX - .2, .1, HZ], k, 44);
  });
  S(24, 25, { w: 4 }, 1, 'town', 'dawn', ({ k, T }) => {
    hole(T);
    const look = ease(clamp((T - wt(24, 9)) / .6));
    A.bea({ x: HX - 1.0, y: .06, z: HZ + .95, yaw: PI - .2, t: T, expr: 'smile' });
    A.leo({ x: HX - 1.0, y: .12, z: HZ + .25, yaw: PI / 2 - .2 - look * 1.3, sit: 1, t: T, expr: look > .5 ? 'happy' : 'sad', headPitch: .4 - look * .7 });
    const hb = cast.bea.anchor('handR'); K.grab('leo', [['L', hb]]);
    C([HX - 3.4, 1.05, HZ + .75], [HX - 1.0, .6, HZ + .6], [HX - 3.25, 1.02, HZ + .7], [HX - 1.0, .6, HZ + .6], k, 44);   // in profile: her hand finds his
  }, { allow: [['leo', 'bea']] });
  // 25 BEA "There you are."
  S(25, 26, 0, 1, 'town', 'dawn', ({ k, T }) => {
    hole(T);
    A.bea({ x: HX - 1.0, y: .06, z: HZ + .95, yaw: PI - .2, t: T, expr: 'happy', headPitch: .25, ...ACT.talk(T, 'BEA'), talkExpr: 'happy' });   // she looks straight at him
    A.leo({ x: HX - 1.0, y: .12, z: HZ + .25, yaw: .1, sit: 1, t: T, expr: 'happy', headPitch: -.35 });
    const hb = cast.bea.anchor('handR'); K.grab('leo', [['L', hb]]);
    C([HX - 3.6, 1.2, HZ - .25], [HX - 1.0, .75, HZ + .6], [HX - 3.5, 1.18, HZ - .2], [HX - 1.0, .75, HZ + .6], k, 44);
  }, { allow: [['leo', 'bea']] });
  // 26 "Now Mom keeps two mirrors covered. Bea and I skate every morning, and the ice never cracks."
  S(26, 27, 0, { w: 6 }, 'bath', 'day', ({ k, T }) => {
    const up = ease(clamp((T - BE[26].start) / .5)), d = ease(clamp((T - wt(26, 5) + .35) / .4));   // she draws the cloth down over the glass
    const HH = BATH.mir.y1 - BATH.mir.y0 + .35, TOP = (BATH.mir.y0 + BATH.mir.y1) / 2 - .05 + HH / 2;
    bath.cloth.visible = d > 0; bath.cloth.scale.y = Math.max(.01, d); bath.cloth.position.y = TOP - d * HH / 2;
    both('mom', { x: -.7, y: 0, z: MZ + .1, yaw: PI - .35, t: T, expr: 'sad', armL: [-.3 - up * 1.7, .2], armR: [-.3 - up * 1.7, .2] });   // to one side, so the cloth on the glass reads
    C([1.35, 1.68, 1.45], [-.3, 1.4, BATH.ZW - .2], [1.25, 1.65, 1.3], [-.3, 1.42, BATH.ZW - .2], k, 50);   // the bride's angle, wider: Mom and the cloth both readable
  }, { allow: [['mom', 'momT']] });
  S(26, 27, { w: 6 }, 1, 'town', 'dawn', ({ k, T }) => {   // hand in hand, the ice whole
    const sk = skate(T, POND.x + 2.6, POND.x - .2, wt(26, 6) - .3, 4.2);
    A.leo({ ...sk, y: .06, z: POND.z + .1, yaw: -PI / 2, t: T, expr: 'happy' });
    A.bea({ ...sk, x: sk.x, y: .06, z: POND.z + .75, yaw: -PI / 2, t: T, expr: 'happy' });
    const hb = cast.bea.anchor('handR'); K.grab('leo', [['L', hb]]);
    FR.wide([sk.x, .45, POND.z + .4], 3.2, 2.4, -PI / 2 - .3, k, { pitch: .16, orbit: .3 });   // from just ahead: side by side, hand in hand
  }, { allow: [['leo', 'bea']] });   // hand in hand
  // 27 "In this town, an empty mirror doesn't mean you're gone."
  S(27, 999, 0, 1, 'kids', 'day', ({ k, T }) => {   // the cloth is off; the two of them stand hand in hand in front of the mirror, which shows the room and nobody
    kids.slide(1);
    A.bea({ x: KR.XW - 1.15, y: 0, z: KR.mir.z + .05, yaw: PI / 2 - .35, t: T, expr: 'smile' });
    A.leo({ x: KR.XW - 1.2, y: 0, z: KR.mir.z + .6, yaw: PI / 2 - .35, t: T, expr: 'smile' });
    const hb = cast.bea.anchor('handR'); K.grab('leo', [['L', hb]]);
    C([.2, 1.5, -1.0], [3.25, 1.0, 2.2], [.42, 1.46, -.78], [3.25, 1.0, 2.2], k, 50);   // the reveal's side angle: their reflections should be right there in the glass
  }, { allow: [['leo', 'bea']] });

  // test cut (window.TEST_RANGES): only these ranges are used by the test composition
  return K.finish();
}
