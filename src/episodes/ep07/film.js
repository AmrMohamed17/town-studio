// Episode 7 "The Locked Door": a Christie-style locked-room mystery (script scripts/ours/ep07_locked_door.txt, voice episodes/ep07/).
// The narrator is the butler and the killer: his shout made the door "need" kicking, he reached her first, and used the needle with his back to them.
// Sets: the house by the lake at night (episode 6's island), Mrs. Hale's bedroom, the upstairs hall with the grandfather clock,
// the police interview room, the lineup. Cast: Mrs. Hale, the butler (white gloves), the nephew, the maid, the doctor, the burglar, a police officer.
import * as THREE from 'three';
import { makeKit, GRADES } from '../../engine/kit.js';
import { mat } from '../../engine/blocky.js';
import { B, ctex, room, woodFloor, glow, textPlane, floorPatch } from '../../engine/world.js';
import { pose } from '../../engine/mocap.js';
import { restyleRoom, picture, curtains, bookshelf, plant, rugs } from '../../engine/roomkit.js';

const PI = Math.PI;
GRADES.warm = [1.1, 1.12, .26, [1.06, 1.0, .9]];      // episode 5's warm grade
GRADES.memory = [1.06, .22, .55, [1.26, 1.0, .64]];      // the burglary, years ago: faded sepia
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const gold = () => mat('#e8c65a', { metalness: .8, roughness: .3 });

// ---------- the house by the lake at night (episode 6's island); lit(n) lights n windows (the house wakes up) ----------
const ISL = { r: 9, house: [0, -2], dock: { x: 2.4, z0: 8.2, z1: 15.5, w: 1.6 } };
function makeManor() {
  const scene = new THREE.Scene();
  scene.background = ctex(4, 256, (g) => { const lg = g.createLinearGradient(0, 0, 0, 256); lg.addColorStop(0, '#0b1438'); lg.addColorStop(.6, '#1e3170'); lg.addColorStop(1, '#4a5a98'); g.fillStyle = lg; g.fillRect(0, 0, 4, 256); });
  scene.fog = new THREE.Fog('#23346e', 40, 140);
  scene.add(new THREE.HemisphereLight('#7f9be0', '#1a2240', 1.1));
  const moon = new THREE.DirectionalLight('#a8bcff', 1.05); moon.position.set(-14, 22, -18); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  { const c = moon.shadow.camera; c.left = -20; c.right = 20; c.top = 20; c.bottom = -20; c.far = 80; c.updateProjectionMatrix(); } moon.shadow.bias = -.0005; scene.add(moon, moon.target);
  const md = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshBasicMaterial({ color: '#fff6d8', toneMapped: false, fog: false })); md.position.set(-22, 30, -70); md.lookAt(0, 0, 0); scene.add(md);
  glow(scene, '#cfdcff', 16, -22, 30, -69, .55);
  { const n = 400, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, e = .15 + Math.random() * .9; p[i * 3] = Math.cos(a) * Math.cos(e) * 120; p[i * 3 + 1] = Math.sin(e) * 120; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 120 - 20; }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(p, 3)); scene.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: '#ffffff', size: .35, fog: false, transparent: true, opacity: .85 }))); }
  const ripple = ctex(256, 256, (g) => { g.fillStyle = '#20407a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(160,190,255,${.05 + Math.random() * .12})`; g.lineWidth = 1 + Math.random() * 1.5; const x = Math.random() * 256, y = Math.random() * 256, w = 8 + Math.random() * 26; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 2, x + w, y); g.stroke(); } }, [40, 40]);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#ffffff', map: ripple, roughness: .18, metalness: .25 })); water.rotation.x = -PI / 2; water.receiveShadow = true; scene.add(water);
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(5, 60), new THREE.MeshBasicMaterial({ color: '#b8c8ff', transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending })); streak.rotation.x = -PI / 2; streak.position.set(-10, .03, -38); streak.rotation.z = -.3; scene.add(streak);
  for (let i = 0; i < 9; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(14 + (i % 3) * 5, 16, 8), mat('#1c2a4a', { roughness: 1 })); h.scale.y = .32; h.position.set(-70 + i * 18, 0, -95 - (i % 2) * 8); scene.add(h); }
  for (let i = 0; i < 14; i++) glow(scene, '#ffc070', .9, -60 + i * 9 + Math.sin(i * 3) * 3, 1.2 + (i % 3) * .5, -88, .9);
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(ISL.r + .8, ISL.r + 1.6, .5, 40), mat('#c8b48a', { roughness: 1 })); sand.position.y = .1; sand.receiveShadow = true; scene.add(sand);
  const grassT = ctex(256, 256, (g) => { g.fillStyle = '#3f7a44'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2500; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(20,60,25,.3)' : 'rgba(120,180,90,.25)'; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 3); } }, [6, 6]);
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(ISL.r, ISL.r + .5, .6, 40), new THREE.MeshStandardMaterial({ map: grassT, roughness: 1 })); grass.position.y = .3; grass.receiveShadow = true; scene.add(grass);
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + .3; const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.4 + (i % 3) * .2), mat('#6a6a74', { roughness: 1 })); r.position.set(Math.cos(a) * (ISL.r + 1.4), .15, Math.sin(a) * (ISL.r + 1.4)); r.castShadow = true; if (Math.abs(Math.cos(a) * (ISL.r + 1.4) - ISL.dock.x) > 2 || Math.sin(a) < 0) scene.add(r); }
  // the house: two floors, cream walls, dark roof; its windows light up one by one when the house wakes
  const H = new THREE.Group(); H.position.set(ISL.house[0], .6, ISL.house[1]); scene.add(H);
  const wallT = ctex(256, 256, (g) => { g.fillStyle = '#d8c09a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < 256; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } }, [3, 2]);
  B(H, 8, 5.6, 5, new THREE.MeshStandardMaterial({ map: wallT, roughness: .9 }), 0, 2.8, 0); B(H, 8.4, .25, 5.4, '#c8b89a', 0, 2.9, 0); B(H, 8.3, .3, 5.3, '#d8c8a8', 0, 5.65, 0);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(.01, 4.0, 2.6, 4, 1), mat('#3e3550', { roughness: .8 })); roof.scale.set(1.45, 1, .95); roof.rotation.y = PI / 4; roof.position.y = 7.1; roof.castShadow = true; H.add(roof);
  B(H, .7, 1.8, .7, '#8a5a4a', 2.4, 7.6, -.6); B(H, .8, .15, .8, '#6a4a3a', 2.4, 8.5, -.6);
  const darkWin = new THREE.MeshStandardMaterial({ color: '#2a3550', roughness: .3, metalness: .3 });
  const wins = []; for (const [x, y] of [[1.2, 4.2], [-2.8, 4.2], [2.8, 1.6], [-1.2, 4.2], [-2.8, 1.6], [2.8, 4.2], [1.2, 1.6], [-1.2, 1.6]]) {
    const lm = new THREE.MeshBasicMaterial({ color: '#ffcf7a', toneMapped: false });
    const w = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.2), darkWin); w.position.set(x, y, 2.52); H.add(w);
    for (const [ww, hh, dx, dy] of [[1.06, .1, 0, .65], [1.06, .1, 0, -.65], [.1, 1.4, -.5, 0], [.1, 1.4, .5, 0], [.06, 1.2, 0, 0]]) B(H, ww, hh, .1, '#f4efe4', x + dx, y + dy, 2.55, { cast: false });
    B(H, 1.2, .1, .3, '#f4efe4', x, y - .72, 2.65); const gl = glow(H, '#ffb860', 2.2, x, y, 2.9, .35); wins.push({ w, lm, gl }); }
  const lit = (n) => wins.forEach((o, i) => { const on = i < n; o.w.material = on ? o.lm : darkWin; if (o.gl) o.gl.visible = on; });
  B(H, 1.1, 2.0, .12, '#5a3424', 0, 1.0, 2.56); B(H, .1, .1, .08, '#e8c65a', .35, 1.0, 2.64); glow(H, '#ffcf7a', 1.2, 0, 2.4, 2.9, .4);
  B(H, 2.2, .14, 1.2, '#b8a888', 0, .07, 3.1); B(H, 2.4, .12, 1.4, '#a89878', 0, 2.3, 3.0); for (const x of [-1.05, 1.05]) B(H, .14, 2.2, .14, '#f4efe4', x, 1.15, 3.55);
  const houseL = new THREE.PointLight('#ffb060', 6, 9, 1.6); houseL.position.set(0, 2.4, 4.6); scene.add(houseL);
  for (let i = 0; i < 8; i++) B(scene, .9, .06, .7, '#b8ac94', lerp(0, ISL.dock.x, i / 7), .63, 4 + i * .6, { cast: false, rot: [0, Math.sin(i) * .3, 0] });
  for (const [x, z, s, k] of [[-6, -3, 1.2, 0], [-6.6, 1.5, 1, 1], [5.6, -4, 1.1, 1], [6.4, .5, .9, 0], [-4.5, 5.5, .8, 1], [5.2, 5, .7, 0], [-2, -6.5, 1, 1], [3, -6.8, 1.1, 0]]) {
    const t = new THREE.Group(); t.position.set(x, .6, z); t.scale.setScalar(s); scene.add(t); B(t, .35, 1.4, .35, '#5a3a24', 0, .7, 0);
    if (k) { for (const [r, y] of [[1.3, 1.6], [1.0, 2.4], [.65, 3.1]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(r, 1.2, 6), mat('#2f5a3a', { roughness: 1 })); c.position.y = y; c.castShadow = true; t.add(c); } }
    else B(t, 1.9, 1.7, 1.9, mat('#3f7a3f', { roughness: 1 }), 0, 2.1, 0, { r: .45 }); }
  const D = ISL.dock, DL = D.z1 - D.z0; const plankT = ctex(256, 256, (g) => { g.fillStyle = '#9a7048'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) { g.fillStyle = `rgba(0,0,0,${.15 + Math.random() * .1})`; g.fillRect(0, y, 256, 3); } }, [1, DL / 1.4]);
  B(scene, D.w, .14, DL, new THREE.MeshStandardMaterial({ map: plankT, roughness: .85 }), D.x, .62, (D.z0 + D.z1) / 2);
  for (let z = D.z0 + .4; z <= D.z1; z += 1.8) for (const dx of [-.78, .78]) B(scene, .2, 1.5, .2, '#5a3e28', D.x + dx, .2, z);
  B(scene, .12, 2.4, .12, '#2a2a30', D.x - .7, 1.9, D.z1 - .6); B(scene, .3, .4, .3, '#2a2a30', D.x - .7, 3.2, D.z1 - .6, { r: .05 });
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(.2, .26, .2), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false })); bulb.position.set(D.x - .7, 3.05, D.z1 - .6); scene.add(bulb);
  glow(scene, '#ffc070', 2.4, D.x - .7, 3.05, D.z1 - .6, .6);
  const dockL = new THREE.PointLight('#ffb870', 9, 8, 1.5); dockL.position.set(D.x - .7, 2.9, D.z1 - .6); scene.add(dockL);
  // the police car
  const car = new THREE.Group(); car.position.set(-3.2, .6, 4.6); car.rotation.y = .5; scene.add(car); car.visible = false;
  B(car, 1.5, .6, 3.0, '#f4f4f0', 0, .45, 0, { r: .12 }); B(car, 1.3, .5, 1.6, '#f4f4f0', 0, .98, -.2, { r: .1 }); B(car, 1.52, .16, 3.02, '#2a4aa8', 0, .55, 0, { cast: false });
  B(car, 1.32, .34, 1.2, '#22304a', 0, 1.0, -.2, { cast: false }); for (const [x, z] of [[-.7, .95], [.7, .95], [-.7, -.95], [.7, -.95]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .2, 14), mat('#1a1a1a')); w.rotation.z = PI / 2; w.position.set(x, .2, z); car.add(w); }
  const red = new THREE.Mesh(new THREE.BoxGeometry(.3, .14, .22), new THREE.MeshBasicMaterial({ color: '#ff3030', toneMapped: false })); red.position.set(-.22, 1.3, -.2); car.add(red);
  const blue = new THREE.Mesh(new THREE.BoxGeometry(.3, .14, .22), new THREE.MeshBasicMaterial({ color: '#3a6aff', toneMapped: false })); blue.position.set(.22, 1.3, -.2); car.add(blue);
  const redL = new THREE.PointLight('#ff3030', 0, 12, 1.4); redL.position.set(-.4, 1.6, -.2); car.add(redL); const blueL = new THREE.PointLight('#3a6aff', 0, 12, 1.4); blueL.position.set(.4, 1.6, -.2); car.add(blueL);
  const siren = (T) => { const on = Math.sin(T * 9) > 0; redL.intensity = on ? 14 : 1; blueL.intensity = on ? 1 : 14; red.material.color.set(on ? '#ff3030' : '#601010'); blue.material.color.set(on ? '#102060' : '#3a6aff'); };
  return { scene, car, siren, lit, exp: .95, env: .35, setup: () => { moon.target.position.set(0, 0, 4); moon.target.updateMatrixWorld(); } };
}

