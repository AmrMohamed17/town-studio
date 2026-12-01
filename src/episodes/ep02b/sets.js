// Episode 2 (rebuilt) interior sets: bank lobby with the vault door, vault interior, school hallway.
// Geometry from the first ep02 build, lit brightly in the episode 1 style; a cartoon-sized keyhole for the tiny hero.
import * as THREE from 'three';
import { B, ctex, textPlane, glow, room, windowLight, floorPatch, noise } from '../../engine/world.js';
import { mat } from '../../engine/blocky.js';
import { vaultDoor, detailPatch } from '../../engine/props.js';

export function makeLobby() {
  // ---------- bank lobby ----------
  const lobby = room(14, 5, 12, ctex(512, 512, noise('#d9d2c6', .05, 3000, 31, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? 'rgba(40,40,52,.55)' : 'rgba(255,255,255,.18)'; g.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); } }), [3, 3]), '#e9e0cc', '#efe9dc');
  lobby.add(new THREE.HemisphereLight('#fff4e0', '#8a7a66', 2.4)); { const d = new THREE.DirectionalLight('#ffe9c0', 1.8); d.position.set(3, 8, 6); lobby.add(d); }
  const vd = vaultDoor(lobby, { x: 0, y: 1.6, z: -5.72, r: 1.45 });
  for (const s of [-1, 1]) { B(lobby, 3.4, 1.2, .8, '#7a5433', s * 4.6, .6, -2.2); B(lobby, 3.5, .08, .9, '#efe9dc', s * 4.6, 1.24, -2.2); B(lobby, 3.4, 1.2, .05, mat('#cfe4f0', { transparent: true, opacity: .25, roughness: .1 }), s * 4.6, 1.9, -2.55);
    textPlane(lobby, [['TELLER', 'bold 60px Georgia, serif']], { w: 1.0, h: .3, bg: '#3a4a5a', fg: '#ffe9b0', border: '#c9a64a', px: 256 }, s * 4.6, 2.75, -2.5); }
  for (const x of [-2.2, 2.2]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(.05, .12, 1.0, 12), mat('#c9a64a', { metalness: .8, roughness: .3 })); post.position.set(x, .5, -3.2); lobby.add(post); }
  { const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-2.2, .95, -3.2), new THREE.Vector3(0, .62, -3.2), new THREE.Vector3(2.2, .95, -3.2)]); lobby.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, .03, 6), mat('#8a1a2a'))); }
  textPlane(lobby, [['PLEASE DO NOT', 'bold 40px Arial'], ['SAY SORRY', 'bold 56px Arial', '#c8302a'], ['IN THE BANK', 'bold 40px Arial']], { w: 1.3, h: 1.0, bg: '#fbf8ee', fg: '#222', border: '#c8302a', px: 512 }, -3.6, 2.6, -5.94);
  for (const x of [-6.2, 6.2]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(.3, .24, .6, 14), mat('#5a6a7a')); pot.position.set(x, .3, -5.2); lobby.add(pot); for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.12, .9, 5), mat('#4f9a4a')); l.position.set(x + Math.cos(i) * .12, 1.0, -5.2 + Math.sin(i) * .12); l.rotation.set(Math.cos(i) * .4, 0, Math.sin(i) * .4); lobby.add(l); } }
  windowLight(lobby, -6.98, 2.8, 1.5, Math.PI / 2, 2.4, 2.6, '#fff1c8'); windowLight(lobby, 6.98, 2.8, 1.5, -Math.PI / 2, 2.4, 2.6, '#fff1c8');
  floorPatch(lobby, -4.8, 1.6, 3, 3, '#ffe2a0', .2, .2);
  detailPatch(lobby, { x: .9, z: -5.0, size: 2.0, y: .004, base: '#d9d2c6', kind: 'marble', seed: 9 });
  const lobbyKey = new THREE.PointLight('#fff1d8', 0, 6, 1.4); lobby.add(lobbyKey);

  // cartoon keyhole: a big brass plate low on the vault door, with a step for the tiny hero
  const kp = new THREE.Group(); kp.position.set(.85, .34, -5.43); lobby.add(kp);
  B(kp, .42, .5, .04, mat('#d9b65a', { roughness: .35, metalness: .3 }), 0, 0, 0, { cast: false });
  const kh = new THREE.Shape(); kh.absarc(0, .07, .085, 0, Math.PI * 2); const sl = new THREE.Shape(); sl.moveTo(-.05, .04); sl.lineTo(.05, .04); sl.lineTo(.085, -.17); sl.lineTo(-.085, -.17); sl.closePath();
  const khm = new THREE.MeshBasicMaterial({ color: '#0a0806' }); for (const sh of [kh, sl]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), khm); m.position.z = .021; kp.add(m); }
  B(lobby, .6, .15, .5, '#8a7a66', .85, .075, -5.2);
  const keyhole = new THREE.Vector3(.85, .25, -5.4);  // where the tiny hero enters (bottom of the slot)
  return { scene: lobby, vd, lobbyKey, keyhole };
}
export function makeVault() {
  // ---------- vault interior ----------
  const vault = room(6, 3.2, 6, ctex(256, 256, noise('#6a727c', .06, 2000, 41)), '#7f8892', '#5a626c');
  vault.add(new THREE.HemisphereLight('#e8f0ff', '#5a6068', 2.2)); { const d = new THREE.DirectionalLight('#fff0d8', 1.6); d.position.set(2, 5, 4); vault.add(d); }
  const boxTex = ctex(512, 512, (g, w, h) => { g.fillStyle = '#8a929c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = '#a7afb8'; g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); g.fillStyle = '#c9a64a'; g.fillRect(i * 64 + 26, j * 64 + 28, 12, 8); g.fillStyle = '#2a2a2a'; g.font = 'bold 12px Arial'; g.fillText(String(100 + i + j * 8), i * 64 + 8, j * 64 + 18); } });
  for (const [x, rz] of [[-2.97, Math.PI / 2], [2.97, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshStandardMaterial({ map: boxTex, roughness: .4, metalness: .5 })); m.position.set(x, 1.5, 0); m.rotation.y = rz; vault.add(m); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshStandardMaterial({ map: boxTex, roughness: .4, metalness: .5 })); m.position.set(0, 1.5, -2.97); vault.add(m); }
  for (let i = 0; i < 18; i++) { const x = -1.6 + (i % 6) * .3, y = .07 + Math.floor(i / 6) * .1; B(vault, .26, .09, .12, mat('#f0c84a', { metalness: .35, roughness: .3 }), x + (Math.floor(i / 6) % 2) * .14, y, -2.4); }
  for (const [x, z] of [[1.9, -2.2], [2.3, -1.7], [1.6, -1.6]]) { const bag = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 10), mat('#c9b48a', { roughness: 1 })); bag.scale.y = 1.2; bag.position.set(x, .27, z); vault.add(bag); textPlane(vault, [['$', 'bold 120px Arial', '#3a5a2a']], { w: .18, h: .18, bg: '#c9b48a', fg: '#3a5a2a', border: null, px: 128 }, x, .3, z + .245); }
  // back of the vault door, with a beam of light coming through the keyhole
  const vdIn = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, .3, 40), mat('#a8b0ba', { metalness: .25, roughness: .45 })); vdIn.rotation.x = Math.PI / 2; vdIn.position.set(0, 1.6, 2.9); vault.add(vdIn);
  const khIn = new THREE.Vector3(.8, .87, 2.74);
  B(vault, .14, .2, .02, mat('#d9b65a', { metalness: .3, roughness: .4 }), khIn.x, khIn.y, khIn.z, { cast: false });
  const khDot = new THREE.Mesh(new THREE.CircleGeometry(.0085, 16), new THREE.MeshBasicMaterial({ color: '#fff6d8', toneMapped: false })); khDot.position.set(khIn.x, khIn.y + .006, khIn.z - .012); khDot.rotation.y = Math.PI; vault.add(khDot);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(.06, 2.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff1c8', transparent: true, opacity: .018, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.set(khIn.x, khIn.y - .35, khIn.z - 1.25); beam.rotation.x = -Math.PI / 2 - .28; vault.add(beam);
  glow(vault, '#fff1c8', .035, khIn.x, khIn.y + .006, khIn.z - .02, .7);
  const redLamp = new THREE.PointLight('#ff3a2a', 4, 7, 1.4); redLamp.position.set(-2.4, 2.8, -2.4); vault.add(redLamp); const redGlow = glow(vault, '#ff3a2a', .5, -2.4, 2.9, -2.6, .9); B(vault, .2, .12, .12, mat('#ff5a4a', { emissive: '#ff2a1a', emissiveIntensity: 2 }), -2.4, 2.9, -2.85);
  const vaultFill = new THREE.PointLight('#9fc8ff', 3, 8, 1.2); vaultFill.position.set(-1.6, 2.7, 2.2); vault.add(vaultFill);
  detailPatch(vault, { x: .4, z: 1.6, size: 2.4, y: .003, base: '#5a626c', seed: 12 });
  const vaultKey = new THREE.PointLight('#fff1d8', 0, 3, 1.4); vault.add(vaultKey);

  return { scene: vault, khIn, beam, redLamp, vaultKey };
}
export function makeSchool() {
  // ---------- school hallway ----------
  const school = room(7, 3.6, 22, ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#e9e4d6' : '#cdd8e4'; g.fillRect(i * 64, j * 64, 64, 64); } }, [3, 8]), '#d8e4ee', '#efe9dc');
  school.add(new THREE.HemisphereLight('#fff4e0', '#8a7a66', 1.6)); { const d = new THREE.DirectionalLight('#ffe9c0', 1.6); d.position.set(2, 7, 8); school.add(d); }
  const lockerTex = ctex(512, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#3f6fa8', '#4a7ab8'][i % 2]; g.fillRect(i * 64 + 2, 0, 60, h); g.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < 4; k++) g.fillRect(i * 64 + 18, 26 + k * 10, 28, 4); g.fillStyle = '#c9c9c9'; g.fillRect(i * 64 + 48, 120, 6, 22); } });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(20, 2.1), new THREE.MeshStandardMaterial({ map: lockerTex, roughness: .5, metalness: .2 })); m.material.map.wrapS = THREE.RepeatWrapping; m.material.map.repeat.set(5, 1); m.position.set(s * 3.48, 1.05, 0); m.rotation.y = -s * Math.PI / 2; school.add(m); }
  for (const [z, c, t] of [[-6, '#f6d36a', 'SCHOOL DANCE'], [2, '#8fd0ff', 'BE KIND'], [7, '#ff9a8a', 'GO TIGERS']]) textPlane(school, [[t, 'bold 64px Arial', '#2a2a2a']], { w: 1.4, h: .6, bg: c, fg: '#2a2a2a', border: '#fff', px: 512 }, -3.46, 2.6, z, [0, Math.PI / 2, 0]);
  textPlane(school, [['TALLWOOD MIDDLE SCHOOL', 'bold 64px Arial', '#fff']], { w: 5, h: .5, bg: '#2f4a6a', fg: '#fff', border: '#ffd23a', px: 1024 }, 0, 3.0, -10.95);
  windowLight(school, 0, 1.8, -10.97, 0, 2.6, 2.2, '#fff1c8');
  detailPatch(school, { x: 0, z: 0, size: 2.5, y: .003, base: '#dfe3e8', seed: 14 });
  for (const sx of [-1, 1]) B(school, .2, 2.05, .3, '#efe9dc', sx * 1.0, 1.025, -4); B(school, 2.2, .25, .3, '#efe9dc', 0, 2.12, -4); B(school, 7, 1.3, .3, '#d8e4ee', 0, 2.95, -4); for (const sx of [-1, 1]) B(school, 2.4, 3.6, .3, '#d8e4ee', sx * 2.3, 1.8, -4);
  textPlane(school, [['EXIT', 'bold 80px Arial', '#ff4a3a']], { w: .5, h: .2, bg: '#1a1a1a', fg: '#ff4a3a', border: null, px: 256 }, 0, 2.45, -3.84, [0, 0, 0], true);

  return { scene: school };
}
