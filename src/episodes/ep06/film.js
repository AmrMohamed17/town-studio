// Episode 6 "The Silent Call": the first mystery-puzzle episode (script scripts/ours/ep06_silent_call.txt, voice episodes/ep06/).
// Sets: the house by the harbour at night, Doyle's study, the police interview room, the lineup.
// Cast: Doyle (mute, old, rich), the nephew, Rose the nurse, the brother (a sailor), a police officer.
import * as THREE from 'three';
import { makeKit, GRADES } from '../../engine/kit.js';
import { mat } from '../../engine/blocky.js';
import { B, ctex, room, woodFloor, glow, textPlane, floorPatch } from '../../engine/world.js';
import { pose } from '../../engine/mocap.js';
import { restyleRoom, picture, curtains, bookshelf, plant } from '../../engine/roomkit.js';

const PI = Math.PI;
GRADES.warm = [1.1, 1.12, .26, [1.06, 1.0, .9]];      // episode 5's warm grade

// ---------- the house by the harbour at night (episode 6 picture test's island): Doyle's house, the dock where the brother's boat came in, the town's lights across the water ----------
const ISL = { r: 9, house: [0, -2], dock: { x: 2.4, z0: 8.2, z1: 15.5, w: 1.6 } };
function makeManor() {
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
  // the police car (shown from "police found Doyle dead"): white and blue, red and blue lights on the roof
  const car = new THREE.Group(); car.position.set(-3.2, .6, 4.6); car.rotation.y = .5; scene.add(car); car.visible = false;
  B(car, 1.5, .6, 3.0, '#f4f4f0', 0, .45, 0, { r: .12 }); B(car, 1.3, .5, 1.6, '#f4f4f0', 0, .98, -.2, { r: .1 }); B(car, 1.52, .16, 3.02, '#2a4aa8', 0, .55, 0, { cast: false });
  B(car, 1.32, .34, 1.2, '#22304a', 0, 1.0, -.2, { cast: false }); for (const [x, z] of [[-.7, .95], [.7, .95], [-.7, -.95], [.7, -.95]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .2, 14), mat('#1a1a1a')); w.rotation.z = PI / 2; w.position.set(x, .2, z); car.add(w); }
  const red = new THREE.Mesh(new THREE.BoxGeometry(.3, .14, .22), new THREE.MeshBasicMaterial({ color: '#ff3030', toneMapped: false })); red.position.set(-.22, 1.3, -.2); car.add(red);
  const blue = new THREE.Mesh(new THREE.BoxGeometry(.3, .14, .22), new THREE.MeshBasicMaterial({ color: '#3a6aff', toneMapped: false })); blue.position.set(.22, 1.3, -.2); car.add(blue);
  const redL = new THREE.PointLight('#ff3030', 0, 12, 1.4); redL.position.set(-.4, 1.6, -.2); car.add(redL); const blueL = new THREE.PointLight('#3a6aff', 0, 12, 1.4); blueL.position.set(.4, 1.6, -.2); car.add(blueL);
  const siren = (T) => { const on = Math.sin(T * 9) > 0; redL.intensity = on ? 14 : 1; blueL.intensity = on ? 1 : 14; red.material.color.set(on ? '#ff3030' : '#601010'); blue.material.color.set(on ? '#102060' : '#3a6aff'); };
  return { scene, car, siren, moon, exp: .95, env: .35, setup: () => { moon.target.position.set(0, 0, 4); moon.target.updateMatrixWorld(); } };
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
  B(scene, .5, .55, .5, '#6a4a30', 1.25, .28, -1.55);   // the side table
  // the crime scene (shown only after the murder): the teacup on the rug, the spilled tea
  const crime = new THREE.Group(); scene.add(crime);
  { const cup = new THREE.Mesh(new THREE.CylinderGeometry(.06, .05, .1, 12), mat('#f4f1ea')); cup.rotation.z = PI / 2; cup.position.set(.95, .05, -1.05); crime.add(cup); }
  floorPatch(crime, .45, -.35, .4, .25, '#5a3a20', .0);
  { const sp = new THREE.Mesh(new THREE.CircleGeometry(.22, 16), new THREE.MeshStandardMaterial({ color: '#6a3a1a', roughness: .1, transparent: true, opacity: .7 })); sp.rotation.x = -PI / 2; sp.scale.set(1.4, .8, 1); sp.position.set(.85, .03, -1.0); crime.add(sp); }
  // before: the teacup on the side table; his phone next to it (its screen lights up for the call)
  const cupT = new THREE.Mesh(new THREE.CylinderGeometry(.06, .05, .1, 12), mat('#f4f1ea')); cupT.position.set(1.15, .61, -1.45); scene.add(cupT);
  B(scene, .14, .02, .26, '#1a1a22', 1.38, .565, -1.65, { rot: [0, .3, 0] });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.11, .22), new THREE.MeshBasicMaterial({ color: '#0a0a12', toneMapped: false })); screen.rotation.set(-PI / 2, 0, .3); screen.position.set(1.38, .577, -1.65); scene.add(screen);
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
  return { scene, crime, cupT, screen, exp: .9, env: .35 };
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
  // the desk phone (the police shots): a black body and a handset on its cradle
  B(scene, .26, .08, .2, '#1a1a1a', .45, .86, -.25, { r: .02 }); const handset = B(scene, .26, .06, .07, '#1a1a1a', .45, .93, -.25, { r: .02 });
  // the back wall: a rainy window, a pinboard
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.1), new THREE.MeshBasicMaterial({ color: '#2a4a8a', toneMapped: false })); w.position.set(1.4, 1.7, -2.38); scene.add(w);
    for (const [ww, hh, dx, dy] of [[1.0, .08, 0, .55], [1.0, .08, 0, -.55], [.08, 1.18, -.46, 0], [.08, 1.18, .46, 0], [.05, 1.1, 0, 0], [.9, .05, 0, 0]]) B(scene, ww, hh, .08, '#2a2a33', 1.4 + dx, 1.7 + dy, -2.36, { cast: false }); glow(scene, '#6a8ad8', 1.2, 1.4, 1.7, -2.2, .25); }
  B(scene, 1.1, .8, .04, '#a87a4a', -1.2, 1.75, -2.38); for (const [x, y, c] of [[-1.45, 1.9, '#f4efe4'], [-1.1, 1.62, '#ffe9a8'], [-.9, 1.95, '#f4efe4'], [-1.4, 1.55, '#f4c8c8']]) B(scene, .22, .26, .01, c, x, y, -2.35, { cast: false, rot: [0, 0, (x * 7) % .3] });
  restyleRoom(scene, { paper: '#3a4462', paper2: '#7a6a4a', wains: '#262a38', rail: '#8a7a5a', floor: '#5a3a28' });
  return { scene, handset, exp: .95, env: .3 };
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