// ---------- Mrs. Hale's bedroom: the bed against the back wall, the nightstand with her pills, the dresser with her jewels and TV,
// a moonlit window, and the door on the right wall (hinged at its back edge, opening into the room; the key in the lock) ----------
const BR = { bed: { x: -.6, z: -1.6 }, door: { x: 2.86, z0: .2, z1: 1.2 }, key: [2.79, 1.02, 1.05] };
function makeBedroom() {
  const scene = room(6, 3.2, 6, woodFloor('#8a5a3a', [2, 2]), '#6a3a5a', '#efe6d4');
  const hemi = new THREE.HemisphereLight('#c8c0ff', '#3a2a30', .75); scene.add(hemi);
  const moon = new THREE.DirectionalLight('#9ab4ff', .9); moon.position.set(2.2, 4, -7); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); { const c = moon.shadow.camera; c.left = -4; c.right = 4; c.top = 4; c.bottom = -4; } scene.add(moon, moon.target); moon.target.position.set(0, 0, 0);
  const lamp = new THREE.PointLight('#ffc880', 5, 6, 1.5); lamp.position.set(.6, 1.25, -2.3); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); scene.add(lamp);
  const fill = new THREE.PointLight('#ffb870', 1.6, 7, 1.5); fill.position.set(0, 2.2, 2.0); scene.add(fill);
  const flash = new THREE.PointLight('#ffffff', 0, 6, 1.2); flash.position.set(.6, 1.8, .2); scene.add(flash);       // the police camera's flash
  const hallL = new THREE.PointLight('#ffb060', 0, 5, 1.4); hallL.position.set(2.55, 2.0, .7); scene.add(hallL);       // light from the hall when the door is open
  // the window on the back wall: the moon, curtains
  const view = ctex(256, 320, (g) => { const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#16224e'); gr.addColorStop(1, '#3a4a8a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 320); g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(170, 80, 30, 0, 7); g.fill(); g.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * 256, Math.random() * 200, 2, 2); g.fillStyle = '#121a36'; g.fillRect(0, 260, 256, 60); });
  const wv = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.35), new THREE.MeshBasicMaterial({ map: view, toneMapped: false })); wv.position.set(1.7, 1.75, -2.88); scene.add(wv);
  for (const [w, h, x, y] of [[1.26, .1, 0, .72], [1.26, .1, 0, -.72], [.1, 1.5, -.6, 0], [.1, 1.5, .6, 0], [.06, 1.4, 0, 0], [1.1, .05, 0, .1]]) B(scene, w, h, .1, '#f4efe4', 1.7 + x, 1.75 + y, -2.86, { cast: false });
  floorPatch(scene, 1.3, -1.6, 1.4, 2.0, '#9ab4ff', .14);
  // the bed (episode 5's Grandpa's bed, a four-poster in dark wood with a rose quilt)
  const bed = new THREE.Group(); bed.position.set(BR.bed.x, 0, BR.bed.z); scene.add(bed);
  for (const [dx, dz] of [[-.6, -1.05], [.6, -1.05], [-.6, 1.05], [.6, 1.05]]) B(bed, .12, .5, .12, '#4a2c1c', dx, .25, dz);
  B(bed, 1.4, .14, 2.3, '#5a3424', 0, .5, 0); B(bed, 1.32, .22, 2.2, '#f2f0ea', 0, .68, 0, { r: .06 }); B(bed, 1.15, .14, .45, '#ffffff', 0, .84, -.82, { r: .07 });
  const blanket = B(bed, 1.38, .12, 1.45, '#c85a7a', 0, .82, .4, { r: .05 }); B(bed, 1.4, 1.3, .12, '#5a3424', 0, .95, -1.2); B(bed, 1.4, .7, .1, '#5a3424', 0, .62, 1.18);
  for (const dx of [-.66, .66]) B(bed, .1, 1.7, .1, '#4a2c1c', dx, .85, -1.2); B(bed, .5, .16, .06, '#e8c65a', 0, 1.42, -1.13, { cast: false });
  // the nightstand on the bed's right: a lamp, the pill bottle, a glass of water
  B(scene, .55, .6, .5, '#6a4228', .55, .3, -2.4); B(scene, .5, .04, .45, '#7a5232', .55, .62, -2.4);
  B(scene, .14, .3, .14, '#e8d8b8', .65, .79, -2.5, { r: .04 }); { const sh = new THREE.Mesh(new THREE.CylinderGeometry(.1, .18, .2, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#f4d8a8', side: THREE.DoubleSide, emissive: '#ffb860', emissiveIntensity: .6 })); sh.position.set(.65, 1.03, -2.5); scene.add(sh); glow(scene, '#ffc880', .9, .65, 1.0, -2.5, .5); }
  const pills = new THREE.Group(); pills.position.set(.42, .64, -2.3); scene.add(pills); { const p = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .1, 10), mat('#e8843a', { roughness: .3 })); p.position.y = .05; pills.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(.038, .038, .025, 10), mat('#f4f4f0')); c.position.y = .11; pills.add(c); }
  { const gl = new THREE.Mesh(new THREE.CylinderGeometry(.04, .035, .12, 12), new THREE.MeshStandardMaterial({ color: '#cfe4ff', transparent: true, opacity: .5, roughness: .1 })); gl.position.set(.32, .7, -2.5); scene.add(gl); }
  // the dresser on the left wall: the jewellery box and the old TV
  const DR = { x: -2.6, z: .5 };
  B(scene, .6, .9, 1.5, '#7a4a2c', DR.x, .45, DR.z); for (const y of [.25, .55]) for (const dz of [-.36, .36]) { B(scene, .02, .22, .62, '#6a3a20', DR.x + .31, y + .05, DR.z + dz, { cast: false }); B(scene, .03, .04, .12, '#e8c65a', DR.x + .33, y + .05, DR.z + dz, { cast: false }); }
  const jbox = new THREE.Group(); jbox.position.set(DR.x + .05, .9, DR.z + .45); scene.add(jbox); jewelBox(jbox);
  const tv = new THREE.Group(); tv.position.set(DR.x + .02, .9, DR.z - .3); tv.rotation.y = PI / 2; scene.add(tv); oldTV(tv);
  B(scene, .04, .7, .55, '#e8c65a', -2.88, 1.7, DR.z, { cast: false }); { const m = new THREE.Mesh(new THREE.PlaneGeometry(.48, .62), new THREE.MeshStandardMaterial({ color: '#9ab0d0', metalness: .7, roughness: .15 })); m.rotation.y = PI / 2; m.position.set(-2.855, 1.7, DR.z); scene.add(m); }   // a mirror
  // the door on the right wall: dark wood panel with a brass knob, the key in the lock; behind it, the lit hall
  const hall = ctex(256, 512, (g) => { g.fillStyle = '#7a3a2a'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#c86a3a'; for (let y = 10; y < 330; y += 40) for (let x = 10; x < 256; x += 40) g.fillRect(x + (y / 40 % 2) * 20, y, 6, 6); g.fillStyle = '#3a2418'; g.fillRect(0, 330, 256, 182); g.fillStyle = '#e8d8b0'; g.fillRect(0, 326, 256, 8); g.fillStyle = '#ffd890'; g.beginPath(); g.arc(128, 140, 26, 0, 7); g.fill(); });
  const hp = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ map: hall, toneMapped: false, color: '#c8a888' })); hp.rotation.y = -PI / 2; hp.position.set(2.895, 1.05, (BR.door.z0 + BR.door.z1) / 2); scene.add(hp);
  for (const [w, h, y, z] of [[.12, 2.2, 1.1, BR.door.z0 - .06], [.12, 2.2, 1.1, BR.door.z1 + .06], [.12, .12, 2.16, (BR.door.z0 + BR.door.z1) / 2]]) B(scene, .1, h, w === .12 && h === .12 ? 1.24 : w, '#f4efe4', 2.88, y, z, { cast: false });
  const door = new THREE.Group(); door.position.set(BR.door.x, 0, BR.door.z0); scene.add(door);
  B(door, .08, 2.08, .98, '#5a3020', 0, 1.04, .5); for (const y of [.55, 1.5]) B(door, .02, .7, .7, '#4a2418', -.045, y, .5, { cast: false });
  { const kn = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), gold()); kn.position.set(-.07, 1.0, .85); door.add(kn); B(door, .02, .18, .08, gold(), -.045, 1.02, .85, { cast: false }); }
  const key = new THREE.Group(); key.position.set(-.08, 1.0, .85 + .0); door.add(key); { B(key, .07, .02, .02, gold(), -.035, 0, 0); const r = new THREE.Mesh(new THREE.TorusGeometry(.03, .01, 8, 16), gold()); r.rotation.y = PI / 2; r.position.set(-.09, 0, 0); key.add(r); }
  key.position.y = 1.08; key.position.z = .85;
  const setDoor = (k) => { door.rotation.y = -k * 1.75; hallL.intensity = 2 * clamp(k * 3); };
  // dressing: wallpaper, pictures, a rug, curtains, a plant
  const rugT = ctex(256, 256, (g) => { g.fillStyle = '#3a5a8a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#e8c070'; g.lineWidth = 8; g.strokeRect(14, 14, 228, 228); g.fillStyle = '#e8c070'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); const x = 60 + i * 45, y = 60 + j * 45; g.moveTo(x, y - 10); g.lineTo(x + 10, y); g.lineTo(x, y + 10); g.lineTo(x - 10, y); g.fill(); } });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshStandardMaterial({ map: rugT, roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(.4, .015, .4); rug.receiveShadow = true; scene.add(rug);
  restyleRoom(scene, { paper: '#6a3a5a', paper2: '#e8b8c8', wains: '#3a2030', rail: '#f0dcc0', floor: '#8a5a3a' });
  curtains(scene, 1.7, 1.75, -2.82, 0, 1.6, 1.7, '#8a2a3a');
  picture(scene, -.6, 2.35, -2.88, 0, .7, .5, 6, '#c8a040'); picture(scene, -2.88, 2.4, -1.4, PI / 2, .5, .6, 11, '#c8a040'); plant(scene, -2.4, -2.4, 1.0, '#3a5a8a');
  return { scene, bed, blanket, pills, jbox, tv, door, key, setDoor, flash, lamp, exp: .95, env: .4 };
}
function jewelBox(g) { B(g, .26, .12, .18, '#8a2a3a', 0, .06, 0, { r: .02 }); B(g, .27, .03, .19, '#e8c65a', 0, .125, 0, { cast: false }); for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), mat('#f4f0ff', { roughness: .2 })); s.position.set(-.08 + i * .04, .15, .05); g.add(s); } }
function oldTV(g) { B(g, .5, .4, .36, '#6a4a30', 0, .2, 0, { r: .03 }); const s = new THREE.Mesh(new THREE.PlaneGeometry(.34, .27), new THREE.MeshStandardMaterial({ color: '#2a3a3a', roughness: .2, metalness: .3 })); s.position.set(-.04, .21, .181); g.add(s); for (const y of [.28, .15]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .02, 10), mat('#d8d0c0')); k.rotation.x = PI / 2; k.position.set(.19, y, .185); g.add(k); } for (const s of [-1, 1]) B(g, .01, .25, .01, '#c8c8c8', s * .08, .5, -.05, { rot: [0, 0, s * -.4], cast: false }); }

