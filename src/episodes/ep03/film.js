// Episode 3 "One Undo". Built on episode 1's renderer and shot grammar (copied from ep02c), plus three things the user asked for:
// 1. stronger colour contrast: a final grade pass (contrast, saturation, vignette) tuned per look (day / storm / flashback);
// 2. no characters passing through each other: every shot is checked by tools/overlap.cjs; intended contact is declared per shot (meta.allow);
// 3. the rule on screen from the first frame: every wrist has a glowing undo button (blocky spec.button).
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { makeBlocky, mat, BLOCKY } from '../../engine/blocky.js';
import { makeLook2 } from '../../engine/look2.js';
import { makeTown, glow } from '../../engine/world.js';
import { makeHome, makeLadder, makeCar, makeRain, makeBolt } from './sets.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eout = t => 1 - Math.pow(1 - clamp(t), 3);
const PI = Math.PI;

// final colour grade (display space, after OutputPass): contrast around mid-grey, saturation, vignette, tint
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, contrast: { value: 1.15 }, saturation: { value: 1.12 }, vignette: { value: .22 }, tint: { value: new THREE.Vector3(1, 1, 1) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float contrast, saturation, vignette; uniform vec3 tint; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 x = (c.rgb - .5) * contrast + .5; float l = dot(x, vec3(.2126, .7152, .0722));
      x = mix(vec3(l), x, saturation) * tint; vec2 d = vUv - .5; x *= 1. - vignette * smoothstep(.25, .75, length(d * vec2(1., 1.4)));
      gl_FragColor = vec4(clamp(x, 0., 1.), c.a); }`,
};
const GRADES = {  // [contrast, saturation, vignette, tint] -- look 2: soft and pastel like the reference, a stronger vignette
  day: [1.07, 1.06, .3, [1, 1, 1]], storm: [1.12, .9, .36, [.94, .98, 1.06]], flash: [1.04, 1.0, .32, [1.08, 1.0, .86]],
};

export function createFilm(canvas, TL, opts = {}) {
  const W = opts.width || 1080, H = opts.height || 1920;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(35, W / H, .05, 700);
  // look 2 (the user's reference reel r13): soft environment light, soft shadows, ambient occlusion, depth of field, AgX
  const LV = (typeof window !== 'undefined' && window.LOOKV) || {};  // test variants from the debug page
  const L = makeLook2(renderer, cam, W, H, { exposure: LV.exp ?? 1.15, envIntensity: .5, toneMapping: LV.tm === 'agx' ? THREE.AgXToneMapping : LV.tm === 'aces' ? THREE.ACESFilmicToneMapping : THREE.NeutralToneMapping, ao: LV.ao ?? .7 }); const bloom = L.bloom, grade = L.grade;

  // ---------- sets ----------
  const town = makeTown({
    rule: [['TOWN RULE', 'bold 54px Georgia, serif', '#ffe9b0'], ['ONE UNDO', 'bold 50px Georgia, serif'], ['PER LIFE', 'bold 50px Georgia, serif']],
    welcome: [['WELCOME TO', 'bold 40px Georgia, serif', '#d9efe0'], ['REWIND', 'bold 66px Georgia, serif']],
  });
  const home = makeHome(town.scene);
  const HEMI = town.scene.children.find(o => o.isHemisphereLight);
  // look 2 sky backgrounds: soft screen-space gradients (top -> horizon), pale and clean like the reference
  const grad = (top, mid, bot) => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const lg = g.createLinearGradient(0, 0, 0, 256); lg.addColorStop(0, top); lg.addColorStop(.55, mid); lg.addColorStop(1, bot); g.fillStyle = lg; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const SKYG = { gold: grad('#8fbde8', '#cfe0ee', '#ffe3c2'), morning: grad('#a9d2f2', '#dcecf6', '#fff1dc'), dusk: grad('#3c3c66', '#6e5c88', '#c98c80') };
  // look 2: the sky as a flat background (the ambient-occlusion pass darkened the sky dome and clouds into brown smudges)
  const SKY = town.scene.children.find(o => o.isMesh && o.geometry.type === 'SphereGeometry' && o.material.side === THREE.BackSide); const CLOUDS = town.scene.children.find(o => o.isGroup && o.children.length && o.children.every(c => c.isSprite));
  { const sc = town.sun.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.updateProjectionMatrix(); }  // the box follows the camera: smaller = crisper shadows
  const black = new THREE.Scene(); black.background = new THREE.Color('#000');
  const SCN = { town: town.scene, black };
  const ladder = makeLadder(); town.scene.add(ladder);
  const car = makeCar('#3f6fa8'); town.scene.add(car);
  const rain = makeRain(700); town.scene.add(rain.lines);
  const bolt = makeBolt(); town.scene.add(bolt);
  const cone = new THREE.Group(); { const c = new THREE.Mesh(new THREE.ConeGeometry(.045, .14, 12), mat('#d9a55a')); c.rotation.x = PI; c.position.y = -.07; cone.add(c); const sc = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 10), mat('#ff8ab0', { roughness: .5 })); sc.position.y = .01; cone.add(sc); } town.scene.add(cone);
  const cone2 = cone.clone(); town.scene.add(cone2);
  const poof = glow(new THREE.Group(), '#ffffff', 1, 0, 0, 0, .9);
  const extras = { ladder, car, rain: rain.lines, bolt, cone, cone2, poof };

  // ---------- cast (episode 1 sizes: kids .6-.66, adults .8-.86) ----------
  const BLUE = '#35b8ff', GRAY = '#8a9099';
  BLOCKY.round = 2.6;  // look 2: well-rounded blocks
  const cast = {
    me: makeBlocky({ skin: '#f2c9a0', hair: 'messy', hairColor: '#6a4428', top: '#e8452f', topKind: 'hoodie', pants: '#2f3550', shoes: '#f1efe9', height: .64, seed: 1, face: { freckles: 1 }, button: BLUE, floaties: 1, cuff: '#b8302a', hem: '#1f2440' }),
    dad: makeBlocky({ skin: '#e8b890', hair: 'short', hairColor: '#4a3020', top: '#3a6fb0', topKind: 'coat', pants: '#3a3a44', shoes: '#3a2a20', height: .86, seed: 2, face: { mustache: '#4a3020' }, button: GRAY, cuff: '#2a5288', hem: '#2a2a34' }),
    woman: makeBlocky({ skin: '#e9b98f', hair: 'long', hairColor: '#a8482c', top: '#4f9a8a', topKind: 'cardigan', pants: '#3a3a44', shoes: '#22222a', height: .82, seed: 7, skirt: '#2f4a5a', pantsUnder: 1, face: { lashes: 1 }, button: BLUE, cuff: '#3a7a6a' }),
    man: makeBlocky({ skin: '#d9a57a', hair: 'short', hairColor: '#3a2a20', top: '#c8a04a', topKind: 'coat', pants: '#3a4a3a', shoes: '#3a2a20', height: .86, seed: 8, button: BLUE, cuff: '#a8823a', hem: '#2a3a2a' }),
    lady: makeBlocky({ skin: '#f0c8a8', hair: 'bob', hairColor: '#2c2320', top: '#d86a9a', topKind: 'cardigan', pants: '#4a5a7a', shoes: '#f1efe9', height: .8, seed: 20, face: { lashes: 1, blush: 1 }, button: BLUE, cuff: '#b84a7a', hem: '#3a4a6a' }),
    guy: makeBlocky({ skin: '#c98d62', hair: 'cap', hairColor: '#e8843a', top: '#6ab0d8', topKind: 'tee', pants: '#2f3550', shoes: '#f1efe9', height: .84, seed: 21, shortSleeve: 1, button: BLUE, cuff: '#4a90b8', hem: '#1f2540' }),
    grey: makeBlocky({ skin: '#e8c4a4', hair: 'old', hairColor: '#d9d9d9', top: '#8a6a4a', topKind: 'coat', topOpts: { scarf: '#b8463a' }, pants: '#4a4a52', shoes: '#3a2a20', height: .8, seed: 6, face: { wrinkles: 1, glasses: 1, brow: '#d9d9d9' }, button: BLUE, cuff: '#6a4a30', hem: '#3a3a42' }),
    lopez: makeBlocky({ skin: '#c98d62', hair: 'short', hairColor: '#1c1a1a', top: '#f2c230', topKind: 'coat', pants: '#3a3a44', shoes: '#22222a', height: .86, seed: 11, face: { mustache: '#1c1a1a' }, button: BLUE, cuff: '#d0a020', hem: '#2a2a34' }),
    uncle: makeBlocky({ skin: '#f0c0a0', hair: 'bob', hairColor: '#ffd23a', top: '#8a5a9a', topKind: 'tee', pants: '#3a4a3a', shoes: '#22222a', height: .86, seed: 12, face: { mustache: '#8a5a2a' }, button: GRAY, cuff: '#6a3a7a', hem: '#2a3a2a' }),
    kidA: makeBlocky({ skin: '#f2d2b0', hair: 'pigtails', hairColor: '#e8c65a', top: '#ff8a9a', topKind: 'tee', pants: '#8a5a9a', shoes: '#f1efe9', height: .6, seed: 22, skirt: '#8a5a9a', shortSleeve: 1, face: { lashes: 1 }, button: BLUE, cuff: '#e86a7a', hem: '#6a3a7a' }),
    kidB: makeBlocky({ skin: '#c98d62', hair: 'short', hairColor: '#1c1a1a', top: '#2fae6a', topKind: 'tee', topOpts: { stripe: '#f3f0e6' }, pants: '#3a3a44', shoes: '#f1efe9', height: .6, seed: 23, shortSleeve: 1, button: BLUE, cuff: '#1f8a4a', hem: '#2a2a34' }),
    kidC: makeBlocky({ skin: '#e9b98f', hair: 'cap', hairColor: '#3f6fa8', top: '#f2c230', topKind: 'hoodie', pants: '#6a6a72', shoes: '#22222a', height: .62, seed: 24, button: BLUE, cuff: '#d0a020', hem: '#4a4a52' }),
  };
  // full-screen wash in front of the camera: white lightning flash, blue rewind tint, warm flashback tint
  const wash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); wash.renderOrder = 99;
  let washCol = '#ffffff', washOp = 0, LOOK = 'day', RAIN = 0;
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
  // S(beat0, beat1, from, to, set, mode, fn, meta): from/to are fractions (0/1 = beat edges) or {w: i} = the gap before word i of beat0
  // meta.allow: pairs of cast names that may touch in this shot (hugs, holding); everything else must not overlap (tools/overlap.cjs)
  const at = (b0, f, a, z) => (typeof f === 'object' ? (f.w <= 0 ? a - .03 : (BE[b0].words[f.w - 1][2] + BE[b0].words[f.w][1]) / 2 - .02) : f === 0 ? a - .03 : f === 1 ? z - .03 : lerp(a, z, f));
  const S = (b0, b1, f0, f1, set, mode, fn, meta = {}) => { const a = bt(b0), z = bt(b1); shots.push({ t0: at(b0, f0, a, z), t1: at(b0, f1, a, z), set, mode, fn, allow: meta.allow || [], touch: meta.touch || [], look: meta.look || (mode === 'dusk' ? 'storm' : 'day') }); };
  const state = {}; const A = {}; for (const k of Object.keys(cast)) A[k] = (st) => { state[k] = st; cast[k].apply(st); return cast[k]; };
  const ASP = W / H; let CT = 0; const FOC = new THREE.Vector3(); let FD = 5;  // FD: camera-to-subject distance (depth of field focus)  // FOC: what the camera looks at (the sun's shadow box follows it)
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
  const gripOf = (who, side = 'R') => { const v = new THREE.Vector3(); cast[who].arms[side].grip.getWorldPosition(v); return v; };
  // rewind: the story clock runs forward until kp, then backwards (speed x) -- the undo
  const rw = (k, kp, sp = 1.5) => (k <= kp ? k : Math.max(0, kp - (k - kp) * sp));
  const rewinding = (k, kp) => k > kp && rw(k, kp) > 0;
  const blueWash = (on, a = .2) => { if (on) { washCol = '#4aa8ff'; washOp = a; } };
  const blink = (T) => .45 + .9 * (Math.sin(T * 14) > 0 ? 1 : 0);
  const SIDE = 4.4, Y0 = .05;
  // poses
  const PRESS = { armL: [-1.45, -.45], armR: [-1.35, -.75] };       // right hand on the left wrist
  const SHOW = { armL: [-.95, .28] };                                  // left arm forward at chest height, the wrist band in view, the face free
  const POINT = { armR: [-1.6, .1] }, CROSS = { armL: [-1.25, -.75], armR: [-1.25, -.75] }, HANG = { armL: [-3.05, .08], armR: [-3.05, .08] };
  const laugh = (T, x = 0) => ({ expr: 'laugh', armR: [-1.6 + Math.sin(T * 9 + x) * .15, .1], lean: .08 + Math.abs(Math.sin(T * 7 + x)) * .08 });

  // the yard: positions (the house front wall is at x -10, the street sidewalk at x -4.6)
  const LAD = { x: -7.9, z: 46.95, lean: .42 };  // ladder base and lean (top at the gutter, x -9.5, y 3.56); beside the spot where Dad hangs
  const ME_L = { x: LAD.x + .22, z: LAD.z };      // where I hold the ladder: at its foot, facing it (see meHold)
  const GUT = { x: -9.55, y: 3.38, z: 45.85 };   // the bendable gutter piece, where Dad hangs
  const ladderAt = (lean, shake = 0, T = 0) => { const l = put('ladder', LAD.x, 0, LAD.z); l.rotation.set(Math.sin(T * 23) * .025 * shake, 0, lean + Math.sin(T * 19) * .02 * shake); return l; };
  // Dad t metres up the ladder: his body is wider than the ladder, so he stands just in front of it (24 cm out along its facing
  // direction), tilted parallel to it, toes on the rungs and hands clamping the rails
  const onLadder = (t, lean = LAD.lean) => ({ x: LAD.x - Math.sin(lean) * t + Math.cos(lean) * .3, y: Math.cos(lean) * t + Math.sin(lean) * .3 + .02, z: LAD.z, lean });
  const railPt = (Ly, side) => ladder.localToWorld(new THREE.Vector3(.05, Ly, side * .24));   // a point on a rail's street-side face, Ly metres up the ladder
  // put a character's hands on world points (reach), keeping the rest of its pose
  const grab = (who, pts) => { const st = { ...state[who] }; for (const [side, p] of pts) { const r = cast[who].reach(side, p); st['arm' + side] = r.arm; } A[who](st); };
  // Dad on the ladder: both hands on the rails about 1.3 m above his feet (alternating while he climbs)
  // Dad on the ladder: both hands on the rung about 1.25 m above his feet, inside the rails (climbing: alternate rungs).
  // If the rung is out of reach, his body moves closer to the ladder until it is not.
  // grip points: the outer face of a rail (wide blocky shoulders clamp the ladder from outside, arms clear of the frame)
  const HANDW = (who) => (cast[who].spec.cuff ? .98 : .96) * .4 * cast[who].spec.height / 2 + .012;   // half the widest arm block (cuff/sleeve) + a 1 cm gap
  const railOut = (Ly, zs, who) => ladder.localToWorld(new THREE.Vector3(0, Ly, zs * (.24 + .035 + HANDW(who))));
  const rungPt = (i, zs) => railOut(ladder.userData.rung(i) + .155, zs, 'dad');   // between two rungs: the hands clear the rung ends
  const dadOnRails = (T, climb = 0) => {
    const Ly = (state.dad.y + 1.15) / Math.cos(LAD.lean), i0 = Math.max(0, Math.min(11, Math.round((Ly - .28) / .31)));
    const up = climb && Math.sin(T * 5) > 0 ? 1 : 0, iL = Math.min(11, i0 + up), iR = Math.min(11, i0 + (climb ? 1 - up : 0));
    grab('dad', [['L', rungPt(iL, 1)], ['R', rungPt(iR, -1)]]); };
  // me at the foot of the ladder, facing it, both hands on the rails
  const meHold = (T, o = {}) => { A.me({ x: LAD.x + .26, z: LAD.z, yaw: -PI / 2, t: T, button: o.button, ...o }); const Ly = .8 / Math.cos(LAD.lean); grab('me', [['L', railOut(Ly, -1, 'me')], ['R', railOut(Ly, 1, 'me')]]); };
  const hangDad = (T, drop = 0, o = {}) => { A.dad({ x: GUT.x + .12, y: 0, z: GUT.z, yaw: -PI / 2, t: T, ...HANG, expr: 'scared', legL: Math.sin(T * 6) * .35, legR: -Math.sin(T * 6) * .35, ...o }); const g = gripOf('dad', o.hand || 'R'); A.dad({ ...state.dad, y: GUT.y - drop - g.y + .15 }); };  // hands rest on top of the gutter
  // hanging by the left hand, turned toward the street so we see his face
  const hang1 = (T, drop, o = {}) => hangDad(T, drop, { yaw: -PI / 2 + 1.25, armL: [-3.05, .05], armR: [-.4, .45], hand: 'L', x: GUT.x + .18, ...o });
  const dadFace = (k, o = {}) => { const f = cast.dad.anchor('face'); F([f.x, f.y - .3, f.z], o.w || 1.3, (o.w || 1.3) * 1.08, .35, -.35, k, { push: .1, ...o }); };  // he faces +z, the camera is in front of him and off the wall
  const storm = (T, dir = -1) => { RAIN = dir; };
  const strike = (T, t0) => { const x = (T - t0) / .25; if (x >= 0 && x < 1) { washCol = '#ffffff'; washOp = Math.max(washOp, (1 - x) * .6); put('bolt', -6.4, 0, 49.8); } };

  // ===== A =====
  // 0 "In this town, every wrist has one undo button."
  S(0, 1, 0, { w: 3 }, 'town', 'gold', ({ k, T }) => {
    C([10, 15, 2], [1.5, 0, -12], [8.5, 12.5, -.5], [1.5, 0, -13], k, 50);  // high over the rooftops, like the reference's opening
    A.woman({ x: SIDE, y: Y0, z: -8.0 - k * .9, yaw: PI, walk: 1, t: T, buttonGlow: 1.4 }); A.man({ x: SIDE + .9, y: Y0, z: -11.4 + k * .9, yaw: 0, walk: 1, t: T, buttonGlow: 1.4 });
    A.lady({ x: SIDE - 1.7, y: .01, z: -12.2 + k * 1.2, yaw: 0, walk: 1, t: T, buttonGlow: 1.4 }); A.kidA({ x: SIDE - .9, y: .01, z: -7.2, yaw: -.4, t: T, expr: 'happy', ...SHOW, buttonGlow: 1.6 });
  });
  S(0, 1, { w: 3 }, 1, 'town', 'gold', ({ k, T }) => {
    A.woman({ x: SIDE, y: Y0, z: -9.0, yaw: -.6, t: T, expr: 'smile', ...SHOW, headPitch: .35, buttonGlow: 1.6 });
    const f = cast.woman.anchor('face'); F([f.x, f.y - .3, f.z], 1.35, 1.25, -.45, 0, k, { push: .1 });  // eye level, waist up: her face and the band
  });
  // 1 "You see, press it, and the last ten seconds rewind. But it only works once."
  const k1 = { x: SIDE - .5, z: -11.5 }, tPress1 = wt(1, 2);
  S(1, 2, 0, { w: 10 }, 'town', 'gold', ({ k, T, t, d }) => {
    const a = BE[1].start, kp = clamp((tPress1 + .1 - a) / (d)), st = rw(k, kp, 1.25), sT = a + st * d;   // story time
    const drop = clamp((sT - (a + .25)) / .35), back = rewinding(k, kp);
    A.kidA({ x: k1.x, y: Y0, z: k1.z, yaw: .5, t: T, expr: back ? 'shock' : drop > .9 ? 'sad' : 'happy', ...(T > tPress1 - .05 ? PRESS : { armR: [-1.1, .15] }), buttonGlow: back ? 2 : 1.3 });
    const h = gripOf('kidA'); put('cone', lerp(h.x, h.x + .25, drop), lerp(h.y + .08, .12, drop * drop), lerp(h.z, h.z + .1, drop)).rotation.z = drop * 1.4;
    F([k1.x + .1, .78, k1.z], 1.35, 1.6, .5, .04, k, { push: .1 }); blueWash(back);  // the kid's eye level
  });
  S(1, 2, { w: 10 }, 1, 'town', 'gold', ({ k, T }) => {
    A.kidA({ x: k1.x, y: Y0, z: k1.z, yaw: .5, t: T, expr: 'worried', ...SHOW, armR: [-1.1, .15], headPitch: .4, button: GRAY });
    const h = gripOf('kidA'); put('cone', h.x, h.y + .08, h.z);
    const f = cast.kidA.anchor('face'); F([f.x, f.y - .25, f.z], 1.0, 1.0, .5, 0, k, { push: .12 });
  });
  // 2 "Mr. Lopez used his when a car almost hit him."
  const tPress2 = wt(2, 7) - .1;
  S(2, 3, 0, 1, 'town', 'gold', ({ k, T, d }) => {
    const a = BE[2].start, kp = clamp((tPress2 - a) / d), st = rw(k, kp, 1.4), back = rewinding(k, kp);
    const step = clamp(st / .45); A.lopez({ x: lerp(SIDE - .2, 2.4, ease(step)), y: lerp(Y0, .01, step), z: -11.5, yaw: -PI / 2, walk: step < 1 && step > 0 ? 1 : 0, t: T, expr: st > .5 ? 'shock' : 'neutral', ...(T > tPress2 ? PRESS : {}), button: T > tPress2 + .5 ? GRAY : BLUE, buttonGlow: back ? 2 : 1.3 });
    const c = put('car', 1.7, 0, lerp(-27, -14.7, ease(st / kp || 0)));  // stops just short of him: 'almost hit' c.rotation.y = 0;
    C([6.0, 1.75, -7.7], [2.2, .9, -14.5], [5.8, 1.7, -8.1], [2.2, .9, -14.5], k, 46);  // between two street lamps (z -5.7 and -17.2) blueWash(back);  // behind him on the sidewalk, the car coming at us
  });
  // 3 "My uncle used his on a bad haircut. He still cries about it."
  S(3, 4, 0, 1, 'town', 'gold', ({ k, T }) => {
    const late = T > wt(3, 8);
    A.uncle({ x: -SIDE, y: Y0, z: -20, yaw: .45, t: T, expr: late ? 'cry' : 'sad', ...SHOW, headPitch: late ? -.1 : .3, button: GRAY });
    A.guy({ x: -SIDE - 1.1, y: Y0, z: -21.4 + k * .9, yaw: 0, walk: 1, t: T, expr: 'smirk', headYaw: -.5 });
    const f = cast.uncle.anchor('face'); F([f.x, f.y - .32, f.z], 1.3, 1.3, .45, 0, k, { push: .12 });  // eye level, waist up
  });
  // 4 "Nobody wastes theirs on something small."
  S(4, 5, 0, 1, 'town', 'gold', ({ k, T }) => {
    A.kidB({ x: SIDE - .4, y: Y0, z: -24, yaw: .3, t: T, expr: 'sad', ...SHOW, headPitch: .4, headYaw: Math.sin(T * 6) * .3 }); put('cone2', SIDE - .1, .06, -23.6).rotation.z = 1.5;
    A.lady({ x: SIDE + 1.05, y: Y0, z: -25.5 + k * 1.2, yaw: 0, walk: 1, t: T }); A.grey({ x: SIDE - 1.6, y: .01, z: -22.2 - k, yaw: PI, walk: .6, t: T });
    F([SIDE - .3, .8, -24], 1.7, 1.75, .35, .06, k, { push: .12 });
  });
  // ===== B (the yard, a sunny day) =====
  const DAD0 = { x: -7.4, z: 44.4 };
  S(5, 6, 0, { w: 3 }, 'town', 'gold', ({ k, T }) => {
    A.dad({ x: DAD0.x, z: DAD0.z, yaw: PI / 2 + .2, t: T, expr: 'happy', armR: [-2.7 + Math.sin(T * 8) * .25, .4] });
    F([-7.7, 1.55, 44.7], 3.0, 3.2, PI / 2 + .3, .04, k, { push: .1 });  // Dad in front of the house, eye level
  });
  S(5, 6, { w: 3 }, 1, 'town', 'gold', ({ k, T }) => {
    A.dad({ x: DAD0.x, z: DAD0.z, yaw: PI / 2 + .2, t: T, expr: 'smile', ...SHOW, headPitch: .35, button: GRAY });
    const f = cast.dad.anchor('face'); F([f.x, f.y - .32, f.z], 1.3, 1.3, PI / 2 + .3, 0, k, { push: .12 });
  });
  // 6 "When people ask what he used it on, he just smiles and says, something small."
  S(6, 7, 0, 1, 'town', 'gold', ({ k, T }) => {
    const late = T > wt(6, 8);
    A.man({ x: -4.5, y: Y0, z: 45.9, yaw: -PI / 2 - .25, t: T, expr: 'talk', talking: !late && spk(T), ...POINT });
    A.dad({ x: -6.0, z: 45.2, yaw: PI / 2 + .3, t: T, expr: late ? 'smile' : 'neutral', talking: late && spk(T), armR: late ? [-1.5, .35] : null, armL: [-.3, .1] });
    F([-5.25, 1.45, 45.55], 2.3, 1.9, PI + .25, 0, k, { push: .1 });  // side two-shot at eye level
  });
  // 7 "So the whole town calls him Mr. Small. They call me Mini Small."
  S(7, 8, 0, { w: 8 }, 'town', 'gold', ({ k, T }) => {
    const z = 40.6 - k * 1.3; A.dad({ x: -4.6, y: Y0, z, yaw: PI, walk: 1, t: T, expr: 'smile' });
    A.lady({ x: -3.5, y: .01, z: 38.0, yaw: -.5, t: T, ...laugh(T) }); A.guy({ x: -5.8, y: .02, z: 38.3, yaw: .6, t: T, ...laugh(T, 1) }); A.grey({ x: -6.3, y: .02, z: 39.9, yaw: 1.0, t: T, ...laugh(T, 2) });
    F([-4.7, 1.15, 38.9], 4.4, 3.0, PI - .15, .12, k, { push: .1 });
  });
  S(7, 8, { w: 8 }, 1, 'town', 'gold', ({ k, T }) => {
    A.me({ x: -4.6, y: Y0, z: 38.3, yaw: PI - .2, t: T, expr: 'sad' });
    A.kidA({ x: -3.6, y: Y0, z: 39.6, yaw: PI + .6, t: T, ...laugh(T) }); A.kidB({ x: -4.7, y: Y0, z: 40.2, yaw: PI + .1, t: T, ...laugh(T, 1) }); A.kidC({ x: -5.9, y: .02, z: 39.7, yaw: PI - .6, t: T, ...laugh(T, 2) });
    F([-4.7, .85, 39.1], 3.0, 2.3, PI - .3, .14, k, { push: .1 });
  });
  // 8 "My button still glows bright blue. I'm saving it for something big."
  S(8, 9, 0, { w: 6 }, 'town', 'gold', ({ k, T }) => {
    A.me({ x: -6.6, y: .02, z: 46.0, yaw: PI / 2 + .3, t: T, expr: 'happy', ...SHOW, headPitch: .35, buttonGlow: 1.8 });
    const f = cast.me.anchor('face'); F([f.x, f.y - .3, f.z], 1.05, 1.1, PI / 2 + .3, 0, k, { push: .12 });  // my face, the glowing band in view
  });
  S(8, 9, { w: 6 }, 1, 'town', 'gold', ({ k, T }) => {
    A.me({ x: -6.6, y: .02, z: 46.0, yaw: PI / 2 + .2, t: T, expr: 'smirk', armL: [-.25, .55], armR: [-.25, .55], buttonGlow: 1.4 });
    F([-6.9, 1.2, 46.0], 2.4, 2.5, PI / 2 + .35, -.08, k, { push: .1 });  // a little low: proud
  });
  // 9 "Dad's only weird about pools. He makes me wear floaties. I'm twelve."
  S(9, 10, 0, { w: 5 }, 'town', 'gold', ({ k, T }) => {
    A.me({ x: -5.4, y: .02, z: 52.4, yaw: -PI / 2, t: T, expr: 'neutral', walk: clamp(1 - k * 2), headYaw: k > .5 ? .5 : 0 });
    A.dad({ x: -5.2, y: .02, z: 51.2 + (1 - eout(k * 2)) * -1.2, yaw: PI * .9, t: T, expr: 'worried', armR: [-1.5, -.2], walk: k < .5 ? 1 : 0 });
    F([-6.2, 1.0, 52.1], 3.6, 2.6, PI / 2 + .5, .14, k, { push: .1 });
  });
  S(9, 10, { w: 5 }, 1, 'town', 'gold', ({ k, T }) => {
    A.me({ x: -5.5, y: .02, z: 52.3, yaw: PI / 2 + .1, t: T, expr: T > wt(9, 10) ? 'blank' : 'sad', floaties: true, noBlink: 1 });
    A.kidB({ x: -3.9, y: Y0, z: 51.0, yaw: -PI / 2 - .4, t: T, ...laugh(T) }); A.kidC({ x: -3.8, y: Y0, z: 53.6, yaw: -PI / 2 + .4, t: T, ...laugh(T, 1) });
    F([-5.3, 1.0, 52.3], 2.2, 2.2, PI / 2 + .3, .06, k, { push: .12 });
  });
  // ===== C (the storm, dusk) =====
  // 10 "Until one Saturday, a storm knocked our TV antenna loose."
  S(10, 11, 0, { w: 3 }, 'town', 'dusk', ({ k, T }) => { storm(T); strike(T, BE[10].start + .25);
    F([-10.5, 3.2, 45.5], 10, 8, PI / 2 + .55, .14, k, { push: .1, fov: 42 }); home.ant.rotation.z = Math.sin(T * 5) * .12; });
  S(10, 11, { w: 3 }, 1, 'town', 'dusk', ({ k, T }) => { storm(T);
    home.ant.rotation.z = -.35 + Math.sin(T * 7) * .15; F([-11.4, 4.9, 46.2], 4.6, 4.4, PI / 2 + .55, .1, k, { push: .12, shake: .6 }); });
  // 11 "Dad climbed the ladder to fix it, and I held the bottom."
  S(11, 12, 0, 1, 'town', 'dusk', ({ k, T }) => { storm(T); home.ant.rotation.z = -.35 + Math.sin(T * 7) * .1;
    ladderAt(LAD.lean, .3, T); A.dad({ ...onLadder(lerp(1.6, 2.3, ease(k))), yaw: -PI / 2, t: T, expr: 'determined', walk: .5, phase: T * 5 }); dadOnRails(T, 1);
    meHold(T, { expr: 'worried' });
    F([-8.3, 1.9, 46.95], 2.9, 4.1, PI / 2 + .75, .02, k, { push: .08 });  // from the street side: Dad climbing, me holding the foot
  }, { touch: [['dad', 'ladder'], ['me', 'ladder']] });
  // 12 "The ladder started shaking. Dad yelled, don't let go!"
  const dadTop = () => ({ ...onLadder(2.3), yaw: -PI / 2 });   // call dadOnRails(T) after A.dad(dadTop())
  const dadTurn = (T) => { A.dad({ ...onLadder(2.3), x: onLadder(2.3).x + .1, yaw: -PI / 2, twist: -.55, headYaw: -.75, headPitch: .45, t: T }); dadOnRails(T); A.dad({ ...state.dad, armR: [-.25, .95] }); grab('dad', [['L', railOut(ladder.userData.rung(7) + .155, 1, 'dad')]]); };  // turns toward -z: the near (right) arm hangs free, the far (left) hand holds the rail, so no arm crosses his face  // faces the ladder, upper body and head turned to look down; one hand stays on the rail  // one hand on a rail, turned to look down
  S(12, 13, 0, { w: 4 }, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(LAD.lean, 1.5, T);
    A.dad({ ...dadTop(), t: T, expr: 'scared' }); dadOnRails(T); meHold(T, { expr: 'scared' });
    F([-8.3, 2.0, 46.95], 3.0, 4.3, PI / 2 + .75, -.12, k, { push: .1, shake: .8 });  // low, from the street side: the whole shaking ladder
  }, { touch: [['dad', 'ladder'], ['me', 'ladder']] });
  S(12, 13, { w: 4 }, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(LAD.lean, 1.5, T);
    dadTurn(T); A.dad({ ...state.dad, expr: 'yell', talking: spk(T) });
    const f = cast.dad.anchor('face'); F([f.x, f.y - .25, f.z], 1.4, 1.5, PI - .35, .06, k, { push: .1 });  // at his head height on his free side (from below, his raised arm hides his face)
  }, { touch: [['dad', 'ladder']] });
  // 13 "Then lightning hit the tree behind me, and I let go."
  const tStrike = wt(13, 2) - .05;
  S(13, 14, 0, { w: 6 }, 'town', 'dusk', ({ k, T }) => { storm(T); strike(T, tStrike); ladderAt(LAD.lean, 1, T);
    A.dad({ ...dadTop(), t: T, expr: 'scared' }); dadOnRails(T); meHold(T, { expr: T > tStrike ? 'shock' : 'worried' });
    F([-7.3, 2.4, 48.0], 4.6, 5.2, PI / 2 + .25, .08, k, { push: .08 });
  }, { touch: [['dad', 'ladder'], ['me', 'ladder']] });
  S(13, 14, { w: 6 }, 1, 'town', 'dusk', ({ k, T }) => { storm(T); strike(T, tStrike); ladderAt(LAD.lean, 1, T);
    const j = Math.sin(clamp(k * 1.6) * PI) * .35;
    A.me({ x: ME_L.x + .2 + k * .5, y: j, z: ME_L.z + .3 + k * .35, yaw: lerp(-PI / 2, .3, ease(k * 2)), t: T, expr: 'scared', armL: [-2.9, .5], armR: [-2.9, .5], noBlink: 1 });
    F([ME_L.x + .5, 1.0, ME_L.z + .5], 2.0, 2.3, .55, .06, k, { push: .1 });  // I jump back and turn toward the tree: my face
  });
  // 14 "The ladder fell. Dad grabbed the edge of the roof, hanging by his fingers."
  const tFall = BE[14].start;
  const fallLean = (T) => lerp(LAD.lean, -1.47, Math.pow(clamp((T - tFall) / .8), 2));
  S(14, 15, 0, { w: 3 }, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(fallLean(T)); hangDad(T, 0, { expr: 'shock' });
    A.me({ x: ME_L.x + .75, z: ME_L.z + 1.0, yaw: -PI / 2 + .3, t: T, expr: 'shock', armL: [-2.2, .3], armR: [-2.2, .3] });
    F([-8.2, 1.9, 46.5], 5.0, 4.6, PI / 2 + .5, .08, k, { push: .06 });
  });
  S(14, 15, { w: 3 }, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); hang1(T, 0, { expr: 'scared' }); dadFace(k, { w: 1.9 });  // from below and in front: hanging by his fingers, his face
  });
  // 15 "My button started blinking. Ten."
  const MEY = { x: -7.0, z: 47.8 };  // where I stand under Dad (clear of the fallen ladder)
  S(15, 16, 0, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); hangDad(T);
    A.me({ x: MEY.x, z: MEY.z, yaw: PI / 2 + .3, t: T, expr: 'scared', ...SHOW, headPitch: .4, buttonGlow: blink(T), noBlink: 1 });
    const f = cast.me.anchor('face'); F([f.x, f.y - .3, f.z], 1.05, 1.1, PI / 2 + .3, 0, k, { push: .14 });  // my face, the blinking band in view
  });
  // 16 "The neighbors ran out. Nobody pressed theirs. Not for Mr. Small. Nine. Eight."
  const NB = [['woman', -5.2, 44.0, -.4], ['man', -4.6, 45.6, -.2], ['lady', -5.0, 49.2, -.9], ['grey', -3.3, 47.55, -.6], ['guy', -6.0, 50.5, -1.1]];
  const neighbors = (T, run = 0, o = {}) => { for (const [n, x, z, y] of NB) A[n]({ x: x + run * 2.6, y: .02, z, yaw: -PI / 2 + y * .5, t: T, walk: run > 0 ? 1 : 0, run: run > 0, ...o }); };
  S(16, 17, 0, { w: 4 }, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); hangDad(T);
    neighbors(T, 1 - ease(k * 1.4), { expr: 'shock' }); A.me({ x: MEY.x, z: MEY.z, yaw: -PI / 2 + .2, t: T, expr: 'scared', buttonGlow: blink(T) });
    F([-6.6, 1.8, 47.0], 6.4, 4.6, PI / 2 + .75, .12, k, { push: .06 });
  });
  S(16, 17, { w: 4 }, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); hangDad(T);
    neighbors(T, 0, { ...CROSS, expr: 'smirk', headPitch: -.3, buttonGlow: 1.2 }); state.woman && A.woman({ ...state.woman, expr: 'worried', armL: SHOW.armL, armR: [-.2, .1] });
    F([-4.9, 1.3, 46.8], 3.4, 2.4, PI / 2 + .1, .05, k, { push: .1 });  // arms crossed, buttons glowing, nobody presses
  });
  // 17 "The gutter started to bend. Seven."
  const bendAmt = (T) => clamp((T - BE[17].start) / 1.6) * .22;
  S(17, 18, 0, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); home.bend.rotation.x = -bendAmt(T) * 1.6; hang1(T, bendAmt(T), { expr: 'scared' });
    dadFace(k, { w: 1.5, shake: .5 });  // his face and the bending gutter
  });
  // 18 "It was my only undo. Six."
  S(18, 19, 0, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); home.bend.rotation.x = -.35; hangDad(T, .22);
    A.me({ x: MEY.x, z: MEY.z, yaw: -PI / 2 + .35, t: T, expr: 'worried', ...SHOW, headPitch: .25, buttonGlow: blink(T), noBlink: 1 });
    const f = cast.me.anchor('face'); F([f.x, f.y - .28, f.z], 1.0, 1.1, -PI / 2 + .6, .02, k, { push: .12 });
  });
  // 19 "Why waste mine, like he wasted his? Five."
  S(19, 20, 0, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); home.bend.rotation.x = -.35; hangDad(T, .22);
    A.me({ x: MEY.x, z: MEY.z, yaw: -PI / 2 + .2, t: T, expr: 'sad', headPitch: -.5, buttonGlow: blink(T) });
    C([-4.9, 1.1, 48.6], [-8.8, 2.3, 46.4], [-5.1, 1.05, 48.5], [-8.9, 2.4, 46.4], k, 48);  // behind me, looking up at Dad
  });
  // ===== D =====
  // 20 "Then Dad looked down at me and yelled, don't! Save it! Four."
  S(20, 21, 0, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); home.bend.rotation.x = -.35; hang1(T, .22, { expr: 'yell', talking: spk(T), headPitch: .5 }); dadFace(k);
  });
  // 21 "I already used mine on you. Three."
  S(21, 22, 0, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); home.bend.rotation.x = -.35; hang1(T, .22, { expr: 'smile', talking: spk(T), headPitch: .5, noBlink: 1 }); dadFace(k, { w: 1.1, push: .14 });
  });
  // 22 "The day you fell in the pool. Two." (flashback: warm, morning; Dad's undo)
  const TOD = .55, POOLE = { x: -5.55, z: 52.4 };  // toddler scale; the pool's street-side rim
  const tPress22 = wt(22, 3) + .15;
  S(22, 23, 0, 1, 'town', 'morning', ({ k, T, d }) => {
    washCol = '#ffcf8a'; washOp = .16;
    const a = BE[22].start, kp = clamp((tPress22 - a) / d), st = rw(k, kp, 1.6), back = rewinding(k, kp);
    const fall = clamp((st - .1) / .3);
    A.me({ x: lerp(POOLE.x + .1, POOLE.x - .6, fall), y: lerp(0, .05, fall), z: POOLE.z, yaw: -PI / 2, scale: TOD, t: T, expr: fall > .3 ? 'scared' : 'happy', lean: fall * 1.3, armL: [-2.6, .3], armR: [-2.6, .3], buttonOff: true });
    const run = clamp(st / kp || 0);
    A.dad({ x: lerp(-3.4, -4.6, ease(run)), y: Y0, z: lerp(50.6, 51.9, ease(run)), yaw: -PI / 2 - .4, t: T, walk: run < 1 ? 1 : 0, run: true, expr: 'scared', ...(T > tPress22 - .1 ? PRESS : {}), button: T > tPress22 + .3 ? GRAY : BLUE, buttonGlow: back ? 2.2 : 1.3 });
    F([-5.2, .9, 52.0], 3.4, 2.4, PI / 2 + .55, .16, k, { push: .08 }); if (back) { washCol = '#7ab8ff'; washOp = .22; }
  }, { look: 'flash' });
  // 23 "That's when I realized. I was the something small."
  S(23, 24, 0, { w: 4 }, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); home.bend.rotation.x = -.35; hangDad(T, .22);
    A.me({ x: MEY.x, z: MEY.z, yaw: -PI / 2 + .35, t: T, expr: 'shock', headPitch: -.2, noBlink: 1, buttonGlow: blink(T) });
    const f = cast.me.anchor('face'); F([f.x, f.y - .28, f.z], 1.0, 1.1, -PI / 2 + .6, .02, k, { push: .16 });
  });
  S(23, 24, { w: 4 }, 1, 'town', 'morning', ({ k, T }) => { washCol = '#ffcf8a'; washOp = .16;
    A.dad({ x: -4.8, y: Y0, z: 52.0, yaw: PI / 2 + .2, t: T, expr: 'cry', armL: [-1.45, -.7], armR: [-1.45, -.7], lean: .05, button: GRAY });
    const c = cast.dad.anchor('chest'); A.me({ x: c.x + .05, y: c.y - .55, z: c.z + .12, yaw: PI / 2 + .2, scale: TOD, t: T, expr: 'happy', armL: [-2.2, -.4], armR: [-2.2, -.4], buttonOff: true });
    F([c.x, c.y + .1, c.z], 1.2, 1.3, PI / 2 + .35, .05, k, { push: .12 });  // Dad holds the small boy he saved
  }, { allow: [['dad', 'me']], look: 'flash' });
  // 24 "That's why the floaties. That's why he smiled when they laughed. That's why he never told me."
  S(24, 25, 0, { w: 4 }, 'town', 'gold', ({ k, T }) => { washCol = '#ffcf8a'; washOp = .16;
    A.me({ x: -5.5, y: .02, z: 52.3, yaw: PI / 2 + .1, t: T, expr: 'blank', floaties: true }); A.dad({ x: -5.0, y: .02, z: 51.2, yaw: PI / 2 + .7, t: T, expr: 'smile', headYaw: -.6 });
    F([-5.3, 1.1, 51.9], 2.6, 2.4, PI / 2 + .3, .08, k, { push: .1 });
  }, { look: 'flash' });
  S(24, 25, { w: 4 }, { w: 11 }, 'town', 'gold', ({ k, T }) => { washCol = '#ffcf8a'; washOp = .16;
    const z = 40.4 - k; A.dad({ x: -4.6, y: Y0, z, yaw: PI, walk: 1, t: T, expr: 'smile' });
    A.lady({ x: -3.5, y: .01, z: 38.0, yaw: -.5, t: T, ...laugh(T) }); A.guy({ x: -5.8, y: .02, z: 38.3, yaw: .6, t: T, ...laugh(T, 1) });
    const f = cast.dad.anchor('face'); F([f.x, f.y - .35, f.z], 2.8, 2.3, PI - .1, .05, k, { push: .1 });
  }, { look: 'flash' });
  S(24, 25, { w: 11 }, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); home.bend.rotation.x = -.35; hang1(T, .22, { expr: 'smile', headPitch: .5 });
    A.me({ x: MEY.x, z: MEY.z, yaw: -PI / 2 + .2, t: T, expr: 'cry', headPitch: -.55, buttonGlow: blink(T) });
    F([-8.3, 2.0, 46.8], 3.0, 3.9, PI / 2 + .65, .05, k, { push: .08 });
  });
  // ===== E =====
  // 25 "One. I pressed my button."
  const tPress25 = wt(25, 2);
  S(25, 26, 0, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(-1.47); home.bend.rotation.x = -.35; hangDad(T, .22);
    const pr = T > tPress25 - .08; A.me({ x: MEY.x, z: MEY.z, yaw: PI / 2 + .3, t: T, expr: 'determined', ...(pr ? PRESS : SHOW), headPitch: .35, buttonGlow: pr ? 2.6 : blink(T), noBlink: 1 });
    const b = cast.me.anchor('handL'); F([b.x, b.y + .1, b.z], .95, 1.05, PI / 2 + .45, .03, k, { push: .14 });
    const x = (T - tPress25) / .45; if (x >= 0 && x < 1) { washCol = '#7ac8ff'; washOp = (1 - x) * .7; }
  });
  // 26 "The rain flew back up. The ladder stood back up." (the undo: everything runs backwards)
  S(26, 27, 0, { w: 5 }, 'town', 'dusk', ({ k, T }) => { storm(T, 1); ladderAt(-1.47); home.bend.rotation.x = -.35 * (1 - k); hangDad(T, .22 * (1 - k));
    A.me({ x: MEY.x, z: MEY.z, yaw: -PI / 2 + .2, t: T, expr: 'shock', headPitch: -.5, button: GRAY });
    F([-8.0, 2.8, 46.6], 7.5, 6.4, PI / 2 + .6, .12, k, { push: .06 }); blueWash(true, .22);
  });
  S(26, 27, { w: 5 }, 1, 'town', 'dusk', ({ k, T }) => { storm(T, 1);
    const e = ease(k), lean = lerp(-1.47, LAD.lean, e); ladderAt(lean);
    if (e < .93) hangDad(T, 0, { expr: 'shock' }); else { A.dad({ ...onLadder(2.3, lean), yaw: -PI / 2, t: T, expr: 'shock' }); dadOnRails(T); }  // back on the ladder only once it has nearly risen
    // rewind: I wait beside the ladder until it has risen past my spot (lean >= 0), then step back in to hold it
    const w1 = clamp(e / .5), w2 = clamp((e - .8) / .2);
    if (w2 < 1) A.me({ x: lerp(lerp(MEY.x, -6.9, w1), ME_L.x, w2), z: lerp(lerp(MEY.z, 47.95, w1), ME_L.z, w2), yaw: -PI / 2, t: T, walk: (w1 > 0 && w1 < 1) ? 1 : w2 > 0 && w2 < 1 ? .35 : 0, phase: -T * 8, expr: 'shock', button: GRAY }); else meHold(T, { expr: 'shock', button: GRAY });
    F([-8.2, 2.0, 46.6], 5.0, 4.6, PI / 2 + .5, .08, k, { push: .06 }); blueWash(true, .2);
  }, { touch: [['dad', 'ladder'], ['me', 'ladder']], allow: [['dad', 'gutter']] });
  // 27 "The wind was shaking it again, and Dad yelled, don't let go!"
  S(27, 28, 0, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(LAD.lean, 1.5, T);
    A.dad({ ...dadTop(), t: T, expr: 'yell', talking: spk(T) > 0 && T > wt(27, 8) }); dadOnRails(T); meHold(T, { expr: 'determined', button: GRAY });
    F([-8.3, 2.0, 46.95], 3.0, 4.3, PI / 2 + .75, -.12, k, { push: .1, shake: .8 });  // low, from the street side: the whole shaking ladder
  }, { touch: [['dad', 'ladder'], ['me', 'ladder']] });
  // 28 "This time, I didn't."
  const tStrike2 = BE[28].start + .1;
  S(28, 29, 0, 1, 'town', 'dusk', ({ k, T }) => { storm(T); strike(T, tStrike2); ladderAt(LAD.lean, 1.2, T);
    A.dad({ ...dadTop(), t: T, expr: 'scared' }); dadOnRails(T); meHold(T, { expr: 'determined', noBlink: 1, button: GRAY, headYaw: -.35 });
    const f = cast.me.anchor('face'); F([f.x, f.y - .35, f.z], 1.5, 1.6, -.8, .02, k, { push: .12, shake: .5 });  // three-quarters in front of me, on the open side of the ladder
  }, { touch: [['dad', 'ladder'], ['me', 'ladder']] });
  // 29 "I held on until Dad climbed down and hugged me."
  S(29, 30, 0, 1, 'town', 'dusk', ({ k, T }) => { storm(T); ladderAt(LAD.lean, .3, T);
    const down = clamp(k / .5), hug = clamp((k - .55) / .25);
    if (k < .55) { A.dad({ ...onLadder(lerp(2.3, 1.6, ease(down))), yaw: -PI / 2, t: T, walk: .5, phase: -T * 5, expr: 'worried' }); dadOnRails(T, 1); }
    else A.dad({ x: lerp(-7.5, ME_L.x + .5, hug), y: 0, z: lerp(LAD.z + .7, ME_L.z + .95, hug), yaw: lerp(-PI / 2, PI + .3, hug), t: T, expr: 'cry', armL: [-1.4, -.7], armR: [-1.4, -.7], lean: .2 * hug });
    if (hug <= 0) meHold(T, { expr: 'determined', button: GRAY });
    else A.me({ x: lerp(ME_L.x, ME_L.x + .25, hug), z: lerp(ME_L.z, ME_L.z + .3, hug), yaw: lerp(-PI / 2, .3, hug), t: T, expr: hug > .5 ? 'cry' : 'determined', armL: [-1.5, -.6], armR: [-1.5, -.6], button: GRAY });
    F([ME_L.x + .3, 1.3, ME_L.z + .6], 2.6, 2.6, PI / 2 + .45, .06, k, { push: .1 });
  }, { touch: [['dad', 'ladder'], ['me', 'ladder']], allow: [['dad', 'me']] });
  // 30 "Now both our buttons are gray. The town still calls us the Smalls. We don't mind."
  S(30, 31, 0, { w: 6 }, 'town', 'gold', ({ k, T }) => {
    A.dad({ x: -6.9, y: .02, z: 45.6, yaw: PI / 2 + .1, t: T, expr: 'happy', ...SHOW, button: GRAY }); A.me({ x: -6.3, y: .02, z: 46.6, yaw: PI / 2 + .1, t: T, expr: 'happy', ...SHOW, button: GRAY });
    F([-6.4, 1.35, 46.1], 2.1, 1.8, PI / 2 + .25, .05, k, { push: .1 });
  });
  S(30, 31, { w: 6 }, 1, 'town', 'gold', ({ k, T }) => {
    const z = 41.0 - k * 1.6; A.dad({ x: -5.25, y: Y0, z, yaw: PI, walk: 1, t: T, expr: 'happy' }); A.me({ x: -3.9, y: Y0, z: z - .1, yaw: PI, walk: 1, t: T, phase: T * 7.5 + 1, expr: 'happy', button: GRAY });
    A.lady({ x: -3.4, y: .01, z: 37.4, yaw: -.4, t: T, ...laugh(T) }); A.kidA({ x: -6.0, y: .02, z: 37.6, yaw: .5, t: T, ...laugh(T, 1) });
    F([-4.6, 1.1, 38.8], 4.4, 3.0, PI - .15, .12, k, { push: .1 });
  });
  // 31 "In this town, everyone gets one undo. We used ours on each other."
  S(31, 32, 0, { w: 7 }, 'town', 'gold', ({ k, T }) => {
    A.woman({ x: SIDE, y: Y0, z: -8.0 - k * .9, yaw: PI, walk: 1, t: T, buttonGlow: 1.4 }); A.man({ x: SIDE + .9, y: Y0, z: -11.4 + k * .9, yaw: 0, walk: 1, t: T, buttonGlow: 1.4 });
    A.lady({ x: SIDE - 1.7, y: .01, z: -12.2 + k * 1.2, yaw: 0, walk: 1, t: T, buttonGlow: 1.4 }); A.kidC({ x: SIDE - .9, y: .01, z: -7.4, yaw: -.4, t: T, ...SHOW, expr: 'happy', buttonGlow: 1.6 });
    F([SIDE - .3, 1.0, -9.6], 3.6, 3.6, -.45, .2, k, { push: .12 });
  });
  S(31, 32, { w: 7 }, 1, 'town', 'gold', ({ k, T }) => {
    const hi = Math.sin(clamp(k * 2) * PI);
    A.dad({ x: -6.9, y: .02, z: 45.7, yaw: PI / 2 + .55, t: T, expr: 'laugh', armR: [-2.6 - hi * .3, -.1], button: GRAY }); A.me({ x: -6.1, y: .02, z: 46.5, yaw: PI / 2 - .9, t: T, expr: 'laugh', armL: [-2.7 - hi * .2, .1], button: GRAY });
    F([-7.2, 1.9, 46.0], lerp(2.4, 5.6, ease(k)), lerp(2.4, 5.2, ease(k)), PI / 2 + .2, lerp(.1, .22, ease(k)), 0, { still: 1 });  // high five, the camera pulls back to show the house (stays on our side of the street)
  }, { allow: [['dad', 'me']] });
  shots.sort((a, b) => a.t0 - b.t0);

  const render = (frame) => {
    const T = frame / TL.fps; let s = shots[0]; for (const x of shots) if (T >= x.t0) s = x;
    const scene = SCN[s.set];
    for (const k of Object.keys(state)) delete state[k];
    for (const o of Object.values(extras)) o.visible = false;
    town.mayorShadow.visible = false; town.key.intensity = 0; home.bend.rotation.x = 0; home.ant.rotation.z = 0; RAIN = 0;
    const m = town.setMode(s.mode, [0, 0, -20]); renderer.toneMappingExposure = (LV.exp ?? 1.05) * m.exp;
    // look 2: the environment light now does the soft fill, so the town's own hemisphere light is turned down (it made everything milky)
    HEMI.intensity = m.hemi[2] * (LV.hemi ?? .5); town.sun.intensity = m.sun[1] * (LV.sun ?? 1.0);
    if (SKY) SKY.visible = false; if (CLOUDS) CLOUDS.visible = false; town.scene.background = SKYG[s.mode] || SKYG.gold;
    for (const c of Object.values(cast)) c.faceDim = s.mode === 'dusk' ? .62 : 1;  // the storm is dark: unlit faces must follow
    washOp = 0; CT = T; const t = T - s.t0, d = s.t1 - s.t0; s.fn({ t, d, k: clamp(t / d), T });
    // the sun and its shadow box follow what the camera looks at (episode 1 only lit the middle of Main Street)
    const mo = town.modes[s.mode]; town.sun.position.set(FOC.x + mo.sun[2][0], mo.sun[2][1], FOC.z + mo.sun[2][2]); town.sun.target.position.copy(FOC); town.sun.target.updateMatrixWorld();
    if (s.mode === 'dusk') { town.scene.fog.color.set('#5a5470'); town.scene.fog.near = 70; town.scene.fog.far = 220; home.win.emissiveIntensity = .45; } else home.win.emissiveIntensity = 0;
    if (RAIN) { rain.lines.visible = true; rain.update(T, [(cam.position.x + FOC.x) / 2, 0, (cam.position.z + FOC.z) / 2], RAIN, 8, 9); }  // rain round the action, not on the lens
    for (const [k, c] of Object.entries(cast)) { const st = state[k]; if (st) { if (c.root.parent !== scene) scene.add(c.root); } else c.root.visible = false; }
    const MOTE = { gold: ['#ffe2a8', .06, .7], morning: ['#fff6e0', .05, .55], dusk: ['#cfe0ff', .03, .25] }[s.mode];
    if (washOp > 0) { if (wash.parent !== scene) scene.add(wash); wash.visible = true; wash.material.color.set(washCol); wash.material.opacity = washOp; const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); wash.position.copy(cam.position).addScaledVector(fwd, Math.max(.06, cam.near * 1.5)); wash.quaternion.copy(cam.quaternion); } else wash.visible = false;
    if (MOTE) updateMotes(T, scene, ...MOTE); else motes.visible = false;
    const BL = s.mode === 'dusk' ? [.3, .45, 1.3] : [.15, .45, 1.1]; bloom.strength = BL[0]; bloom.radius = BL[1]; bloom.threshold = BL[2];  // only the wrist bands glow
    const G = GRADES[s.look] || GRADES.day; L.gradeSet(G[0], G[1], G[2], G[3]);
    if (typeof window !== 'undefined' && window.NO_DRAW) return { shot: shots.indexOf(s), anchors: {} };  // tools/overlap.cjs only needs positions
    L.setScene(scene, (s.mode === 'dusk' ? .9 : 1) * (LV.env ?? .5)); L.focus(FD, FD > 9 ? 0 : .0018); L.render();  // wide shots stay sharp
    return { shot: shots.indexOf(s), anchors: {} };
  };
  // for tools/overlap.cjs: every body that must not pass through another (the cast and the ladder)
  const bodies = () => { const out = {}; for (const [k, c] of Object.entries(cast)) if (c.root.visible && c.root.parent) out[k] = c.root; if (ladder.visible) out.ladder = ladder; if (car.visible) out.car = car; out.gutter = home.gutter; return out; };
  return { render, shots, overlays: [], renderer, cast, bodies, X: { cam } };
}
