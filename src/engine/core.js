// Shared film machinery for episodes from ep02 on: renderer + post (bloom, grade, flash), framing helpers,
// shot table keyed to narration beats, cast registry, anchors for 2D overlays, subject-size measurement.
// An episode module builds its sets, cast and shots on top of this (see src/episodes/ep02/film.js).
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const eout = t => 1 - Math.pow(1 - clamp(t), 3);
// pose snap: reaches the target in ~3 frames with ~10% overshoot (t in seconds since the change)
export const snapK = (t, dur = .12) => { if (t <= 0) return 0; const x = t / dur; return x >= 2.2 ? 1 : 1 + Math.sin(Math.min(x, 2.2) * 2.6 - 1.57) * Math.exp(-x * 1.6) * .1 + (x < 1 ? -(1 - x) * (1 - x) : 0); };
export const face = (dx, dz) => Math.atan2(dx, dz);
// mix two pose states (numbers and [a,b] arrays)
export function mixPose(a, b, t) { const o = { ...a }; for (const k of Object.keys(b)) { const x = a[k], y = b[k]; if (typeof y === 'number') o[k] = lerp(typeof x === 'number' ? x : 0, y, t); else if (Array.isArray(y)) { const xa = Array.isArray(x) ? x : [0, 0]; o[k] = y.map((v, i) => lerp(xa[i] ?? 0, v, t)); } else o[k] = t < .5 && x !== undefined ? x : y; } return o; }

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, con: { value: 1 }, bri: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) }, flash: { value: 0 }, vig: { value: .32 }, aspect: { value: .5625 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, con, bri, flash, vig, aspect; uniform vec3 tint; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 x = c.rgb * tint; float l = dot(x, vec3(.2126,.7152,.0722)); x = mix(vec3(l), x, sat); x = (x - .5) * con + .5 + bri;
      vec2 d = (vUv - .5) * vec2(1., 1. / aspect) * vec2(1.0, .56); x *= 1. - vig * smoothstep(.28, .8, length(d) * 1.25); x = mix(x, vec3(1.), flash); gl_FragColor = vec4(clamp(x, 0., 1.), c.a); }`,
};

export function createCore(canvas, TL, opts = {}) {
  const W = opts.width || 1080, H = opts.height || 1920, ASP = W / H;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(35, ASP, .1, 700);
  const composer = new EffectComposer(renderer); const rpass = new RenderPass(new THREE.Scene(), cam); composer.addPass(rpass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .3, .45, .9); composer.addPass(bloom); composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader); grade.uniforms.aspect.value = ASP; composer.addPass(grade);
  composer.setPixelRatio(1); composer.setSize(W, H);

  // ---- timing ----
  const BE = TL.beats; const bt = i => (i < BE.length ? BE[i].start : TL.duration);
  const WORDS = BE.flatMap(b => b.words); const spk = T => WORDS.some(w => T >= w[1] - .02 && T <= w[2]);
  const GAPS = []; for (let i = 0; i + 1 < WORDS.length; i++) GAPS.push((WORDS[i][2] + WORDS[i + 1][1]) / 2);
  const snap = (t, a, z) => { let best = t, bd = 1e9; for (const g of GAPS) if (g > a + .2 && g < z - .2 && Math.abs(g - t) < bd) { bd = Math.abs(g - t); best = g; } return bd < .6 ? best : t; };
  // time of word w (0-based, negative counts from the end) in beat b; end=true gives the word end
  const wt = (b, w = 0, end = false) => { const ws = BE[b].words; const x = ws[w < 0 ? ws.length + w : Math.min(w, ws.length - 1)]; return end ? x[2] : x[1]; };
  // the gap just before word w of beat b (a clean cut point)
  const cutAt = (b, w) => { const ws = BE[b].words; if (w <= 0) return bt(b) - .03; return (ws[w - 1][2] + ws[w][1]) / 2 - .02; };

  // ---- shots ----
  const shots = [];
  // S(beatFrom, beatTo, fracFrom, fracTo, set, mode, fn, meta). Fractions may be {w: wordIndex} (cut in the gap before that word of beatFrom).
  const S = (b0, b1, f0, f1, set, mode, fn, meta = {}) => { const a = bt(b0), z = bt(b1); if (z - a < .05) return;
    const at = (f) => (typeof f === 'object' ? cutAt(f.b ?? b0, f.w) : f === 0 ? a - .03 : f === 1 ? z - .03 : snap(lerp(a, z, f), a, z));
    shots.push({ t0: at(f0), t1: at(f1), set, mode, fn, meta, b0 }); };

  // ---- framing ----
  let BOUNDS = null, CT = 0;
  const near = (dist) => { cam.near = clamp(dist * .03, .0004, .1); };
  // F: frame a box (center c, width w, height h) from yaw/pitch. o: fov, push (dolly-in fraction over the shot), orbit, tilt, pan, shake, pad, still
  const F = (c, w, h, yaw, pitch, k, o = {}) => {
    const fov = o.fov || 40, th = Math.tan(fov * Math.PI / 360), tw = th * ASP; const e = ease(k);
    let dist = Math.max(w / (2 * tw), h / (2 * th)) * (o.pad || 1.06) * (1 - (o.push ?? .08) * e);
    const y = yaw + (o.orbit || 0) * (e - .5), p = pitch + (o.tilt || 0) * (e - .5);
    const minY = o.minY ?? .012;
    cam.position.set(c[0] + Math.sin(y) * Math.cos(p) * dist, Math.max(minY, c[1] + Math.sin(p) * dist), c[2] + Math.cos(y) * Math.cos(p) * dist);
    if (BOUNDS) { cam.position.x = clamp(cam.position.x, -BOUNDS[0], BOUNDS[0]); cam.position.z = clamp(cam.position.z, -BOUNDS[1], BOUNDS[1]); cam.position.y = Math.min(cam.position.y, BOUNDS[2]); }
    if (!o.still) { const D = dist * .012; cam.position.x += Math.sin(CT * .9 + 1) * D; cam.position.y += Math.sin(CT * .73 + 2) * D * .7; }
    const l = [c[0] + (o.pan ? o.pan[0] * (e - .5) : 0), c[1] + (o.pan ? o.pan[1] * (e - .5) : 0), c[2] + (o.pan ? o.pan[2] * (e - .5) : 0)];
    if (o.shake) { const T = CT, s = o.shake * dist * .012; cam.position.x += Math.sin(T * 31) * s; cam.position.y += Math.sin(T * 37 + 1) * s; l[0] += Math.sin(T * 23) * s * .8; l[1] += Math.sin(T * 29) * s * .7; }
    cam.up.set(0, 1, 0); cam.lookAt(l[0], l[1], l[2]); cam.fov = fov; near(dist); cam.updateProjectionMatrix();
  };
  const C = (p0, l0, p1, l1, k, fov = 40) => { const e = ease(k); cam.position.set(lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e), lerp(p0[2], p1[2], e)); cam.up.set(0, 1, 0); cam.lookAt(lerp(l0[0], l1[0], e), lerp(l0[1], l1[1], e), lerp(l0[2], l1[2], e)); cam.fov = fov; near(cam.position.distanceTo(new THREE.Vector3(...l1))); cam.updateProjectionMatrix(); };
  // Presets frame a character of height h standing at p (feet). share = subject height / frame height.
  // ECU face, CU head+shoulders, MCU chest up, MS waist up, FULL whole body, WIDE body + surroundings.
  const PRESET = { ECU: [.74, 1.02], CU: [.6, 1.06], MCU: [.48, 1.08], MS: [.32, 1.1], FULL: [-.04, 1.08], WIDE: [-.7, 1.9] };
  // FR(pos [x,y,z] of the feet, height, preset, camYaw, k, o). camYaw = direction from the subject to the camera: use the character's own yaw for a frontal shot.: o.low (0..1 camera lowered, looking up), o.high (0..1 looking down),
  // o.side (subject offset as a fraction of frame width, + = subject to the right), o.dy (vertical shift in heights), plus any F option.
  const FR = (p, hgt, preset, yaw, k, o = {}) => {
    const [b0, b1] = PRESET[preset] || PRESET.MS; const fh = (b1 - b0) * hgt * (o.zoom || 1);
    const pitch = o.low ? -(.06 + .45 * o.low) : o.high ? .22 + .55 * o.high : (o.pitch ?? .05);
    const sx = -(o.side || 0) * fh * ASP;
    const c = [p[0] + Math.cos(yaw) * sx, p[1] + (b0 + b1) / 2 * hgt + (o.dy || 0) * hgt, p[2] - Math.sin(yaw) * sx];
    F(c, fh * ASP, fh, yaw, pitch, k, { pad: 1.0, ...o, minY: o.minY ?? p[1] + Math.max(.0015, hgt * .05) });
  };

  // TWO(p1, h1, p2, h2, k, o): two-shot of two subjects standing at p1/p2 (feet) with heights h1/h2. The camera looks across the line
  // between them (o.flip for the other side, o.turn rotates toward subject 2's side), framing both with margin.
  const TWO = (p1, h1, p2, h2, k, o = {}) => {
    const dx = p2[0] - p1[0], dz = p2[2] - p1[2], sep = Math.hypot(dx, dz) || 1e-4;
    let yaw = Math.atan2(dz, -dx) + (o.flip ? Math.PI : 0) + (o.turn || 0);
    const H = Math.max(h1, h2), across = sep * Math.abs(Math.cos(o.turn || 0));
    const fh = Math.max(H * (o.margin || 1.18), across * (o.margin || 1.18) * 1.15 / ASP) * (o.zoom || 1);
    const gy = Math.min(p1[1], p2[1]);
    const c = [(p1[0] + p2[0]) / 2, gy + Math.min(fh, H * 1.15) / 2 + (o.dy || 0) * fh, (p1[2] + p2[2]) / 2];
    const pitch = o.low ? -(.06 + .4 * o.low) : o.high ? .22 + .5 * o.high : (o.pitch ?? .05);
    F(c, fh * ASP, fh, yaw, pitch, k, { pad: 1.0, ...o, minY: o.minY ?? gy + Math.max(.0015, H * .05) });
  };

  // ---- cast ----
  const cast = {}; const state = {}; const A = {};
  const addCast = (name, c) => { cast[name] = c; A[name] = (st) => { state[name] = st; c.apply(st); return c; }; return c; };

  // ---- sets ----
  const sets = {}; const addSet = (name, def) => { sets[name] = def; return def; };
  const black = new THREE.Scene(); black.background = new THREE.Color('#000'); addSet('black', { scene: black });

  // ---- measurement ----
  const box3 = new THREE.Box3(), v3 = new THREE.Vector3();
  const subjectShare = (c) => { if (!c || !c.root.visible) return 0; box3.setFromObject(c.root); if (box3.isEmpty()) return 0; let lo = 1e9, hi = -1e9, front = false;
    for (let i = 0; i < 8; i++) { v3.set(i & 1 ? box3.max.x : box3.min.x, i & 2 ? box3.max.y : box3.min.y, i & 4 ? box3.max.z : box3.min.z).project(cam); if (v3.z < 1) front = true; lo = Math.min(lo, v3.y); hi = Math.max(hi, v3.y); }
    if (!front) return 0; return clamp((Math.min(hi, 1) - Math.max(lo, -1)) / 2); };
  const screenOf = (p) => { v3.copy(p).project(cam); return [(v3.x + 1) / 2, (1 - v3.y) / 2, v3.z < 1 ? 1 : 0]; };

  const ctx = { THREE, renderer, composer, bloom, grade, cam, W, H, ASP, TL, BE, bt, wt, cutAt, WORDS, spk, S, F, C, FR, TWO, shots, cast, A, addCast, sets, addSet, state,
    setBounds: (b) => { BOUNDS = b; }, screenOf, hooks: { before: [], after: [] } };

  ctx.finalize = () => shots.sort((a, b) => a.t0 - b.t0);
  ctx.render = (frame) => {
    const T = frame / TL.fps; let s = shots[0]; for (const x of shots) if (T >= x.t0) s = x;
    const def = sets[s.set]; const scene = def.scene;
    for (const k of Object.keys(state)) delete state[k];
    BOUNDS = def.bounds || null; CT = T;
    const t = T - s.t0, d = s.t1 - s.t0, k = clamp(t / d);
    // defaults; set hooks and shots may override
    renderer.toneMappingExposure = 1.1; bloom.strength = .3; bloom.radius = .45; bloom.threshold = .9;
    const g = { sat: 1, con: 1, bri: 0, tint: [1, 1, 1], flash: 0, vig: .32, ...(opts.gradeFor ? opts.gradeFor(s, T) : {}), ...(def.grade || {}), ...(s.meta.grade || {}) };
    if (def.before) def.before({ T, mode: s.mode, shot: s });
    for (const h of ctx.hooks.before) h({ T, s, scene, def });
    const info = { t, d, k, T, s, flash: 0 };
    s.fn(info);
    if (s.meta.flash) { const [ft, fd] = s.meta.flash; const x = (T - ft) / (fd || .12); if (x >= 0 && x < 1) g.flash = Math.max(g.flash, 1 - x); }
    if (info.flash) g.flash = Math.max(g.flash, info.flash);
    if (info.grade) Object.assign(g, info.grade);
    for (const [name, c] of Object.entries(cast)) { const st = state[name]; if (st) { if (c.root.parent !== scene) scene.add(c.root); } else c.root.visible = false; }
    if (def.after) def.after({ T, mode: s.mode, shot: s, scene });
    for (const h of ctx.hooks.after) h({ T, s, scene, def });
    const u = grade.uniforms; u.sat.value = g.sat; u.con.value = g.con; u.bri.value = g.bri; u.tint.value.set(...g.tint); u.flash.value = g.flash; u.vig.value = g.vig;
    rpass.scene = scene; composer.render();
    // anchors for overlays (head tops of visible cast) and subject share
    const anchors = {}; for (const [name, c] of Object.entries(cast)) if (c.root.visible && c.anchor) { anchors[name] = screenOf(c.anchor('head')); }
    const subj = s.meta.subject ? subjectShare(cast[s.meta.subject]) : null;
    return { shot: shots.indexOf(s), anchors, subj, T };
  };
  return ctx;
}