// ---------- the upstairs hall: long and narrow, sconces, portraits, a runner; her door on the left, the grandfather clock opposite ----------
const HL = { door: { x: -1.6, z: -1.2 }, clock: { x: 1.42, z: -1.2 } };
function makeHall() {
  const scene = room(3.4, 3.2, 10, woodFloor('#6a4228', [1, 4]), '#2f5a4a', '#efe6d4');
  scene.add(new THREE.HemisphereLight('#c8d0ff', '#3a2a20', .7));
  const sconce = (x, z, ry) => { B(scene, .06, .2, .12, '#e8c65a', x, 2.0, z, { cast: false }); const b = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff0c0', toneMapped: false })); b.position.set(x + Math.sign(-x) * .08, 2.12, z); scene.add(b); glow(scene, '#ffc070', .9, x + Math.sign(-x) * .1, 2.12, z, .6); const l = new THREE.PointLight('#ffb870', 3.2, 4.5, 1.5); l.position.set(x + Math.sign(-x) * .3, 2.1, z); scene.add(l); };
  sconce(-1.62, -3.0, 0); sconce(1.62, .6, 0); sconce(-1.62, 1.6, 0); sconce(1.62, -3.4, 0);
  const moonL = new THREE.DirectionalLight('#9ab4ff', .5); moonL.position.set(0, 4, -8); scene.add(moonL);
  // the window at the end of the hall
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.5), new THREE.MeshBasicMaterial({ color: '#22346a', toneMapped: false })); w.position.set(0, 1.7, -4.88); scene.add(w); for (const [ww, hh, x, y] of [[1.14, .1, 0, .8], [1.14, .1, 0, -.8], [.1, 1.6, -.55, 0], [.1, 1.6, .55, 0], [.05, 1.5, 0, 0]]) B(scene, ww, hh, .1, '#f4efe4', x, 1.7 + y, -4.86, { cast: false }); curtains(scene, 0, 1.7, -4.82, 0, 1.4, 1.8, '#8a2a3a'); }
  // her door (the hall side): dark wood, a brass knob and keyhole plate
  const door = new THREE.Group(); door.position.set(HL.door.x + .07, 0, HL.door.z); scene.add(door);
  B(door, .06, 2.08, .98, '#5a3020', 0, 1.04, 0); for (const y of [.55, 1.5]) B(door, .02, .7, .7, '#4a2418', .035, y, 0, { cast: false });
  { const kn = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), gold()); kn.position.set(.07, 1.0, .35); door.add(kn); B(door, .02, .18, .08, gold(), .04, 1.02, .35, { cast: false }); }
  for (const [w, h, y, z] of [[.12, 2.2, 1.1, -.55], [.12, 2.2, 1.1, .55], [1.22, .12, 2.16, 0]]) B(scene, .1, h, w, '#f4efe4', HL.door.x + .04, y, HL.door.z + z, { cast: false });
  // the grandfather clock against the right wall, facing the door: hands, a swinging pendulum behind glass
  const ck = new THREE.Group(); ck.position.set(HL.clock.x, 0, HL.clock.z); ck.rotation.y = -PI / 2; scene.add(ck);
  B(ck, .62, .5, .36, '#4a2818', 0, .25, 0); B(ck, .5, 1.3, .3, '#5a3020', 0, 1.15, 0); B(ck, .66, .7, .38, '#4a2818', 0, 2.15, 0); B(ck, .72, .12, .42, '#3a1e10', 0, 2.56, 0, { r: .03 });
  for (const s of [-1, 1]) B(ck, .08, .1, .44, gold(), s * .26, 2.66, 0, { cast: false });
  const face = ctex(256, 256, (g) => { g.fillStyle = '#f4ecd4'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#c8a040'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#2a1a10'; g.font = 'bold 30px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i / 12 * PI * 2; g.fillText(n, 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); }); });
  const fc = new THREE.Mesh(new THREE.CircleGeometry(.25, 32), new THREE.MeshBasicMaterial({ map: face, color: '#e8dcc0' })); fc.position.set(0, 2.15, .195); ck.add(fc);
  const hand = (len, w, col) => { const g = new THREE.Group(); g.position.set(0, 2.15, .2); ck.add(g); B(g, w, len, .01, col, 0, len / 2 - .02, 0, { cast: false }); return g; };
  const hH = hand(.13, .025, '#1a1008'), hM = hand(.2, .018, '#1a1008'), hS = hand(.21, .008, '#a82a20');
  const pend = new THREE.Group(); pend.position.set(0, 1.7, .1); ck.add(pend); B(pend, .02, .8, .01, gold(), 0, -.4, 0, { cast: false }); { const bob = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .02, 20), gold()); bob.rotation.x = PI / 2; bob.position.y = -.82; pend.add(bob); }
  { const gl = new THREE.Mesh(new THREE.PlaneGeometry(.36, 1.1), new THREE.MeshStandardMaterial({ color: '#a8c0e0', transparent: true, opacity: .18, roughness: .05 })); gl.position.set(0, 1.15, .16); ck.add(gl); B(ck, .4, .05, .02, gold(), 0, 1.78, .16, { cast: false }); B(ck, .4, .05, .02, gold(), 0, .52, .16, { cast: false }); }
  const setTime = (sec, T) => { const s = sec % 60, m = (sec / 60) % 60, h = (sec / 3600) % 12; hH.rotation.z = -h / 12 * PI * 2; hM.rotation.z = -m / 60 * PI * 2; hS.rotation.z = -Math.floor(s) / 60 * PI * 2; pend.rotation.z = Math.sin(T * PI) * .22; };
  // dressing: a runner rug, portraits, a console table with flowers
  const runT = ctex(128, 512, (g) => { g.fillStyle = '#8a2a2a'; g.fillRect(0, 0, 128, 512); g.strokeStyle = '#e8c070'; g.lineWidth = 6; g.strokeRect(8, 8, 112, 496); g.fillStyle = '#e8c070'; for (let y = 40; y < 512; y += 48) { g.beginPath(); g.moveTo(64, y - 12); g.lineTo(76, y); g.lineTo(64, y + 12); g.lineTo(52, y); g.fill(); } });
  const run = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 8.5), new THREE.MeshStandardMaterial({ map: runT, roughness: 1 })); run.rotation.x = -PI / 2; run.position.set(0, .015, 0); run.receiveShadow = true; scene.add(run);
  restyleRoom(scene, { paper: '#2f5a4a', paper2: '#d8b86a', wains: '#3a2418', rail: '#e8d8b0', floor: '#6a4228' });
  picture(scene, -1.6, 1.85, .5, PI / 2, .55, .7, 12, '#c8a040'); picture(scene, 1.6, 1.85, -3.0, -PI / 2, .55, .7, 4, '#c8a040'); picture(scene, 1.6, 1.85, 2.4, -PI / 2, .6, .5, 8, '#c8a040'); picture(scene, -1.6, 1.85, -3.9, PI / 2, .5, .6, 2, '#c8a040');
  B(scene, .4, .8, 1.0, '#6a4228', 1.45, .4, 1.7); { const v = new THREE.Mesh(new THREE.CylinderGeometry(.08, .06, .24, 12), mat('#3a6ab8')); v.position.set(1.45, .92, 1.7); scene.add(v); for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), mat(['#ff6a6a', '#ffd23a', '#ffffff'][i % 3])); f.position.set(1.45 + Math.sin(i * 2) * .07, 1.1 + (i % 2) * .05, 1.7 + Math.cos(i * 2) * .07); scene.add(f); } }
  plant(scene, -1.25, 3.8, .9, '#c8603f');
  return { scene, door, setTime, exp: .95, env: .35 };
}

