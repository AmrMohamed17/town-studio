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
      beaH: { skin: '#f2d2b0', hair: 'pigtails', hairColor: '#8a4a2a', top: '#f2a6c0', topKind: 'tee', pants: '#f2a6c0', shoes: '#f6f2ea', height: .55, seed: 22, face: { lashes: 1, blush: 1 }, cuff: '#e88aa8' },   // Bea at home, in pyjamas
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
  const { S, A, C, FR, ACT, cast, wt, BE, ix, lerp, clamp, ease, PI } = K;

  // ---------- sets ----------
  const home = makeHome(K.town.scene); snowTown(K.town);
  const pond = makePond(K.town.scene);
  const bath = makeBathroom(); K.SCN.bath = bath;
  for (const t of ['womanT', 'jakeT']) { cast[t].keepParent = true; bath.mirror.add(cast[t].root); }   // reflections live in the mirrored room
  blackEye(cast.jakeT); veil(cast.bride); veil(cast.brideT); ring(cast.brideT, 'L');
  for (const t of ['brideT', 'rayT', 'momT']) { cast[t].keepParent = true; bath.mirror.add(cast[t].root); }
  const kids = makeKidsRoom(); K.SCN.kids = { scene: kids.scene, exp: kids.exp, env: kids.env, setup: (s) => kids.light(s.mode || 'night') };
  const kit = makeKitchen2(); K.SCN.kitchen = { scene: kit.scene, exp: kit.exp, env: kit.env, setup: (s) => kit.light(s.mode || 'day') };
  K.hooks.reset.push(() => { kids.slide(0); kids.clock('7:40'); });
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

  // test cut (window.TEST_RANGES): only these ranges are used by the test composition
  return K.finish();
}
