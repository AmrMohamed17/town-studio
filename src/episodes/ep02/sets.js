// Episode 2 "Sorry Shrinks" sets. Scale: 1 unit ~ 1 m, 1 inch = 0.0254.
import * as THREE from 'three';
import { makeTown, B, ctex, textPlane, glow, rng, room, windowLight, floorPatch, woodFloor, noise } from '../../engine/world.js';
import { mat } from '../../engine/blocky.js';
import { storefront, bankFacade, vaultDoor, ruler, coin, cake, sandwich, purse, detailPatch, INCH } from '../../engine/props.js';

export function buildSets() {
  // ---------- town ----------
  const town = makeTown({
    rule: [['TOWN RULE', 'bold 54px Georgia, serif', '#ffe9b0'], ['EVERY SORRY', 'bold 44px Georgia, serif'], ['COSTS ONE INCH', 'bold 44px Georgia, serif']],
    welcome: [['WELCOME TO', 'bold 40px Georgia, serif', '#d9efe0'], ['TALLWOOD', 'bold 66px Georgia, serif']],
  });
  town.mayorShadow.visible = false; town.mayorShadow.position.y = -50;
  const ts = town.scene;
  // bank on the plaza, facing the main street (-x), shops opposite
  bankFacade(ts, { x: 15, z: -66, rot: -Math.PI / 2 });
  storefront(ts, { name: 'UMBRELLAS', x: -15, z: -61, rot: Math.PI / 2, awning: '#3f6fa8', sign: '#1d2a55' });
  storefront(ts, { name: 'BIG & TALL', x: -15, z: -71, rot: Math.PI / 2, awning: '#2f8a5a', sign: '#22362a' });
  // shops along main street in front of the first houses (readable text near the hook)
  storefront(ts, { name: 'TINY TOYS', x: -6.6, z: 2.5, rot: Math.PI / 2, w: 5.4, h: 4.2, d: 3, awning: '#e8843a', sign: '#5a2a14' });
  storefront(ts, { name: 'SHOES', x: 6.6, z: -3.5, rot: -Math.PI / 2, w: 5.4, h: 4.2, d: 3, awning: '#c8302a' });
  storefront(ts, { name: 'STEP STOOLS', x: 6.6, z: 6.5, rot: -Math.PI / 2, w: 5.4, h: 4.2, d: 3, awning: '#8a5a9a', sign: '#2a1a3a' });
  // parade bunting across main street near z=-20
  const bunting = new THREE.Group(); ts.add(bunting);
  for (const z of [-14, -22, -30]) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(new THREE.Vector3(-5.6 + u * 11.2, 5.2 - Math.sin(u * Math.PI) * .9, z)); }
    const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .015, 4), mat('#f6f1e6')); bunting.add(line);
    for (let i = 1; i < 20; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.22, .45, 3), mat(['#ff4d6d', '#ffd23a', '#3fb8ff', '#7ae06a'][i % 4], { side: THREE.DoubleSide })); f.position.copy(pts[i]).add(new THREE.Vector3(0, -.25, 0)); f.rotation.x = Math.PI; bunting.add(f); } }
  for (const s of [-1, 1]) for (const z of [-14, -22, -30]) B(ts, .12, 5.4, .12, '#f6f1e6', s * 5.6, 2.7, z);
  bunting.visible = false;
  // macro ground details on the sidewalk / street where tiny characters stand
  detailPatch(ts, { x: -4.6, z: -6, y: .052, size: 2.2, base: '#bdb7aa', seed: 4 });
  detailPatch(ts, { x: 4.6, z: -10, y: .052, size: 2.2, base: '#bdb7aa', seed: 6 });
  detailPatch(ts, { x: 1.5, z: -20, size: 2.4, y: .012, base: '#8b8a88', seed: 8 });
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(.35, 24), new THREE.MeshStandardMaterial({ color: '#6a7a8a', roughness: .04, metalness: .6, transparent: true, opacity: .7 })); puddle.rotation.x = -Math.PI / 2; puddle.position.set(4.3, .056, -9.6); ts.add(puddle);
  // burglar door: a house door with a gap under it (house at x=11.2,z=-7 faces -x) -> standalone door frame near the sidewalk
  const bdoor = new THREE.Group(); bdoor.position.set(-8.2, 0, -12); bdoor.rotation.y = Math.PI / 2; ts.add(bdoor);
  B(bdoor, 1.6, 2.6, .5, '#e9e2d2', 0, 1.3, -.3); B(bdoor, 1.0, 2.1, .08, '#7a3a2a', 0, 1.3, .0); B(bdoor, .07, .07, .06, '#e8c65a', .36, 1.25, .06); B(bdoor, 1.3, .12, .9, '#cfc6b4', 0, .06, .2); B(bdoor, 1.6, .14, .5, '#e9e2d2', 0, 2.45, -.3);
  textPlane(bdoor, [['No. 7', 'bold 60px Georgia, serif']], { w: .32, h: .16, bg: '#f6f1e6', fg: '#222', border: null, px: 256 }, 0, 1.8, .05);
  const townRuler = ruler(ts, 6, { x: -4.25, z: -6.15, rot: .6 }); townRuler.position.y = .052;
  const townCoin = coin(ts, -4.5, .052, -5.75);
  detailPatch(ts, { x: -7.75, z: -12, y: .121, size: .9, base: '#cfc6b4', seed: 7 });

  // ---------- bank lobby ----------
  const lobby = room(14, 5, 12, ctex(512, 512, noise('#d9d2c6', .05, 3000, 31, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? 'rgba(40,40,52,.55)' : 'rgba(255,255,255,.18)'; g.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); } }), [3, 3]), '#e9e0cc', '#efe9dc');
  lobby.add(new THREE.HemisphereLight('#fff4e0', '#8a7a66', 2.1)); { const d = new THREE.DirectionalLight('#ffe9c0', 1.8); d.position.set(3, 8, 6); lobby.add(d); }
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

  // ---------- vault interior ----------
  const vault = room(6, 3.2, 6, ctex(256, 256, noise('#6a727c', .06, 2000, 41)), '#7f8892', '#5a626c');
  vault.add(new THREE.HemisphereLight('#c8dcec', '#3a4048', 1.5));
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
  const beam = new THREE.Mesh(new THREE.ConeGeometry(.06, 2.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff1c8', transparent: true, opacity: .045, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.set(khIn.x, khIn.y - .35, khIn.z - 1.25); beam.rotation.x = -Math.PI / 2 - .28; vault.add(beam);
  glow(vault, '#fff1c8', .035, khIn.x, khIn.y + .006, khIn.z - .02, .7);
  const redLamp = new THREE.PointLight('#ff3a2a', 4, 7, 1.4); redLamp.position.set(-2.4, 2.8, -2.4); vault.add(redLamp); const redGlow = glow(vault, '#ff3a2a', .5, -2.4, 2.9, -2.6, .9); B(vault, .2, .12, .12, mat('#ff5a4a', { emissive: '#ff2a1a', emissiveIntensity: 2 }), -2.4, 2.9, -2.85);
  const vaultFill = new THREE.PointLight('#9fc8ff', 3, 8, 1.2); vaultFill.position.set(-1.6, 2.7, 2.2); vault.add(vaultFill);
  detailPatch(vault, { x: .4, z: 1.6, size: 2.4, y: .003, base: '#5a626c', seed: 12 });
  const vaultKey = new THREE.PointLight('#fff1d8', 0, 3, 1.4); vault.add(vaultKey);

  // ---------- keyhole tunnel (macro set, ~1 inch keyhole, 4 inches deep along -z) ----------
  const lock = new THREE.Scene(); lock.background = new THREE.Color('#0a0806');
  const brass = new THREE.MeshStandardMaterial({ color: '#d9b65a', metalness: .3, roughness: .45, side: THREE.BackSide, map: ctex(256, 256, noise('#c9a64a', .12, 3000, 51)) });
  const tun = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .12, 28, 1, true), brass); tun.rotation.x = Math.PI / 2; tun.position.set(0, .016, -.06); lock.add(tun);
  B(lock, .03, .002, .12, mat('#a8883a', { metalness: .8, roughness: .45 }), 0, .001, -.06, { cast: false });
  for (let i = 0; i < 5; i++) { const pin = new THREE.Mesh(new THREE.CylinderGeometry(.0022, .0022, .012, 10), mat('#d9c07a', { metalness: .9, roughness: .3 })); pin.position.set(0, .027, -.02 - i * .018); lock.add(pin); }
  lock.add(new THREE.HemisphereLight('#ffe6b0', '#3a2a10', 1.1));
  const lockEnd = new THREE.PointLight('#fff1d0', .03, .2, 1.2); lockEnd.position.set(0, .016, -.115); lock.add(lockEnd);
  const lockStart = new THREE.PointLight('#ffd9a0', .008, .15, 1.2); lockStart.position.set(0, .02, .01); lock.add(lockStart);
  const lockCam = new THREE.PointLight('#ffe9c8', .003, .08, 1.2); lock.add(lockCam);
  const endDisc = new THREE.Mesh(new THREE.CircleGeometry(.016, 24), new THREE.MeshBasicMaterial({ color: '#fff4dc', toneMapped: false })); endDisc.position.set(0, .016, -.12); lock.add(endDisc);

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

  // ---------- home (kitchen + front door) ----------
  const home = room(9, 3.8, 9, woodFloor('#b98a5a', [2, 2]), '#f0dfb8');
  home.add(new THREE.HemisphereLight('#fff2dc', '#8a7a66', 1.5)); { const d = new THREE.DirectionalLight('#ffe2b0', 2.0); d.position.set(-3, 6, 6); home.add(d); }
  B(home, 8.6, 1.1, 1.0, '#7fa6a0', 0, .55, -3.9); B(home, 8.7, .1, 1.1, '#efe9dc', 0, 1.15, -3.9); B(home, 8.6, 1.0, .5, '#7fa6a0', 0, 3.2, -4.15);
  windowLight(home, 0, 2.2, -4.38, 0, 2.4, 1.3, '#fff1c8');
  B(home, 2.4, .1, 1.4, '#b98a5a', 1.8, 1.0, 1.2); for (const [dx, dz] of [[-1, -.5], [1, -.5], [-1, .5], [1, .5]]) B(home, .1, 1.0, .1, '#8a6a44', 1.8 + dx, .5, 1.2 + dz);
  const homeCake = cake(home, 1.5, 1.05, 1.2, { candles: 8 });
  const homeSandwich = sandwich(home, 2.4, 1.05, 1.0, 1);
  { const plate = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .01, 20), mat('#f6f1e6')); plate.position.set(2.4, 1.055, 1.0); home.add(plate); }
  // front door on the left wall
  B(home, .1, 2.3, 1.1, '#7a3a2a', -4.42, 1.15, 1.0); B(home, .08, .08, .08, '#e8c65a', -4.36, 1.1, .6); B(home, .14, 2.5, 1.3, '#efe9dc', -4.46, 1.25, 1.0);
  textPlane(home, [['HAPPY BIRTHDAY!', 'bold 56px Arial', '#c8302a']], { w: 2.4, h: .4, bg: '#fff6d8', fg: '#c8302a', border: '#ffd23a', px: 1024 }, 0, 2.95, -3.88);
  detailPatch(home, { x: 1.8, z: 1.2, size: 1.6, y: 1.052, base: '#b98a5a', kind: 'wood', seed: 21 });
  detailPatch(home, { x: -3.6, z: 1.0, size: 1.8, y: .003, base: '#b98a5a', kind: 'wood', seed: 22 });
  const homeKey = new THREE.PointLight('#ffe2b8', 0, 4, 1.4); home.add(homeKey);

  // ---------- purse interior (macro) ----------
  const purseS = new THREE.Scene(); purseS.background = new THREE.Color('#2a0e18');
  const P = purse(purseS, { x: 0, y: 0, z: 0, color: '#c8486a', s: 1 });
  purseS.add(new THREE.HemisphereLight('#ffe0e8', '#5a2030', 1.2)); { const d = new THREE.DirectionalLight('#fff0e0', 1.6); d.position.set(.3, 1.2, .5); purseS.add(d); }
  B(purseS, .1, .02, .05, '#8a2a44', -.08, .035, -.02); { const lip = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .05, 12), mat('#d9b23c', { metalness: .8 })); lip.rotation.z = Math.PI / 2; lip.position.set(.1, .035, .03); purseS.add(lip); }
  coin(purseS, .05, .025, -.035, INCH);

  const sets = { town, ts, bunting, puddle, bdoor, townRuler, townCoin, lobby, vd, lobbyKey, vault, khIn, beam, redLamp, redGlow, vaultKey, lock, lockEnd, lockCam, school, home, homeCake, homeSandwich, homeKey, purseS, P };
  return sets;
}