// ---------- the interview room (episode 6) ----------
function makeInterview() {
  const scene = room(5, 3.0, 5, woodFloor('#5a3a28', [2, 2]), '#3a4058', '#2a2a33');
  scene.add(new THREE.HemisphereLight('#a8b8e8', '#2a2018', .7));
  const spot = new THREE.SpotLight('#ffcf8a', 9, 7, .8, .6, 1.4); spot.position.set(0, 2.55, 0); spot.target.position.set(0, 0, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); scene.add(spot, spot.target);
  const fill = new THREE.PointLight('#ffb870', 1.5, 6, 1.5); fill.position.set(0, 1.6, 1.8); scene.add(fill);
  B(scene, .02, .5, .02, '#1a1a1a', 0, 2.75, 0, { cast: false });
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.42, .3, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#2a2a2a', side: THREE.DoubleSide, metalness: .4, roughness: .5 })); shade.position.set(0, 2.42, 0); scene.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff0c0', toneMapped: false })); bulb.position.set(0, 2.3, 0); scene.add(bulb); glow(scene, '#ffd890', 1.1, 0, 2.28, 0, .55);
  B(scene, 1.8, .08, 1.0, '#4a3020', 0, .78, 0); for (const [dx, dz] of [[-.8, -.42], [.8, -.42], [-.8, .42], [.8, .42]]) B(scene, .08, .76, .08, '#3a2418', dx, .38, dz);
  const chair = (x, z, yaw) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw; scene.add(c); B(c, .5, .06, .5, '#3a3a44', 0, .48, 0); B(c, .5, .62, .06, '#3a3a44', 0, .8, -.22); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) B(c, .05, .48, .05, '#2a2a30', a, .24, b); };
  chair(0, -.95, 0);
  B(scene, .32, .02, .42, '#d8b870', -.45, .83, .15, { rot: [0, .2, 0] }); B(scene, .3, .01, .4, '#f4efe4', -.42, .845, .14, { rot: [0, .25, 0] });
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(.05, .045, .11, 12), mat('#f4f1ea')); c.position.set(.55, .88, .1); scene.add(c); }
  B(scene, .26, .08, .2, '#1a1a1a', .45, .86, -.25, { r: .02 }); B(scene, .26, .06, .07, '#1a1a1a', .45, .93, -.25, { r: .02 });
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.1), new THREE.MeshBasicMaterial({ color: '#2a4a8a', toneMapped: false })); w.position.set(1.4, 1.7, -2.38); scene.add(w);
    for (const [ww, hh, dx, dy] of [[1.0, .08, 0, .55], [1.0, .08, 0, -.55], [.08, 1.18, -.46, 0], [.08, 1.18, .46, 0], [.05, 1.1, 0, 0], [.9, .05, 0, 0]]) B(scene, ww, hh, .08, '#2a2a33', 1.4 + dx, 1.7 + dy, -2.36, { cast: false }); glow(scene, '#6a8ad8', 1.2, 1.4, 1.7, -2.2, .25); }
  B(scene, 1.1, .8, .04, '#a87a4a', -1.2, 1.75, -2.38); for (const [x, y, c] of [[-1.45, 1.9, '#f4efe4'], [-1.1, 1.62, '#ffe9a8'], [-.9, 1.95, '#f4efe4'], [-1.4, 1.55, '#f4c8c8']]) B(scene, .22, .26, .01, c, x, y, -2.35, { cast: false, rot: [0, 0, (x * 7) % .3] });
  restyleRoom(scene, { paper: '#3a4462', paper2: '#7a6a4a', wains: '#262a38', rail: '#8a7a5a', floor: '#5a3a28' });
  return { scene, exp: .95, env: .3 };
}

// ---------- the lineup (episode 6) ----------
const LU = { xs: [-1.45, 0, 1.45], z: -5.0 };
function makeLineup() {
  const scene = room(7, 3.2, 12, woodFloor('#4a4a52', [2, 3]), '#2a2a33', '#1a1a20');
  scene.add(new THREE.HemisphereLight('#c8d0ff', '#2a2420', .8));
  const top = new THREE.SpotLight('#fff0d0', 11, 9, .8, .55, 1.2); top.position.set(0, 3.0, -3.0); top.target.position.set(0, 0, LU.z); top.castShadow = true; top.shadow.mapSize.set(1024, 1024); scene.add(top, top.target);
  const chart = ctex(1024, 640, (g) => { g.fillStyle = '#e8e0cc'; g.fillRect(0, 0, 1024, 640); g.font = 'bold 30px Arial'; g.fillStyle = '#2a2a33';
    for (let i = 0; i <= 10; i++) { const y = 640 - i * 64; g.fillRect(0, y - (i % 2 ? 2 : 4), 1024, i % 2 ? 3 : 6); if (!(i % 2)) { g.fillText(`${(i * .25 * 3.28).toFixed(0)} FT`, 14, y - 12); g.fillText(`${(i * .25 * 3.28).toFixed(0)} FT`, 920, y - 12); } } });
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.2 * .78 * 1.03), new THREE.MeshStandardMaterial({ map: chart, roughness: .9 })); cp.position.set(0, 1.28, -5.88); cp.receiveShadow = true; scene.add(cp);
  LU.xs.forEach((x, i) => textPlane(scene, [[String(i + 1), 'bold 150px Arial', '#ffd23a']], { w: .44, h: .44, bg: '#1a1a20', fg: '#ffd23a', border: '#ffd23a', px: 256 }, x, 2.55, -5.86));
  B(scene, 5.6, .06, .3, '#ffd23a', 0, .01, LU.z + .55, { cast: false });
  return { scene, exp: 1.0, env: .3 };
}

