// Episode 6 "The Island" -- PICTURE TEST (2026-12-07): the first mystery-puzzle episode, in our blocky look.
// Five stills to judge the look before any script, voice or shots: the island at night, the dock with the wet footprints,
// the study (the crime scene), the interview room, the lineup. Timeline: src/episodes/ep06/timeline.json (5 x 3 s, one shot each).
import * as THREE from 'three';
import { makeKit, GRADES } from '../../engine/kit.js';
import { mat } from '../../engine/blocky.js';
import { B, ctex, room, woodFloor, glow, textPlane, floorPatch } from '../../engine/world.js';
import { pose } from '../../engine/mocap.js';
import { restyleRoom, picture, curtains, bookshelf, plant, rugs } from '../../engine/roomkit.js';

const PI = Math.PI;
GRADES.warm = [1.1, 1.12, .26, [1.06, 1.0, .9]];      // episode 5's warm grade

// ---------- the island at night: a lake, the island with the house, the dock and the only boat ----------
const ISL = { r: 9, house: [0, -2], dock: { x: 2.4, z0: 8.2, z1: 15.5, w: 1.6 } };
function makeIsland() {
  const scene = new THREE.Scene();
  scene.background = ctex(4, 256, (g) => { const lg = g.createLinearGradient(0, 0, 0, 256); lg.addColorStop(0, '#0b1438'); lg.addColorStop(.6, '#1e3170'); lg.addColorStop(1, '#4a5a98'); g.fillStyle = lg; g.fillRect(0, 0, 4, 256); });
  scene.fog = new THREE.Fog('#23346e', 40, 140);
  const hemi = new THREE.HemisphereLight('#7f9be0', '#1a2240', 1.1); scene.add(hemi);
  const moon = new THREE.DirectionalLight('#a8bcff', 1.05); moon.position.set(-14, 22, -18); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  { const c = moon.shadow.camera; c.left = -20; c.right = 20; c.top = 20; c.bottom = -20; c.far = 80; c.updateProjectionMatrix(); } moon.shadow.bias = -.0005; scene.add(moon, moon.target);
  // the moon and stars
  const md = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshBasicMaterial({ color: '#fff6d8', toneMapped: false, fog: false })); md.position.set(-22, 30, -70); md.lookAt(0, 0, 0); scene.add(md);
  glow(scene, '#cfdcff', 16, -22, 30, -69, .55);
  { const n = 400, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, e = .15 + Math.random() * .9; p[i * 3] = Math.cos(a) * Math.cos(e) * 120; p[i * 3 + 1] = Math.sin(e) * 120; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 120 - 20; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(p, 3)); scene.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: '#ffffff', size: .35, fog: false, transparent: true, opacity: .85 }))); }
  // the lake: dark blue with ripples, a streak of moonlight on it
  const ripple = ctex(256, 256, (g) => { g.fillStyle = '#20407a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(160,190,255,${.05 + Math.random() * .12})`; g.lineWidth = 1 + Math.random() * 1.5; const x = Math.random() * 256, y = Math.random() * 256, w = 8 + Math.random() * 26; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 2, x + w, y); g.stroke(); } }, [40, 40]);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#ffffff', map: ripple, roughness: .18, metalness: .25 })); water.rotation.x = -PI / 2; water.receiveShadow = true; scene.add(water);
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(5, 60), new THREE.MeshBasicMaterial({ color: '#b8c8ff', transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending })); streak.rotation.x = -PI / 2; streak.position.set(-10, .03, -38); streak.rotation.z = -.3; scene.add(streak);
  // the far shore: a dark band of hills with a few lit windows
  for (let i = 0; i < 9; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(14 + (i % 3) * 5, 16, 8), mat('#1c2a4a', { roughness: 1 })); h.scale.y = .32; h.position.set(-70 + i * 18, 0, -95 - (i % 2) * 8); scene.add(h); }
  for (let i = 0; i < 14; i++) glow(scene, '#ffc070', .9, -60 + i * 9 + Math.sin(i * 3) * 3, 1.2 + (i % 3) * .5, -88, .9);
  // the island: sand rim, grass top, rocks
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(ISL.r + .8, ISL.r + 1.6, .5, 40), mat('#c8b48a', { roughness: 1 })); sand.position.y = .1; sand.receiveShadow = true; scene.add(sand);
  const grassT = ctex(256, 256, (g) => { g.fillStyle = '#3f7a44'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2500; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(20,60,25,.3)' : 'rgba(120,180,90,.25)'; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 3); } }, [6, 6]);
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(ISL.r, ISL.r + .5, .6, 40), new THREE.MeshStandardMaterial({ map: grassT, roughness: 1 })); grass.position.y = .3; grass.receiveShadow = true; scene.add(grass);
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + .3; const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.4 + (i % 3) * .2), mat('#6a6a74', { roughness: 1 })); r.position.set(Math.cos(a) * (ISL.r + 1.4), .15, Math.sin(a) * (ISL.r + 1.4)); r.castShadow = true; if (Math.abs(Math.cos(a) * (ISL.r + 1.4) - ISL.dock.x) > 2 || Math.sin(a) < 0) scene.add(r); }
  // the house: two floors, cream walls, a dark roof, warm windows (one lit room upstairs: the study)
  const H = new THREE.Group(); H.position.set(ISL.house[0], .6, ISL.house[1]); scene.add(H);
  const wallT = ctex(256, 256, (g) => { g.fillStyle = '#d8c09a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < 256; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } }, [3, 2]);
  const wm = new THREE.MeshStandardMaterial({ map: wallT, roughness: .9 });
  B(H, 8, 5.6, 5, wm, 0, 2.8, 0); B(H, 8.4, .25, 5.4, '#c8b89a', 0, 2.9, 0); B(H, 8.3, .3, 5.3, '#d8c8a8', 0, 5.65, 0);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(.01, 4.0, 2.6, 4, 1), mat('#3e3550', { roughness: .8 })); roof.scale.set(1.45, 1, .95); roof.rotation.y = PI / 4; roof.position.y = 7.1; roof.castShadow = true; H.add(roof);
  B(H, .7, 1.8, .7, '#8a5a4a', 2.4, 7.6, -.6); B(H, .8, .15, .8, '#6a4a3a', 2.4, 8.5, -.6);
  const winM = new THREE.MeshBasicMaterial({ color: '#ffcf7a', toneMapped: false }), darkWin = new THREE.MeshStandardMaterial({ color: '#2a3550', roughness: .3, metalness: .3 });
  const windows = []; for (const [x, y, lit] of [[-2.8, 1.6, 1], [-1.2, 1.6, 0], [1.2, 1.6, 1], [2.8, 1.6, 0], [-2.8, 4.2, 0], [-1.2, 4.2, 0], [1.2, 4.2, 1], [2.8, 4.2, 1]]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.2), lit ? winM : darkWin); w.position.set(x, y, 2.52); H.add(w); windows.push(w);
    for (const [ww, hh, dx, dy] of [[1.06, .1, 0, .65], [1.06, .1, 0, -.65], [.1, 1.4, -.5, 0], [.1, 1.4, .5, 0], [.06, 1.2, 0, 0]]) B(H, ww, hh, .1, '#f4efe4', x + dx, y + dy, 2.55, { cast: false });
    B(H, 1.2, .1, .3, '#f4efe4', x, y - .72, 2.65); if (lit) glow(H, '#ffb860', 2.2, x, y, 2.9, .35); }
  B(H, 1.1, 2.0, .12, '#5a3424', 0, 1.0, 2.56); B(H, .1, .1, .08, '#e8c65a', .35, 1.0, 2.64); glow(H, '#ffcf7a', 1.2, 0, 2.4, 2.9, .4);
  B(H, 2.2, .14, 1.2, '#b8a888', 0, .07, 3.1); B(H, 2.4, .12, 1.4, '#a89878', 0, 2.3, 3.0); for (const x of [-1.05, 1.05]) B(H, .14, 2.2, .14, '#f4efe4', x, 1.15, 3.55);   // porch
  const houseL = new THREE.PointLight('#ffb060', 6, 9, 1.6); houseL.position.set(0, 2.4, 4.6); scene.add(houseL);   // the porch light
  // a path from the porch to the dock
  for (let i = 0; i < 8; i++) B(scene, .9, .06, .7, '#b8ac94', lerp(0, ISL.dock.x, i / 7), .63, 4 + i * .6, { cast: false, rot: [0, Math.sin(i) * .3, 0] });
  // trees: round blocky trees and pines
  for (const [x, z, s, k] of [[-6, -3, 1.2, 0], [-6.6, 1.5, 1, 1], [5.6, -4, 1.1, 1], [6.4, .5, .9, 0], [-4.5, 5.5, .8, 1], [5.2, 5, .7, 0], [-2, -6.5, 1, 1], [3, -6.8, 1.1, 0]]) {
    const t = new THREE.Group(); t.position.set(x, .6, z); t.scale.setScalar(s); scene.add(t); B(t, .35, 1.4, .35, '#5a3a24', 0, .7, 0);
    if (k) { for (const [r, y] of [[1.3, 1.6], [1.0, 2.4], [.65, 3.1]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(r, 1.2, 6), mat('#2f5a3a', { roughness: 1 })); c.position.y = y; c.castShadow = true; t.add(c); } }
    else B(t, 1.9, 1.7, 1.9, mat('#3f7a3f', { roughness: 1 }), 0, 2.1, 0, { r: .45 }); }
  // the dock: planks on posts from the shore out over the water
  const D = ISL.dock, DL = D.z1 - D.z0; const plankT = ctex(256, 256, (g) => { g.fillStyle = '#9a7048'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) { g.fillStyle = `rgba(0,0,0,${.15 + Math.random() * .1})`; g.fillRect(0, y, 256, 3); for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(60,30,10,.15)'; g.beginPath(); const yy = y + 4 + Math.random() * 24; g.moveTo(0, yy); g.lineTo(256, yy + Math.random() * 4); g.stroke(); } } }, [1, DL / 1.4]);
  const deck = B(scene, D.w, .14, DL, new THREE.MeshStandardMaterial({ map: plankT, roughness: .85 }), D.x, .62, (D.z0 + D.z1) / 2);
  for (let z = D.z0 + .4; z <= D.z1; z += 1.8) for (const dx of [-.78, .78]) B(scene, .2, 1.5, .2, '#5a3e28', D.x + dx, .2, z);
  for (const dx of [-.78, .78]) B(scene, .22, .5, .22, '#5a3e28', D.x + dx, .9, D.z1 - .12);   // mooring posts at the end
  // the lamp at the end of the dock
  B(scene, .12, 2.4, .12, '#2a2a30', D.x - .7, 1.9, D.z1 - .6); B(scene, .3, .4, .3, '#2a2a30', D.x - .7, 3.2, D.z1 - .6, { r: .05 });
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(.2, .26, .2), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false })); bulb.position.set(D.x - .7, 3.05, D.z1 - .6); scene.add(bulb);
  glow(scene, '#ffc070', 2.4, D.x - .7, 3.05, D.z1 - .6, .6);
  const dockL = new THREE.PointLight('#ffb870', 9, 8, 1.5); dockL.position.set(D.x - .7, 2.9, D.z1 - .6); dockL.castShadow = true; dockL.shadow.mapSize.set(1024, 1024); scene.add(dockL);
  floorPatch(scene, D.x - .4, D.z1 - 1, 3.2, 3.2, '#ffcf8a', .12);
  // the only boat, tied to the right side of the dock, a rope to the post
  const boat = new THREE.Group(); boat.position.set(D.x + 1.55, .08, D.z1 - 1.6); scene.add(boat);
  B(boat, 1.1, .45, 2.8, '#c8503a', 0, .1, 0, { r: .12 }); B(boat, .9, .1, 2.6, '#7a4a2a', 0, .3, 0); B(boat, .96, .1, .25, '#f4efe4', 0, .38, .2); B(boat, .96, .1, .25, '#f4efe4', 0, .38, -.8);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(.55, .9, 4), mat('#c8503a')); bow.rotation.x = PI / 2; bow.rotation.y = PI / 4; bow.scale.set(1, 1, .5); bow.position.set(0, .1, 1.75); boat.add(bow);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .8, 6), mat('#8a7a5a')); rope.position.set(D.x + 1.1, .62, D.z1 - .5); rope.rotation.set(.6, 0, 1.25); scene.add(rope);
  // the wet footprints: from the ladder at the end of the dock to the shore (glossy dark prints, a few drips)
  for (let i = 0; i < 3; i++) B(scene, .5, .05, .06, '#6a4a30', D.x + .5, .4 - i * .3, D.z1 + .06);   // a ladder out of the water
  const wet = new THREE.MeshStandardMaterial({ color: '#1c2638', roughness: .04, metalness: .6, transparent: true, opacity: .9 });
  const prints = new THREE.Group(); scene.add(prints);
  for (let i = 0; i < 10; i++) { const z = D.z1 - .5 - i * .66, side = i % 2 ? -1 : 1; const f = new THREE.Mesh(new THREE.CircleGeometry(.1, 14), wet); f.scale.set(.75, 1.35, 1); f.rotation.x = -PI / 2; f.position.set(D.x + .15 + side * .14, .695, z); prints.add(f);
    const toe = new THREE.Mesh(new THREE.CircleGeometry(.06, 10), wet); toe.rotation.x = -PI / 2; toe.position.set(f.position.x, .695, z - .17); prints.add(toe); }
  for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(.03 + Math.random() * .03, 8), wet); d.rotation.x = -PI / 2; d.position.set(D.x + (Math.random() - .3) * .8, .694, D.z1 - .2 - Math.random() * 6.5); prints.add(d); }
  return { scene, moon, exp: .95, env: .35, setup: () => { moon.target.position.set(0, 0, 4); moon.target.updateMatrixWorld(); } };
}
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- the study: the crime scene (fireplace, armchair, desk with a green lamp, the body on the rug) ----------
function makeStudy() {
  const scene = room(6, 3.2, 6, woodFloor('#7a5034', [2, 2]), '#5a2a30', '#efe6d4');
  scene.add(new THREE.HemisphereLight('#ffe6c8', '#3a2a20', .55));
  const fire = new THREE.PointLight('#ff8a3a', 7, 8, 1.4); fire.position.set(-1.2, .7, -2.3); fire.castShadow = true; fire.shadow.mapSize.set(1024, 1024); scene.add(fire);
  const lampL = new THREE.PointLight('#ffe0a0', 4, 6, 1.6); lampL.position.set(1.7, 1.45, -1.6); scene.add(lampL);
  const fill = new THREE.DirectionalLight('#9ab0ff', .5); fill.position.set(3, 4, 4); scene.add(fill);
  // fireplace on the back wall
  B(scene, 1.9, 1.3, .5, '#8a7a6a', -1.2, .65, -2.75); B(scene, 2.2, .14, .62, '#e8dcc8', -1.2, 1.36, -2.72); B(scene, 1.1, .8, .2, '#1a1210', -1.2, .45, -2.55, { cast: false });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(.22, .5, 6), new THREE.MeshBasicMaterial({ color: '#ffb040', toneMapped: false })); flame.position.set(-1.2, .38, -2.5); scene.add(flame);
  const flame2 = flame.clone(); flame2.scale.setScalar(.7); flame2.position.x = -1.0; scene.add(flame2); glow(scene, '#ff8a3a', 1.6, -1.2, .45, -2.35, .6);
  for (const x of [-1.6, -1.2, -.8]) B(scene, .14, .1, .5, '#5a3a24', x, .15, -2.5, { rot: [0, .3, 0] });
  // the clock on the mantel, candles
  B(scene, .3, .4, .16, '#6a4a30', -1.2, 1.63, -2.75); { const f = new THREE.Mesh(new THREE.CircleGeometry(.1, 20), mat('#f4efe4')); f.position.set(-1.2, 1.66, -2.66); scene.add(f); }
  for (const x of [-1.95, -.45]) { B(scene, .06, .22, .06, '#f4efe4', x, 1.54, -2.72); glow(scene, '#ffd080', .3, x, 1.7, -2.7, .7); }
  // the armchair (green leather) by the fire, a side table with the spilled teacup
  const ch = new THREE.Group(); ch.position.set(-.1, 0, -1.4); ch.rotation.y = -.6; scene.add(ch);
  B(ch, 1.0, .45, .9, '#2f5a3a', 0, .32, 0, { r: .1 }); B(ch, 1.0, 1.0, .25, '#2f5a3a', 0, .8, -.4, { r: .1 }); for (const s of [-1, 1]) B(ch, .2, .6, .9, '#2f5a3a', s * .45, .55, 0, { r: .08 });
  B(scene, .5, .55, .5, '#6a4a30', 1.25, .28, -1.55); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.06, .05, .1, 12), mat('#f4f1ea')); cup.rotation.z = PI / 2; cup.position.set(.95, .05, -1.05); scene.add(cup);
  floorPatch(scene, .45, -.35, .4, .25, '#5a3a20', .0);
  { const sp = new THREE.Mesh(new THREE.CircleGeometry(.22, 16), new THREE.MeshStandardMaterial({ color: '#6a3a1a', roughness: .1, transparent: true, opacity: .7 })); sp.rotation.x = -PI / 2; sp.scale.set(1.4, .8, 1); sp.position.set(.85, .03, -1.0); scene.add(sp); }
  // the desk with a green banker's lamp, papers
  B(scene, 1.6, .08, .8, '#6a4228', 1.9, .78, -2.2); for (const [dx, dz] of [[-.7, -.3], [.7, -.3], [-.7, .3], [.7, .3]]) B(scene, .08, .76, .08, '#5a3820', 1.9 + dx, .38, -2.2 + dz);
  B(scene, .06, .3, .06, '#c8a040', 1.7, .95, -2.35); { const sh = new THREE.Mesh(new THREE.CylinderGeometry(.08, .2, .14, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#2f7a4a', side: THREE.DoubleSide })); sh.position.set(1.7, 1.12, -2.3); scene.add(sh); glow(scene, '#ffe0a0', .7, 1.7, 1.02, -2.3, .7); }
  B(scene, .3, .01, .22, '#f4efe4', 2.1, .83, -2.1); B(scene, .26, .01, .2, '#f4efe4', 2.15, .835, -2.05, { rot: [0, .3, 0] });
  // the rug (red, patterned) where he lies
  const rugT = ctex(256, 256, (g) => { g.fillStyle = '#8a2a2a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#e8c070'; g.lineWidth = 8; g.strokeRect(14, 14, 228, 228); g.lineWidth = 3; g.strokeRect(30, 30, 196, 196); g.fillStyle = '#e8c070'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); const x = 60 + i * 45, y = 60 + j * 45; g.moveTo(x, y - 10); g.lineTo(x + 10, y); g.lineTo(x, y + 10); g.lineTo(x - 10, y); g.fill(); } });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.0), new THREE.MeshStandardMaterial({ map: rugT, roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(.2, .015, -.3); rug.receiveShadow = true; scene.add(rug);
  restyleRoom(scene, { paper: '#5a2a34', paper2: '#d8a85a', wains: '#3a2418', rail: '#e8d8b0', floor: '#7a5034' });
  curtains(scene, -2.95, 1.75, .6, PI / 2, 1.3, 1.7, '#2f5a3a'); { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshBasicMaterial({ color: '#22346a', toneMapped: false })); w.position.set(-2.88, 1.75, .6); w.rotation.y = PI / 2; scene.add(w); }
  bookshelf(scene, 2.8, .3, -PI / 2, 1.6, 2.4, '#5a3a24', 7); picture(scene, .9, 2.1, -2.88, 0, .7, .5, 4, '#c8a040'); picture(scene, -1.2, 2.25, -2.88, 0, .6, .5, 9, '#c8a040'); plant(scene, -2.5, -2.5, 1.1, '#3a5a8a');
  return { scene, exp: .9, env: .35 };
}

