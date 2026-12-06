// TEST (2026-12-06): episode 5 v2 with motion-capture bodies (Quaternius clips, src/engine/mocap.js) and a square dressed with
// Quaternius CC0 buildings, cars, lamps and market stands (src/assets/quaternius). Only 8.1-12.1 s is restaged; compare with ep05v2.
// Episode 5 "The Clock", version 2 (2026-12-06): the Orus voice paced by emotion, rebuilt to the grammar of the user's reference
// reel r14 ("The Boy Who Mastered One Punch", notes/refs/r14_one_punch.md): ~95 shots of ~1.1 s, the camera always moving,
// medium and medium close-up framing (characters fill the frame), faces that swap expression, warm hard sun with sharp
// shadows and a blurred background, a dark blue night for the run and the jam, camera shake, a white flash and sparks on the hit.
// Same sets and cast as version 1 (../ep05/sets.js); beat numbers are the story numbers in episodes/ep05/v2/narration.json.
import * as THREE from 'three';
import { makeKit, GRADES } from '../../engine/kit.js';
import { makeBedroom } from '../../engine/world.js';
import { makeCrowd } from '../../engine/crowd.js';
import { makeParticles } from '../../engine/fx.js';
import { mat } from '../../engine/blocky.js';
import { makeHome, HOME } from '../ep03/sets.js';
import { makeKitchen2 } from '../ep04/sets.js';
import { model } from '../../engine/assets.js';
import { makeStreetRow, makeSky, makeCobbles } from '../../engine/townkit.js';
import { pose, blend } from '../../engine/mocap.js';
import { restyleRoom, picture, curtains, bookshelf, plant, rugs } from '../../engine/roomkit.js';
import QB1L from '../../assets/quaternius/Building1_Large.js'; import QB1S from '../../assets/quaternius/Building1_Small.js';
import QB2L from '../../assets/quaternius/Building2_Large.js'; import QB2S from '../../assets/quaternius/Building2_Small.js';
import QB3B from '../../assets/quaternius/Building3_Big.js'; import QB3S from '../../assets/quaternius/Building3_Small.js';
import QB4 from '../../assets/quaternius/Building4.js'; import QH1 from '../../assets/quaternius/House1.js'; import QH2 from '../../assets/quaternius/House2.js';
import QCAR1 from '../../assets/quaternius/NormalCar1.js'; import QCAR2 from '../../assets/quaternius/NormalCar2.js'; import QTAXI from '../../assets/quaternius/Taxi.js';
import QLAMP from '../../assets/quaternius/Streetlight_Double.js'; import QLAMP1 from '../../assets/quaternius/Streetlight_Single.js';
import QMS1 from '../../assets/quaternius/MarketStand_1.js'; import QMS2 from '../../assets/quaternius/MarketStand_2.js'; import QCRATE from '../../assets/quaternius/Crate.js';
import { makeClock, CLOCK, makeSnowSquare, makeGrandpaRoom, GR, makeWard, WARD } from '../ep05/sets.js';

GRADES.old = [1.05, .55, .42, [1.08, 1.0, .86]];      // the winter of 1979: faded, warm
GRADES.warm = [1.1, 1.12, .26, [1.06, 1.0, .9]];      // r14: warm hard sun, saturated
GRADES.memory = [1.04, .8, .4, [1.1, 1.0, .82]];      // "just like he taught me": a warm, faded memory inside the night