// ---------- props held in hands ----------
function syringe() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .16, 10), new THREE.MeshStandardMaterial({ color: '#e8f4ff', transparent: true, opacity: .75, roughness: .1 })); g.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .09, 6), mat('#d0d0d8', { metalness: .9, roughness: .2 })); n.position.y = .125; g.add(n); B(g, .05, .01, .05, '#d0d0d8', 0, -.085, 0, { cast: false }); B(g, .01, .06, .01, '#d0d0d8', 0, -.11, 0, { cast: false }); const liq = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .08, 8), mat('#7ad8a8')); liq.position.y = .03; g.add(liq); return g; }
function keyring() { const g = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(.04, .006, 8, 16), gold()); g.add(r); for (let i = 0; i < 3; i++) { const k = new THREE.Group(); k.position.set(-.02 + i * .02, -.06, 0); k.rotation.z = (i - 1) * .3; g.add(k); B(k, .012, .08, .006, gold(), 0, 0, 0, { cast: false }); B(k, .02, .012, .006, gold(), .01, -.03, 0, { cast: false }); } return g; }
function bottle() { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .1, 10), mat('#e8843a', { roughness: .3 })); g.add(p); const c = new THREE.Mesh(new THREE.CylinderGeometry(.038, .038, .025, 10), mat('#f4f4f0')); c.position.y = .06; g.add(c); return g; }
function cash() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) B(g, .16, .012, .08, '#6aa86a', 0, i * .013, 0, { cast: false, rot: [0, i * .15, 0] }); B(g, .03, .06, .085, '#f4efe4', 0, .02, 0, { cast: false }); return g; }
function pearls() { const g = new THREE.Group(); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 1.6 - .3; const s = new THREE.Mesh(new THREE.SphereGeometry(.014, 8, 6), mat('#f8f4ff', { roughness: .15 })); s.position.set(Math.sin(a) * .06, -Math.cos(a) * .09 - .02, 0); g.add(s); } return g; }
function camera() { const g = new THREE.Group(); B(g, .16, .1, .07, '#1a1a1a', 0, 0, 0, { cast: false, r: .01 }); const l = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .06, 14), mat('#2a2a2a')); l.rotation.x = PI / 2; l.position.z = .06; g.add(l); B(g, .05, .03, .03, '#d8d8d8', .04, .065, 0, { cast: false }); return g; }