// ---------- props held in hands ----------
function notebook() {   // a small red notebook, open: an insult on the page (faces the camera when shown)
  const g = new THREE.Group(); B(g, .2, .26, .02, '#7a2a24', 0, 0, -.012, { cast: false });
  const t = ctex(256, 320, (c) => { c.fillStyle = '#f6f0dc'; c.fillRect(0, 0, 256, 320); c.strokeStyle = 'rgba(80,110,180,.35)'; c.lineWidth = 2; for (let y = 40; y < 320; y += 28) { c.beginPath(); c.moveTo(12, y); c.lineTo(244, y); c.stroke(); }
    c.fillStyle = '#1a1a2a'; c.font = 'bold 44px Comic Sans MS, Arial'; c.textAlign = 'center'; ['YOUR TEA', 'IS COLD.', 'LIKE YOUR', 'HEART.'].forEach((l, i) => c.fillText(l, 128, 82 + i * 62)); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(.19, .24), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); p.position.z = .001; g.add(p); return g;
}
function phone(lit = true) { const g = new THREE.Group(); B(g, .07, .14, .018, '#15151c', 0, 0, 0, { cast: false, r: .008 }); const s = new THREE.Mesh(new THREE.PlaneGeometry(.06, .12), new THREE.MeshBasicMaterial({ color: lit ? '#9fd0ff' : '#0a0a12', toneMapped: false })); s.position.z = .01; g.add(s); return g; }

export function createFilm(canvas, TL, opts = {}) {
  const K = makeKit(canvas, TL, opts, {
    look: { shadowRadius: 1.5, aperture: .0034, dofMax: 14, hemi: .36, sun: 1.3, dayLook: 'warm', nightFace: .78 },
    cast: {
      // Doyle: old, rich, white hair, a burgundy dressing gown, a cream scarf at his throat (the illness)
      doyle: { skin: '#f0c8a8', hair: 'old', hairColor: '#f4f4f4', top: '#7a1f2a', topKind: 'coat', topOpts: { scarf: '#e8dcc0' }, pants: '#2a2a33', shoes: '#3a2a20', height: .8, seed: 6, face: { wrinkles: 1, brow: '#f4f4f4' }, cuff: '#5a141e', hem: '#1a1a22' },
      // the nephew: young, messy hair, a blue hoodie (the obvious suspect)
      nephew: { skin: '#f0c8a8', hair: 'messy', hairColor: '#6a4a2a', top: '#3a6ab8', topKind: 'hoodie', pants: '#2f3550', shoes: '#f1efe9', height: .86, seed: 35, face: { brow: '#6a4a2a' }, cuff: '#2a5a98', hem: '#22284a' },
      // Rose, the nurse: light blue scrubs, a bun
      rose: { skin: '#e9b98f', hair: 'bun', hairColor: '#4a2c1c', top: '#7fb8d8', topKind: 'tee', pants: '#6aa4c4', shoes: '#f4f4f0', height: .82, seed: 44, face: { lashes: 1, blush: 1, brow: '#4a2c1c' }, cuff: '#6aa4c4' },
      // the brother: a sailor, navy peacoat, a dark beanie, grey moustache (the killer)
      brother: { skin: '#e0a882', hair: 'beanie', hairColor: '#1e2638', beanieBand: '#1e2638', top: '#1f2a44', topKind: 'coat', pants: '#2a2a33', shoes: '#2a2018', height: .84, seed: 52, face: { wrinkles: 1, mustache: '#bdbdbd', brow: '#9a9a9a' }, cuff: '#162036', hem: '#141a2a' },
      // a police officer: dark blue, a cap
      cop: { skin: '#c98d62', hair: 'cap', hairColor: '#1a2440', top: '#1f2d52', topKind: 'suit', topOpts: { tie: '#121212' }, pants: '#1a2440', shoes: '#141414', height: .86, seed: 61, face: { brow: '#2c2320' }, cuff: '#1a2440' },
    },
  });
  const { S, A, cast, C, grab } = K;
  const mn = makeManor(); K.SCN.manor = mn;
  const st = makeStudy(); K.SCN.study = st;
  const iv = makeInterview(); K.SCN.interview = iv;
  const lu = makeLineup(); K.SCN.lineup = lu;
  K.hooks.post.push((s) => { for (const c of Object.values(cast)) c.faceDim = s.set === 'manor' ? .7 : .85; });
  // the end: after the last word the picture holds, then fades out with the fire (the story closes; it does not stop)
  K.hooks.post.push((s, T) => { const u = (T - (TL.duration - 1.5)) / 1.4; if (u > 0) K.renderer.toneMappingExposure *= Math.max(0, 1 - u) ** 1.5; });
  const D = ISL.dock;
  // props: shown only in the shots that place them
  const nb = notebook(); st.scene.add(nb); K.extras.nb = nb;
  const ph = phone(); st.scene.add(ph); K.extras.ph = ph;
  const hs = new THREE.Group(); B(hs, .07, .24, .07, '#1a1a1a', 0, 0, 0, { cast: false, r: .02 }); iv.scene.add(hs); K.extras.hs = hs;
  const duf = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .6, 12), mat('#4a5a3a', { roughness: 1 })); c.rotation.z = PI / 2; c.castShadow = true; duf.add(c); B(duf, .5, .03, .05, '#2a2a20', 0, .17, 0, { cast: false }); } mn.scene.add(duf); K.extras.duf = duf;
  const cupR = new THREE.Mesh(new THREE.CylinderGeometry(.05, .04, .09, 12), mat('#f4f1ea')); st.scene.add(cupR); K.extras.cupR = cupR;
  K.hooks.reset.push((s, T) => { mn.car.visible = false; st.crime.visible = false; st.cupT.visible = true; st.screen.material.color.set('#0a0a12'); iv.handset.visible = true; });

  // walking at the clip's own speed (episode 5's stroll), and the default idle / talking mocap for standing actors
  const SPD = { Walk_Loop: 1.27, Walk_Carry_Loop: 1.1 };
  const stroll = (a, b, t, clip = 'Walk_Loop', v0 = .66) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), v = SPD[clip] * v0; const d = Math.min(L, Math.max(0, t) * v), u = L ? d / L : 0;
    return { x: a[0] + dx * u, z: a[1] + dz * u, yaw: Math.atan2(dx, dz), mo: d < L ? pose(clip, d / v) : pose('Idle', t), noMo: 1 }; };
  { const off = {}; Object.keys(A).forEach((n, i) => { off[n] = i * .53; });
    for (const n of Object.keys(A)) { const f = A[n]; A[n] = (s_) => {
      if (s_ && !s_.mo && !s_.noMo && !s_.lie && !s_.sit) s_ = { ...s_, mo: pose(s_.talking ? 'Idle_Talking_Loop' : 'Idle', (s_.t || 0) * .9 + off[n]) };
      return f(s_); }; } }
  const talk = (T, who) => ({ talking: K.spkBy(T, who), talkExpr: 'talk' });

  // ---------- staging helpers ----------
  const SEAT = { x: -.13, y: .24, z: -1.36, yaw: -.6 };                      // Doyle's armchair by the fire
  const doyleSits = (T, o = {}) => A.doyle({ ...SEAT, t: T, sit: 1, armL: [-1.2, -.2], armR: [-1.2, .2], expr: 'smirk', ...o });
  const holdNb = (who, side = 'R', face = true) => { const g = K.gripOf(who, side); K.put('nb', g.x, g.y + .08, g.z); if (face) nb.lookAt(K.cam.position); };
  const IVS = { x: 0, y: .2, z: -.95, yaw: 0 };                               // the interview chair
  const seated = (who, T, o = {}) => A[who]({ ...IVS, t: T, sit: 1, armL: [-1.15, -.25], armR: [-1.15, .25], ...o });
  const ivCam = (k) => C([.45, 1.45, 2.2], [0, 1.0, -.8], [.38, 1.42, 1.9], [0, 1.02, -.85], k, 44);
  const SUS = ['nephew', 'rose', 'brother'];
  const lineup = (T, ex = {}) => SUS.forEach((n, i) => A[n]({ x: LU.xs[i], y: 0, z: LU.z, yaw: 0, t: T, mo: pose(n === 'brother' ? 'Idle_FoldArms_Loop' : 'Idle', T + i * .7), expr: ex[n] || 'blank' }));
  const luWide = (k, a = 3.4, b = 2.6) => C([0, 1.3, a], [0, 1.2, LU.z], [0, 1.28, b], [0, 1.2, LU.z], k, 50);
  const luOn = (i, k) => { const x = LU.xs[i]; C([x * .5, 1.3, -.6], [x, 1.18, LU.z], [x * .8, 1.25, -2.4], [x, 1.2, LU.z], k, 40); };
  const ear = (who) => { const h = cast[who].anchor('head'), y = cast[who].root.rotation.y; return new THREE.Vector3(h.x - Math.cos(y) * .2, h.y - .02, h.z + Math.sin(y) * .2); };

  // ===== 0 HOOK: "Solve this one, and you're either a genius..." the house by the harbour at night, one window lit =====
  S(0, 1, 0, { w: 8 }, 'manor', 'night', ({ k }) => { C([7, 3.4, 27], [0, 3.6, 0], [3.4, 3.6, 17], [0, 3.9, 0], k, 40); }, { look: 'night' });
  // "...or the killer." the three suspects in the dark lineup, a slow push
  S(0, 1, { w: 8 }, 1, 'lineup', 'night', ({ k, T }) => { lineup(T); luWide(k, 3.0, 2.0); }, { look: 'warm' });

  // ===== 1 Doyle =====
  // "Rich old Mr. Doyle lost his voice to an illness ten years ago." the study, Doyle in his armchair by the fire
  S(1, 2, 0, { w: 13 }, 'study', 'night', ({ k, T }) => { doyleSits(T); holdNb('doyle', 'R', false); C([1.9, 1.75, 2.5], [-.4, .9, -1.5], [1.55, 1.65, 2.1], [-.4, .9, -1.5], k, 45); }, { look: 'warm' });
  // "He could not say one word. Not even a whisper." he tries; nothing comes out (hand at his throat)
  S(1, 2, { w: 13 }, { w: 23 }, 'study', 'night', ({ k, T }) => { doyleSits(T, { expr: k < .5 ? 'gasp' : 'sad' }); C([-1.9, 1.35, .9], [-.13, .78, -1.36], [-1.65, 1.3, .6], [-.13, .8, -1.36], k, 56); }, { look: 'warm' });
  // "So he wrote insults to everyone in town, in a little notebook." he shows Rose the page; she is not amused
  S(1, 2, { w: 23 }, { w: 35 }, 'study', 'night', ({ k, T }) => { doyleSits(T, { armR: [-1.9, .15], expr: 'grin' }); holdNb('doyle'); A.rose({ x: .6, y: 0, z: -.75, yaw: -2.1, t: T, expr: 'angry' }); C([-1.2, 1.5, 2.4], [.3, .8, -1.0], [-1.0, 1.45, 2.1], [.3, .82, -1.0], k, 56); }, { look: 'warm' });
  // "The whole town knew that notebook." high over the harbour: the house, the dock, the town's lights across the water
  S(1, 2, { w: 35 }, 1, 'manor', 'night', ({ k }) => { C([-14, 8.5, 28], [0, 1.5, -10], [-11.5, 7.5, 24], [0, 1.5, -10], k, 45); }, { look: 'night' });

  // ===== 2-4 the call =====
  // "At 11:10 one night, police got a call from his phone. A man whispered:" the officer picks up
  S(2, 3, 0, 1, 'interview', 'night', ({ k, T }) => { seated('cop', T, { expr: 'blank' }); iv.handset.visible = false; grab('cop', [['R', ear('cop')]]); const g = K.gripOf('cop', 'R'); K.put('hs', g.x, g.y, g.z); C([1.55, 1.35, 1.45], [0, 1.0, -.75], [1.35, 1.3, 1.2], [0, 1.02, -.8], k, 44); }, { look: 'warm' });
  // "Help... my nephew is here..." a dark figure by the window, Doyle's phone at his ear (his back to us)
  S(3, 4, 0, 1, 'study', 'night', ({ k, T }) => { A.brother({ x: 1.6, y: 0, z: .4, yaw: PI + .45, t: T, mo: pose('Idle_TalkingPhone_Loop', T), noMo: 1, expr: 'blank' }); const g = K.gripOf('brother', 'R'); K.put('ph', g.x, g.y, g.z); st.cupT.visible = true; C([2.4, 1.55, 2.75], [1.2, 1.1, -1.2], [2.3, 1.5, 2.5], [1.2, 1.1, -1.2], k, 54); }, { look: 'night' });
  // "Then the call ended." the officer, the dead line
  S(4, 5, 0, { w: 4 }, 'interview', 'night', ({ k, T }) => { seated('cop', T, { expr: 'worried' }); iv.handset.visible = false; grab('cop', [['R', ear('cop')]]); const g = K.gripOf('cop', 'R'); K.put('hs', g.x, g.y, g.z); C([.4, 1.35, 1.6], [0, 1.1, -.9], [.3, 1.3, 1.2], [0, 1.1, -.9], k, 40); }, { look: 'warm' });
  // "Minutes later, police" the police car at the house, lights flashing
  S(4, 5, { w: 4 }, { w: 7 }, 'manor', 'night', ({ k, T }) => { mn.car.visible = true; mn.siren(T); C([.8, 2.1, 12.5], [-2.6, 1.2, 3.5], [.2, 1.9, 11], [-2.7, 1.2, 3.5], k, 45); }, { look: 'night' });
  // "found Doyle dead." the body on the rug, the spilled tea
  S(4, 5, { w: 7 }, { w: 10 }, 'study', 'night', ({ k, T }) => { st.crime.visible = true; st.cupT.visible = false; A.doyle({ x: 1.05, y: .02, z: -.45, yaw: PI / 2 + .2, lie: 1, t: T, idle: 0, expr: 'dead', armL: [-.35, .7], armR: [-.3, .5] }); C([.6, 3.0, 2.3], [.2, .1, -.45], [.55, 2.8, 2.0], [.2, .1, -.5], k, 50); }, { look: 'warm' });
  // "There are three suspects."
  S(4, 5, { w: 10 }, 1, 'lineup', 'night', ({ k, T }) => { lineup(T); luWide(k); }, { look: 'warm' });

  // ===== 5-7 the nephew =====
  S(5, 6, 0, 1, 'lineup', 'night', ({ k, T }) => { lineup(T, { nephew: 'worried' }); luOn(0, k); }, { look: 'warm' });
  // "He gets everything." in the study, looking around at what will be his
  S(6, 7, 0, 1, 'study', 'night', ({ k, T }) => { A.nephew({ x: .4, y: 0, z: .5, yaw: lerp(-.7, .3, k), t: T, expr: 'grin' }); C([-1.6, 1.4, 2.7], [.4, .9, .3], [-1.4, 1.36, 2.4], [.4, .9, .3], k, 58); }, { look: 'warm' });
  // "I was home, asleep!"
  S(7, 8, 0, 1, 'interview', 'night', ({ k, T }) => { seated('nephew', T, { expr: 'worried', ...talk(T, 'NEPHEW') }); ivCam(k); }, { look: 'warm' });

  // ===== 8-10 Rose =====
  S(8, 9, 0, 1, 'lineup', 'night', ({ k, T }) => { lineup(T, { rose: 'blank' }); luOn(1, k); }, { look: 'warm' });
  // "She worked for him for ten years. She is in his will." she brings his tea; he hands her the notebook
  S(9, 10, 0, 1, 'study', 'night', ({ k, T }) => { doyleSits(T, { expr: 'smirk' }); st.cupT.visible = false; A.rose({ x: .6, y: 0, z: -.75, yaw: -2.1, t: T, expr: 'closed', armR: [-1.3, .1] }); const g = K.gripOf('rose', 'R'); K.put('cupR', g.x, g.y + .05, g.z); C([-1.3, 1.5, 2.5], [.25, .82, -1.0], [-1.1, 1.45, 2.2], [.25, .84, -1.0], k, 56); }, { look: 'warm' });
  // "I left at eleven."
  S(10, 11, 0, 1, 'interview', 'night', ({ k, T }) => { seated('rose', T, { expr: 'angry', ...talk(T, 'ROSE') }); ivCam(k); }, { look: 'warm' });

  // ===== 11-13 the brother =====
  S(11, 12, 0, 1, 'lineup', 'night', ({ k, T }) => { lineup(T, { brother: 'sad' }); luOn(2, k); }, { look: 'warm' });
  // "He gets the money after the nephew." the brother and the nephew side by side
  S(12, 13, 0, { w: 7 }, 'lineup', 'night', ({ k, T }) => { lineup(T, { nephew: 'worried', brother: 'sad' }); C([-1.0, 1.3, -1.4], [-1.45, 1.18, LU.z], [1.0, 1.3, -1.4], [1.45, 1.18, LU.z], k, 44); }, { look: 'warm' });
  // "He worked on ships for fifteen years. They never wrote. Never called." alone at the end of the dock, looking out at the water
  S(12, 13, { w: 7 }, { w: 19 }, 'manor', 'night', ({ k, T }) => { A.brother({ x: D.x - .1, y: .69, z: D.z1 - 1.2, yaw: .35, t: T, expr: 'sad' }); C([D.x + 1.9, 1.75, D.z1 + 3.4], [D.x, 1.3, D.z1 - 1.5], [D.x + 1.6, 1.65, D.z1 + 2.6], [D.x, 1.3, D.z1 - 1.5], k, 44); }, { look: 'night' });
  // "He came home yesterday." walking up the dock with his bag
  S(12, 13, { w: 19 }, 1, 'manor', 'night', ({ k, T, t0 }) => { const s_ = stroll([D.x, D.z1 - .9], [D.x, D.z0 + .8], k * 2.4, 'Walk_Carry_Loop'); A.brother({ ...s_, y: .69, t: T, expr: 'blank' }); const a = K.gripOf('brother', 'L'), b = K.gripOf('brother', 'R'); K.put('duf', (a.x + b.x) / 2, (a.y + b.y) / 2 - .05, (a.z + b.z) / 2); duf.rotation.y = s_.yaw + PI / 2; C([D.x + 1.1, 1.6, D.z0 - .6], [D.x, 1.2, D.z1 - 2], [D.x + 1.0, 1.55, D.z0 - .2], [D.x, 1.2, D.z1 - 2.6], k, 44); }, { look: 'night' });
  // "I was going to see him tomorrow. Fifteen years... and I'm one day late."
  S(13, 14, 0, 1, 'interview', 'night', ({ k, T }) => { seated('brother', T, { expr: 'sad', ...talk(T, 'BROTHER') }); ivCam(k); }, { look: 'warm' });

  // ===== 14-15 the question =====
  S(14, 15, 0, 1, 'lineup', 'night', ({ k, T }) => { lineup(T, { nephew: 'worried', rose: 'angry', brother: 'sad' }); luWide(k, 3.6, 2.8); }, { look: 'warm' });
  // "Pause the video. Who did it? Comment before the answer." a slow push on the three
  S(15, 16, 0, (TL.beats[15].end + .25 - TL.beats[15].start) / (TL.beats[16].start - TL.beats[15].start), 'lineup', 'night', ({ k, T }) => { lineup(T, { nephew: 'worried', rose: 'blank', brother: 'blank' }); luWide(k, 2.4, 1.0); }, { look: 'warm' });
  // the silence: the empty armchair by the fire
  S(15, 16, (TL.beats[15].end + .25 - TL.beats[15].start) / (TL.beats[16].start - TL.beats[15].start), 1, 'study', 'night', ({ k }) => { st.crime.visible = true; st.cupT.visible = false; C([-1.9, 1.3, .9], [-.13, .7, -1.4], [-1.6, 1.22, .5], [-.13, .7, -1.4], k, 56); }, { look: 'warm' });

  // ===== 16 the answer =====
  // "Doyle had no voice."
  S(16, 17, 0, { w: 4 }, 'study', 'night', ({ k, T }) => { doyleSits(T, { expr: 'sad' }); C([-1.75, 1.3, .7], [-.13, .78, -1.36], [-1.5, 1.25, .4], [-.13, .8, -1.36], k, 54); }, { look: 'warm' });
  // "So the caller was the killer, faking his voice to blame the nephew." the figure turns: the brother, whispering into Doyle's phone
  S(16, 17, { w: 4 }, { w: 17 }, 'study', 'night', ({ k, T }) => { A.brother({ x: 1.6, y: 0, z: .4, yaw: lerp(PI + .45, .25, Math.min(1, k * 3)), t: T, mo: pose('Idle_TalkingPhone_Loop', T), noMo: 1, expr: k < .3 ? 'blank' : 'smirk' }); const g = K.gripOf('brother', 'R'); K.put('ph', g.x, g.y, g.z); C([.9, 1.5, 2.75], [1.6, 1.1, .4], [1.05, 1.45, 2.45], [1.6, 1.12, .4], k, 56); }, { look: 'warm' });
  // "But the nurse knew he had no voice." Rose with the notebook, unimpressed
  S(16, 17, { w: 17 }, { w: 25 }, 'study', 'night', ({ k, T }) => { A.rose({ x: .4, y: 0, z: .6, yaw: .35, t: T, expr: 'angry' }); C([1.0, 1.45, 2.8], [.3, .95, .5], [.9, 1.42, 2.55], [.3, .95, .5], k, 60); }, { look: 'warm' });
  // "The nephew knew."
  S(16, 17, { w: 25 }, { w: 28 }, 'study', 'night', ({ k, T }) => { A.nephew({ x: .4, y: 0, z: .6, yaw: -.3, t: T, expr: 'worried' }); C([-.3, 1.45, 2.8], [.5, .95, .5], [-.2, 1.42, 2.55], [.5, .95, .5], k, 60); }, { look: 'warm' });
  // "The whole town knew." the house and the town's lights across the water
  S(16, 17, { w: 28 }, { w: 32 }, 'manor', 'night', ({ k }) => { C([12, 6.5, 26], [0, 2, -6], [10, 6, 22], [0, 2, -6], k, 45); }, { look: 'night' });
  // "Only the brother, gone before the illness, did not." alone on the dock, far from home
  S(16, 17, { w: 32 }, { w: 41 }, 'manor', 'night', ({ k, T }) => { A.brother({ x: D.x - .1, y: .69, z: D.z1 - 1.2, yaw: .35, t: T, expr: 'blank' }); C([D.x - 2.5, 2.4, D.z1 + 4.5], [D.x, 1.0, D.z1 - 1.5], [D.x - 2.0, 2.2, D.z1 + 3.6], [D.x, 1.0, D.z1 - 1.5], k, 44); }, { look: 'night' });
  // "He killed Doyle before he could write a word." behind the armchair; Doyle reaches for his notebook
  S(16, 17, { w: 41 }, { w: 50 }, 'study', 'night', ({ k, T }) => { doyleSits(T, { expr: k < .6 ? 'blank' : 'scared' }); holdNb('doyle', 'R', false); A.brother({ x: .72, y: 0, z: -1.81, yaw: -.6, t: T, expr: 'smirk' }); C([-2.1, 1.5, .9], [.2, .95, -1.6], [-1.85, 1.45, .6], [.2, .95, -1.6], k, 56); }, { look: 'night' });
  // "With the nephew in jail, the money is his."
  S(16, 17, { w: 50 }, 1, 'lineup', 'night', ({ k, T }) => { lineup(T, { nephew: 'scared', rose: 'blank', brother: 'smirk' }); C([1.0, 1.3, -1.0], [1.45, 1.18, LU.z], [1.25, 1.26, -2.4], [1.45, 1.2, LU.z], k, 44); }, { look: 'warm' });

  // ===== 17 the twist =====
  // "He said he'd see him tomorrow. He saw him tonight."
  S(17, 18, 0, { w: 10 }, 'interview', 'night', ({ k, T }) => { seated('brother', T, { expr: 'sad' }); ivCam(k); }, { look: 'warm' });
  // "Not one day late... One day early." a slow push in; the sad face becomes a smirk
  S(17, 18, { w: 10 }, 1, 'interview', 'night', ({ k, T }) => { seated('brother', T, { expr: k < .55 ? 'sad' : 'smirk' }); C([.28, 1.32, 1.3], [0, 1.05, -.9], [.18, 1.28, .75], [0, 1.08, -.9], k, 40); }, { look: 'warm' });

  // ===== 18 "And Rose? Ten years of insults. She earned that money." Rose in his armchair, feet up, tea =====
  S(18, 999, 0, 1, 'study', 'night', ({ k, T }) => { A.rose({ ...SEAT, t: T, sit: 1, expr: 'happy', armL: [-1.1, -.2], armR: [-1.5, .1] }); const g = K.gripOf('rose', 'R'); K.put('cupR', g.x, g.y + .05, g.z); holdNb('rose', 'L', false); C([-1.95, 1.4, 1.0], [-.13, .78, -1.36], [-1.65, 1.3, .62], [-.13, .8, -1.36], k, 54); }, { look: 'warm' });

  return K.finish();
}