// ---------- the interview room: one hanging lamp over a table, dark walls, a rainy window ----------
function makeInterview() {
  const scene = room(5, 3.0, 5, woodFloor('#5a3a28', [2, 2]), '#3a4058', '#2a2a33');
  scene.add(new THREE.HemisphereLight('#a8b8e8', '#2a2018', .7));
  const spot = new THREE.SpotLight('#ffcf8a', 9, 7, .8, .6, 1.4); spot.position.set(0, 2.55, 0); spot.target.position.set(0, 0, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); scene.add(spot, spot.target);
  const fill = new THREE.PointLight('#ffb870', 1.5, 6, 1.5); fill.position.set(0, 1.6, 1.8); scene.add(fill);
  // the lamp: a cord, a dark cone shade, a bright bulb
  B(scene, .02, .5, .02, '#1a1a1a', 0, 2.75, 0, { cast: false });
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.42, .3, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#2a2a2a', side: THREE.DoubleSide, metalness: .4, roughness: .5 })); shade.position.set(0, 2.42, 0); scene.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff0c0', toneMapped: false })); bulb.position.set(0, 2.3, 0); scene.add(bulb); glow(scene, '#ffd890', 1.1, 0, 2.28, 0, .55);
  // the table and two chairs
  B(scene, 1.8, .08, 1.0, '#4a3020', 0, .78, 0); for (const [dx, dz] of [[-.8, -.42], [.8, -.42], [-.8, .42], [.8, .42]]) B(scene, .08, .76, .08, '#3a2418', dx, .38, dz);
  const chair = (x, z, yaw) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw; scene.add(c); B(c, .5, .06, .5, '#3a3a44', 0, .48, 0); B(c, .5, .62, .06, '#3a3a44', 0, .8, -.22); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) B(c, .05, .48, .05, '#2a2a30', a, .24, b); };
  chair(0, -.95, 0);
  // on the table: a file, a cup, the evidence bag
  B(scene, .32, .02, .42, '#d8b870', -.45, .83, .15, { rot: [0, .2, 0] }); B(scene, .3, .01, .4, '#f4efe4', -.42, .845, .14, { rot: [0, .25, 0] });
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(.05, .045, .11, 12), mat('#f4f1ea')); c.position.set(.55, .88, .1); scene.add(c); }
  // the back wall: a rainy window, a pinboard
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.1), new THREE.MeshBasicMaterial({ color: '#2a4a8a', toneMapped: false })); w.position.set(1.4, 1.7, -2.38); scene.add(w);
    for (const [ww, hh, dx, dy] of [[1.0, .08, 0, .55], [1.0, .08, 0, -.55], [.08, 1.18, -.46, 0], [.08, 1.18, .46, 0], [.05, 1.1, 0, 0], [.9, .05, 0, 0]]) B(scene, ww, hh, .08, '#2a2a33', 1.4 + dx, 1.7 + dy, -2.36, { cast: false }); glow(scene, '#6a8ad8', 1.2, 1.4, 1.7, -2.2, .25); }
  B(scene, 1.1, .8, .04, '#a87a4a', -1.2, 1.75, -2.38); for (const [x, y, c] of [[-1.45, 1.9, '#f4efe4'], [-1.1, 1.62, '#ffe9a8'], [-.9, 1.95, '#f4efe4'], [-1.4, 1.55, '#f4c8c8']]) B(scene, .22, .26, .01, c, x, y, -2.35, { cast: false, rot: [0, 0, (x * 7) % .3] });
  restyleRoom(scene, { paper: '#3a4462', paper2: '#7a6a4a', wains: '#262a38', rail: '#8a7a5a', floor: '#5a3a28' });
  return { scene, exp: .95, env: .3 };
}