export function createFilm(canvas, TL, opts = {}) {
  const K = makeKit(canvas, TL, opts, {
    look: { shadowRadius: 1.5, aperture: .0034, dofMax: 14, hemi: .36, sun: 1.3, dayLook: 'warm', nightFace: .78 },
    cast: {
      // Mrs. Hale: old, rich, white bun, a rose nightgown, pearl-white skin (the victim)
      hale: { skin: '#f2cdb0', hair: 'bun', hairColor: '#f4f4f4', top: '#e88aa8', topKind: 'tee', shortSleeve: true, skirt: '#e88aa8', pants: '#e88aa8', shoes: '#f4e8e0', height: .78, seed: 8, face: { wrinkles: 1, brow: '#f4f4f4', blush: 1 }, cuff: '#c86a88' },
      // the butler (the narrator, the killer): grey hair, a black tailcoat suit, white gloves
      butler: { skin: '#e8b892', hair: 'old', hairColor: '#b8b8c0', top: '#1a1a22', topKind: 'suit', topOpts: { tie: '#1a1a1a' }, pants: '#1a1a22', shoes: '#0e0e12', gloves: '#f8f8f4', height: .86, seed: 71, face: { wrinkles: 1, brow: '#9a9aa4' }, hem: '#101016' },
      // the nephew: young, messy hair, a green hoodie (the obvious suspect: he gets all her money)
      nephew: { skin: '#f0c8a8', hair: 'messy', hairColor: '#6a4a2a', top: '#4f8a4a', topKind: 'hoodie', pants: '#2f3550', shoes: '#f1efe9', height: .86, seed: 35, face: { brow: '#6a4a2a' }, cuff: '#3a6a36', hem: '#22284a' },
      // the maid: a bun, a navy dress with a white apron (she has the only other key)
      maid: { skin: '#c98d62', hair: 'bun', hairColor: '#2a1a10', top: '#2a3a7a', topKind: 'apron', topOpts: { apron: '#f6efe2' }, skirt: '#2a3a7a', pants: '#2a3a7a', shoes: '#141414', height: .8, seed: 44, face: { lashes: 1, brow: '#2a1a10' }, cuff: '#f6efe2' },
      // the doctor: a white coat, glasses, grey short hair, a teal tie (he carries needles)
      doctor: { skin: '#e0a882', hair: 'short', hairColor: '#8a8a8a', top: '#f4f4f0', topKind: 'coat', pants: '#3a4a6a', shoes: '#2a2018', height: .84, seed: 52, face: { glasses: 1, mustache: '#8a8a8a', brow: '#7a7a7a' }, cuff: '#d8d8d4', hem: '#2a3650' },
      // the burglar (years ago): black, a beanie, a mask
      burglar: { skin: '#d8a882', hair: 'beanie', hairColor: '#1a1a1a', beanieBand: '#2a2a2a', top: '#1e1e26', topKind: 'hoodie', pants: '#1a1a22', shoes: '#141414', height: .84, seed: 23, face: { mask: '#141418', brow: '#2a2020' }, cuff: '#141418', hem: '#141418', gloves: '#2a2a2a' },
      // a police officer
      cop: { skin: '#c98d62', hair: 'cap', hairColor: '#1a2440', top: '#1f2d52', topKind: 'suit', topOpts: { tie: '#121212' }, pants: '#1a2440', shoes: '#141414', height: .86, seed: 61, face: { brow: '#2c2320' }, cuff: '#1a2440' },
    },
  });
  const { S: S0, A, cast, C: C0, grab } = K;
  // Zelva-style camera (notes/ZELVA.md): every shot is a pure hold or "hold, one fast push-in (.42 s), hold", alternating;
  // framing about 12% tighter (medium shots and close-ups); wide shots (fov >= 48) and the house exterior keep their slow drift.
  let CUR = { t: 0, d: 1, style: 'drift' }, NSH = 0;
  const S = (b0, b1, f0, f1, set, mode, fn, meta = {}) => { const style = meta.cam || (set === 'manor' ? 'drift' : NSH % 2 ? 'hold' : 'burst'); NSH++;
    S0(b0, b1, f0, f1, set, mode, (o) => { CUR = { ...o, style }; fn(o); }, meta); };
  const C = (p0, l0, p1, l1, k, fov = 40) => { const { t, d, style } = CUR;
    if (style === 'drift' || fov >= 48) return C0(p0, l0, p1, l1, k, fov);
    const tight = fov * .88;
    if (style === 'hold') return C0(p0, l0, p1, l1, .6, tight);
    const tb = clamp(.3 * d, .25, .9), q = [0, 1, 2].map(j => p1[j] + (l1[j] - p1[j]) * .15);
    return C0(p0, l0, q, l1, clamp((t - tb) / .42), tight); };
  const BE = TL.beats;
  const mn = makeManor(); K.SCN.manor = mn;
  const br = makeBedroom(); K.SCN.bed = br;
  const hl = makeHall(); K.SCN.hall = hl;
  const iv = makeInterview(); K.SCN.interview = iv;
  const lu = makeLineup(); K.SCN.lineup = lu;
  K.hooks.post.push((s) => { for (const c of Object.values(cast)) c.faceDim = s.set === 'manor' ? .7 : .82; });
  K.hooks.post.push((s, T) => { const u = (T - (TL.duration - 1.5)) / 1.4; if (u > 0) K.renderer.toneMappingExposure *= Math.max(0, 1 - u) ** 1.5; });
  // props
  const prop = (name, obj, scene) => { scene.add(obj); K.extras[name] = obj; return obj; };
  const syr = prop('syr', syringe(), br.scene), pb = prop('pb', bottle(), br.scene), jbC = prop('jbC', (() => { const g = new THREE.Group(); jewelBox(g); return g; })(), br.scene);
  const tvC = prop('tvC', (() => { const g = new THREE.Group(); oldTV(g); return g; })(), br.scene), cam7 = prop('cam7', camera(), br.scene), prl = prop('prl', pearls(), br.scene);
  const kr = prop('kr', keyring(), hl.scene), csh = prop('csh', cash(), hl.scene), krB = prop('krB', keyring(), br.scene);
  // the needle mark on her forearm (bare: short sleeves), shown from the murder on
  const U = -cast.hale.arms.R.sh.children.find(m => m.name === 'hand').position.y / 1.86;
  const mark = new THREE.Mesh(new THREE.SphereGeometry(U * .1, 10, 8), new THREE.MeshBasicMaterial({ color: '#c0101a' })); mark.position.set(0, -U * 1.35, U * .47); cast.hale.arms.R.sh.add(mark);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(U * .09, 8, 6), new THREE.MeshBasicMaterial({ color: '#a00a14' })); drop.scale.y = 1.6; mark.add(drop);
  K.hooks.reset.push(() => { mn.car.visible = false; mn.lit(1); br.setDoor(0); br.key.visible = true; br.pills.visible = true; br.jbox.visible = true; br.tv.visible = true; br.flash.intensity = 0;
    br.blanket.position.set(0, .82, .4); br.blanket.scale.set(1, 1, 1); br.blanket.rotation.set(0, 0, 0); br.blanket.visible = true; mark.visible = false; drop.position.y = 0; hl.setTime(0, 0); });

  // walking at the clip's own speed (episode 5's stroll), and the default idle / talking mocap for standing actors
  const SPD = { Walk: 2.23, Walk_Loop: 1.27, Walk_Formal_Loop: 1.30, Jog_Fwd_Loop: 3.35, Run: 3.5, Sprint_Loop: 4.08, Walk_Carry_Loop: 1.1 };
  const stroll = (a, b, t, clip = 'Walk_Loop', leg = .66) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), v = SPD[clip] * leg; const d = Math.min(L, Math.max(0, t) * v), u = L ? d / L : 0;
    return { x: a[0] + dx * u, z: a[1] + dz * u, yaw: Math.atan2(dx, dz), mo: d < L ? pose(clip, d / v) : pose('Idle', t), noMo: 1 }; };
  { const off = {}; Object.keys(A).forEach((n, i) => { off[n] = i * .53; });
    for (const n of Object.keys(A)) { const f = A[n]; A[n] = (s_) => {
      if (s_ && !s_.mo && !s_.noMo && !s_.lie && !s_.sit) s_ = { ...s_, mo: pose(s_.talking ? 'Idle_Talking_Loop' : 'Idle', (s_.t || 0) * .9 + off[n]) };
      return f(s_); }; } }
  const talk = (T, who) => ({ talking: K.spkBy(T, who), talkExpr: 'talk' });
  const wt = K.wt;
  const CD = BE[20].words[BE[20].words.length - 1][2] + .15;
  const KICK1 = BE[7].words[19][2] + .03, KICK2 = BE[24].words[3][2] + .03;   // the door bursts open in the pause after "kicked in." / "I kicked the door." (slams never on words)
  // fractions of a beat (for cuts inside the countdown and other timed moments)
  const fr = (b, t) => ({ t });

  // ---------- staging helpers ----------
  const inBed = (T, st = {}, cover = true) => { A.hale({ x: BR.bed.x, y: .79, z: BR.bed.z + .55, yaw: 0, lie: 1, t: T, idle: 0, expr: 'closed', armL: [-.2, -.25], armR: [-.2, .25], ...st, headPitch: .55 + (st.headPitch || 0) * .3 }); if (cover) { br.blanket.position.set(0, .99, .45); br.blanket.scale.set(1, 3.3, .95); } };
  const dead = (T, st = {}) => { inBed(T, { expr: 'dead', armR: [-.25, -.55], armL: [-.2, .35], ...st }, false); mark.visible = true; };
  const bedFace = (k, o = {}) => { const f = cast.hale.anchor('face'); const d = o.d ?? 1.25; C([f.x + d * .75, f.y + (o.h ?? .55), f.z + d * .7], [f.x, f.y, f.z], [f.x + d * .62, f.y + (o.h ?? .55) * .9, f.z + d * .55], [f.x, f.y, f.z], k, o.fov ?? 40); };
  const IN = { x: 2.45 };                                                       // standing just inside her doorway
  const doorCam = (k, o = {}) => C([.55, 1.4, 2.5], [2.8, 1.05, .65], [.8, 1.35, 2.25], [2.8, 1.05, .65], k, o.fov ?? 44);   // from beside the bed: the door, the key in the lock
  const keyCam = (k) => C([1.65, 1.25, -.3], [2.8, 1.05, .9], [2.05, 1.15, .2], [2.8, 1.05, 1.0], k, 40);
  const fromDoor = (k) => C([1.7, 1.7, 2.6], [.2, 1.0, -1.1], [1.6, 1.66, 2.4], [.2, 1.0, -1.1], k, 46);
  const kickCam = (k) => C([.2, 1.45, 1.9], [2.55, 1.35, .7], [.35, 1.42, 1.75], [2.55, 1.35, .7], k, 47);   // the door fills the frame; who comes through it
  const kicked = (T, KT) => { br.setDoor(ease(clamp((T - KT) / .3))); if (T > KT - .05) A.butler({ x: IN.x + .1, y: 0, z: .7, yaw: -PI / 2, t: T, expr: 'determined' }); };
  const hookCam = (k) => { const f = cast.hale.anchor('face'); const v = new THREE.Vector3(f.x - 2.8, 0, f.z - .7).normalize(); const p = [f.x + v.x * 1.05, f.y + 1.0, f.z + v.z * 1.05]; const tg = [lerp(f.x, 2.8, .42), lerp(f.y, 1.0, .42), lerp(f.z, .7, .42)]; C(p, tg, [p[0] - v.x * .3, p[1] - .08, p[2] - v.z * .3], tg, k, 46); };     // in the doorway, looking at the bed
  const HD = HL.door, CK = HL.clock;
  const clockCam = (k, d = 1.6, fov = 40) => C([CK.x - d, 1.75, CK.z + .5], [CK.x, 1.95, CK.z], [CK.x - d * .7, 1.85, CK.z + .3], [CK.x, 2.0, CK.z], k, fov);
  const banging = (T, st = {}) => { const ph = (T * 2.6) % 1; A.butler({ x: HD.x + .5, y: 0, z: HD.z + .05, yaw: -PI / 2, t: T, mo: pose('Idle', T), noMo: 1, expr: 'yell', armR: [-1.55 + Math.sin(ph * PI * 2) * .25, .05], armL: [-1.55 - Math.sin(ph * PI * 2) * .25, -.05], ...st }); };
  const IVS = { x: 0, y: .2, z: -.95, yaw: 0 };
  const seated = (who, T, o = {}) => A[who]({ ...IVS, t: T, sit: 1, armL: [-1.15, -.25], armR: [-1.15, .25], ...o });
  const ivCam = (k) => C([.45, 1.45, 2.2], [0, 1.0, -.8], [.38, 1.42, 1.9], [0, 1.02, -.85], k, 44);
  const SUS = ['nephew', 'maid', 'doctor'];
  const lineup = (T, ex = {}) => SUS.forEach((n, i) => A[n]({ x: LU.xs[i], y: 0, z: LU.z, yaw: 0, t: T, mo: pose(n === 'doctor' ? 'Idle_FoldArms_Loop' : 'Idle', T + i * .7), expr: ex[n] || 'blank' }));
  const luWide = (k, a = 3.4, b = 2.6) => C([0, 1.3, a], [0, 1.2, LU.z], [0, 1.28, b], [0, 1.2, LU.z], k, 50);
  const luOn = (i, k, push = 1) => { const x = LU.xs[i]; C([x * .5, 1.3, -.6], [x, 1.18, LU.z], [x * .8, 1.25, lerp(-.6, -2.4, push)], [x, 1.2, LU.z], k, 40); };
  const holdR = (who, name, dy = 0, face = false) => { const g = K.gripOf(who, 'R'); const o = K.put(name, g.x, g.y + dy, g.z); if (face) o.lookAt(K.cam.position); return o; };
  const MEM = { look: 'memory' };
  // the burglar at the foot of her bed, three-quarters to us, pulling the quilt off (u 0..1)
  const pullSheet = (T, u, dx = .55, yaw = PI + .55) => { br.blanket.position.set(0, .82 + u * .2, .4 + u * .75); br.blanket.rotation.x = -u * .35; A.burglar({ x: BR.bed.x + dx, y: 0, z: BR.bed.z + 1.6 + u * .25, yaw, t: T, expr: 'grin', armR: [-1.1 - u * .25, .15], armL: [-1.1 - u * .25, -.15] }); };
  const W = { look: 'warm' }, N = { look: 'night' };

  // ===== 0 HOOK "Her door was locked from the inside..." the door from inside her room, the key in the lock =====
  S(0, 1, 0, 1, 'bed', 'night', ({ k, T }) => { dead(T); C([-2.6, 1.9, -2.7], [.14, 1.18, -1.71], [-2.55, 1.88, -2.66], [.14, 1.18, -1.71], k, 55); }, W);   // her body (the needle mark) and the locked door in one frame
  // "...and she was still murdered." Mrs. Hale dead in her bed
  S(1, 2, 0, 1, 'bed', 'night', ({ k, T }) => { dead(T); bedFace(k, { d: 1.35 }); }, W);
  // "Only one in a hundred people solve this." the three suspects, a slow push
  S(2, 3, 0, 1, 'lineup', 'night', ({ k, T }) => { lineup(T); luWide(k, 3.2, 2.0); }, W);

  // ===== 3 "I have run old Mrs. Hale's house for thirty years." the house by the lake at night =====
  S(3, 4, 0, { w: 10 }, 'manor', 'night', ({ k }) => { mn.lit(2); C([7, 3.4, 27], [0, 3.6, 0], [3.4, 3.6, 17], [0, 3.9, 0], k, 40); }, N);
  // "Once, a burglar robbed her room while she slept." (memory) the masked burglar creeps past her bed
  S(3, 4, { w: 10 }, { w: 19 }, 'bed', 'night', ({ k, T, t }) => { inBed(T, { expr: 'closed' }); const s_ = stroll([1.4, -.1], [-1.0, .5], t, 'Walk_Loop', .45); A.burglar({ ...s_, t: T, expr: 'blank' }); const tg = [lerp(s_.x, -.6, .35), 1.0, lerp(s_.z, -1.0, .35)]; C([1.9, 1.75, 2.75], tg, [1.6, 1.7, 2.5], tg, k, 50); }, MEM);
  // "Her jewels," he lifts the jewellery box from the dresser
  S(3, 4, { w: 19 }, { w: 21 }, 'bed', 'night', ({ k, T }) => { br.jbox.visible = false; A.burglar({ x: -1.85, y: 0, z: .75, yaw: .45, t: T, expr: 'grin', armR: [-1.3, .3], armL: [-1.3, -.3] }); const a = K.gripOf('burglar', 'L'), b = K.gripOf('burglar', 'R'); const jb = K.put('jbC', (a.x + b.x) / 2, (a.y + b.y) / 2 + .02, (a.z + b.z) / 2); jb.rotation.y = .45; C([-.85, 1.45, 2.75], [-1.95, 1.0, .65], [-1.0, 1.42, 2.45], [-1.95, 1.05, .65], k, 44); }, MEM);
  // "her TV," he carries the TV past the bed
  S(3, 4, { w: 21 }, { w: 23 }, 'bed', 'night', ({ k, T, t }) => { br.jbox.visible = false; br.tv.visible = false; inBed(T); const s_ = stroll([-1.5, .6], [.6, 1.1], t, 'Walk_Carry_Loop', .5); A.burglar({ ...s_, t: T, expr: 'grin' }); const a = K.gripOf('burglar', 'L'), b = K.gripOf('burglar', 'R'); const tvo = K.put('tvC', (a.x + b.x) / 2, (a.y + b.y) / 2 - .18, (a.z + b.z) / 2); tvo.rotation.y = s_.yaw; const tg = [s_.x, .95, s_.z]; C([1.2, 1.5, 2.8], tg, [1.1, 1.45, 2.7], tg, k, 48); }, MEM);
  // "even the sheets off her bed..." he pulls the quilt off her; she sleeps on
  S(3, 4, { w: 23 }, { w: 29 }, 'bed', 'night', ({ k, T }) => { br.jbox.visible = false; br.tv.visible = false; inBed(T, {}, false); const u = ease(k * 1.3);
    pullSheet(T, u, .35, PI - .75); C([2.6, 1.65, .55], [-.45, .95, -.3], [2.4, 1.6, .45], [-.45, .95, -.3], k, 46); }, MEM);
  // "and she never woke up." her face, asleep (the quilt gone)
  S(3, 4, { w: 29 }, 1, 'bed', 'night', ({ k, T }) => { br.jbox.visible = false; br.tv.visible = false; br.blanket.visible = false; inBed(T, { expr: 'closed' }, false); bedFace(k, { d: 1.2 }); }, MEM);

  // ===== 4 "Since then, every night: two sleeping pills," she shakes two pills from the bottle by the lamp =====
  S(4, 5, 0, { w: 7 }, 'bed', 'night', ({ k, T }) => { br.pills.visible = false; A.hale({ x: 1.0, y: 0, z: -1.85, yaw: .3, t: T, expr: 'blank', armR: [-1.45, .15], armL: [-1.25, -.35] }); holdR('hale', 'pb', .04); C([1.55, 1.35, .7], [.85, 1.0, -1.95], [1.4, 1.3, .35], [.85, 1.02, -1.95], k, 44); }, W);
  // "and she locks her door." the key turns in the lock (over her shoulder: the door is the image)
  S(4, 5, { w: 7 }, 1, 'bed', 'night', ({ k, T }) => { A.hale({ x: 2.38, y: 0, z: 1.45, yaw: PI / 2 + .35, t: T, expr: 'blank' }); const kw = new THREE.Vector3(); br.key.getWorldPosition(kw); grab('hale', [['R', kw]]); br.key.rotation.x = ease(k * 2) * PI / 2; C([2.4, 1.45, -1.0], [2.5, 1.2, 1.3], [2.42, 1.42, -.75], [2.5, 1.2, 1.3], k, 50); }, W);

  // ===== 5 "At midnight," the grandfather clock in the hall strikes twelve =====
  S(5, 6, 0, { w: 2 }, 'hall', 'night', ({ k, T }) => { hl.setTime(0, T); clockCam(k, 1.7); }, W);
  // "the whole house woke to a shout." the windows light up one by one
  S(5, 6, { w: 2 }, 1, 'manor', 'night', ({ k, T }) => { mn.lit(1 + Math.floor(clamp(k * 1.4) * 7)); C([4, 2.6, 15], [0, 3.4, 0], [3, 2.8, 12.5], [0, 3.5, 0], k, 44); }, N);

  // ===== 6 the shout "She's screaming! Help!" in the dark hall, white-gloved fists hammer on her door (we never see his face) =====
  S(6, 7, 0, 1, 'hall', 'night', ({ k, T }) => { hl.setTime(30, T); banging(T); C([1.05, 1.8, .95], [HD.x + .1, 1.05, HD.z - .1], [.9, 1.75, .7], [HD.x + .1, 1.05, HD.z - .1], k, 46); }, { look: 'night', allow: ['butler'] });

  // ===== 7 "Her maid ran for her key." she runs up the hall with her keys =====
  S(7, 8, 0, { w: 7 }, 'hall', 'night', ({ k, T, t }) => { hl.setTime(45, T); const s_ = stroll([.2, 4.0], [.2, .2], t, 'Run', .62); A.maid({ ...s_, t: T, expr: 'scared', armR: [-1.0, .2] }); holdR('maid', 'kr', -.03); C([-.3, 1.4, -2.6], [.2, 1.0, 1.6], [-.25, 1.35, -2.3], [.2, 1.0, 1.0], k, 44); }, N);
  // "Too slow." her hands shake at the lock
  S(7, 8, { w: 7 }, { w: 8 }, 'hall', 'night', ({ k, T }) => { A.maid({ x: HD.x + .55, y: 0, z: HD.z + .35, yaw: -PI / 2 - .95, t: T, expr: 'scared', armR: [-1.45 + Math.sin(T * 30) * .06, .3] }); holdR('maid', 'kr', -.03); C([-.2, 1.5, -3.6], [HD.x + .4, 1.05, HD.z + .1], [-.25, 1.48, -3.2], [HD.x + .4, 1.05, HD.z + .1], k, 40); }, N);
  // "The door was kicked in." inside: the door bursts open, light from the hall
  S(7, 8, { w: 8 }, { w: 15 }, 'bed', 'night', ({ k, T }) => { dead(T); mark.visible = false; br.key.rotation.x = Math.sin(T * 38) * .1; keyCam(k); }, W);   // her own key, still in the lock inside: the spare cannot go in
  S(7, 8, { w: 15 }, { w: 22 }, 'bed', 'night', ({ k, T }) => { dead(T); mark.visible = false; kicked(T, KICK1); kickCam(k); }, W);   // the butler kicks it in (fair play: he is the one in the doorway)
  // "Her nephew and her maid froze in the doorway."
  S(7, 8, { w: 22 }, 1, 'bed', 'night', ({ k, T }) => { dead(T); mark.visible = false; br.setDoor(1); A.nephew({ x: IN.x + .05, y: 0, z: 1.15, yaw: -PI / 2 - .2, t: T, expr: 'shock' }); A.maid({ x: IN.x - .35, y: 0, z: .2, yaw: -PI / 2 + .2, t: T, expr: 'scared' }); holdR('maid', 'krB', -.03); C([.35, 1.4, -.35], [2.4, 1.1, .65], [.65, 1.36, -.15], [2.4, 1.1, .65], k, 48); }, W);

  // ===== 8 "She's gone." (a whisper) from the doorway: a figure bent over her bed, his back to them =====
  S(8, 9, 0, 1, 'bed', 'night', ({ k, T }) => { dead(T); mark.visible = false; br.setDoor(1); A.nephew({ x: IN.x + .05, y: 0, z: 1.15, yaw: -PI / 2 - .3, t: T, expr: 'shock' }); A.maid({ x: IN.x - .35, y: 0, z: .2, yaw: -PI / 2 + .3, t: T, expr: 'cry' }); C([-.2, 1.45, -.3], [2.3, 1.3, .7], [0, 1.42, -.15], [2.3, 1.32, .7], k, 44); }, W);

  // ===== 9 "Police found" the police car at the house =====
  S(9, 10, 0, { w: 2 }, 'manor', 'night', ({ k, T }) => { mn.lit(8); mn.car.visible = true; mn.siren(T); C([.8, 2.1, 12.5], [-2.6, 1.2, 3.5], [.2, 1.9, 11], [-2.7, 1.2, 3.5], k, 45); }, N);
  // "a tiny needle mark on her arm." the officer photographs her arm (flash)
  S(9, 10, { w: 2 }, { w: 9 }, 'bed', 'night', ({ k, T }) => { dead(T); br.setDoor(1); A.cop({ x: .75, y: 0, z: -1.0, yaw: -PI / 2 + .35, t: T, expr: 'worried', armR: [-1.45, .15], armL: [-1.45, -.15] }); const a = K.gripOf('cop', 'L'), b = K.gripOf('cop', 'R'); const c = K.put('cam7', (a.x + b.x) / 2, (a.y + b.y) / 2 + .03, (a.z + b.z) / 2); c.rotation.y = -PI / 2 - .2; const fl = (T - wt(9, 4)); br.flash.intensity = fl > 0 && fl < .12 ? 40 : 0; C([-1.1, 1.75, 1.4], [.35, 1.05, -1.0], [-.95, 1.7, 1.15], [.35, 1.05, -1.0], k, 44); }, W);
  // "Still bleeding." close on the mark: one red drop
  S(9, 10, { w: 9 }, 1, 'bed', 'night', ({ k, T }) => { dead(T); const g = new THREE.Vector3(); mark.getWorldPosition(g); drop.position.y = -U * .25 * ease(k); const tg = [g.x, g.y, g.z - .12]; C([tg[0] + .3, tg[1] + .8, tg[2] + .85], tg, [tg[0] + .26, tg[1] + .7, tg[2] + .72], tg, k, 40); }, { ...W, cam: 'hold' });

  // ===== 10 "The police had three suspects." =====
  S(10, 11, 0, 1, 'lineup', 'night', ({ k, T }) => { lineup(T); luWide(k); }, W);
  // ===== 11-13 the nephew =====
  S(11, 12, 0, 1, 'lineup', 'night', ({ k, T }) => { lineup(T, { nephew: 'smirk' }); luOn(0, k); }, W);
  // "gets all her money." in the hall, a fan of cash, a grin
  S(12, 13, 0, 1, 'hall', 'night', ({ k, T }) => { A.nephew({ x: 0, y: 0, z: 1.2, yaw: .2, t: T, expr: 'grin', armR: [-1.4, .2] }); holdR('nephew', 'csh', .02); C([.6, 1.45, 3.4], [0, 1.1, 1.2], [.5, 1.4, 3.0], [0, 1.15, 1.2], k, 44); }, W);
  S(13, 14, 0, 1, 'interview', 'night', ({ k, T }) => { seated('nephew', T, { expr: 'angry', ...talk(T, 'NEPHEW') }); ivCam(k); }, W);
  // ===== 14-16 the maid =====
  S(14, 15, 0, 1, 'lineup', 'night', ({ k, T }) => { lineup(T, { maid: 'worried' }); luOn(1, k); }, W);
  // "has the only other key." she holds it up
  S(15, 16, 0, 1, 'hall', 'night', ({ k, T }) => { A.maid({ x: .2, y: 0, z: -.2, yaw: .15, t: T, expr: 'worried', armR: [-1.55, .15] }); const o = holdR('maid', 'kr', .07); o.rotation.y = .15; C([.5, 1.45, 2.4], [.2, 1.15, -.2], [.45, 1.45, 2.0], [.2, 1.2, -.2], k, 42); }, W);
  S(16, 17, 0, 1, 'interview', 'night', ({ k, T }) => { seated('maid', T, { expr: 'scared', ...talk(T, 'MAID') }); ivCam(k); }, W);
  // ===== 17-19 the doctor =====
  S(17, 18, 0, 1, 'lineup', 'night', ({ k, T }) => { lineup(T, { doctor: 'blank' }); luOn(2, k); }, W);
  // "carries needles." at her bedside, he checks a syringe against the lamp
  S(18, 19, 0, 1, 'bed', 'night', ({ k, T }) => { inBed(T, { expr: 'smile', headYaw: .4 }); A.doctor({ x: .62, y: 0, z: -1.0, yaw: -PI / 2 + .35, t: T, expr: 'blank', armR: [-1.65, .1] }); const o = holdR('doctor', 'syr', .05); o.rotation.set(0, 0, 0); C([-1.1, 1.75, 1.4], [.35, 1.1, -1.0], [-.95, 1.7, 1.15], [.35, 1.12, -1.0], k, 44); }, W);
  S(19, 20, 0, 1, 'interview', 'night', ({ k, T }) => { seated('doctor', T, { expr: 'angry', ...talk(T, 'DOCTOR') }); ivCam(k); }, W);

  // ===== 20 "Who killed her?" a slow push on the three =====
  S(20, 21, 0, { w: 3 }, 'lineup', 'night', ({ k, T }) => { lineup(T, { nephew: 'worried', maid: 'scared', doctor: 'blank' }); luWide(k, 2.8, 1.4); }, W);
  // "Comment before the clock runs out." the clock, close
  S(20, 21, { w: 3 }, { t: CD }, 'hall', 'night', ({ k, T }) => { hl.setTime(57 - (CD - T), T); C([-.9, 1.45, .2], [CK.x, 1.5, CK.z], [-.6, 1.5, .0], [CK.x, 1.55, CK.z], k, 44); }, W);
  // the countdown, 3 2 1 (.8 s each): the clock's second hand, the three suspects, the clock
  S(20, 21, { t: CD }, { t: CD + .8 }, 'hall', 'night', ({ k, T }) => { hl.setTime(57 + (T - CD), T); clockCam(k, 1.45, 38); }, W);
  S(20, 21, { t: CD + .8 }, { t: CD + 1.6 }, 'lineup', 'night', ({ k, T }) => { lineup(T, { nephew: 'worried', maid: 'scared', doctor: 'blank' }); luWide(k, 2.6, 1.6); }, W);
  S(20, 21, { t: CD + 1.6 }, 1, 'hall', 'night', ({ k, T }) => { hl.setTime(58.6 + (T - CD - 1.6), T); C([-.7, 1.5, -.3], [CK.x, 1.45, CK.z], [-.4, 1.55, -.5], [CK.x, 1.6, CK.z], k, 44); }, W);

  // ===== 21 "Nobody got through that door while it was locked." the door from inside, the key in the lock =====
  S(21, 22, 0, { w: 9 }, 'bed', 'night', ({ k, T }) => { inBed(T, { expr: 'closed' }); keyCam(k); }, W);
  // "She was alive behind it... asleep." her face, asleep, breathing
  S(21, 22, { w: 9 }, 1, 'bed', 'night', ({ k, T }) => { inBed(T, { expr: 'closed', headPitch: Math.sin(T * 1.6) * .08 }); bedFace(k, { d: 1.15 }); }, W);
  // ===== 22 "A woman who slept through a burglar taking her sheets..." (memory) =====
  S(22, 23, 0, { w: 10 }, 'bed', 'night', ({ k, T }) => { br.jbox.visible = false; br.tv.visible = false; inBed(T, {}, false); const u = .6 + ease(k) * .4;
    pullSheet(T, u, .85, PI + .4); C([-1.0, 2.2, 2.75], [-.55, .75, -1.1], [-.95, 2.15, 2.5], [-.55, .75, -1.15], k, 44); }, MEM);
  // "does not scream." her sleeping face, very close, silent
  S(22, 23, { w: 10 }, 1, 'bed', 'night', ({ k, T }) => { inBed(T, { expr: 'closed' }); bedFace(k, { d: 1.1, h: .5, fov: 38 }); }, W);

  // ===== 23 "That shout was mine." the gloved figure at her door turns around: the butler =====
  S(23, 24, 0, 1, 'hall', 'night', ({ k, T }) => { hl.setTime(30, T); const tn = ease(clamp((T - wt(23, 2) + .3) / .6)); if (tn <= 0) banging(T, { expr: 'yell' }); else A.butler({ x: HD.x + .62, y: 0, z: HD.z + .05, yaw: -PI / 2 + tn * (PI - .3), t: T, mo: pose('Idle', T), noMo: 1, expr: tn > .6 ? 'smirk' : 'blank' }); C([1.1, 1.55, 1.9], [HD.x + .5, 1.25, HD.z], [.85, 1.52, 1.5], [HD.x + .55, 1.3, HD.z], k, 50); }, W);

  // ===== 24 "I kicked the door." inside: the door bursts open, the butler in the doorway =====
  S(24, 25, 0, { w: 5 }, 'bed', 'night', ({ k, T }) => { inBed(T, { expr: 'closed' }); kicked(T, KICK2); kickCam(k); }, W);
  // "I reached her first..." he strides to her bed
  S(24, 25, { w: 5 }, { w: 8 }, 'bed', 'night', ({ k, T, t }) => { inBed(T, { expr: 'closed' }); br.setDoor(1); const s_ = stroll([IN.x, .7], [.65, -.9], t + .4, 'Walk_Loop', .7); A.butler({ ...s_, t: T, expr: 'determined' }); const tg = [s_.x, 1.1, s_.z]; C([-1.7, 1.7, -1.35], tg, [-1.6, 1.68, -1.25], tg, k, 46); }, W);
  // "and with my back to them," the nephew and the maid arrive in the doorway; all they see is his back
  S(24, 25, { w: 8 }, { w: 14 }, 'bed', 'night', ({ k, T }) => { inBed(T, { expr: 'closed' }); br.setDoor(1); A.butler({ x: .65, y: 0, z: -1.05, yaw: -PI / 2, t: T, expr: 'smirk', armR: [-.7, .1], armL: [-.4, -.1] }); A.nephew({ x: IN.x + .05, y: 0, z: 1.15, yaw: -PI / 2 - .3, t: T, expr: 'shock' }); A.maid({ x: IN.x - .35, y: 0, z: .2, yaw: -PI / 2 + .3, t: T, expr: 'scared' }); fromDoor(k); }, W);
  // "I used the needle." from the other side of the bed: the syringe in his white glove, his smile; they see nothing
  S(24, 25, { w: 14 }, 1, 'bed', 'night', ({ k, T }) => { inBed(T, { expr: 'closed' }); br.setDoor(1); A.butler({ x: .65, y: 0, z: -.9, yaw: -PI / 2 + .25, t: T, expr: 'smirk', armL: [-.5, -.1] }); mark.visible = T > wt(24, 16); const mw = new THREE.Vector3(); mark.getWorldPosition(mw); grab('butler', [['R', mw.clone().add(new THREE.Vector3(.04, .16, 0))]]); const o = holdR('butler', 'syr', 0); o.rotation.set(0, 0, PI / 2 - .2); A.nephew({ x: IN.x + .05, y: 0, z: 1.15, yaw: -PI / 2 - .3, t: T, expr: 'shock' }); A.maid({ x: IN.x - .35, y: 0, z: .2, yaw: -PI / 2 + .3, t: T, expr: 'scared' }); C([-2.0, 1.75, -2.8], [.35, 1.05, -1.35], [-1.9, 1.72, -2.7], [.35, 1.05, -1.35], k, 58); }, { ...W, touch: [['butler', 'hale']] });   // his glove on her arm

  // ===== 25 "Thirty years, and she left me nothing." the butler alone in the hall by the clock =====
  S(25, 26, 0, { w: 7 }, 'hall', 'night', ({ k, T }) => { hl.setTime(3 * 3600, T); A.butler({ x: CK.x - .75, y: 0, z: CK.z + .9, yaw: -.28, t: T, expr: k < .5 ? 'sad' : 'angry' }); C([-.2, 1.45, 2.8], [CK.x - .6, 1.3, CK.z + .5], [-.1, 1.42, 2.4], [CK.x - .6, 1.32, CK.z + .5], k, 44); }, W);
  // "So I took everything." at her dresser, her pearls slide into his pocket
  S(25, 26, { w: 7 }, 1, 'bed', 'night', ({ k, T }) => { br.setDoor(1); A.butler({ x: -1.9, y: 0, z: .6, yaw: .6, t: T, expr: 'grin', armR: [lerp(-1.4, -.4, ease(k * 1.2)), .2] }); holdR('butler', 'prl', -.02); C([-.85, 1.45, 2.75], [-1.9, 1.05, .55], [-1.0, 1.42, 2.45], [-1.9, 1.1, .55], k, 50); }, W);

  // ===== 26 "I'm her butler. And yes... it's always the butler." he turns to us in the hall and smiles; the picture fades =====
  S(26, 999, 0, 1, 'hall', 'night', ({ k, T }) => { hl.setTime(3 * 3600 + 30, T); A.butler({ x: 0, y: 0, z: -.4, yaw: lerp(-.6, 0, ease(k * 3)), t: T, expr: k < .45 ? 'smirk' : 'grin' }); C([.05, 1.5, 2.6], [0, 1.3, -.4], [0, 1.45, 1.3], [0, 1.4, -.4], k, 42); }, W);

  return K.finish();
}