export function createFilm(canvas, TL, opts = {}) {
  const K = makeKit(canvas, TL, opts, {
    look: { shadowRadius: 1.5, aperture: .0034, dofMax: 14, hemi: .36, sun: 1.3, dayLook: 'warm', nightFace: .78 },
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
      old1: { skin: '#e9b98f', hair: 'old', hairColor: '#e0e0e0', top: '#7a5a8a', topKind: 'coat', pants: '#3a3a44', shoes: '#3a2a20', height: .8, seed: 44, face: { wrinkles: 1, glasses: 1, brow: '#e0e0e0' }, cuff: '#6a4a7a', hem: '#5a3a6a' },
      nurse: { skin: '#8d5a3c', hair: 'bun', hairColor: '#1c1a1a', top: '#7fc8c8', topKind: 'tee', pants: '#7fc8c8', shoes: '#f1efe9', height: .8, seed: 42, face: { lashes: 1 }, cuff: '#6ab0b0' },
      p0: { skin: '#f0c8a8', hair: 'old', hairColor: '#ffffff', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .78, seed: 50, face: { wrinkles: 1, glasses: 1 } },
      p1: { skin: '#c98d62', hair: 'bun', hairColor: '#e0e0e0', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .76, seed: 51, face: { wrinkles: 1, lashes: 1 } },
      p2: { skin: '#e9b98f', hair: 'old', hairColor: '#d8d8d8', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .8, seed: 52, face: { wrinkles: 1 } },
      p3: { skin: '#f2d0b4', hair: 'long', hairColor: '#f0f0f0', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .76, seed: 53, face: { wrinkles: 1, glasses: 1 } },
      p4: { skin: '#8d5a3c', hair: 'old', hairColor: '#e8e8e8', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .8, seed: 54, face: { wrinkles: 1 } },
      p5: { skin: '#f0c8a8', hair: 'bob', hairColor: '#ffffff', top: '#a8c8e8', topKind: 'tee', pants: '#a8c8e8', height: .76, seed: 55, face: { wrinkles: 1, lashes: 1 } },
    },
  });
  const { S, A, FR, ACT, cast, wt, BE, lerp, clamp, ease, eout, PI } = K;
  const cam = K.cam;

  // ---------- sets (version 1's) ----------
  makeHome(K.town.scene);
  // ---------- TEST: our own town kit (src/engine/townkit.js, after the r14 frame study): textured, saturated terraces along main
  // street and round the square, cobbles on the square, a deep-blue cloud sky with snowy mountains ----------
  const SKY2 = makeSky(K.town.scene, { x: 0, z: -40 });
  { const sc = K.town.scene; const drop = [];
    sc.children.forEach(o => { const ax = Math.abs(o.position.x); if ((o.isGroup || o.isMesh) && ax > 5.8 && ax < 24 && o.position.z > -57 && o.position.z < 22 && !o.isLight) drop.push(o); });
    drop.forEach(o => sc.remove(o));   // version 2's houses, gardens, fences and trees along main street
    makeStreetRow(sc, { x: -7.0, z0: 18, z1: -53, side: -1, seed: 3 }); makeStreetRow(sc, { x: 7.0, z0: 18, z1: -53, side: 1, seed: 8 });
    makeStreetRow(sc, { x: -20, z0: -55, z1: -80, side: -1, seed: 12, floors: [3, 4] }); makeStreetRow(sc, { x: 20, z0: -55, z1: -80, side: 1, seed: 17, floors: [3, 4] });
    sc.add(makeCobbles(38, 28, [0, .036, -64]));
    // street life: lamps on the kerbs, parked cars, a market on the square's edge
    for (let z = 12; z > -56; z -= 8) for (const sd of [-1, 1]) { const l = model(z % 16 ? QLAMP1 : QLAMP, { s: 3.8 }); l.position.set(sd * 4.4, 0, z); l.rotation.y = sd > 0 ? Math.PI / 2 : -Math.PI / 2; sc.add(l); }
    for (const [M, x, z, yaw] of [[QCAR1, -2.4, -30, 0], [QTAXI, 2.4, -24, Math.PI], [QCAR2, -2.4, -42, 0], [QCAR1, 2.4, -46, Math.PI], [QTAXI, -2.4, 6, 0], [QCAR2, 2.4, -8, Math.PI]]) { const c = model(M, { s: 1.0, tint: M === QCAR1 && x > 0 ? { Blue: '#c8483f' } : {} }); c.position.set(x, 0, z); c.rotation.y = yaw; sc.add(c); }
    for (const [M, x, z, yaw] of [[QMS1, -8.5, -56, Math.PI / 2], [QMS2, -8.5, -59.5, Math.PI / 2], [QMS1, 8.5, -57, -Math.PI / 2], [QMS2, 8.5, -60.5, -Math.PI / 2]]) { const m = model(M, { s: 2.3 }); m.position.set(x, 0, z); m.rotation.y = yaw; sc.add(m);
      for (let j = 0; j < 3; j++) { const c = model(QCRATE, { s: 2.4 }); c.position.set(x + Math.sign(x) * -1.6, 0, z + 1.1 - j * .45); c.rotation.y = j; sc.add(c); } }
  }
  const clock = makeClock(K.town.scene);
  const snow = makeSnowSquare(K.town.scene);
  const gr = makeGrandpaRoom(); K.SCN.gr = { scene: gr.scene, exp: gr.exp, env: gr.env, setup: (s) => { gr.light(s.mode === 'night' ? 'dusk' : s.mode); nightRoom(s.mode === 'night'); } };
  const bed = makeBedroom(); K.SCN.ray = { scene: bed.scene, exp: 1.05, env: .5 };
  const ward = makeWard(); K.SCN.ward = { scene: ward.scene, exp: ward.exp, env: ward.env };
  const kit = makeKitchen2(); K.SCN.kitchen = { scene: kit.scene, exp: kit.exp, env: kit.env, setup: (s) => kit.light(s.mode === 'dusk' || s.mode === 'night' ? 'night' : 'day') };
  // the rooms in the town kit's textured, saturated look (src/engine/roomkit.js; the shared set builders stay unchanged)
  rugs(gr.scene); rugs(bed.scene, '#ffe9a8');   // before restyleRoom, which would otherwise turn them into plain fabric
  restyleRoom(gr.scene, { paper: '#e8c48c', paper2: '#b46e3c', wains: '#4a6b4c', rail: '#f4ead6', floor: '#9a6038' });
  restyleRoom(bed.scene, { paper: '#33467c', paper2: '#e8d27a', wains: '#26305a', rail: '#c9b98a', floor: '#8a5a3a' });
  restyleRoom(ward.scene, { paper: '#d6eee4', paper2: '#86c2ae', wains: '#3a8a84', rail: '#ffffff', tiles: ['#d8ece4', '#b8dccd'] });
  // dressing (r14's rooms are full): Grandpa's room
  curtains(gr.scene, GR.win.x, GR.win.y, -2.9, 0); picture(gr.scene, -2.7, 1.95, -2.88, 0, .55, .42, 2); picture(gr.scene, -2.9, 1.5, -2.88, 0, .3, .38, 5, '#c8a060');
  bookshelf(gr.scene, -3.28, 1.3, Math.PI / 2, 1.3, 1.9, '#6a4a30', 4); plant(gr.scene, 2.95, .4, 1.1); picture(gr.scene, -3.38, 1.9, -.9, Math.PI / 2, .5, .4, 3);
  // Ray's bedroom, the kitchen, the ward
  plant(bed.scene, -3.3, -3.3, 1.0, '#e8c65a'); bookshelf(bed.scene, 3.75, -.8, -Math.PI / 2, 1.1, 1.4, '#5a4028', 9);
  plant(kit.scene, -3.9, -2.4, 1.0); picture(kit.scene, -4.38, 1.95, -1.2, Math.PI / 2, .6, .45, 7); picture(kit.scene, -4.38, 1.85, -.3, Math.PI / 2, .35, .45, 8, '#c8483f');
  plant(ward.scene, -.9, -3.5, 1.1, '#f1efe9'); plant(ward.scene, .9, -3.5, 1.1, '#f1efe9');
  restyleRoom(kit.scene, { paper: '#e3eef2', paper2: '#e8843a', wains: '#3f7a8a', rail: '#fff6e0', floor: '#a8703f' });
  K.hooks.post.push((s) => { K.renderer.toneMappingExposure *= ({ kitchen: .84, ward: .82 })[s.set] ?? (s.set === 'gr' && s.mode === 'night' ? .7 : 1); });
  // Grandpa's room at night: a cold blue window, the lamp's warm pool
  const roomMoon = new THREE.PointLight('#ffc890', 0, 5, 1.6); roomMoon.position.set(-1.6, 1.4, -1.9); gr.scene.add(roomMoon);
  const nightRoom = (on) => { roomMoon.intensity = on ? 2.4 : 0; };
  const crowd = makeCrowd({ n: 46, seed: 5, place: (i, r) => { const a = r() * PI * 2, R = 4.2 + r() * 7.5; return { x: CLOCK.x + Math.cos(a) * R * 1.2, z: CLOCK.z + 3.5 + Math.sin(a) * R * .7, yaw: PI + Math.atan2(Math.cos(a), Math.sin(a)) * .3 }; } });
  K.town.scene.add(crowd.group);
  // props: the doctor's hat, a coffee cup, the town copy of Grandpa's key, a wrench in his room, the doctor's bag
  const hat = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#3a3a44', roughness: .8 }); const b = new THREE.Mesh(new THREE.BoxGeometry(.62, .04, .62), m); hat.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(.42, .22, .42), m); c.position.y = .12; hat.add(c); const band = new THREE.Mesh(new THREE.BoxGeometry(.43, .05, .43), new THREE.MeshStandardMaterial({ color: '#8a3a3a' })); band.position.y = .05; hat.add(band); hat.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
  gr.scene.add(hat); K.extras.hat = hat;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(.05, .04, .13, 12), new THREE.MeshStandardMaterial({ color: '#f4f1ea' })); K.town.scene.add(cup); K.extras.cup = cup;
  const gold = mat('#e8c65a', { metalness: .8, roughness: .3 }), steel = mat('#9aa4ae', { metalness: .8, roughness: .3 });
  const makeKey = () => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.BoxGeometry(.03, .16, .02), gold); g.add(a); const r = new THREE.Mesh(new THREE.TorusGeometry(.04, .012, 8, 16), gold); r.position.y = .1; g.add(r); const t = new THREE.Mesh(new THREE.BoxGeometry(.06, .03, .02), gold); t.position.set(.03, -.06, 0); g.add(t); return g; };
  const tkey = makeKey(); tkey.scale.setScalar(1.4); K.town.scene.add(tkey); K.extras.tkey = tkey;
  const makeWrench = () => { const g = new THREE.Group(); for (const [w, h, x, y] of [[.05, .5, 0, 0], [.14, .1, 0, .27], [.05, .07, -.045, .34], [.05, .07, .045, .34]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .03), steel); b.position.set(x, y, 0); b.castShadow = true; g.add(b); } return g; };
  const rwrench = makeWrench(); gr.scene.add(rwrench); K.extras.rwrench = rwrench;
  const bag = new THREE.Group(); { const m = mat('#3a2a20'); const b = new THREE.Mesh(new THREE.BoxGeometry(.42, .26, .2), m); bag.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(.08, .015, 6, 12, Math.PI), m); h.position.y = .13; bag.add(h); }
  gr.scene.add(bag); K.extras.bag = bag;
  // light inside the clock's back at night (the boy works by the display's red spill and a street lamp)
  const backLamp = new THREE.PointLight('#ff8a5a', 0, 5, 1.4); backLamp.position.set(CLOCK.x + .6, 2.2, CLOCK.z - 2.2); K.town.scene.add(backLamp);
  const dispSpill = new THREE.PointLight('#ff4a2a', 0, 9, 1.2); dispSpill.position.set(CLOCK.x, 6.2, CLOCK.z + 2.2); K.town.scene.add(dispSpill);

  // ---------- effects: sparks, dust, shake, roll (Dutch tilt), snap zoom ----------
  const sparks = makeParticles('burst', 160); K.town.scene.add(sparks.points);
  const dust = makeParticles('puff', 120); K.town.scene.add(dust.points);
  const dustR = makeParticles('puff', 90); bed.scene.add(dustR.points);
  const FX = { shake: 0, roll: 0, zoom: 1 };
  K.hooks.reset.push(() => {
    clock.reset(); snow.set(false); crowd.update(0, { visible: false }); gr.key.visible = false; gr.lid.position.set(0, .155, 0); gr.lid.rotation.set(0, 0, 0); gr.blanket.position.set(0, .82, .4); gr.blanket.scale.set(1, 1, 1);
    CRW.o = null; sparks.points.visible = false; dust.points.visible = false; dustR.points.visible = false; backLamp.intensity = 0; dispSpill.intensity = 0; FX.shake = 0; FX.roll = 0; FX.zoom = 1;
  });
  K.hooks.post.push((s, T) => {
    if (CRW.o && !CRW.o.mo) CRW.o.mo = crowdMo(CRW.o);
    SKY2.set(s.set === 'town' ? s.mode : 'night'); if (s.set === 'town' && !['night', 'dusk'].includes(s.mode) && K.town.scene.fog) { K.town.scene.fog.near = 70; K.town.scene.fog.far = 560; K.town.scene.fog.color.set('#cfe0ee'); }
    if (CRW.o) { const avoid = Object.keys(K.state).map(n => { const r = cast[n].root.position; return [r.x, r.z, 1.0]; }); crowd.update(CRW.T, { ...CRW.o, cam: cam.position, clear: 2.2, avoid }); }
    if (s.set === 'town' && s.mode === 'night') { backLamp.intensity = 3.2; dispSpill.intensity = 2.5; }
    { const c0 = BE[17].start - .1; if (!(T > c0 && T < c0 + .7)) { FX.shake = 0; FX.roll = 0; } }   // RESTAGE: a calm camera; one hit on "Crunch"
    if (FX.roll) cam.rotateZ(FX.roll);
    if (FX.shake) { const a = FX.shake * .018; cam.rotateX((Math.sin(T * 53) + Math.sin(T * 31.7) * .6) * a); cam.rotateY((Math.sin(T * 47 + 1) + Math.sin(T * 27.3) * .5) * a); }
    if (FX.zoom !== 1) { cam.fov /= FX.zoom; cam.updateProjectionMatrix(); }
  });
  // ---------- RESTAGE (2026-12-06): motion capture everywhere, walks at the clip's own speed, no shake ----------
  // natural speed of each locomotion clip in leg lengths per second (measured from the baked data), and each character's leg length
  const SPD = { Walk: 2.23, Walk_Loop: 1.27, Walk_Formal_Loop: 1.30, Jog_Fwd_Loop: 3.35, Run: 3.5, Sprint_Loop: 4.08 };
  const LEG = { me: .51, meA: .69, ray: .69, rayO: .69, doc2: .67, doctor: .67, gpa: .64, gpaY: .67, gpaO: .62, mom: .67, nurse: .64, old1: .64 };
  const vOf = (who, clip) => SPD[clip] * (LEG[who] ?? .66);
  // walk from a toward b at the clip's natural speed, starting at shot time t0 (seconds into the shot); stops at b
  // returns the actor state: position, facing, and the clip pose phase-locked to the distance covered (no foot sliding, no speed-up)
  const stroll = (who, a, b, t, clip = 'Walk_Loop', t0 = 0) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), v = vOf(who, clip);
    const d = Math.min(L, Math.max(0, t - t0) * v), u = L ? d / L : 0; const moving = d > 0 && d < L;
    return { x: a[0] + dx * u, z: a[1] + dz * u, yaw: Math.atan2(dx, dz), mo: moving ? pose(clip, d / v) : pose('Idle', t), noMo: 1 }; };
  { const off = {}; Object.keys(A).forEach((n, i) => { off[n] = i * .53; });
    for (const n of Object.keys(A)) { const f = A[n]; A[n] = (st) => {
      if (st && !st.mo && !st.noMo && !st.lie && !st.sit && !st.flat) { const T = st.t || 0;
        if (st.walk) st = { ...st, walk: 0, mo: pose(st.run ? 'Run' : 'Walk_Loop', T + off[n]) };   // legacy walk flags: a real clip at its own rate
        else st = { ...st, mo: pose(st.talking ? 'Idle_Talking_Loop' : 'Idle', T * .9 + off[n]) }; }
      return f(st); }; } }
  const hit = (T, t0, dur = .4) => { const u = (T - t0) / dur; return u >= 0 && u < 1 ? (1 - u) * (1 - u) : 0; };

  // ---------- helpers ----------
  const CX = CLOCK.x, CZ = CLOCK.z;
  const gy = (x, z) => { const dx = Math.abs(x - CX), dz = Math.abs(z - CZ); return dx < 1.4 && dz < 1.4 ? .5 : dx < 1.7 && dz < 1.7 ? .25 : 0; };
  const at = (who, st) => A[who]({ y: gy(st.x, st.z), ...st });
  const count = (T, t0, from) => Math.max(0, from - (T - t0));
  const CRW = { o: null, T: 0 };
  // TEST: crowd bodies from motion capture: walkers walk (or run when fast), the rest idle (cheer: clapping)
  const crowdMo = (o) => { const fast = (o.speed || 0) > 1.3, moving = o.mode === 'walk' || o.walkDir !== undefined || o.stroll;
    const clip = o.mode === 'cheer' ? 'Clapping' : moving ? (fast ? 'Run' : 'Walk') : 'Idle';
    return (p, i, t) => pose(clip, t * (moving ? 1 : .8) + i * .37, {}); };
  const crowdOn = (T, o = {}) => { CRW.o = { mode: 'idle', look: [CX, CZ], ...o }; CRW.T = T; };
  const tick = (T, t0, from, col) => { const v = count(T, t0, from); clock.show(v, col || (v <= 0 ? '#ffffff' : '#ff5a3c')); clock.turn(T); return v; };
  // around(): a medium (close-up) on one character from yaw, distance d (push shrinks it), height h over the eyes (negative = low
  // angle), orbit (radians over the shot). Works in rooms too (explicit camera, never backs through a wall like F()).
  const around = (who, yaw, k, o = {}) => {
    const f = cast[who].anchor('face'); const tg = [f.x, f.y - (o.dy ?? .22), f.z];
    const d0 = o.d ?? 2.4, d1 = d0 * (1 - (o.push ?? .2)), orb = o.orbit ?? .16, h = o.h ?? 0;
    const P = (y, d) => [tg[0] + Math.sin(y) * d, Math.max(.15, tg[1] + h + (o.rise ?? 0) * (d === d0 ? 0 : 1)), tg[2] + Math.cos(y) * d];
    K.C(P(yaw - orb / 2, d0), tg, P(yaw + orb / 2, d1), [tg[0], tg[1] + (o.tilt ?? 0), tg[2]], k, o.fov ?? 40);
  };
  // the display, close, from different angles (v: 0 front push, 1 low from the side, 2 tight on the numbers)
  const disp = (k, v = 0, dz = 0) => {
    if (v === 1) K.C([3.2, 3.0, CZ + 6.5 + dz], [0, 6.1, CZ], [2.4, 3.3, CZ + 5.4 + dz], [0, 6.15, CZ], k, 40);
    else if (v === 2) K.C([.6, 5.8, CZ + 7.6 + dz], [0, 6.15, CZ], [.25, 5.95, CZ + 6.5 + dz], [0, 6.15, CZ], k, 34);
    else K.C([0, 5.0, CZ + 8.6 + dz], [0, 6.1, CZ], [0, 5.35, CZ + 6.6 + dz], [0, 6.15, CZ], k, 36);
  };
  const dispShot = (from, t0f, v, mode = 'morning', o = {}) => ({ k, T }) => { const t0 = typeof t0f === 'function' ? t0f() : t0f; tick(T, t0, from); if (o.roll) FX.roll = o.roll * (1 - .4 * k); if (o.shake) FX.shake = o.shake * hit(T, t0 + (o.at ?? 0), .5) + (o.hum ?? 0); disp(k, v); };
  const roomCam = (k, dz = 0) => K.C([GR.bed.x + 2.6, 2.5, GR.bed.z + 2.5], [GR.bed.x - .5, .95, GR.bed.z - .55 + dz * .4], [GR.bed.x + 2.2, 2.3, GR.bed.z + 2.0], [GR.bed.x - .5, .95, GR.bed.z - .55 + dz * .4], k, 50);
  const inBed = (who, T, st = {}) => { A[who]({ x: GR.bed.x, y: .79, z: GR.bed.z + .55, yaw: 0, lie: 1, t: T, idle: 0, ...st, headPitch: .55 + (st.headPitch || 0) * .3 }); gr.blanket.position.set(0, .99, .45); gr.blanket.scale.set(1, 3.3, .95); };   // a thick drape down to the mattress: no gap under it
  const sitBed = (who, T, st = {}) => A[who]({ x: GR.bed.x, y: .7, z: GR.bed.z - .55, yaw: 0, sit: 1, t: T, ...st });
  // a close-up on someone lying in the bed: the face from the bed's right, a little above
  const bedFace = (who, k, o = {}) => { const f = cast[who].anchor('face'); const d = o.d ?? 1.25; K.C([f.x + d * .75, f.y + (o.h ?? .55), f.z + d * .7], [f.x, f.y, f.z], [f.x + d * .62, f.y + (o.h ?? .55) * .9, f.z + d * .55], [f.x, f.y, f.z], k, o.fov ?? 40); };
  const TIN = new THREE.Vector3(GR.tin.x + .45, GR.tin.y + .1, GR.tin.z + .3);
  const grip = (who) => K.gripOf(who, 'R');
  const BACK = { x: .1, z: CZ - 1.25 };
  const KEYHOLE = new THREE.Vector3(CX - .6, 1.35, CZ - .9);
  const WINDOW = { x: GR.win.x, z: -2.35 };   // where the boy stands at the window
  const atWindow = (T, st = {}) => A.me({ x: WINDOW.x, y: 0, z: WINDOW.z, yaw: PI, t: T, expr: 'worried', noBlink: 1, ...st });
  const winOTS = (k, o = {}) => K.C([GR.win.x - .9, 1.45, -.75], [GR.win.x + .05, 1.6, -2.9], [GR.win.x - .55, 1.5, -1.25], [GR.win.x + .05, 1.62, -2.9], k, o.fov ?? 40);   // over his shoulder: the clock in the window
  const BENCH = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: .8 }); for (const [w, h, d, y, z] of [[2.2, .08, .5, .46, 0], [2.2, .5, .08, .75, .24]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(0, y, z); b.castShadow = true; BENCH.add(b); } for (const dx of [-.95, .95]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.08, .46, .45), new THREE.MeshStandardMaterial({ color: '#2c3038' })); l.position.set(dx, .23, 0); BENCH.add(l); } }
  BENCH.position.set(-.3, 0, CZ + 4.05); K.town.scene.add(BENCH);
  const WINTER = { look: 'old' };
  const winter = (T, o = {}) => { snow.set(true); clock.ice.visible = true; clock.show('02:14:07', '#ff8a6c'); clock.turn(0); crowdOn(T, { look: [CX, CZ], ...o }); };
  const RB = { x: 1.4, z: -2.2 };   // Ray's bed (world.makeBedroom)
  const P = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5'];

  // ===== A =====
  // 0 "In this town, a giant clock counts down to the next death."
  const C0 = 3 * 3600 + 12 * 60 + 46;
  S(0, 1, 0, { w: 5 }, 'town', 'morning', ({ k, T }) => {
    tick(T, 0, C0); crowdOn(T, { mode: 'walk', walkDir: PI, speed: .5 });
    FR.establish([0, 26, -14], [0, 4, -62], [0, 13, -38], [0, 4.5, -64], k);   // over the rooftops, diving toward the square
  });
  S(0, 1, { w: 5 }, { w: 10 }, 'town', 'morning', ({ k, T }) => {
    tick(T, 0, C0); crowdOn(T, { look: [CX, CZ], expr: 'worried', see: [2.6, CZ + 6.5], seeR: .9 });
    at('ray', { x: 2.6, z: CZ + 6.5, yaw: PI + .3, t: T, expr: 'worried', headPitch: -.45 });
    around('ray', PI + .05, k, { d: 2.3, h: -.35, orbit: -.25, tilt: .1 });   // a face in the crowd, looking up at it
  });
  S(0, 1, { w: 10 }, 1, 'town', 'morning', dispShot(C0, 0, 2));
  if (0) S(0, 1, { w: 10 }, 1, 'town', 'morning', ({ k, T }) => {
    tick(T, 0, C0); crowdOn(T, { look: [CX, CZ], expr: 'shock' });
    at('ray', { x: 2.6, z: CZ + 6.5, yaw: PI + .3, t: T, expr: 'worried', headPitch: -.45 });
    around('ray', PI + .3, k, { d: 2.3, h: -.35, orbit: .3, tilt: .1 });   // a face in the crowd, looking up
  });
  // 1 "When it hits zero, somebody dies. Right on time. Then it starts again."
  const Z1 = () => BE[1].words[3][2] + .06;   // the display reaches zero in the pause after "zero" (the toll goes in the pause)
  S(1, 2, 0, { w: 4 }, 'town', 'morning', ({ k, T }) => {
    const v = tick(T, Z1() - 3.4, 3.4); FX.shake = hit(T, Z1(), .5) * .45; if (v <= 0) { K.wash.op = Math.max(0, .55 - (T - Z1()) * 2.5); K.wash.col = '#ffffff'; }
    disp(k, 0);
  });
  S(1, 2, { w: 4 }, { w: 6 }, 'town', 'morning', ({ k, T }) => {
    clock.show(0, '#ffffff'); clock.turn(T); crowdOn(T, { expr: 'shock', look: [-1.2, CZ + 5.6], see: [-1.2, CZ + 6.0], seeR: 1.3 });
    const f = ease(clamp((T - wt(1, 4) + .1) / .45));
    at('old1', { x: -1.2, z: CZ + 5.6, yaw: PI - .25, t: T, idle: 0, lie: f, expr: f > .1 ? 'dead' : 'neutral', armL: [-.2 - f * .2, .5 * f], armR: [-.2 - f * .2, .5 * f] });
    if (T > wt(1, 4) + .3) dust.update(T, { center: [-1.2, 0, CZ + 6.6], size: 1.1, height: .5, t0: wt(1, 4) + .3, opacity: .55 });
    FX.shake = hit(T, wt(1, 4) + .35, .3) * .25;
    K.C([-3.4, 2.6, CZ + 10.2], [-1.2, .55, CZ + 6.4], [-3.2, 2.4, CZ + 9.7], [-1.2, .4, CZ + 6.5], k, 44);   // low from his side: he topples flat
  });
  S(1, 2, { w: 6 }, { w: 9 }, 'town', 'morning', ({ k, T }) => {
    clock.show(0, '#ffffff'); clock.turn(T); crowdOn(T, { look: [CX, CZ] });
    const look = ease(clamp((T - wt(1, 6)) / .4));
    at('doc2', { x: 1.6, z: CZ + 4.4, yaw: PI + .2, t: T, expr: look > .5 ? 'smirk' : 'neutral', armL: [-1.5 * look, -.35 * look], headPitch: .35 * look });   // he checks his watch
    around('doc2', PI + .1, k, { d: 2.1, h: .05, orbit: -.25 });
  });
  S(1, 2, { w: 9 }, 1, 'town', 'morning', ({ k, T }) => {
    const jump = T > wt(1, 11) - .15; clock.show(jump ? count(T, wt(1, 11), 41 * 3600 + 7 * 60 + 13) : 0, jump ? '#ff5a3c' : '#ffffff'); clock.turn(T); crowdOn(T, { mode: jump ? 'walk' : 'idle', walkDir: PI, speed: .4 });
    K.C([-2.0, 1.0, CZ + 7.5], [0, 5.6, CZ], [-3.0, 1.7, CZ + 11.0], [0, 5.0, CZ], k, 46);   // pulling back from under the new number
  });
  // 2 "Under one hour, Uncle Ray hides under his bed. Forty times now. Still alive. Still single."
  S(2, 3, 0, { w: 3 }, 'town', 'morning', dispShot(59 * 60 + 12, () => BE[2].start, 2, 'morning', { shake: .2, at: .1 }));
  S(2, 3, { w: 3 }, { w: 8 }, 'town', 'morning', ({ k, T }) => {
    tick(T, BE[2].start, 59 * 60 + 12); crowdOn(T, { mode: 'walk', walkDir: 0, speed: 2.2, expr: 'shock' });
    const t0 = wt(2, 4) - .05, u = T - t0;                                   // the snap round starts on "Ray"
    const turn = ease(clamp(u / .32)), run = clamp((u - .15) / .3);
    const rt = Math.max(0, u - .15);                                         // running time: accelerates into 2.6 m/s
    const z = CZ + 6.5 + (rt < .3 ? 2.6 * rt * rt / .6 : 2.6 * (rt - .15));
    const scared = pose('Idle', T * 1.6);
    const mo = blend(scared, pose('Run', rt), run);
    at('ray', { x: 2.6 - .3 * run, z, yaw: PI + .3 - turn * (PI + .3), t: T, expr: 'scared', mo, lean: .12 * run,
      ...(run < .5 ? { armL: [-2.7 + run, .55], armR: [-2.7 + run, .55] } : {}) });
    // side-on, low, tracking with him (r14's tracking shots): the dressed square's east side behind him
    const zc = lerp(CZ + 6.4, z + .6, ease(k)); K.C([-2.6, .85, zc + .9], [2.6, 1.05, zc - .2], [-2.6, .8, zc + 1.0], [2.6, 1.0, zc], k, 46); 
  });
  S(2, 3, { w: 8 }, { w: 12 }, 'ray', 'day', ({ k, T, t }) => {
    const td = .35, u = t - td;                                               // .3 s of running in, then the leap
    // he runs at the foot of the bed and dives flat under it, head first (the bed is open underneath)
    if (u < 0) A.ray({ x: RB.x, y: 0, z: 2.5 - 2.0 * t, yaw: PI, t: T, expr: 'scared', mo: pose('Run', t + .3), lean: .15, noBlink: 1 });
    else { const f = ease(clamp(u / .3)), slide = eout(clamp((u - .14) / .5));
      const z = 1.8 - 1.0 * clamp(u / .3) - 1.6 * slide, y = Math.max(.02, .25 * Math.sin(Math.PI * clamp(u / .33)) * (1 - slide) + .02 * slide);
      A.ray({ x: RB.x, y, z, yaw: PI, lie: -f, t: T, idle: 0, expr: 'scared', headPitch: -1.1 * f, armL: [-3.0, .12], armR: [-3.0, .12], legL: .25 * f, legR: -.1 * f, noBlink: 1 }); }
    if (u > .4) dustR.update(T, { center: [RB.x, 0, -.4], size: 1.0, height: .45, t0: td + .4 + (T - t), opacity: .55 });
    K.C([2.7, 1.75, 3.85], [1.4, .55, .4], [2.5, 1.35, 3.4], [1.4, .35, -.9], k, 52);   // from behind his shoulder: he flies flat under the bed   // side on: the whole body flies flat under the frame
  });
  if (0) S(2, 3, { w: 9 }, { w: 12 }, 'ray', 'day', ({ k, T }) => {
    A.ray({ x: RB.x + .75, y: .02, z: RB.z + .3, yaw: -PI / 2, lie: -1, t: T, idle: 0, expr: 'scared', headPitch: -1.25, noBlink: 1 });   // peeking out from under the side
    K.C([-1.4, .42, -.8], [.6, .35, -1.9], [-.9, .38, -1.2], [.6, .33, -1.9], k, 44);
  });
  S(2, 3, { w: 12 }, 1, 'ray', 'day', ({ k, T }) => {
    const sad = T > wt(2, 15) - .05;
    A.ray({ x: RB.x - .3, y: 0, z: RB.z + 2.3, yaw: .2, t: T, expr: sad ? 'sad' : 'smirk', mo: pose('Idle', T), ...(sad ? { headPitch: .3 } : ACT.SHOW) });
    around('ray', .15, k, { d: 2.4 - .35 * k, h: -.1 + .2 * k, orbit: .12 });   // a slow push-in; the grin drops on "single"
  });
  if (0) S(2, 3, { w: 14 }, 1, 'ray', 'day', ({ k, T }) => {
    A.ray({ x: RB.x - .3, y: 0, z: RB.z + 2.3, yaw: .2, t: T, expr: 'sad', headPitch: .3 });
    around('ray', .1, k, { d: 1.9, h: .2, orbit: -.12, push: .28 });
  });
  // 3 "Doctors don't even run anymore. What's the point?"
  S(3, 4, 0, { w: 5 }, 'town', 'morning', ({ k, T, t }) => {
    tick(T, BE[3].start, 9); crowdOn(T, { look: [CX, CZ], expr: 'shock' });
    const w = stroll('doc2', [-2.4, CZ + 6.3], [-.9, CZ + 6.6], t, 'Walk_Loop'); at('doc2', { ...w, t: T, expr: 'smile', armR: [-1.2, -.4] });   // a lazy stroll, coffee in hand
    const g = K.gripOf('doc2', 'R'); K.put('cup', g.x, g.y + .04, g.z);
    K.C([w.x + 1.9, 1.25, w.z + 1.9], [w.x, 1.2, w.z - .4], [w.x + 1.6, 1.2, w.z + 1.6], [w.x, 1.25, w.z - .4], k, 46);   // tracking beside him, the display at nine seconds behind
  });
  S(3, 4, { w: 5 }, { t: BE[3].words[7][2] + .3 }, 'town', 'morning', ({ k, T }) => {
    tick(T, BE[3].start, 9); crowdOn(T, { look: [CX, CZ] });
    at('doc2', { x: -.9, z: CZ + 6.6, yaw: .5, t: T, expr: 'smirk', armL: [-.5, .9], armR: [-1.2, -.4], headRoll: .12 });
    const g = K.gripOf('doc2', 'R'); K.put('cup', g.x, g.y + .04, g.z);
    around('doc2', .55, k, { d: 1.9, orbit: .2, push: .25 });   // a shrug to us
  });
  // 4 "It only stopped once. The winter of seventy-nine, the gears froze for three weeks. Nobody died. Grandpa calls it the lucky winter."
  S(4, 5, { t: BE[3].words[7][2] + .3 }, { w: 4 }, 'town', 'morning', ({ k, T }) => {   // a new chapter: the cut comes early, the pause plays on Grandpa and the clock
    tick(T, BE[4].start, 2 * 3600 + 14 * 60 + 8);
    at('gpa', { x: -1.1, z: CZ + 4.8, yaw: PI - .2, t: T, expr: 'neutral', headPitch: -.4 });
    K.C([-1.9, 1.5, CZ + 7.9], [-.2, 3.9, CZ], [-1.6, 1.55, CZ + 7.1], [-.1, 4.5, CZ], k, 52);   // over Grandpa's shoulder up to the display
  });
  S(4, 5, { w: 4 }, { w: 8 }, 'town', 'snow', ({ k, T }) => {
    winter(T, { expr: 'shock' });
    K.C([2.4, 3.6, CZ + 14], [0, 4.5, CZ], [2.2, 3.0, CZ + 10.5], [0, 4.8, CZ], k, 44);   // the square under snow, the clock iced up
  }, WINTER);
  S(4, 5, { w: 8 }, { w: 11 }, 'town', 'snow', ({ k, T }) => {
    winter(T); clock.setDoor(1);
    K.C([.9, 1.6, CZ - 3.2], [-.05, 1.35, CZ - .1], [.6, 1.5, CZ - 2.4], [-.05, 1.4, CZ - .1], k, 44);   // the gears inside, frozen
  }, WINTER);
  S(4, 5, { w: 11 }, { w: 14 }, 'town', 'snow', ({ k, T }) => { winter(T); disp(k, 1); }, WINTER);
  S(4, 5, { w: 14 }, { w: 16 }, 'town', 'snow', ({ k, T }) => {
    winter(T, { mode: 'cheer', expr: 'happy', wave: .6 });
    K.C([2.6, 1.3, CZ + 2.0], [0, 1.5, CZ + 7], [2.3, 1.3, CZ + 2.4], [0, 1.5, CZ + 7], k, 46);   // from the clock's foot: the crowd cheering in the snow
  }, WINTER);
  S(4, 5, { w: 16 }, { w: 19 }, 'town', 'snow', ({ k, T }) => {
    winter(T, { mode: 'cheer', expr: 'happy', wave: .4 });
    at('gpaY', { x: .9, z: CZ + 2.6, yaw: .35, t: T, ...ACT.laugh(T) });
    around('gpaY', .45, k, { d: 2.0, h: -.25, orbit: .25 });
  }, WINTER);
  S(4, 5, { w: 19 }, 1, 'town', 'snow', ({ k, T }) => {
    winter(T, { mode: 'cheer', expr: 'happy', wave: .7 });
    at('gpaY', { x: .9, z: CZ + 2.6, yaw: .35, t: T, ...ACT.laugh(T), ...ACT.HANDS_UP });
    FR.full('gpaY', .2, k, { pitch: -.02, push: .25, orbit: -.3 });
  }, WINTER);

  // ===== B =====
  // 5 "Grandpa looked after that clock for fifty years. Only his key opens the back. He taught me every gear, every spring, and where he hides the key."
  const holdWrench = (who) => { const p = grip(who); clock.wrench.visible = true; clock.wrench.position.copy(clock.group.worldToLocal(p.clone())).add(new THREE.Vector3(0, .12, 0)); clock.wrench.rotation.set(0, 0, .3); };
  S(5, 6, 0, { w: 4 }, 'town', 'morning', ({ k, T }) => {
    clock.setDoor(1); tick(T, 0, 20 * 3600);
    at('gpa', { x: BACK.x - .15, z: BACK.z - .2, yaw: 0, t: T, expr: 'smile', armR: [-1.55, -.1], armL: [-.4, .2] }); holdWrench('gpa');
    K.C([2.2, 1.6, CZ - 4.8], [.2, 1.25, CZ - .9], [1.5, 1.45, CZ - 3.9], [.2, 1.25, CZ - .9], k, 44);   // behind the clock: Grandpa at the open back
  });
  S(5, 6, { w: 4 }, { w: 8 }, 'town', 'morning', ({ k, T }) => {
    tick(T, 0, 20 * 3600);
    at('gpa', { x: .7, z: CZ + 3.0, yaw: .15, t: T, expr: 'happy', armL: [-.35, .3], lean: -.05 });
    K.C([1.5, 1.4, CZ + 5.2], [.6, 1.9, CZ + 2], [1.35, 1.45, CZ + 4.8], [.6, 1.95, CZ + 2], k, 46);   // low: proud, the clock towering behind him
  });
  S(5, 6, { w: 8 }, { w: 14 }, 'town', 'morning', ({ k, T }) => {
    tick(T, 0, 20 * 3600);
    const turn = ease(clamp((T - wt(5, 11)) / .35)), open = ease(clamp((T - wt(5, 12)) / .6)); clock.setDoor(open);
    at('gpa', { x: CX - .45, z: CZ - 1.75, yaw: .05, t: T, expr: 'smirk' });
    K.grab('gpa', [['R', KEYHOLE.clone().add(new THREE.Vector3(.02, -.02, -.12 - open * .35))]]);
    const g = grip('gpa'); K.put('tkey', g.x, g.y + .02, g.z - .03); tkey.rotation.set(PI / 2, 0, turn * PI / 2);
    K.C([CX - 2.9, 1.85, CZ - 4.4], [CX - .3, 1.3, CZ - 1.2], [CX - 2.5, 1.75, CZ - 3.8], [CX - .3, 1.3, CZ - 1.2], k, 40);   // over his shoulder: the back swings open on the gears
  });
  S(5, 6, { w: 14 }, { w: 19 }, 'town', 'morning', ({ k, T }) => {
    clock.setDoor(1); clock.turn(T);
    const pt = T > wt(5, 17) - .1;
    at('gpa', { x: BACK.x - .4, z: BACK.z - .3, yaw: PI / 2 + .55, t: T, ...ACT.talk(T), ...(pt ? { armL: [-1.6, .25] } : {}) });
    at('me', { x: BACK.x + .8, z: BACK.z - .5, yaw: -PI / 2 - .55, t: T, expr: 'happy', headPitch: -.1 });
    FR.two('gpa', 'me', PI + .15, k, { pitch: .04, y: 1.0, w: 2.4, push: .25, orbit: .2 });
  });
  S(5, 6, { w: 19 }, { w: 21 }, 'town', 'morning', ({ k, T }) => {
    clock.setDoor(1); clock.turn(T);
    at('me', { x: BACK.x + .8, z: BACK.z - .5, yaw: -PI / 2 - .25, t: T, expr: 'grin', headPitch: -.05 });
    around('me', -PI / 2 - .55, k, { d: 1.7, orbit: .25, h: .05 });
  });
  S(5, 6, { w: 21 }, 1, 'gr', 'day', ({ k, T }) => {
    const drop = ease(clamp((T - wt(5, 24) + .1) / .5));
    A.gpa({ x: GR.tin.x - .1, y: 0, z: GR.tin.z + .25, yaw: PI / 2 + .1, t: T, expr: drop > .7 ? 'smirk' : 'smile', armR: [-1.45 - drop * .25, -.15], headYaw: -.7 * drop });
    gr.key.visible = drop < 1; if (drop < 1) { const p = grip('gpa'); gr.key.position.set(lerp(p.x, TIN.x, drop), lerp(p.y - .06, TIN.y + .05, drop), lerp(p.z, TIN.z, drop)); }
    gr.lid.position.set(-.13, .09, 0); gr.lid.rotation.z = 1.3;
    K.C([1.0, 1.55, .7], [GR.tin.x + .3, 1.2, GR.tin.z + .2], [1.45, 1.45, .2], [GR.tin.x + .3, 1.2, GR.tin.z + .2], k, 44);   // the red tin; he looks back at us
  });
  // 6 "He always says, never stop that clock, kid. Not for anyone."
  const benchPair = (T, gpaSt, meSt) => { at('gpa', { x: -.8, z: CZ + 4.2, yaw: PI - .15, sit: 1, y: .45, t: T, ...gpaSt }); at('me', { x: .45, z: CZ + 4.25, yaw: PI + .3, sit: 1, y: .38, t: T, ...meSt }); };
  S(6, 7, 0, { w: 3 }, 'town', 'morning', ({ k, T }) => {
    tick(T, 0, 7 * 3600 + 3 * 60);
    benchPair(T, { ...ACT.talk(T), armL: [-.4, .4] }, { expr: 'smile', headYaw: -.4 });
    K.C([2.0, 1.25, CZ + 1.2], [-.2, .95, CZ + 4.2], [1.5, 1.2, CZ + 1.7], [-.2, .95, CZ + 4.2], k, 44);
  });
  S(6, 7, { w: 3 }, { w: 8 }, 'town', 'morning', ({ k, T }) => {
    tick(T, 0, 7 * 3600 + 3 * 60);
    const up = ease(clamp((T - wt(6, 3)) / .35));
    benchPair(T, { ...ACT.talk(T), talkExpr: 'talk', expr: 'determined', armR: [-.4 - up * 1.9, .1], headYaw: .35 }, { expr: 'neutral', headYaw: -.4 });
    around('gpa', PI - .55, k, { d: 1.6, orbit: .14, push: .3, h: .05 });   // close: the warning, finger up
  });
  S(6, 7, { w: 8 }, 1, 'town', 'morning', ({ k, T }) => {
    tick(T, 0, 7 * 3600 + 3 * 60);
    benchPair(T, { expr: 'neutral', headPitch: -.45 }, { expr: 'neutral', headPitch: -.4 });
    K.C([-1.8, .7, CZ + 8.2], [0, 4.0, CZ], [-1.3, .75, CZ + 7.2], [0, 4.8, CZ], k, 50);   // low behind them: two small heads, the clock towering
  });

  // ===== C =====
  // 7 "Until one March. Grandpa got sick."
  S(7, 8, 0, { w: 3 }, 'town', 'morning', ({ k, T }) => {
    K.C([HOME.x + 14, 3.2, HOME.z + 6], [HOME.x, 2.0, HOME.z], [HOME.x + 10, 2.6, HOME.z + 4.4], [HOME.x, 2.0, HOME.z], k, 46);
  });
  S(7, 8, { w: 3 }, { w: 5 }, 'gr', 'day', ({ k, T }) => {
    const cough = Math.max(0, Math.sin((T - wt(7, 3)) * 10)) * (T > wt(7, 3) ? 1 : 0);
    inBed('gpa', T, { expr: cough > .5 ? 'closed' : 'sad', headPitch: -.2 - cough * .25, noBlink: 1 });
    bedFace('gpa', k, { d: 1.4 });
  });
  S(7, 8, { w: 5 }, 1, 'gr', 'day', ({ k, T }) => {
    inBed('gpa', T, { expr: 'sad', noBlink: 1 });
    A.me({ x: GR.bed.x - 1.15, y: 0, z: GR.bed.z + .2, yaw: PI / 2 + .25, t: T, expr: 'worried' });
    around('me', PI / 2 - .5, k, { d: 1.7, orbit: .2, push: .25, h: .85, dy: .1 });   // from above the bed: over the blanket
  });
  // 8 "That morning, the clock said six hours. Nobody else in town was sick."
  S(8, 9, 0, { w: 2 }, 'gr', 'day', ({ k, T }) => {
    inBed('gpa', T, { expr: 'closed' }); atWindow(T, { expr: 'worried' });
    winOTS(k);
  });
  S(8, 9, { w: 2 }, { w: 7 }, 'town', 'morning', dispShot(6 * 3600, () => BE[8].start, 0, 'morning', { shake: .6, at: wt(8, 5) - BE[8].start }));
  S(8, 9, { w: 7 }, { w: 10 }, 'town', 'morning', ({ k, T, t }) => {
    tick(T, BE[8].start, 6 * 3600); crowdOn(T, { mode: 'walk', walkDir: PI / 2, speed: .5, expr: 'happy' });
    at('ray', { ...stroll('ray', [-3.6, CZ + 7.5], [-1.5, CZ + 7.0], t, 'Walk'), t: T, expr: 'happy' }); at('doc2', { ...stroll('doc2', [3.2, CZ + 6.5], [1.6, CZ + 6.9], t, 'Walk'), t: T, expr: 'smile' });
    FR.wide([0, 2.4, CZ + 5], 8, 7.2, .05, k, { pitch: .1, push: .2, orbit: .25 });   // the whole town healthy, out walking
  });
  S(8, 9, { w: 10 }, 1, 'gr', 'day', ({ k, T }) => {
    inBed('gpa', T, { expr: 'closed' });
    const turn = ease(clamp((T - wt(8, 10) - .1) / .5)); atWindow(T, { yaw: PI - turn * 2.6, expr: turn > .4 ? 'scared' : 'worried' });
    around('me', .25, k, { d: 1.9, h: .2, orbit: .18, push: .28 });   // he turns from the window to Grandpa (the window above his head)
  });
  // 9 "The doctor didn't even try. He just looked out at the clock, and took off his hat."
  const docHatOn = () => { const h = cast.doctor.anchor('head'); K.put('hat', h.x, h.y - .1, h.z); hat.rotation.set(0, cast.doctor.root.rotation.y, 0); };
  S(9, 10, 0, { w: 5 }, 'gr', 'day', ({ k, T }) => {
    inBed('gpa', T, { expr: 'closed' });
    A.doctor({ x: GR.bed.x - 1.35, y: 0, z: GR.bed.z - .35, yaw: PI / 2 + .2, t: T, expr: 'neutral', armR: [-.15, .05] }); docHatOn();
    const g = grip('doctor'); K.put('bag', g.x + .02, g.y - .18, g.z);   // his bag stays shut
    A.mom({ x: GR.bed.x - 1.5, y: 0, z: GR.bed.z + 1.0, yaw: PI / 2 + .5, t: T, expr: 'worried', ...ACT.CROSS });
    roomCam(k, .4);
  });
  S(9, 10, { w: 5 }, { w: 8 }, 'gr', 'day', ({ k, T }) => {
    const turn = ease(clamp((T - wt(9, 6)) / .6));
    A.doctor({ x: GR.win.x - .75, y: 0, z: -1.95, yaw: lerp(-PI / 2, PI - .2, turn), t: T, expr: 'neutral' }); docHatOn();
    around('doctor', -1.0, k, { d: 2.1, orbit: .25, push: .15, fov: 44 });
  });
  S(9, 10, { w: 8 }, { w: 13 }, 'gr', 'day', ({ k, T }) => {
    A.doctor({ x: GR.win.x - .75, y: 0, z: -1.95, yaw: PI - .2, t: T, expr: 'neutral' }); docHatOn();
    K.C([GR.win.x - .5, 1.6, .55], [GR.win.x + .1, 1.8, -2.9], [GR.win.x - .35, 1.62, -.3], [GR.win.x + .1, 1.82, -2.9], k, 40);   // over his shoulder: the clock out there
  });
  S(9, 10, { w: 13 }, 1, 'gr', 'day', ({ k, T }) => {
    const off = ease(clamp((T - wt(9, 13) + .05) / .6));
    A.doctor({ x: GR.win.x - .75, y: 0, z: -1.95, yaw: .25, t: T, expr: 'sad', headPitch: .25 * off, armR: [-.4 - off * 1.0, .1] });
    const h = cast.doctor.anchor('head'), g = grip('doctor'); K.put('hat', lerp(h.x, g.x, off), lerp(h.y - .1, g.y - .05, off), lerp(h.z, g.z + .1, off)); hat.rotation.set(off * 1.2, .25, 0);
    around('doctor', .25, k, { d: 1.7, orbit: .1, push: .18, h: .1 });
  });
  // 10 "Four hours. Mom couldn't stop crying. Two hours. Grandpa squeezed my hand."
  S(10, 11, 0, { w: 2 }, 'town', 'gold', dispShot(4 * 3600, () => BE[10].start, 1, 'gold'));
  S(10, 11, { w: 2 }, { w: 4 }, 'kitchen', 'day', ({ k, T }) => {
    A.mom({ x: 2.2, y: .45, z: 2.65, yaw: PI, sit: 1, t: T, expr: 'cry', armL: [-1.9, -.4], armR: [-1.9, -.4], headPitch: .35 });
    K.C([.5, 1.75, -1.3], [2.2, 1.0, 2.6], [.95, 1.6, -.6], [2.2, 1.0, 2.6], k, 44);
  });
  S(10, 11, { w: 4 }, { w: 6 }, 'kitchen', 'day', ({ k, T }) => {
    A.mom({ x: 2.2, y: .45, z: 2.65, yaw: PI, sit: 1, t: T, expr: 'cry', armL: [-1.9, -.4], armR: [-1.9, -.4], headPitch: .2 + Math.sin(T * 9) * .06 });
    around('mom', PI + .2, k, { d: 1.5, orbit: .12, push: .2 });
  });
  S(10, 11, { w: 6 }, { w: 8 }, 'town', 'gold', dispShot(2 * 3600, () => wt(10, 6) - .1, 2, 'gold'));
  S(10, 11, { w: 8 }, { w: 10 }, 'gr', 'day', ({ k, T }) => {
    inBed('gpa', T, { expr: 'smile', headYaw: .5, armR: [-.35, 1.15] });
    bedFace('gpa', k, { d: 1.2, h: .45 });
  });
  S(10, 11, { w: 10 }, 1, 'gr', 'day', ({ k, T }) => {
    inBed('gpa', T, { expr: 'smile', headYaw: .5, armR: [-.35, 1.15] });
    A.me({ x: -1.85, y: .2, z: -.1, yaw: PI / 2, sit: 1, t: T, expr: 'cry' });
    const p = cast.gpa.anchor('handR'); K.grab('me', [['L', p]]);
    K.C([GR.bed.x + 2.3, 2.3, GR.bed.z + 2.2], [GR.bed.x - .75, .9, GR.bed.z - .3], [GR.bed.x + 1.95, 2.1, GR.bed.z + 1.85], [GR.bed.x - .8, .9, GR.bed.z - .3], k, 46);
  }, { allow: [['me', 'gpa']] });
  // 11 "Twenty minutes. How do you save someone from a clock that's never wrong?"
  S(11, 12, 0, { w: 2 }, 'town', 'dusk', dispShot(20 * 60, () => BE[11].start, 1, 'dusk', { roll: .06 }));
  S(11, 12, { w: 2 }, { w: 6 }, 'gr', 'dusk', ({ k, T }) => {
    inBed('gpa', T, { expr: 'closed' }); const tn = ease(clamp((T - wt(11, 2) + .1) / .5)); atWindow(T, { yaw: PI - tn * 2.6, expr: 'worried' });
    around('me', .5, k, { d: 2.0, h: .2, orbit: -.2, push: .22 });
  });
  S(11, 12, { w: 6 }, { w: 10 }, 'gr', 'dusk', ({ k, T }) => { inBed('gpa', T, { expr: 'closed' }); atWindow(T); winOTS(k); });
  S(11, 12, { w: 10 }, { w: 12 }, 'gr', 'dusk', ({ k, T }) => {
    atWindow(T, { yaw: PI - 2.6, expr: 'cry' }); inBed('gpa', T, { expr: 'closed' });
    around('me', .55, k, { d: 1.35, orbit: .1, push: .2, h: .08 });
  });
  S(11, 12, { w: 12 }, 1, 'gr', 'dusk', ({ k, T }) => {
    inBed('gpa', T, { expr: 'closed', headPitch: Math.sin(T * 1.4) * .08 });
    bedFace('gpa', k, { d: 1.6, h: .7 });   // slow breathing
  });

  // ===== D =====
  // 12 "Then I remembered the lucky winter. The clock stopped, and so did dying."
  S(12, 13, 0, { w: 3 }, 'gr', 'dusk', ({ k, T }) => {
    const turn = ease(clamp((T - wt(12, 1)) / .35));
    atWindow(T, { yaw: PI - 2.6 + turn * .3, expr: turn > .5 ? 'shock' : 'cry' }); inBed('gpa', T, { expr: 'closed' });
    around('me', .3, k, { d: 1.6, orbit: 0, push: .1 }); FX.zoom = 1 + ease(clamp((T - wt(12, 1)) / .25)) * .45;   // snap zoom: he remembers
  });
  S(12, 13, { w: 3 }, { w: 6 }, 'town', 'snow', ({ k, T }) => { winter(T, { mode: 'cheer', expr: 'happy', wave: .5 }); disp(k, 0, 1.5); }, WINTER);
  S(12, 13, { w: 6 }, { w: 9 }, 'town', 'snow', ({ k, T }) => {
    winter(T); clock.setDoor(1);
    K.C([.5, 1.5, CZ - 2.6], [-.05, 1.4, CZ - .1], [.3, 1.45, CZ - 1.9], [-.05, 1.42, CZ - .1], k, 40);   // the frozen gears, closer
  }, WINTER);
  S(12, 13, { w: 9 }, 1, 'town', 'snow', ({ k, T }) => {
    winter(T, { mode: 'cheer', expr: 'happy', wave: .6 });
    at('gpaY', { x: .9, z: CZ + 2.6, yaw: .35, t: T, ...ACT.laugh(T) });
    around('gpaY', .1, k, { d: 2.6, orbit: -.35, push: .25 });
  }, WINTER);
  // 13 "It never showed us when people die. People die because it hits zero."
  S(13, 14, 0, { w: 4 }, 'gr', 'dusk', ({ k, T }) => {
    atWindow(T, { yaw: PI - 2.3, expr: 'shock' }); inBed('gpa', T, { expr: 'closed' });
    around('me', .85, k, { d: 1.5, orbit: .25, push: .2, h: -.1 });
  });
  S(13, 14, { w: 4 }, { w: 7 }, 'town', 'dusk', dispShot(9 * 60 + 4, () => BE[13].start, 1, 'dusk'));
  S(13, 14, { w: 7 }, { w: 9 }, 'town', 'morning', ({ k, T }) => {   // the morning it hit zero: he dropped because it hit zero
    clock.show(0, '#ffffff'); clock.turn(T); crowdOn(T, { expr: 'shock', look: [-1.2, CZ + 5.6] });
    const f = ease(clamp((T - wt(13, 7) - .05) / .45));
    at('old1', { x: -1.2, z: CZ + 5.6, yaw: PI - .25, t: T, idle: 0, lie: f, expr: f > .1 ? 'dead' : 'neutral', armL: [-.2 - f * .2, .5 * f], armR: [-.2 - f * .2, .5 * f] });
    K.C([-3.6, 1.5, CZ + 9.4], [-1.1, .6, CZ + 6.1], [-3.2, 1.3, CZ + 8.8], [-1.1, .45, CZ + 6.1], k, 44);
  }, { look: 'old' });
  S(13, 14, { w: 9 }, 1, 'gr', 'dusk', ({ k, T }) => {
    atWindow(T, { yaw: .3, expr: 'determined' }); inBed('gpa', T, { expr: 'closed' });
    around('me', .3, k, { d: 1.45, orbit: .12, push: .3, h: -.12 }); FX.roll = -.1;
  });
  // 14 "I grabbed his key and his wrench, and ran."
  S(14, 15, 0, { w: 4 }, 'gr', 'night', ({ k, T }) => {
    const reach = ease(clamp((T - BE[14].start) / .35));
    A.me({ x: GR.tin.x - .25, y: 0, z: GR.tin.z + .55, yaw: PI / 2 - .25, t: T, expr: 'determined' });
    gr.lid.position.set(-.13, .09, 0); gr.lid.rotation.z = 1.3;
    const p = TIN.clone().add(new THREE.Vector3(0, .05, 0)); K.grab('me', [['R', p.clone().lerp(new THREE.Vector3(GR.tin.x - .1, 1.2, GR.tin.z + .4), 1 - reach)]]);
    gr.key.visible = true; const g = grip('me'); gr.key.position.set(g.x, g.y - .04, g.z);
    K.C([GR.tin.x - .4, 1.5, GR.tin.z + 2.4], [GR.tin.x + .1, 1.15, GR.tin.z + .3], [GR.tin.x - .2, 1.45, GR.tin.z + 1.8], [GR.tin.x + .1, 1.15, GR.tin.z + .3], k, 44);
  });
  S(14, 15, { w: 4 }, { w: 7 }, 'gr', 'night', ({ k, T }) => {
    const up = ease(clamp((T - wt(14, 4)) / .3));
    A.me({ x: -1.85, y: 0, z: -1.75, yaw: .1, t: T, expr: 'determined', armR: [-1.0 - up * .6, .1] }); inBed('gpa', T, { expr: 'closed' });
    const g = grip('me'); K.put('rwrench', g.x, g.y + .1 - (1 - up) * .2, g.z); rwrench.rotation.set(0, 0, .3);
    around('me', -.05, k, { d: 1.6, orbit: .3, push: .2 });   // facing into the room: the wrench comes up
  });
  S(14, 15, { w: 7 }, 1, 'town', 'night', ({ k, T, t }) => {
    const r = stroll('me', [-1.8, -18], [-1.8, -40], t, 'Sprint_Loop'), z = r.z;
    A.me({ ...r, y: 0, t: T, expr: 'determined', lean: .15 });
    K.C([-1.8 + 1.4, .7, z - 3.6], [-1.8, .8, z], [-1.8 + 1.0, .55, z - 3.0], [-1.8, .75, z], k, 50); FX.shake = .25;   // low, running at us
  });
  // 15 "Ten seconds. I opened the back. Gears everywhere, just like he taught me."
  S(15, 16, 0, { w: 2 }, 'town', 'night', ({ k, T, t }) => {
    tick(T, BE[15].start, 10);
    const r = stroll('me', [1.8, CZ + 6.4], [1.5, CZ + 3.4], t, 'Sprint_Loop'); at('me', { ...r, t: T, expr: 'determined', lean: .15 });
    K.C([4.2, .55, CZ + 11], [0, 3.6, CZ], [3.2, .6, CZ + 9.2], [0, 4.6, CZ], k, 52); FX.shake = .2;   // the display and the boy running to its foot
  });
  S(15, 16, { w: 2 }, { w: 6 }, 'town', 'night', ({ k, T }) => {
    tick(T, BE[15].start, 10);
    const open = ease(clamp((T - wt(15, 3) + .1) / .45)); clock.setDoor(open);
    at('me', { x: CX - .45, z: CZ - 1.75, yaw: .05, t: T, expr: 'determined' });
    K.grab('me', [['R', KEYHOLE.clone().add(new THREE.Vector3(.02, -.08, -.12 - open * .35))]]);
    const g = grip('me'); K.put('tkey', g.x, g.y + .02, g.z - .03); tkey.rotation.set(PI / 2, 0, PI / 2);
    K.C([CX - 2.8, 1.7, CZ - 4.3], [CX - .3, 1.15, CZ - 1.2], [CX - 2.4, 1.6, CZ - 3.7], [CX - .3, 1.15, CZ - 1.2], k, 40);   // over his shoulder: the back swings open
  });
  S(15, 16, { w: 6 }, { w: 8 }, 'town', 'night', ({ k, T }) => {
    tick(T, BE[15].start, 10); clock.setDoor(1);
    at('me', { x: BACK.x - .1, z: BACK.z - .3, yaw: .05, t: T, expr: 'shock', headPitch: -.05 });
    K.C([1.4, 1.8, CZ - 3.7], [-.05, 1.35, CZ - .1], [1.05, 1.7, CZ - 3.1], [-.05, 1.38, CZ - .1], k, 42);   // over his shoulder: gears everywhere
  });
  S(15, 16, { w: 8 }, { w: 11 }, 'town', 'morning', ({ k, T }) => {   // the memory: Grandpa teaching him
    clock.setDoor(1); clock.turn(T); clock.show(20 * 3600);
    at('gpa', { x: BACK.x - .25, z: BACK.z - .3, yaw: PI / 2 + .55, t: T, ...ACT.talk(T), armL: [-1.6, .25] });
    at('me', { x: BACK.x + .8, z: BACK.z - .5, yaw: -PI / 2 - .55, t: T, expr: 'happy', headPitch: -.1 });
    FR.two('gpa', 'me', PI + .35, k, { pitch: .04, y: 1.0, w: 2.2, push: .15, orbit: .15 });
  }, { look: 'memory' });
  S(15, 16, { w: 11 }, 1, 'town', 'night', ({ k, T }) => {
    tick(T, BE[15].start, 10); clock.setDoor(1);
    at('me', { x: BACK.x - .1, z: BACK.z - .3, yaw: .05, t: T, expr: 'determined' });
    around('me', .05, k, { d: 1.2, orbit: .15, push: .25, h: -.05 });   // from inside the clock: his face, lit red
  });
  // 16 "Five. I jammed his wrench into the big wheel. Three. Two."
  const JAM = () => wt(16, 2) + .05;
  const cd = (T) => count(T, BE[15].start, 10);
  S(16, 17, 0, { w: 1 }, 'town', 'night', ({ k, T }) => { tick(T, BE[15].start, 10); disp(k, 2); FX.roll = .1; FX.shake = .3; });
  S(16, 17, { w: 1 }, { w: 5 }, 'town', 'night', ({ k, T }) => {
    tick(T, BE[15].start, 10); clock.setDoor(1); clock.turn(T, JAM(), 1);
    const push = ease(clamp((T - wt(16, 1)) / .4));
    at('me', { x: BACK.x - .05, z: BACK.z - .25, yaw: 0, t: T, expr: push > .5 ? 'yell' : 'determined', lean: .1 + push * .12 });
    const tip = new THREE.Vector3(CX + .2, clock.y0 + 1.32, CZ - .55 + push * .35); K.grab('me', [['R', tip]]);
    clock.wrench.visible = true; clock.wrench.position.copy(clock.group.worldToLocal(grip('me').clone())).add(new THREE.Vector3(0, .1, 0)); clock.wrench.rotation.set(-.4 + push * .4, 0, .55);
    FX.shake = hit(T, JAM(), .35) * .8;
    K.C([2.1, 1.9, CZ - 3.7], [-.05, 1.3, CZ - .6], [1.65, 1.8, CZ - 3.15], [-.05, 1.3, CZ - .6], k, 44);
  });
  S(16, 17, { w: 5 }, { w: 9 }, 'town', 'night', ({ k, T }) => {
    clock.setDoor(1); clock.turn(T, JAM(), 1); clock.setWrench(true); clock.show(cd(T));
    sparks.update(T, { center: [CX + .2, clock.y0 + 1.3, CZ - .45], size: 1.2, t0: T - ((T - JAM()) % .35), life: .3, dir: [0, .2, -.6], opacity: .9 });
    FX.shake = .35;
    K.C([.45, 1.55, CZ - 1.9], [CX + .1, clock.y0 + 1.15, CZ - .2], [.3, 1.5, CZ - 1.5], [CX + .1, clock.y0 + 1.15, CZ - .2], k, 40);   // the wrench in the teeth, grinding
  });
  S(16, 17, { w: 9 }, { w: 10 }, 'town', 'night', ({ k, T }) => { clock.show(cd(T)); clock.turn(T, JAM(), 1); disp(k, 1); FX.roll = -.12; FX.shake = .3; });
  S(16, 17, { w: 10 }, { t: wt(16, 10) + .5 }, 'town', 'night', ({ k, T }) => { clock.show(cd(T)); clock.turn(T, JAM(), 1); disp(k, 2); FX.roll = .14; FX.shake = .4; });
  S(16, 17, { t: wt(16, 10) + .5 }, 1, 'town', 'night', ({ k, T }) => {
    clock.setDoor(1); clock.turn(T, JAM(), 1); clock.setWrench(true); clock.show(cd(T));
    at('me', { x: BACK.x - .05, z: BACK.z - .25, yaw: 0, t: T, expr: 'closed', lean: .2, noBlink: 1 });
    K.grab('me', [['R', new THREE.Vector3(CX + .2, clock.y0 + 1.32, CZ - .2)]]);
    around('me', 0, k, { d: 1.15, orbit: .08, push: .15, h: -.08 }); FX.shake = .5;   // eyes shut, holding on
  });
  // 17 "Crunch. It stopped on one."
  const CR = () => BE[17].start + .02;
  S(17, 18, 0, { w: 1 }, 'town', 'night', ({ k, T }) => {
    clock.setDoor(1); clock.turn(T, CR(), 3); clock.show(1);
    const fall = ease(clamp((T - CR() - .08) / .3));
    at('me', { x: BACK.x - .05, z: BACK.z - .25 - fall * .4, yaw: 0, t: T, expr: 'shock', lean: -fall * .25, armL: [-.8, .6], armR: [-.8, -.6], noBlink: 1 });
    clock.setWrench(true); clock.spark.material.opacity = Math.max(0, 1 - (T - CR()) * 2.5) * .95;
    sparks.update(T, { center: [CX + .2, clock.y0 + 1.3, CZ - .45], size: 3.2, t0: CR(), life: .7, dir: [0, .3, -.8], opacity: 1 });
    FX.shake = hit(T, CR(), .55) * 1.1;
    K.C([1.4, 1.6, CZ - 3.4], [0, 1.25, CZ - .5], [1.3, 1.58, CZ - 3.25], [0, 1.25, CZ - .5], k, 46);
    K.wash.op = Math.max(0, .85 - (T - CR()) * 4); K.wash.col = '#fff4dc';
  });
  S(17, 18, { w: 1 }, { w: 4 }, 'town', 'night', ({ k, T }) => {
    clock.setDoor(1); clock.setWrench(true); clock.turn(0); clock.show(Math.sin(T * 14) > -.6 ? '00:00:01' : '00:00:0 ');
    K.C([0, 5.2, CZ + 8.4], [0, 6.12, CZ], [0, 5.6, CZ + 6.7], [0, 6.15, CZ], k, 36);
  });
  S(17, 18, { w: 4 }, { t: wt(17, 4) + .75 }, 'town', 'night', ({ k, T }) => {
    clock.setDoor(1); clock.setWrench(true); clock.show(1);
    at('me', { x: BACK.x - .05, z: BACK.z - .9, yaw: 0, sit: 1, y: -.05, t: T, expr: 'shock', headPitch: -.5, armL: [-.3, .5], armR: [-.3, -.5], noBlink: 1 });
    around('me', .3, k, { d: 1.4, orbit: .12, push: .15, h: -.25, tilt: .2 });   // on the ground, looking up
  });
  S(17, 18, { t: wt(17, 4) + .75 }, 1, 'town', 'night', ({ k, T }) => {
    clock.setDoor(1); clock.setWrench(true); clock.show(1);
    at('me', { x: BACK.x - .05, z: BACK.z - .9, yaw: 0, sit: 1, y: -.05, t: T, expr: 'blank', headPitch: -.4, armL: [-.3, .5], armR: [-.3, -.5] });
    K.C([-3.5, 1.2, CZ - 6.5], [0, 2.4, CZ], [-4.6, 1.8, CZ - 8.5], [0, 3.0, CZ], k, 46);   // silence: the frozen clock, the small boy at its foot
  });
  // 18 "At home, Grandpa sat up and asked for pancakes."
  S(18, 19, 0, { w: 2 }, 'gr', 'night', ({ k, T }) => {
    const open = T > BE[18].start + .2;
    inBed('gpa', T, { expr: open ? 'shock' : 'closed', noBlink: 1 });
    bedFace('gpa', k, { d: 1.2, h: .5 });
  });
  S(18, 19, { w: 2 }, { w: 5 }, 'gr', 'night', ({ k, T }) => {
    const up = ease(clamp((T - wt(18, 3) + .15) / .3));
    if (up < .5) inBed('gpa', T, { expr: 'shock', noBlink: 1 }); else { sitBed('gpa', T, { expr: 'happy', armR: [-1.2, .2] }); gr.blanket.position.y = .9; }
    A.mom({ x: GR.bed.x - 1.3, y: 0, z: GR.bed.z + .3, yaw: PI / 2 + .3, t: T, expr: 'shock', ...ACT.HANDS_UP });
    roomCam(k, .6);
  });
  S(18, 19, { w: 5 }, 1, 'gr', 'night', ({ k, T }) => {
    sitBed('gpa', T, { ...ACT.talk(T), talkExpr: 'happy', expr: 'happy', armR: [-1.2, .2] }); gr.blanket.position.y = .9;
    A.mom({ x: GR.bed.x - 1.3, y: 0, z: GR.bed.z + .3, yaw: PI / 2 + .3, t: T, expr: T > wt(18, 8) ? 'laugh' : 'cry', ...ACT.HANDS_UP });
    around('gpa', .5, k, { d: 2.0, orbit: .3, push: .2, h: .1 });
  });

  // ===== E =====
  // 19 "That was eleven years ago. Nobody in this town has died since."
  S(19, 20, 0, { w: 5 }, 'town', 'gold', ({ k, T }) => {
    clock.age.visible = true; clock.setWrench(true); clock.turn(0); clock.show(1);
    K.C([2.4, 3.6, CZ + 8.6], [0, 5.6, CZ], [1.6, 5.0, CZ + 7.0], [0, 6.05, CZ], k, 40);   // still on one, moss on it now
  });
  S(19, 20, { w: 5 }, { w: 9 }, 'town', 'gold', ({ k, T, t }) => {
    clock.age.visible = true; clock.show(1); crowdOn(T, { mode: 'walk', walkDir: PI / 2, speed: .25, expr: 'smile' });
    at('rayO', { ...stroll('rayO', [-2.6, CZ + 6.6], [-1.6, CZ + 6.5], t, 'Walk_Loop'), t: T, expr: 'neutral', lean: .15 });
    FR.wide([0, 2.4, CZ + 4.5], 8.5, 7.6, .1, k, { pitch: .12, push: .2, orbit: .25 });
  });
  S(19, 20, { w: 9 }, 1, 'town', 'gold', ({ k, T }) => {
    clock.age.visible = true; clock.show(1); crowdOn(T, { mode: 'walk', walkDir: PI / 2, speed: .25 });
    at('meA', { x: 1.2, z: CZ + 5.2, yaw: PI - .2, t: T, expr: 'neutral', headPitch: -.35 });
    around('meA', PI - .2, k, { d: 2.0, h: -.35, orbit: .25, tilt: .15 });
  });
  // 20 "Not one person. The hospital is full. It's been full for years."
  S(20, 21, 0, { w: 3 }, 'town', 'gold', ({ k, T }) => {
    clock.age.visible = true; clock.show(1); clock.setWrench(true);
    K.C([-5, 1.3, CZ + 11], [0, 4.2, CZ], [-3.6, 1.4, CZ + 9.0], [0, 4.8, CZ], k, 44);
  });
  S(20, 21, { w: 3 }, { w: 7 }, 'ward', 'day', ({ k, T }) => {
    WARD.beds.forEach(([x, z], i) => { const s = Math.sign(x); A[P[i]]({ x: x - s * .9, y: .8, z, yaw: s > 0 ? -PI / 2 : PI / 2, lie: 1, t: T, idle: 0, expr: ['sad', 'neutral', 'closed', 'sad', 'worried', 'neutral'][i], headPitch: .5 }); });
    K.C([0, 1.7, 1.2], [0, 2.2, -3.88], [0, 2.0, -1.4], [0, 2.3, -3.88], k, 44);   // pushing in on the FULL sign
  });
  S(20, 21, { w: 7 }, 1, 'ward', 'day', ({ k, T, t }) => {
    WARD.beds.forEach(([x, z], i) => { const s = Math.sign(x); A[P[i]]({ x: x - s * .9, y: .8, z, yaw: s > 0 ? -PI / 2 : PI / 2, lie: 1, t: T, idle: 0, expr: ['sad', 'neutral', 'closed', 'sad', 'worried', 'neutral'][i], headPitch: .5 }); });
    A.nurse({ ...stroll('nurse', [.35, -2.6], [.55, .2], t, 'Jog_Fwd_Loop'), y: 0, t: T, expr: 'worried' });
    K.C([1.2, 2.5, 3.8], [2.2, .6, -2.2], [1.0, 2.2, 2.8], [2.0, .6, -1.6], k, 56);   // down the right row: every bed taken
  });
  // 21 "Uncle Ray still hides under his bed. Still single."
  S(21, 22, 0, { w: 7 }, 'ray', 'day', ({ k, T }) => {
    A.rayO({ x: RB.x + .75, y: .02, z: RB.z + .3, yaw: -PI / 2, lie: -1, t: T, idle: 0, expr: 'scared', headPitch: -1.25, noBlink: 1 });
    K.C([-1.6, .45, -.6], [.6, .35, -1.9], [-1.1, .4, -1.05], [.6, .33, -1.9], k, 46);
  });
  S(21, 22, { w: 7 }, 1, 'ray', 'day', ({ k, T }) => {
    A.rayO({ x: RB.x - .3, y: 0, z: RB.z + 2.3, yaw: .2, t: T, expr: 'sad', headPitch: .25 });
    around('rayO', .15, k, { d: 1.9, orbit: .15, push: .25 });
  });
  // 22 "Grandpa is a hundred and one now. He can't walk. He can't see."
  S(22, 23, 0, { w: 3 }, 'gr', 'day', ({ k, T }) => {
    inBed('gpaO', T, { expr: 'neutral', headPitch: -.3 });
    A.meA({ x: GR.bed.x - 1.2, y: 0, z: GR.bed.z + .5, yaw: PI / 2 + .3, t: T, expr: 'sad' });
    roomCam(k, .3);
  });
  S(22, 23, { w: 3 }, { w: 7 }, 'gr', 'day', ({ k, T }) => {
    inBed('gpaO', T, { expr: 'neutral', headPitch: -.3 });
    bedFace('gpaO', k, { d: 1.3, h: .5 });
  });
  S(22, 23, { w: 7 }, { w: 10 }, 'gr', 'day', ({ k, T }) => {
    inBed('gpaO', T, { expr: 'sad', headPitch: -.2 });
    K.C([GR.bed.x + .3, 2.3, GR.bed.z + 2.9], [GR.bed.x, .95, GR.bed.z - .6], [GR.bed.x + .2, 2.15, GR.bed.z + 2.3], [GR.bed.x, .95, GR.bed.z - .7], k, 44);   // from the foot of the bed, high: his face over the blanket
  });
  S(22, 23, { w: 10 }, 1, 'gr', 'day', ({ k, T }) => {
    inBed('gpaO', T, { expr: 'blank', headPitch: -.45, headYaw: -.3, noBlink: 1 });
    const f = cast.gpaO.anchor('face'); K.C([f.x + .45, f.y + .95, f.z + 1.55], [f.x, f.y, f.z], [f.x + .35, f.y + .8, f.z + 1.15], [f.x, f.y, f.z], k, 40);   // from above: his face up, eyes that don't see
  });
  // 23 "Every morning, he asks me to fix the clock."
  S(23, 24, 0, { w: 2 }, 'gr', 'morning', ({ k, T }) => {
    inBed('gpaO', T, { expr: 'neutral', headPitch: -.3 });
    A.meA({ x: -1.85, y: .2, z: -.1, yaw: PI / 2, sit: 1, t: T, expr: 'sad', headPitch: .2 });
    around('meA', PI / 2 + .4, k, { d: 1.9, orbit: .2, push: .2, h: .45 });
  }, { look: 'warm' });
  S(23, 24, { w: 2 }, { w: 6 }, 'gr', 'morning', ({ k, T }) => {
    inBed('gpaO', T, { ...ACT.talk(T), talkExpr: 'sad', expr: 'sad', headYaw: .5, armR: [-.35, 1.15] });
    A.meA({ x: -1.85, y: .2, z: -.1, yaw: PI / 2, sit: 1, t: T, expr: 'sad', headPitch: .2 });
    const p = cast.gpaO.anchor('handR'); K.grab('meA', [['L', p]]);
    K.C([GR.bed.x + 2.3, 2.3, GR.bed.z + 2.2], [GR.bed.x - .75, .95, GR.bed.z - .3], [GR.bed.x + 1.95, 2.1, GR.bed.z + 1.85], [GR.bed.x - .8, .95, GR.bed.z - .3], k, 46);
  }, { allow: [['meA', 'gpaO']], look: 'warm' });
  S(23, 24, { w: 6 }, 1, 'town', 'gold', ({ k, T }) => {
    clock.age.visible = true; clock.setWrench(true); clock.show(1); clock.turn(0);
    K.C([0, 5.0, CZ + 9.2], [0, 6.05, CZ], [0, 5.4, CZ + 6.6], [0, 6.12, CZ], k, 36);   // locked on the display: 00:00:01
  });
  // 24 "I just can't. Not yet."  (the user, 2026-12-06: a sad last line) - a slow push-in on his face, Grandpa's hand in his
  S(24, 999, 0, 1, 'gr', 'morning', ({ k, T }) => {
    inBed('gpaO', T, { expr: 'closed', headYaw: .5, armR: [-.35, 1.15] });
    const down = T > wt(24, 3) - .1;                                         // "Not yet": he looks down
    A.meA({ x: -1.85, y: .2, z: -.1, yaw: PI / 2, sit: 1, t: T, expr: down ? 'cry' : 'sad', headPitch: down ? .3 : .15, noBlink: down ? 1 : 0 });
    const p = cast.gpaO.anchor('handR'); K.grab('meA', [['L', p]]);
    around('meA', PI / 2 + .45, k, { d: 1.6, push: .3, h: .5, dy: .1, orbit: .1 });
  }, { allow: [['meA', 'gpaO']], look: 'warm' });

  return K.finish();
}