// ---------- the lineup: a height chart on the back wall, numbers 1 2 3, a hard light from above ----------
const LU = { xs: [-1.45, 0, 1.45], z: -5.0 };
function makeLineup() {
  const scene = room(7, 3.2, 12, woodFloor('#4a4a52', [2, 3]), '#2a2a33', '#1a1a20');
  scene.add(new THREE.HemisphereLight('#c8d0ff', '#2a2420', .8));
  const top = new THREE.SpotLight('#fff0d0', 11, 9, .8, .55, 1.2); top.position.set(0, 3.0, -3.0); top.target.position.set(0, 0, LU.z); top.castShadow = true; top.shadow.mapSize.set(1024, 1024); scene.add(top, top.target);
  // the chart: cream with lines every 25 cm (metres = 2.16 x blocky height), labels in feet like the real thing
  const chart = ctex(1024, 640, (g) => { g.fillStyle = '#e8e0cc'; g.fillRect(0, 0, 1024, 640); g.font = 'bold 30px Arial'; g.fillStyle = '#2a2a33';
    for (let i = 0; i <= 10; i++) { const y = 640 - i * 64; g.fillRect(0, y - (i % 2 ? 2 : 4), 1024, i % 2 ? 3 : 6); if (!(i % 2)) { g.fillText(`${(i * .25 * 3.28).toFixed(0)} FT`, 14, y - 12); g.fillText(`${(i * .25 * 3.28).toFixed(0)} FT`, 920, y - 12); } } });
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.2 * .78 * 1.03), new THREE.MeshStandardMaterial({ map: chart, roughness: .9 })); cp.position.set(0, 1.28, -5.88); cp.receiveShadow = true; scene.add(cp);
  LU.xs.forEach((x, i) => textPlane(scene, [[String(i + 1), 'bold 150px Arial', '#ffd23a']], { w: .44, h: .44, bg: '#1a1a20', fg: '#ffd23a', border: '#ffd23a', px: 256 }, x, 2.55, -5.86));
  B(scene, 5.6, .06, .3, '#ffd23a', 0, .01, LU.z + .55, { cast: false });   // the yellow line on the floor
  return { scene, exp: 1.0, env: .3 };
}

