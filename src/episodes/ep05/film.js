// Episode 5 "The Clock". Built with the shot and action kit (src/engine/kit.js = episode 3's code), episode 3's house and
// episode 4's kitchen, plus this episode's sets (the countdown clock, Grandpa's room, the hospital ward).
// Beat numbers below are the story numbers ("i") in narration2.json / timeline.json.
import * as THREE from 'three';
import { makeKit, GRADES } from '../../engine/kit.js';
import { makeBedroom } from '../../engine/world.js';
import { makeCrowd } from '../../engine/crowd.js';
import { makeHome, HOME } from '../ep03/sets.js';
import { makeKitchen2 } from '../ep04/sets.js';
import { makeClock, CLOCK, makeSnowSquare, makeGrandpaRoom, GR, makeWard, WARD } from './sets.js';

GRADES.old = [1.05, .55, .42, [1.08, 1.0, .86]];   // the winter of 1979: faded, warm

export function createFilm(canvas, TL, opts = {}) {
  const K = makeKit(canvas, TL, opts, {
    town: { rule: [['TOWN RULE', 'bold 54px Georgia, serif', '#ffe9b0'], ['WHEN THE CLOCK', 'bold 40px Georgia, serif'], ['HITS ZERO,', 'bold 44px Georgia, serif'], ['SOMEONE DIES', 'bold 44px Georgia, serif']] },
    cast: {
      me: { skin: '#e9b98f', hair: 'messy', hairColor: '#3a2a20', top: '#e8843a', topKind: 'hoodie', pants: '#2f3550', shoes: '#f1efe9', height: .64, seed: 3, face: { freckles: 1 }, cuff: '#c86a2a', hem: '#c86a2a' },
      meA: { skin: '#e9b98f', hair: 'short', hairColor: '#3a2a20', top: '#e8843a', topKind: 'hoodie', pants: '#2f3550', shoes: '#f1efe9', height: .86, seed: 3, face: { freckles: 1, brow: '#3a2a20' }, cuff: '#c86a2a', hem: '#c86a2a' },
      gpa: { skin: '#f0c8a8', hair: 'old', hairColor: '#e8e8e8', top: '#6a7a5a', topKind: 'cardigan', pants: '#4a4a52', shoes: '#3a2a20', height: .8, seed: 6, face: { wrinkles: 1, glasses: 1, brow: '#e8e8e8' }, cuff: '#55624a' },
      gpaY: { skin: '#f0c8a8', hair: 'short', hairColor: '#5a3a24', top: '#6a7a5a', topKind: 'coat', topOpts: { scarf: '#c8302a' }, pants: '#4a4a52', shoes: '#3a2a20', height: .84, seed: 6, face: { glasses: 1, brow: '#5a3a24' }, cuff: '#55624a', hem: '#3a3a42' },
      gpaO: { skin: '#f2d0b4', hair: 'old', hairColor: '#ffffff', top: '#a8b8c8', topKind: 'tee', pants: '#a8b8c8', shoes: '#f6f2ea', height: .76, seed: 6, face: { wrinkles: 1, brow: '#ffffff' }, cuff: '#98a8b8' },
      ray: { skin: '#e8b48c', hair: 'old', hairColor: '#7a5a3a', top: '#4f7a4a', topKind: 'hoodie', pants: '#3a3a44', shoes: '#3a2a20', height: .86, seed: 35, face: { brow: '#7a5a3a' }, cuff: '#3f6a3a', hem: '#2f5a2a' },
      rayO: { skin: '#e8b48c', hair: 'old', hairColor: '#d0d0d0', top: '#4f7a4a', topKind: 'hoodie', pants: '#3a3a44', shoes: '#3a2a20', height: .84, seed: 35, face: { brow: '#d0d0d0', wrinkles: 1 }, cuff: '#3f6a3a', hem: '#2f5a2a' },
      mom: { skin: '#efc4a0', hair: 'bun', hairColor: '#3a2a20', top: '#c86a5a', topKind: 'cardigan', pants: '#3a3a4a', shoes: '#2a2a30', height: .84, seed: 31, face: { lashes: 1 }, cuff: '#a8504a' },
      doctor: { skin: '#c98d62', hair: 'short', hairColor: '#9a9a9a', top: '#f4f4f0', topKind: 'coat', pants: '#3a4a6a', shoes: '#2a2a30', height: .86, seed: 33, face: { glasses: 1, brow: '#9a9a9a' }, cuff: '#d8d8d0' },
      doc2: { skin: '#f0c8a8', hair: 'short', hairColor: '#2c2320', top: '#f4f4f0', topKind: 'coat', pants: '#4f8a8a', shoes: '#f1efe9', height: .84, seed: 41, face: { brow: '#2c2320' }, cuff: '#d8d8d0' },
      nurse: { skin: '#8d5a3c', hair: 'bun', hairColor: '#1c1a1a', top: '#7fc8c8', topKind: 'tee', pants: '#7fc8c8', shoes: '#f1efe9', height: .8, seed: 42, face: { lashes: 1 }, cuff: '#6ab0b0' },
      p0: { skin: '#f0c8a8', hair: 'old', hairColor: '#ffffff', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .78, seed: 50, face: { wrinkles: 1, glasses: 1 } },
      p1: { skin: '#c98d62', hair: 'bun', hairColor: '#e0e0e0', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .76, seed: 51, face: { wrinkles: 1, lashes: 1 } },
      p2: { skin: '#e9b98f', hair: 'old', hairColor: '#d8d8d8', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .8, seed: 52, face: { wrinkles: 1 } },
      p3: { skin: '#f2d0b4', hair: 'long', hairColor: '#f0f0f0', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .76, seed: 53, face: { wrinkles: 1, glasses: 1 } },
      p4: { skin: '#8d5a3c', hair: 'old', hairColor: '#e8e8e8', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .8, seed: 54, face: { wrinkles: 1 } },
      p5: { skin: '#f0c8a8', hair: 'bob', hairColor: '#ffffff', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .76, seed: 55, face: { wrinkles: 1, lashes: 1 } },
    },
  });
  const { S, A, FR: FR0, ACT, cast, wt, BE, lerp, clamp, ease, PI } = K;
  // episode 4's motion match: explicit cameras travel MOVE times further about the same midpoint; framed shots push and orbit more
  const MOVE = 2.6, ex = (a, b, s) => a.map((v, i) => (v + b[i]) / 2 + (v - b[i]) / 2 * s);
  const C = (p0, l0, p1, l1, k, fov) => K.C(ex(p0, p1, MOVE), ex(l0, l1, MOVE), ex(p1, p0, MOVE), ex(l1, l0, MOVE), k, fov);
  const FR = { ...FR0, wide: (c, w, h, yaw, k, o = {}) => FR0.wide(c, w, h, yaw, k, { push: .2, orbit: .12, ...o }), full: (who, yaw, k, o = {}) => FR0.full(who, yaw, k, { push: .22, orbit: .12, ...o }), two: (a, b, yaw, k, o = {}) => FR0.two(a, b, yaw, k, { push: .18, orbit: .1, ...o }), face: (who, yaw, k, o = {}) => FR0.face(who, yaw, k, { push: .16, orbit: .08, ...o }) };

  // ---------- sets ----------
  const home = makeHome(K.town.scene);
  const clock = makeClock(K.town.scene); const snow = makeSnowSquare(K.town.scene);
  const gr = makeGrandpaRoom(); K.SCN.gr = { scene: gr.scene, exp: gr.exp, env: gr.env, setup: (s) => gr.light(s.mode) };
  const bed = makeBedroom(); K.SCN.ray = { scene: bed.scene, exp: 1.05, env: .5 };
  const ward = makeWard(); K.SCN.ward = { scene: ward.scene, exp: ward.exp, env: ward.env };
  const kit = makeKitchen2(); K.SCN.kitchen = { scene: kit.scene, exp: kit.exp, env: kit.env, setup: (s) => kit.light(s.mode === 'dusk' ? 'night' : 'day') };
  K.hooks.post.push((s) => { K.renderer.toneMappingExposure *= ({ kitchen: .84, ward: .82 })[s.set] ?? 1; });
  // the crowd in the square (instanced extras), around the clock but clear of the cast's marks
  const crowd = makeCrowd({ n: 46, seed: 5, place: (i, r) => { const a = r() * PI * 2, R = 4.2 + r() * 7.5; return { x: CLOCK.x + Math.cos(a) * R * 1.2, z: CLOCK.z + 3.5 + Math.sin(a) * R * .7, yaw: PI + Math.atan2(Math.cos(a), Math.sin(a)) * .3 }; } });
  K.town.scene.add(crowd.group);
  // the doctor's hat (a prop that moves from his head to his hand) and a coffee cup
  const hat = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#3a3a44', roughness: .8 }); const b = new THREE.Mesh(new THREE.BoxGeometry(.62, .04, .62), m); hat.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(.42, .22, .42), m); c.position.y = .12; hat.add(c); const band = new THREE.Mesh(new THREE.BoxGeometry(.43, .05, .43), new THREE.MeshStandardMaterial({ color: '#8a3a3a' })); band.position.y = .05; hat.add(band); hat.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
  gr.scene.add(hat); K.extras.hat = hat;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(.05, .04, .13, 12), new THREE.MeshStandardMaterial({ color: '#f4f1ea' })); K.town.scene.add(cup); K.extras.cup = cup;
  K.hooks.reset.push(() => { clock.reset(); snow.set(false); crowd.update(0, { visible: false }); gr.key.visible = false; gr.lid.position.set(0, .155, 0); gr.lid.rotation.set(0, 0, 0); gr.blanket.position.set(0, .82, .4); gr.blanket.scale.z = 1; });

  // ---------- helpers ----------
  const CX = CLOCK.x, CZ = CLOCK.z;
  const dispCam = (k, dz = 0) => K.C([0, 5.1, CZ + 8.4 + dz], [0, 6.12, CZ], [0, 5.3, CZ + 7.2 + dz], [0, 6.14, CZ], k, 36);
  const gy = (x, z) => { const dx = Math.abs(x - CX), dz = Math.abs(z - CZ); return dx < 1.4 && dz < 1.4 ? .5 : dx < 1.7 && dz < 1.7 ? .25 : 0; };   // standing on the clock's steps
  const at = (who, st) => A[who]({ y: gy(st.x, st.z), ...st });
  // the display: from `from` seconds, counting down in real time from shot time t0
  const count = (T, t0, from) => Math.max(0, from - (T - t0));
  const crowdOn = (T, o = {}) => crowd.update(T, { mode: 'idle', look: [CX, CZ], ...o });
  // lying in Grandpa's bed (head toward the headboard), the blanket on top
  const roomCam = (k, dz = 0) => K.C([GR.bed.x + 2.6, 2.5, GR.bed.z + 2.5], [GR.bed.x - .5, .95, GR.bed.z - .55 + dz * .4], [GR.bed.x + 2.4, 2.42, GR.bed.z + 2.25], [GR.bed.x - .5, .95, GR.bed.z - .55 + dz * .4], k, 50);   // from the bed's right, across it to the visitors' faces
  const inBed = (who, T, st = {}) => { A[who]({ x: GR.bed.x, y: .79, z: GR.bed.z + .55, yaw: 0, lie: 1, t: T, idle: 0, ...st, headPitch: .55 + (st.headPitch || 0) * .3 }); gr.blanket.position.set(0, 1.11, .45); gr.blanket.scale.z = .95; };   // chin toward the chest: the face turns to the foot of the bed
  const sitBed = (who, T, st = {}) => A[who]({ x: GR.bed.x, y: .7, z: GR.bed.z - .55, yaw: 0, sit: 1, t: T, ...st });
  const TIN = new THREE.Vector3(GR.tin.x + .45, GR.tin.y + .1, GR.tin.z + .3);

  // ===== A =====
  // 0 "In this town, a giant clock counts down to the next death."
  S(0, 1, 0, { w: 3 }, 'town', 'morning', ({ k, T }) => {
    clock.show(count(T, 0, 3 * 3600 + 12 * 60 + 46)); clock.turn(T); crowdOn(T, { mode: 'walk', walkDir: PI, speed: .5 });
    FR.establish([9, 16, -28], [0, 3, -60], [6, 12, -36], [0, 4, -62], k);
  });
  S(0, 1, { w: 3 }, 1, 'town', 'morning', ({ k, T }) => {
    clock.show(count(T, 0, 3 * 3600 + 12 * 60 + 46)); clock.turn(T); crowdOn(T, { look: [CX, CZ] });
    A.ray({ x: 2.6, y: 0, z: CZ + 6.5, yaw: PI + .3, t: T, expr: 'worried', headPitch: -.45 });
    C([3.6, .9, CZ + 10.5], [0, 5.6, CZ], [3.1, 1.0, CZ + 9.4], [0, 5.9, CZ], k, 46);   // low, looking up at the display, a man in front
  });
  // 1 "When it hits zero, somebody dies. Right on time. Then it starts again."
  S(1, 2, 0, { w: 6 }, 'town', 'morning', ({ k, T }) => {
    const left = Math.max(0, 3 - (T - BE[1].start) * 3.4); clock.show(left, left <= 0 ? '#ffffff' : '#ff5a3c'); clock.turn(T); crowdOn(T, { expr: left <= 0 ? 'shock' : 'smile', look: [CX, CZ] });
    dispCam(k);   // the display, close: 00:00:03 ... 00:00:00
  });
  S(1, 2, { w: 6 }, { w: 9 }, 'town', 'morning', ({ k, T }) => {
    clock.show(0, '#ffffff'); clock.turn(T);
    at('doc2', { x: 1.6, z: CZ + 4.4, yaw: PI + .2, t: T, expr: 'neutral', armL: [-1.5, -.35], headPitch: .35 });   // he checks his watch
    at('ray', { x: -.4, z: CZ + 5.1, yaw: PI - .35, t: T, expr: 'sad', headPitch: -.3 });
    FR.two('doc2', 'ray', PI - .25, k, { pitch: .05 });
  });
  S(1, 2, { w: 9 }, 1, 'town', 'morning', ({ k, T }) => {
    const jump = T > wt(1, 11) - .15; clock.show(jump ? count(T, wt(1, 11), 41 * 3600 + 7 * 60 + 13) : 0, jump ? '#ff5a3c' : '#ffffff'); clock.turn(T); crowdOn(T, { mode: jump ? 'walk' : 'idle', walkDir: PI, speed: .4 });
    C([-6, 2.2, CZ + 13], [0, 4.2, CZ], [-5, 2.4, CZ + 11.5], [0, 4.4, CZ], k, 44);
  });
  // 2 "Under one hour, Uncle Ray hides under his bed. Forty times now. Still alive. Still single."
  S(2, 3, 0, { w: 3 }, 'town', 'morning', ({ k, T }) => {
    clock.show(count(T, BE[2].start, 59 * 60 + 12)); clock.turn(T); crowdOn(T, { mode: 'walk', walkDir: 0, speed: 1.6, expr: 'shock' });   // everyone hurries home
    at('ray', { ...ACT.walkTo([1.5, CZ + 4], [3.5, CZ + 9], k), run: 1, t: T, expr: 'scared' });
    FR.full('ray', .35, k, { pitch: .06 });
  });
  const RB = { x: 1.4, z: -2.2 };   // Ray's bed (world.makeBedroom): legs at x +-1.05, z +-1.6 round this point; the frame's underside at .6
  S(2, 3, { w: 3 }, { w: 12 }, 'ray', 'day', ({ k, T }) => {
    A.ray({ x: RB.x + .75, y: .02, z: RB.z + .3, yaw: -PI / 2, lie: -1, t: T, idle: 0, expr: T > wt(2, 9) ? 'worried' : 'scared', headPitch: -1.25, noBlink: 1 });   // flat on his belly, peeking out from under the side
    C([-1.6, .45, -.6], [.6, .35, -1.9], [-1.4, .42, -.8], [.6, .33, -1.9], k, 46);
  });
  S(2, 3, { w: 12 }, 1, 'ray', 'day', ({ k, T }) => {
    const single = T > wt(2, 14) - .1;
    A.ray({ x: RB.x - .3, y: 0, z: RB.z + 2.3, yaw: .2, t: T, expr: single ? 'sad' : 'smirk', ...(single ? { headPitch: .25 } : ACT.SHOW) });
    K.C([RB.x + .3, 1.35, 3.7], [RB.x - .3, .95, RB.z + 2.3], [RB.x + .25, 1.33, 3.45], [RB.x - .3, .95, RB.z + 2.3], k, 44);
  });
  // 3 "Doctors don't even run anymore. What's the point?"
  S(3, 4, 0, 1, 'town', 'morning', ({ k, T }) => {
    clock.show(count(T, BE[3].start, 9)); clock.turn(T); crowdOn(T, { look: [CX, CZ], expr: 'shock' });
    const w = ACT.walkTo([-3.2, CZ + 6.2], [-.6, CZ + 6.6], k); at('doc2', { ...w, walk: .55, phase: T * 4, t: T, expr: 'smile', armR: [-1.9, -.5] });
    const g = K.gripOf('doc2', 'R'); K.put('cup', g.x, g.y + .04, g.z);
    FR.wide([-1.6, 2.4, CZ + 4], 5.2, 7.4, .2, k, { pitch: .08 });   // he strolls past, coffee in hand, the clock at nine seconds behind him
  });
  // 4 "It only stopped once. The winter of seventy-nine, the gears froze for three weeks. Nobody died. Grandpa calls it the lucky winter."
  const WINTER = { look: 'old' };
  const winter = (T, o = {}) => { snow.set(true); clock.ice.visible = true; clock.show('02:14:07', '#ff8a6c'); clock.turn(0); crowdOn(T, { look: [CX, CZ], ...o }); };
  S(4, 5, 0, { w: 4 }, 'town', 'morning', ({ k, T }) => {
    clock.show(count(T, BE[4].start, 2 * 3600 + 14 * 60 + 8)); clock.turn(T);
    dispCam(k);
  });
  S(4, 5, { w: 4 }, { w: 14 }, 'town', 'snow', ({ k, T }) => {
    winter(T, { expr: 'shock' });
    C([7, 3.2, CZ + 14], [0, 4.5, CZ], [5.6, 3.6, CZ + 11.5], [0, 4.8, CZ], k, 44);   // the square under snow, the clock iced up
  }, WINTER);
  S(4, 5, { w: 14 }, { w: 16 }, 'town', 'snow', ({ k, T }) => {
    winter(T, { mode: 'cheer', expr: 'happy', wave: .6 });
    FR.wide([0, 1.2, CZ + 6], 7, 5.6, -.15, k, { pitch: .12 });
  }, WINTER);
  S(4, 5, { w: 16 }, 1, 'town', 'snow', ({ k, T }) => {
    winter(T, { mode: 'cheer', expr: 'happy', wave: .4 });
    at('gpaY', { x: .9, z: CZ + 2.6, yaw: .35, t: T, ...ACT.laugh(T) });
    FR.full('gpaY', .45, k, { pitch: .05 });
  }, WINTER);

  // ===== B =====
  // 5 "Grandpa looked after that clock for fifty years. He taught me every gear, every spring, and where he hides the key."
  const BACK = { x: .1, z: CZ - 1.25 };   // where you stand to work at the open back door
  const grip = (who) => K.gripOf(who, 'R');
  const holdWrench = (who) => { const p = grip(who); clock.wrench.visible = true; clock.wrench.position.copy(clock.group.worldToLocal(p.clone())).add(new THREE.Vector3(0, .12, 0)); clock.wrench.rotation.set(0, 0, .3); };
  S(5, 6, 0, { w: 8 }, 'town', 'morning', ({ k, T }) => {
    clock.setDoor(1); clock.turn(T); clock.show(count(T, 0, 20 * 3600));
    at('gpa', { x: BACK.x - .15, z: BACK.z - .2, yaw: 0, t: T, expr: 'smile', armR: [-1.55, -.1], armL: [-.4, .2] }); holdWrench('gpa');
    at('me', { x: BACK.x + 1.05, z: BACK.z - .35, yaw: -.6, t: T, expr: 'happy', headPitch: -.15 });
    C([2.4, 1.6, CZ - 5.2], [.2, 1.25, CZ - .9], [2.0, 1.55, CZ - 4.6], [.2, 1.25, CZ - .9], k, 44);   // behind the clock: the open door, the gears, the two of them
  });
  S(5, 6, { w: 8 }, { w: 15 }, 'town', 'morning', ({ k, T }) => {
    clock.setDoor(1); clock.turn(T);
    const pt = T > wt(5, 11) - .1;
    at('gpa', { x: BACK.x - .25, z: BACK.z - .3, yaw: PI / 2 + .55, t: T, ...ACT.talk(T), ...(pt ? { armL: [-1.6, .25] } : {}) });
    at('me', { x: BACK.x + .65, z: BACK.z - .45, yaw: -PI / 2 - .55, t: T, expr: 'smile', headPitch: -.1 });
    FR.two('gpa', 'me', PI + .15, k, { pitch: .04, y: 1.0, w: 2.6 });   // from behind the clock: their faces, the open door and the gears
  });
  S(5, 6, { w: 15 }, 1, 'gr', 'day', ({ k, T }) => {
    const drop = ease(clamp((T - wt(5, 18) + .1) / .5));
    A.gpa({ x: GR.tin.x - .1, y: 0, z: GR.tin.z + .25, yaw: PI / 2 + .1, t: T, expr: 'smirk', armR: [-1.45 - drop * .25, -.15], headYaw: -.7 * drop });
    gr.key.visible = drop < 1; if (drop < 1) { const p = grip('gpa'); gr.key.position.set(lerp(p.x, TIN.x, drop), lerp(p.y - .06, TIN.y + .05, drop), lerp(p.z, TIN.z, drop)); }
    gr.lid.position.set(-.13, .09, 0); gr.lid.rotation.z = 1.3;   // the lid off, leaning
    K.C([1.0, 1.55, .7], [GR.tin.x + .3, 1.2, GR.tin.z + .2], [1.15, 1.52, .5], [GR.tin.x + .3, 1.2, GR.tin.z + .2], k, 44);   // his side, the tin; he looks back at us (the boy)
  });
  // 6 "He always says, every clock can be stopped, kid. Except that one."
  S(6, 7, 0, { w: 9 }, 'town', 'morning', ({ k, T }) => {
    clock.turn(T); clock.show(count(T, 0, 7 * 3600 + 3 * 60));
    at('gpa', { x: -.8, z: CZ + 4.2, yaw: PI - .15, sit: 1, y: .45, t: T, ...ACT.talk(T), armL: [-.4, .4] });   // on the bench
    at('me', { x: .45, z: CZ + 4.25, yaw: PI + .3, sit: 1, y: .38, t: T, expr: 'smile', headYaw: -.4 });
    K.C([1.5, 1.25, CZ + 1.9], [-.3, .9, CZ + 4.2], [1.35, 1.22, CZ + 2.15], [-.3, .9, CZ + 4.2], k, 44);   // from in front of the bench, at an angle
  });
  S(6, 7, { w: 9 }, 1, 'town', 'morning', ({ k, T }) => {
    clock.turn(T); clock.show(count(T, 0, 7 * 3600 + 3 * 60));
    const up = ease(clamp((T - wt(6, 9)) / .4));
    at('gpa', { x: -.8, z: CZ + 4.2, yaw: PI - .15, sit: 1, y: .45, t: T, expr: 'neutral', armR: [-.4 - up * 2.3, .15], headPitch: -.45 * up });
    at('me', { x: .45, z: CZ + 4.25, yaw: PI + .3, sit: 1, y: .38, t: T, expr: 'neutral', headPitch: -.4 * up });
    C([-2.0, .7, CZ + 8.6], [0, 4.4, CZ], [-1.7, .75, CZ + 8.0], [0, 4.6, CZ], k, 50);   // low behind them: two small heads, the clock towering
  });
  const BENCH = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: .8 }); for (const [w, h, d, y, z] of [[2.2, .08, .5, .46, 0], [2.2, .5, .08, .75, .24]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(0, y, z); b.castShadow = true; BENCH.add(b); } for (const dx of [-.95, .95]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.08, .46, .45), new THREE.MeshStandardMaterial({ color: '#2c3038' })); l.position.set(dx, .23, 0); BENCH.add(l); } }
  BENCH.position.set(-.3, 0, CZ + 4.05); K.town.scene.add(BENCH);

  // ===== C =====
  // 7 "Until last March. Grandpa got sick."
  S(7, 8, 0, { w: 3 }, 'town', 'morning', ({ k, T }) => {
    C([HOME.x + 14, 3.2, HOME.z + 6], [HOME.x, 2.0, HOME.z], [HOME.x + 12, 3.0, HOME.z + 5], [HOME.x, 2.0, HOME.z], k, 46);   // the family house
  });
  S(7, 8, { w: 3 }, 1, 'gr', 'day', ({ k, T }) => {
    const cough = Math.max(0, Math.sin((T - wt(7, 4)) * 9)) * (T > wt(7, 4) ? 1 : 0);
    inBed('gpa', T, { expr: 'sad', headPitch: -.2 - cough * .15, noBlink: 1 });
    A.me({ x: GR.bed.x - 1.15, y: 0, z: GR.bed.z + .2, yaw: PI / 2 + .25, t: T, expr: 'worried' });
    roomCam(k);
  });
  // 8 "That morning, the clock said six hours. Nobody else in town was sick."
  S(8, 9, 0, { w: 7 }, 'town', 'morning', ({ k, T }) => {
    clock.show(count(T, BE[8].start, 6 * 3600)); clock.turn(T);
    dispCam(k);
  });
  S(8, 9, { w: 7 }, 1, 'town', 'morning', ({ k, T }) => {
    clock.show(count(T, BE[8].start, 6 * 3600)); clock.turn(T); crowdOn(T, { mode: 'walk', walkDir: PI / 2, speed: .5, expr: 'happy' });
    at('ray', { ...ACT.walkTo([-4, CZ + 7.6], [-1.5, CZ + 7.0], k), t: T, expr: 'happy', walk: 1 }); at('doc2', { ...ACT.walkTo([3.5, CZ + 6.4], [1.6, CZ + 6.9], k), t: T, expr: 'smile', walk: 1 });
    FR.wide([0, 2.4, CZ + 5], 8, 7.2, .05, k, { pitch: .1 });   // the whole town healthy, out walking
  });
  // 9 "The doctor tried everything. Then he looked out at the clock, and took off his hat."
  const docHatOn = () => { const h = cast.doctor.anchor('head'); K.put('hat', h.x, h.y - .1, h.z); hat.rotation.set(0, cast.doctor.root.rotation.y, 0); };
  S(9, 10, 0, { w: 4 }, 'gr', 'day', ({ k, T }) => {
    inBed('gpa', T, { expr: 'closed' });
    A.doctor({ x: GR.bed.x - 1.25, y: 0, z: GR.bed.z - .45, yaw: PI / 2 + .2, t: T, expr: 'worried', armL: [-1.0, -.2], armR: [-1.0, .1], lean: .08 }); docHatOn();
    A.mom({ x: GR.bed.x - 1.45, y: 0, z: GR.bed.z + .75, yaw: PI / 2 + .5, t: T, expr: 'worried', ...ACT.CROSS }); A.me({ x: GR.bed.x - .55, y: 0, z: GR.bed.z + 1.6, yaw: PI / 2 + 1.0, t: T, expr: 'worried' });
    roomCam(k, .4);
  }, { allow: [['doctor', 'gpa']] });   // his hands on Grandpa's chest: the examination
  S(9, 10, { w: 4 }, { w: 12 }, 'gr', 'day', ({ k, T }) => {
    const turn = ease(clamp((T - wt(9, 4)) / .7));
    A.doctor({ x: GR.win.x - .2, y: 0, z: -1.95, yaw: lerp(-PI / 2, PI, turn), t: T, expr: 'neutral' }); docHatOn();   // he turns to the window
    C([GR.win.x - 1.3, 1.65, .7], [GR.win.x, 1.6, -2.9], [GR.win.x - 1.2, 1.62, .45], [GR.win.x, 1.6, -2.9], k, 44);   // over his shoulder: the clock far away in the window
  });
  S(9, 10, { w: 12 }, 1, 'gr', 'day', ({ k, T }) => {
    const off = ease(clamp((T - wt(9, 12) + .05) / .6));
    A.doctor({ x: GR.win.x - .2, y: 0, z: -1.95, yaw: .25, t: T, expr: 'sad', headPitch: .2 * off, armR: [-.4 - off * 1.0, .1] });
    const h = cast.doctor.anchor('head'), g = grip('doctor'); K.put('hat', lerp(h.x, g.x, off), lerp(h.y - .1, g.y - .05, off), lerp(h.z, g.z + .1, off)); hat.rotation.set(off * 1.2, .25, 0);
    FR.face('doctor', .25, k, { w: 1.6 });
  });
  // 10 "Four hours. Mom couldn't stop crying. Two hours. Grandpa squeezed my hand."
  const displayShot = (from, b) => ({ k, T }) => { clock.show(count(T, BE[b].start, from)); clock.turn(T); dispCam(k); };
  S(10, 11, 0, { w: 2 }, 'town', 'gold', displayShot(4 * 3600, 10));
  S(10, 11, { w: 2 }, { w: 6 }, 'kitchen', 'day', ({ k, T }) => {
    A.mom({ x: 2.2, y: .45, z: 2.65, yaw: PI, sit: 1, t: T, expr: 'cry', armL: [-1.9, -.4], armR: [-1.9, -.4], headPitch: .35 });   // hands to her face at the table
    C([.6, 1.7, -1.2], [2.2, 1.0, 2.6], [.75, 1.65, -.95], [2.2, 1.0, 2.6], k, 44);
  });
  S(10, 11, { w: 6 }, { w: 8 }, 'town', 'gold', displayShot(2 * 3600, 10));
  S(10, 11, { w: 8 }, 1, 'gr', 'day', ({ k, T }) => {
    inBed('gpa', T, { expr: 'smile', headYaw: .5, armR: [-.35, 1.15] });
    A.me({ x: -1.85, y: .2, z: -.1, yaw: PI / 2, sit: 1, t: T, expr: 'sad' });   // on the chair by the bed
    const p = cast.gpa.anchor('handR'); K.grab('me', [['L', p]]);
    K.C([GR.bed.x + 2.3, 2.3, GR.bed.z + 2.2], [GR.bed.x - .6, .9, GR.bed.z - .3], [GR.bed.x + 2.1, 2.25, GR.bed.z + 2.0], [GR.bed.x - .6, .9, GR.bed.z - .3], k, 46);
  }, { allow: [['me', 'gpa']] });
  // 11 "Twenty minutes. How do you save someone from a clock that's never wrong?"
  S(11, 12, 0, { w: 2 }, 'town', 'dusk', displayShot(20 * 60, 11));
  S(11, 12, { w: 2 }, 1, 'gr', 'dusk', ({ k, T }) => {
    A.me({ x: GR.win.x, y: 0, z: -2.35, yaw: PI, t: T, expr: 'worried', noBlink: 1 });   // at the window, the clock out there
    inBed('gpa', T, { expr: 'closed' });
    C([GR.win.x - 1.3, 1.4, -.6], [GR.win.x + .1, 1.25, -2.4], [GR.win.x - 1.1, 1.38, -.85], [GR.win.x + .1, 1.25, -2.4], k, 42);
  });

  // ===== D =====
  // 12 "Then I remembered the lucky winter. The clock stopped, and so did dying."
  S(12, 13, 0, { w: 6 }, 'gr', 'dusk', ({ k, T }) => {
    const turn = ease(clamp((T - wt(12, 2)) / .5));
    A.me({ x: GR.win.x, y: 0, z: -2.35, yaw: PI - turn * (PI - .3), t: T, expr: turn > .5 ? 'shock' : 'worried', noBlink: 1 });
    FR.face('me', .3, k, { w: 1.2 });
  });
  S(12, 13, { w: 6 }, 1, 'town', 'snow', ({ k, T }) => {
    winter(T, { mode: 'cheer', expr: 'happy', wave: .5 });
    at('gpaY', { x: .9, z: CZ + 2.6, yaw: .35, t: T, ...ACT.laugh(T) });
    dispCam(k, 1.5);   // the frozen display, 02:14:07, three weeks
  }, WINTER);
  // 13 "It never showed us when people die. People die because it hits zero."
  S(13, 14, 0, { w: 7 }, 'gr', 'dusk', ({ k, T }) => {
    A.me({ x: GR.win.x, y: 0, z: -2.35, yaw: .3, t: T, expr: 'determined', noBlink: 1 });
    inBed('gpa', T, { expr: 'closed' });
    C([GR.win.x - .9, 1.3, .9], [GR.win.x, 1.0, -1.8], [GR.win.x - .8, 1.28, .7], [GR.win.x, 1.0, -1.8], k, 44);
  });
  S(13, 14, { w: 7 }, 1, 'town', 'dusk', ({ k, T }) => {
    clock.show(count(T, BE[13].start, 9 * 60 + 4)); clock.turn(T);
    C([2.5, .8, CZ + 7.5], [0, 5.8, CZ], [2.0, .9, CZ + 6.4], [0, 6.0, CZ], k, 44);   // low, the clock in the evening, counting
  });
  // 14 "I grabbed his key and ran."
  S(14, 15, 0, { w: 4 }, 'gr', 'dusk', ({ k, T }) => {
    const reach = ease(clamp((T - BE[14].start) / .45));
    A.me({ x: GR.tin.x - .25, y: 0, z: GR.tin.z + .55, yaw: PI / 2 - .25, t: T, expr: 'determined' });
    gr.lid.position.set(-.13, .09, 0); gr.lid.rotation.z = 1.3;
    const p = TIN.clone().add(new THREE.Vector3(0, .05, 0)); K.grab('me', [['R', p.clone().lerp(new THREE.Vector3(GR.tin.x - .1, 1.2, GR.tin.z + .4), 1 - reach)]]);
    gr.key.visible = true; const g = grip('me'); gr.key.position.set(g.x, g.y - .04, g.z);
    K.C([GR.tin.x - .4, 1.5, GR.tin.z + 2.6], [GR.tin.x + .1, 1.15, GR.tin.z + .3], [GR.tin.x - .3, 1.48, GR.tin.z + 2.3], [GR.tin.x + .1, 1.15, GR.tin.z + .3], k, 44);
  });
  S(14, 15, { w: 4 }, 1, 'town', 'dusk', ({ k, T }) => {
    const z = lerp(-20, -44, k);
    A.me({ x: -1.8, y: 0, z, yaw: PI, walk: 1, run: 1, t: T, expr: 'determined', lean: .15 });
    F_track(-1.8, z, k);
  });
  function F_track(x, z, k) { C([x + 1.6, 1.0, z - 4.2], [x, .8, z], [x + 1.5, 1.0, z - 4.0], [x, .8, z], k, 46); }   // running toward us down Main Street
  // 15 "Ten seconds. I opened the back. Gears everywhere, just like he taught me."
  S(15, 16, 0, { w: 2 }, 'town', 'dusk', ({ k, T }) => {
    clock.show(count(T, BE[15].start, 10)); clock.turn(T);
    const z = lerp(CZ + 7, CZ + 2.2, k);
    at('me', { x: 1.6, z, yaw: PI + .15, walk: 1, run: 1, t: T, expr: 'determined', lean: .15 });
    C([4.5, .7, CZ + 10], [0, 3.2, CZ], [3.8, .8, CZ + 9], [0, 3.6, CZ], k, 50);   // the display and the boy running to its foot
  });
  S(15, 16, { w: 2 }, { w: 6 }, 'town', 'dusk', ({ k, T }) => {
    clock.show(count(T, BE[15].start, 10)); clock.turn(T);
    const open = ease(clamp((T - wt(15, 3) + .1) / .5)); clock.setDoor(open);
    at('me', { x: BACK.x - .35, z: BACK.z - .35, yaw: -.25, t: T, expr: 'determined', armR: [-1.45 + open * .3, .3 + open * .6] });
    C([-1.9, 1.5, CZ - 4.6], [.1, 1.2, CZ - 1.0], [-1.6, 1.45, CZ - 4.2], [.1, 1.2, CZ - 1.0], k, 44);
  });
  S(15, 16, { w: 6 }, 1, 'town', 'dusk', ({ k, T }) => {
    clock.show(count(T, BE[15].start, 10)); clock.setDoor(1); clock.turn(T);
    at('me', { x: BACK.x - .1, z: BACK.z - .3, yaw: .05, t: T, expr: 'worried', headPitch: -.05 });
    K.C([.9, 1.6, CZ - 3.0], [-.05, 1.35, CZ - .1], [.8, 1.56, CZ - 2.75], [-.05, 1.38, CZ - .1], k, 44);   // over his shoulder into the cavity: the turning gears
  });
  // 16 "Five. I jammed his wrench into the big wheel. Three. Two."
  const JAM = () => wt(16, 2) + .05;
  S(16, 17, 0, { w: 9 }, 'town', 'dusk', ({ k, T }) => {
    clock.show(count(T, BE[15].start, 10)); clock.setDoor(1); clock.turn(T, JAM(), 1);
    const push = ease(clamp((T - wt(16, 1)) / .45));
    at('me', { x: BACK.x - .05, z: BACK.z - .25, yaw: 0, t: T, expr: push > .5 ? 'yell' : 'determined', lean: .1 + push * .1 });
    const tip = new THREE.Vector3(CX + .2, clock.y0 + 1.32, CZ - .55 + push * .35); K.grab('me', [['R', tip]]);
    clock.wrench.visible = true; clock.wrench.position.copy(clock.group.worldToLocal(grip('me').clone())).add(new THREE.Vector3(0, .1, 0)); clock.wrench.rotation.set(-.4 + push * .4, 0, .55);
    K.C([1.5, 1.75, CZ - 3.1], [-.05, 1.3, CZ - .6], [1.35, 1.72, CZ - 2.85], [-.05, 1.3, CZ - .6], k, 44);
  });
  S(16, 17, { w: 9 }, 1, 'town', 'dusk', ({ k, T }) => {
    clock.show(count(T, BE[15].start, 10)); clock.turn(T); dispCam(k, -.6);
  });
  // 17 "Crunch. It stopped on one."
  S(17, 18, 0, { w: 1 }, 'town', 'dusk', ({ k, T }) => {
    clock.setDoor(1); clock.turn(T, BE[17].start + .05, 3); clock.show(1);
    const fall = ease(clamp((T - BE[17].start - .1) / .35));
    at('me', { x: BACK.x - .05, z: BACK.z - .25 - fall * .35, yaw: 0, t: T, expr: 'shock', lean: -fall * .2, armL: [-.8, .6], armR: [-.8, -.6], noBlink: 1 });
    clock.setWrench(true); clock.spark.material.opacity = Math.max(0, 1 - (T - BE[17].start) * 2.5) * .95;
    K.C([1.4, 1.6, CZ - 3.4], [0, 1.25, CZ - .5], [1.3, 1.58, CZ - 3.25], [0, 1.25, CZ - .5], k, 46);
    K.wash.op = Math.max(0, .5 - (T - BE[17].start) * 3); K.wash.col = '#ffe8c0';
  });
  S(17, 18, { w: 1 }, 1, 'town', 'dusk', ({ k, T }) => {
    clock.setDoor(1); clock.setWrench(true); clock.turn(0); clock.show(Math.sin(T * 14) > -.6 ? '00:00:01' : '00:00:0 ');
    C([-3.0, .8, CZ + 8.5], [0, 5.9, CZ], [-2.6, .9, CZ + 7.4], [0, 6.05, CZ], k, 42);
  });
  // 18 "At home, Grandpa sat up and asked for pancakes."
  S(18, 19, 0, 1, 'gr', 'dusk', ({ k, T }) => {
    const up = ease(clamp((T - wt(18, 3) + .1) / .5));
    if (up < .5) inBed('gpa', T, { expr: 'shock', noBlink: 1 }); else { sitBed('gpa', T, { ...ACT.talk(T), talkExpr: 'happy', expr: 'happy', armR: [-1.2, .2] }); gr.blanket.position.y = .9; }
    A.mom({ x: GR.bed.x - 1.3, y: 0, z: GR.bed.z + .3, yaw: PI / 2 + .3, t: T, expr: up > .5 ? 'laugh' : 'shock', ...ACT.HANDS_UP });
    roomCam(k, .6);
  });

  // ===== E =====
  // 19 "That was eleven years ago. Nobody in this town has died since."
  S(19, 20, 0, { w: 5 }, 'town', 'gold', ({ k, T }) => {
    clock.age.visible = true; clock.setWrench(true); clock.turn(0); clock.show(1);
    K.C([2.4, 4.6, CZ + 8.6], [0, 5.9, CZ], [1.8, 4.9, CZ + 7.6], [0, 6.05, CZ], k, 40);   // still on one, moss on it now
  });
  S(19, 20, { w: 5 }, 1, 'town', 'gold', ({ k, T }) => {
    clock.age.visible = true; clock.show(1); crowdOn(T, { mode: 'walk', walkDir: PI / 2, speed: .25, expr: 'smile' });
    at('rayO', { ...ACT.walkTo([-2.6, CZ + 6.6], [-1.6, CZ + 6.5], k), walk: .5, phase: T * 3.5, t: T, expr: 'neutral', lean: .2 });
    at('meA', { x: 1.2, z: CZ + 5.2, yaw: PI - .2, t: T, expr: 'neutral', headPitch: -.3 });
    FR.wide([0, 2.4, CZ + 4.5], 8.5, 7.6, .1, k, { pitch: .12 });
  });
  // 20 "Not one person. The hospital is full. It's been full for years."
  const P = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5'];
  S(20, 21, 0, { w: 3 }, 'town', 'gold', ({ k, T }) => {
    clock.age.visible = true; clock.show(1);
    C([-5, 1.3, CZ + 11], [0, 4.2, CZ], [-4.2, 1.4, CZ + 9.6], [0, 4.6, CZ], k, 44);
  });
  S(20, 21, { w: 3 }, 1, 'ward', 'day', ({ k, T }) => {
    WARD.beds.forEach(([x, z], i) => { const s = Math.sign(x); A[P[i]]({ x: x - s * .9, y: .8, z, yaw: s > 0 ? -PI / 2 : PI / 2, lie: 1, t: T, idle: 0, expr: ['sad', 'neutral', 'closed', 'sad', 'worried', 'neutral'][i], headPitch: .5 }); });
    A.nurse({ x: .7, y: 0, z: lerp(-2.6, -.4, k), yaw: .15, walk: 1, t: T, expr: 'worried' });
    K.C([1.2, 2.5, 3.8], [2.2, .6, -2.2], [1.1, 2.4, 3.5], [2.2, .6, -2.2], k, 56);   // down the right row: every bed taken
  });
  // 21 "Uncle Ray still hides under his bed. Still single."
  S(21, 22, 0, { w: 7 }, 'ray', 'day', ({ k, T }) => {
    A.rayO({ x: RB.x + .75, y: .02, z: RB.z + .3, yaw: -PI / 2, lie: -1, t: T, idle: 0, expr: 'scared', headPitch: -1.25, noBlink: 1 });
    C([-1.6, .45, -.6], [.6, .35, -1.9], [-1.4, .42, -.8], [.6, .33, -1.9], k, 46);
  });
  S(21, 22, { w: 7 }, 1, 'ray', 'day', ({ k, T }) => {
    A.rayO({ x: RB.x - .3, y: 0, z: RB.z + 2.3, yaw: .2, t: T, expr: 'sad', headPitch: .25 });
    K.C([RB.x + .3, 1.35, 3.7], [RB.x - .3, .95, RB.z + 2.3], [RB.x + .25, 1.33, 3.45], [RB.x - .3, .95, RB.z + 2.3], k, 44);
  });
  // 22 "Grandpa is a hundred and one now. He can't walk. He can't see."
  S(22, 23, 0, { w: 7 }, 'gr', 'day', ({ k, T }) => {
    inBed('gpaO', T, { expr: 'neutral', headPitch: -.3 });
    A.meA({ x: GR.bed.x - 1.2, y: 0, z: GR.bed.z + .5, yaw: PI / 2 + .3, t: T, expr: 'sad' });
    roomCam(k, .3);
  });
  S(22, 23, { w: 7 }, 1, 'gr', 'day', ({ k, T }) => {
    inBed('gpaO', T, { expr: 'blank', headPitch: -.45, headYaw: -.3, noBlink: 1 });
    const f = cast.gpaO.anchor('face'); K.C([f.x + .45, f.y + .95, f.z + 1.55], [f.x, f.y, f.z], [f.x + .4, f.y + .85, f.z + 1.35], [f.x, f.y, f.z], k, 40);   // from above the bed, his face up
  });
  // 23 "Every morning, he asks me to fix the clock."
  S(23, 999, 0, { w: 6 }, 'gr', 'day', ({ k, T }) => {
    inBed('gpaO', T, { ...ACT.talk(T), talkExpr: 'sad', expr: 'sad', headYaw: .5, armR: [-.35, 1.15] });
    A.meA({ x: -1.85, y: .2, z: -.1, yaw: PI / 2, sit: 1, t: T, expr: 'sad', headPitch: .2 });
    const p = cast.gpaO.anchor('handR'); K.grab('meA', [['L', p]]);
    K.C([GR.bed.x + 2.3, 2.3, GR.bed.z + 2.2], [GR.bed.x - .6, .95, GR.bed.z - .3], [GR.bed.x + 2.1, 2.25, GR.bed.z + 2.0], [GR.bed.x - .6, .95, GR.bed.z - .3], k, 46);
  }, { allow: [['meA', 'gpaO']] });
  S(23, 999, { w: 6 }, 1, 'town', 'gold', ({ k, T }) => {
    clock.age.visible = true; clock.setWrench(true); clock.show(1); clock.turn(0);
    K.C([0, 5.0, CZ + 9.2], [0, 6.05, CZ], [0, 5.4, CZ + 7.0], [0, 6.12, CZ], k, 36);   // locked on the display: 00:00:01
  });

  return K.finish();
}