export function createFilm(canvas, TL, opts = {}) {
  const K = makeKit(canvas, TL, opts, {
    look: { shadowRadius: 1.5, aperture: .0034, dofMax: 14, hemi: .36, sun: 1.3, dayLook: 'warm', nightFace: .78 },
    cast: {
      // the victim: an old rich man, white hair, a burgundy dressing gown
      rich: { skin: '#f0c8a8', hair: 'old', hairColor: '#f4f4f4', top: '#7a1f2a', topKind: 'coat', pants: '#2a2a33', shoes: '#3a2a20', height: .8, seed: 6, face: { wrinkles: 1, brow: '#f4f4f4' }, cuff: '#5a141e', hem: '#1a1a22' },
      // suspect 1, the chef: white jacket, red scarf
      chef: { skin: '#c98d62', hair: 'short', hairColor: '#2c2320', top: '#f4f4f0', topKind: 'coat', topOpts: { scarf: '#c8302a' }, pants: '#3a3a44', shoes: '#2a2a30', height: .84, seed: 21, belly: 1, face: { brow: '#2c2320' }, cuff: '#d8d8d0' },
      // suspect 2, the son: blue jacket (the obvious suspect)
      son: { skin: '#f0c8a8', hair: 'messy', hairColor: '#6a4a2a', top: '#3a6ab8', topKind: 'hoodie', pants: '#2f3550', shoes: '#f1efe9', height: .86, seed: 35, face: { brow: '#6a4a2a' }, cuff: '#2a5a98', hem: '#22284a' },
      // suspect 3, the family doctor: mustard cardigan, glasses (the killer; friendly on purpose)
      doc: { skin: '#e9b98f', hair: 'short', hairColor: '#8a8a8a', top: '#d8a030', topKind: 'cardigan', pants: '#3a4a3a', shoes: '#3a2a20', height: .84, seed: 33, face: { glasses: 1, brow: '#8a8a8a' }, cuff: '#b88020' },
    },
  });
  const { S, A, cast } = K;
  const isl = makeIsland(); K.SCN.island = isl;
  const st = makeStudy(); K.SCN.study = st;
  const iv = makeInterview(); K.SCN.interview = iv;
  const lu = makeLineup(); K.SCN.lineup = lu;
  K.hooks.post.push((s) => { if (s.set === 'island' || s.set === 'study' || s.set === 'interview' || s.set === 'lineup') for (const c of Object.values(cast)) c.faceDim = s.set === 'island' ? .7 : .85; });
  const D = ISL.dock;

  // 0 the island at night: wide, from the water, the house lit, the dock and the boat
  S(0, 1, 0, 1, 'island', 'night', ({ k }) => { K.C([9, 4.2, 30], [0, 3.2, 0], [8.2, 3.9, 27.5], [0, 3.2, 0], k, 40); }, { look: 'night' });
  // 1 the dock: the wet footprints from the ladder to the shore, the boat still tied
  S(1, 2, 0, 1, 'island', 'night', ({ k }) => { K.C([D.x + 1.6, 2.6, D.z1 + 2.4], [D.x, .6, D.z1 - 3.5], [D.x + 1.3, 2.4, D.z1 + 1.9], [D.x, .6, D.z1 - 3.6], k, 44); }, { look: 'night' });
  // 2 the study: the body on the rug by the fire, the spilled tea
  S(2, 3, 0, 1, 'study', 'night', ({ k, T }) => {
    A.rich({ x: 1.05, y: .02, z: -.45, yaw: PI / 2 + .2, lie: 1, t: T, idle: 0, expr: 'dead', armL: [-.35, .7], armR: [-.3, .5] });
    K.C([.6, 3.0, 2.3], [.2, .1, -.45], [.55, 2.8, 2.0], [.2, .1, -.5], k, 50);
  }, { look: 'warm' });
  // 3 the interview: the son at the table under the lamp, talking
  S(3, 4, 0, 1, 'interview', 'night', ({ k, T }) => {
    A.son({ x: 0, y: .2, z: -.95, yaw: 0, t: T, sit: 1, expr: 'angry', talking: true, talkExpr: 'talk', armL: [-1.15, -.25], armR: [-1.15 + Math.max(0, Math.sin(T * 2.2)) * .35, .25] });
    K.C([.45, 1.45, 2.2], [0, 1.0, -.8], [.38, 1.42, 1.9], [0, 1.02, -.85], k, 44);
  }, { look: 'warm' });
  // 4 the lineup: chef, son, doctor in front of the chart
  S(4, 999, 0, 1, 'lineup', 'night', ({ k, T }) => {
    const who = ['chef', 'son', 'doc']; who.forEach((n, i) => A[n]({ x: LU.xs[i], y: 0, z: LU.z, yaw: 0, t: T, mo: pose(i === 1 ? 'Idle_FoldArms_Loop' : 'Idle', T + i * .7), expr: ['worried', 'angry', 'smile'][i] }));
    K.C([0, 1.3, 3.2], [0, 1.2, LU.z], [0, 1.28, 2.7], [0, 1.2, LU.z], k, 50);
  }, { look: 'warm' });

  return K.finish();
}
