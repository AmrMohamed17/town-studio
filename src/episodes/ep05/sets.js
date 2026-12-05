// Episode 5 "The Clock": the death clock in the square (a stone column with a countdown display on top, a back door with
// turning gears inside, ice for the winter of 1979, moss and rust for eleven years later), Grandpa's bedroom (bed, window,
// the red tin where he hides the key) and the full hospital ward. Everything is plain boxes, like episode 1.
import * as THREE from 'three';
import { mat } from '../../engine/blocky.js';
import { B, ctex, room, woodFloor, windowLight, floorPatch, glow, textPlane } from '../../engine/world.js';

// ---------- the countdown text: hh:mm:ss, cached per string ----------
const DT = {};
export const hms = (s) => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return [h, m, x].map(v => String(v).padStart(2, '0')).join(':'); };
function dispTex(txt, col) {
  const k = txt + col; if (DT[k]) return DT[k];
  return (DT[k] = ctex(512, 160, (g) => {
    g.fillStyle = '#120d0c'; g.fillRect(0, 0, 512, 160);
    g.font = 'bold 100px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(255,90,60,.10)'; g.fillText('88:88:88', 256, 86);   // unlit segments
    g.fillStyle = col; g.fillText(txt, 256, 86);
  }));
}

// ---------- the clock: base at (x, 0, z), display facing +z (down Main Street), back door facing -z ----------
export const CLOCK = { x: 0, z: -63, top: 6.2 };
export function makeClock(scene) {
  const g = new THREE.Group(); g.position.set(CLOCK.x, 0, CLOCK.z); scene.add(g);
  const stone = ctex(256, 256, (gg) => { gg.fillStyle = '#d9d0bd'; gg.fillRect(0, 0, 256, 256); gg.strokeStyle = 'rgba(0,0,0,.14)'; gg.lineWidth = 3; for (let y = 0; y <= 256; y += 32) { gg.beginPath(); gg.moveTo(0, y); gg.lineTo(256, y); gg.stroke(); for (let x = (y / 32 % 2) * 32; x < 256; x += 64) { gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x, y + 32); gg.stroke(); } } }, [1, 3]);
  const sm = new THREE.MeshStandardMaterial({ color: '#ffffff', map: stone, roughness: .9 });
  // steps and plinth
  B(g, 3.4, .25, 3.4, '#bfb6a4', 0, .125, 0); B(g, 2.8, .25, 2.8, '#cfc6b4', 0, .375, 0);
  // the column, hollow at the bottom of its back: two side walls, a front wall, the back wall above the door, a dark cavity
  const CW = 1.6, y0 = .5, DH = 1.7;
  B(g, CW, 5.0 - DH, CW, sm, 0, y0 + DH + (5.0 - DH) / 2, 0);   // upper column
  B(g, .22, DH, CW, sm, -CW / 2 + .11, y0 + DH / 2, 0); B(g, .22, DH, CW, sm, CW / 2 - .11, y0 + DH / 2, 0); B(g, CW, DH, .22, sm, 0, y0 + DH / 2, CW / 2 - .11);
  B(g, CW - .44, .05, CW - .3, '#2a2420', 0, y0 + .02, -.1, { cast: false });
  B(g, CW - .46, DH - .06, .04, '#1c1714', 0, y0 + DH / 2, CW / 2 - .24, { cast: false });   // the dark inside of the front wall
  // gears inside the cavity (axes along z, so they face the open back): the big wheel and two small ones
  const gearMat = mat('#b8913f', { metalness: .25, roughness: .5 }), gearDark = mat('#7a5e2a', { metalness: .25, roughness: .55 });
  const gear = (r, teeth, x, y, z, m) => { const p = new THREE.Group(); p.position.set(x, y, z); g.add(p);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .08, 28), m); d.rotation.x = Math.PI / 2; d.castShadow = true; p.add(d);
    for (let i = 0; i < teeth; i++) { const a = i / teeth * Math.PI * 2; const t = new THREE.Mesh(new THREE.BoxGeometry(.07, .09, .08), m); t.position.set(Math.cos(a) * (r + .035), Math.sin(a) * (r + .035), 0); t.rotation.z = a; p.add(t); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * .22, r * .22, .14, 14), mat('#5a4a3a', { metalness: .5 })); hub.rotation.x = Math.PI / 2; p.add(hub);
    for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(r * 1.6, .05, .06), m); sp.rotation.z = i * Math.PI / 4; p.add(sp); }
    return p; };
  const big = gear(.42, 22, -.05, y0 + .95, .12, gearMat), g2 = gear(.2, 11, .42, y0 + 1.42, .02, gearDark), g3 = gear(.16, 9, .38, y0 + .38, .02, gearDark);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, DH + 3.3, 8), mat('#6a5a4a', { metalness: .5 })); shaft.position.set(.42, y0 + 1.42 + (DH + 3.3) / 2 - .2, -.05); g.add(shaft);
  // the back door, hinged on its left edge (seen from behind): closed = flush with the back
  const door = new THREE.Group(); door.position.set(CW / 2 - .02, y0, -CW / 2 + .02); g.add(door);
  B(door, CW - .04, DH, .08, '#6b4a30', -(CW - .04) / 2, DH / 2, -.04); B(door, .1, .1, .06, '#e8c65a', -(CW - .04) + .18, DH / 2, -.1);
  B(door, CW - .2, .1, .02, '#4a3020', -(CW - .04) / 2, DH * .3, -.09); B(door, CW - .2, .1, .02, '#4a3020', -(CW - .04) / 2, DH * .75, -.09);
  // the head: a wider box with the display on the front and a smaller one on the back, a cornice, a small roof
  const HY = y0 + 5.0;
  B(g, 2.5, 1.3, 1.9, sm, 0, HY + .65, 0); B(g, 2.8, .22, 2.2, '#cfc6b4', 0, HY + 1.4, 0); B(g, 2.7, .2, 2.1, '#cfc6b4', 0, HY - .05, 0);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.1, 4), mat('#4e5a66', { roughness: .8 })); roof.position.y = HY + 2.05; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  B(g, 2.3, .9, .06, '#2a2420', 0, HY + .65, .96, { cast: false });
  const dm = new THREE.MeshBasicMaterial({ map: dispTex('00:00:00', '#ff5a3c'), toneMapped: false });
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(2.16, .675), dm); disp.position.set(0, HY + .65, 1.0); g.add(disp);
  const disp2 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .5), dm); disp2.position.set(0, HY + .65, -.96); disp2.rotation.y = Math.PI; g.add(disp2);
  const halo = glow(g, '#ff5a3c', 2.6, 0, HY + .65, 1.15, .22);
  textPlane(g, [['NEXT', 'bold 80px Georgia, serif']], { w: 1.2, h: .34, bg: '#cfc6b4', fg: '#4a2a22', border: null, px: 512 }, 0, HY + 1.12, .962);
  // ice (winter 1979): a snow cap on the cornice and the roof, icicles, frost on the display
  const ice = new THREE.Group(); g.add(ice);
  B(ice, 2.9, .14, 2.3, '#f7fbff', 0, HY + 1.56, 0, { r: .05 }); B(ice, 2.8, .1, 2.2, '#f7fbff', 0, HY + .1, 0, { r: .04 }); B(ice, 3.5, .12, 3.5, '#f7fbff', 0, .31, 0, { r: .05 });
  for (let i = 0; i < 14; i++) { const ic = new THREE.Mesh(new THREE.ConeGeometry(.04 + (i % 3) * .012, .22 + (i * 37 % 5) * .07, 6), new THREE.MeshStandardMaterial({ color: '#dff2ff', roughness: .1, transparent: true, opacity: .85 })); ic.rotation.x = Math.PI; const side = i < 7; ic.position.set(side ? -1.3 + i * .43 : 1.0, HY - .3, side ? 1.06 : -.95 + (i - 7) * .3); ice.add(ic); }
  const frost = new THREE.Mesh(new THREE.PlaneGeometry(2.16, .675), new THREE.MeshBasicMaterial({ color: '#dceeff', transparent: true, opacity: .35, depthWrite: false })); frost.position.set(0, HY + .65, 1.012); ice.add(frost);
  // age (eleven years later): moss on the steps and the cornice, ivy up the column, rust streaks, a crack in the display glass
  const age = new THREE.Group(); g.add(age);
  B(age, 2.9, .06, 2.3, '#5a8a3a', 0, HY + 1.52, 0, { cast: false }); B(age, 2.85, .06, 2.85, '#5a7a3a', 0, .52, 0, { cast: false });
  for (const x of [-.8, .3, .9]) B(age, .08, .5, .02, '#8a4a2a', x, HY + .1, 1.0, { cast: false });
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(2.16, .675), new THREE.MeshBasicMaterial({ map: ctex(512, 160, (gg) => { gg.strokeStyle = 'rgba(230,240,255,.8)'; gg.lineWidth = 3; gg.beginPath(); gg.moveTo(360, 0); gg.lineTo(330, 50); gg.lineTo(380, 90); gg.lineTo(340, 160); gg.moveTo(330, 50); gg.lineTo(280, 70); gg.stroke(); }), transparent: true, depthWrite: false, toneMapped: false })); crack.position.set(0, HY + .65, 1.014); age.add(crack);
  // the wrench, jammed between the big wheel's teeth (shown from the climax on)
  const wrench = new THREE.Group(); g.add(wrench);
  B(wrench, .05, .5, .03, mat('#9aa4ae', { metalness: .8, roughness: .3 }), 0, 0, 0); B(wrench, .14, .1, .03, mat('#9aa4ae', { metalness: .8, roughness: .3 }), 0, .27, 0); B(wrench, .05, .07, .03, mat('#9aa4ae', { metalness: .8, roughness: .3 }), -.045, .34, 0);
  B(wrench, .05, .07, .03, mat('#9aa4ae', { metalness: .8, roughness: .3 }), .045, .34, 0);
  const spark = glow(g, '#ffd27a', .9, .2, y0 + 1.3, -.2, 0);
  const st = { door: 0 };
  return { group: g, door, big, g2, g3, disp, halo, ice, age, wrench, spark, HY, y0, CW, DH,
    // the display: seconds left (number) or a string; col red, or white for a fresh number
    show(v, col = '#ff5a3c') { const t = dispTex(typeof v === 'number' ? hms(v) : v, col); if (dm.map !== t) { dm.map = t; dm.needsUpdate = true; } halo.material.color.set(col); },
    setDoor(k) { st.door = k; door.rotation.y = -k * 1.9; },
    // gears turn with time unless stopped (stopAt: time they jam)
    turn(T, jam = Infinity, shake = 0) { const t = Math.min(T, jam); big.rotation.z = t * .6 + (T > jam ? Math.sin(T * 60) * .01 * shake : 0); g2.rotation.z = -t * .6 * 2.1; g3.rotation.z = -t * .6 * 2.6; },
    // the jammed wrench: k 0..1 = held near the wheel (0) -> pushed in between two teeth (1); world points for the hand
    setWrench(on, k = 1) { wrench.visible = on; wrench.position.set(-.05 + .26, y0 + .95 + .36 - (1 - k) * .0, .12 - .45 * (1 - k) - .03); wrench.rotation.set(0, 0, .55); },
    wrenchGrip(v) { wrench.updateMatrixWorld(true); return wrench.localToWorld(v.set(0, -.18, 0)); },
    reset() { ice.visible = false; age.visible = false; wrench.visible = false; spark.material.opacity = 0; this.setDoor(0); },
  };
}

// a flat white disc of snow round the square for the winter flashback
export function makeSnowSquare(scene) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(26, 40), new THREE.MeshStandardMaterial({ color: '#f4f7fb', roughness: .95 }));
  m.rotation.x = -Math.PI / 2; m.position.set(CLOCK.x, .06, CLOCK.z + 4); m.receiveShadow = true; scene.add(m);
  const mounds = new THREE.Group(); scene.add(mounds);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, R = 9 + (i % 4) * 3; const s = new THREE.Mesh(new THREE.SphereGeometry(.7 + (i % 3) * .3, 10, 6, 0, 6.3, 0, Math.PI / 2), mat('#f7fafd', { roughness: .95 })); s.position.set(CLOCK.x + Math.cos(a) * R, .05, CLOCK.z + 4 + Math.sin(a) * R); s.scale.y = .5; s.receiveShadow = true; mounds.add(s); }
  return { set(on) { m.visible = on; mounds.visible = on; } };
}

// ---------- Grandpa's bedroom: bed on the left wall (head at the back), window on the back wall, the shelf with the red tin ----------
export const GR = { bed: { x: -.6, z: -.6 }, win: { x: 1.9, y: 1.75 }, tin: { x: 2.6, y: 1.32, z: -2.05 } };
export function makeGrandpaRoom() {
  const scene = room(7, 3.2, 6, woodFloor('#a07a54', [2, 2]), '#e8d6b0', '#efe6d4');
  const hemi = new THREE.HemisphereLight('#fff2dc', '#7a6a56', 1.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe8c0', 2.2); sun.position.set(1, 5, -6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const sc = sun.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; scene.add(sun, sun.target);
  // window on the back wall, the clock far away seen through it
  const win = new THREE.Group(); win.position.set(GR.win.x, GR.win.y, -2.9); scene.add(win);
  const view = ctex(512, 384, (g) => { const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#9cc4e8'); gr.addColorStop(.7, '#e8eef2'); gr.addColorStop(1, '#bcd0a8'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
    g.fillStyle = '#c8bfae'; g.fillRect(232, 150, 48, 210); g.fillRect(212, 96, 88, 60); g.fillStyle = '#4e5a66'; g.beginPath(); g.moveTo(206, 96); g.lineTo(256, 60); g.lineTo(306, 96); g.fill(); g.fillStyle = '#ff5a3c'; g.fillRect(222, 112, 68, 26);
    for (let i = 0; i < 7; i++) { g.fillStyle = ['#d9b8a3', '#b8cbd6', '#e3c7a0', '#c9d4b0'][i % 4]; g.fillRect(i * 80 - 20, 290 - (i % 2) * 20, 70, 100); g.fillStyle = '#7a4a3a'; g.beginPath(); g.moveTo(i * 80 - 26, 290 - (i % 2) * 20); g.lineTo(i * 80 + 15, 262 - (i % 2) * 20); g.lineTo(i * 80 + 56, 290 - (i % 2) * 20); g.fill(); } });
  const vm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshBasicMaterial({ map: view, toneMapped: false })); vm.position.z = .03; win.add(vm);
  for (const [w, h, x, y] of [[1.7, .1, 0, .6], [1.7, .1, 0, -.6], [.1, 1.3, -.8, 0], [.1, 1.3, .8, 0], [.06, 1.2, 0, 0]]) B(win, w, h, .12, '#f4efe4', x, y, .06);
  B(win, 1.9, .08, .3, '#f4efe4', 0, -.66, .14);
  floorPatch(scene, GR.win.x - .3, -1.0, 1.6, 2.2, '#ffe9b8', .22);
  // the bed: head against the back wall
  const bed = new THREE.Group(); bed.position.set(GR.bed.x, 0, GR.bed.z); scene.add(bed);
  for (const [dx, dz] of [[-.6, -1.05], [.6, -1.05], [-.6, 1.05], [.6, 1.05]]) B(bed, .12, .5, .12, '#5a4028', dx, .25, dz);
  B(bed, 1.4, .14, 2.3, '#6a4a30', 0, .5, 0); B(bed, 1.32, .22, 2.2, '#f2f0ea', 0, .68, 0, { r: .06 }); B(bed, 1.15, .14, .45, '#ffffff', 0, .84, -.82, { r: .07 });
  const blanket = B(bed, 1.38, .12, 1.45, '#8a3a3a', 0, .82, .4, { r: .05 }); B(bed, 1.4, 1.2, .12, '#6a4a30', 0, .9, -1.2); B(bed, 1.4, .7, .1, '#6a4a30', 0, .62, 1.18);
  // nightstand with a lamp and pill bottles; a chair by the bed; the shelf with the red tin and a framed photo
  B(scene, .55, .6, .5, '#7a5634', -1.85, .3, -2.4); B(scene, .14, .3, .14, '#e8e0cc', -1.8, .75, -2.45, { r: .04 }); for (const dx of [-2.0, -1.92]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .1, 8), mat('#e8843a')); p.position.set(dx, .65, -2.3); scene.add(p); }
  glow(scene, '#ffd08a', 1.0, -1.8, 1.0, -2.45, .25);
  const chair = new THREE.Group(); chair.position.set(-1.95, 0, -.1); chair.rotation.y = Math.PI / 2; scene.add(chair); B(chair, .5, .06, .5, '#8a6a44', 0, .48, 0); B(chair, .5, .6, .06, '#8a6a44', 0, .8, -.22); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) B(chair, .05, .48, .05, '#6a4a30', a, .24, b);
  B(scene, .4, 1.25, 1.6, '#7a5634', 3.28, .62, -1.6); B(scene, .45, .05, 1.65, '#8a6644', 3.26, 1.27, -1.6);
  const tin = new THREE.Group(); tin.position.set(GR.tin.x + .45, GR.tin.y, GR.tin.z + .3); scene.add(tin);
  const tb = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .14, 18), mat('#c8302a', { roughness: .4, metalness: .3 })); tb.position.y = .07; tb.castShadow = true; tin.add(tb);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.115, .115, .03, 18), mat('#e8c65a', { roughness: .3, metalness: .5 })); lid.position.y = .155; tin.add(lid);
  textPlane(scene, [['1979', 'bold 60px Georgia, serif', '#4a3a2a']], { w: .3, h: .36, bg: '#f2e8d0', fg: '#4a3a2a', border: '#8a6a44', px: 128 }, 3.06, 1.47, -1.1, [0, -Math.PI / 2, 0]);
  textPlane(scene, [['50 YEARS', 'bold 40px Georgia, serif', '#ffe9b0'], ['CLOCK KEEPER', 'bold 30px Georgia, serif']], { w: .8, h: .5, bg: '#4a3a2a', fg: '#f6ecd2', border: '#c8a060', px: 256 }, 3.47, 2.1, -1.6, [0, -Math.PI / 2, 0]);
  B(scene, 2.2, .02, 1.5, '#4f7a8a', .6, .015, .4, { cast: false });
  const key = new THREE.Group(); scene.add(key); B(key, .03, .16, .02, mat('#e8c65a', { metalness: .8, roughness: .3 }), 0, 0, 0); const kr = new THREE.Mesh(new THREE.TorusGeometry(.04, .012, 8, 16), mat('#e8c65a', { metalness: .8, roughness: .3 })); kr.position.y = .1; key.add(kr); B(key, .06, .03, .02, mat('#e8c65a', { metalness: .8, roughness: .3 }), .03, -.06, 0);
  const light = (mode) => { hemi.intensity = mode === 'dusk' ? .8 : 1.5; sun.intensity = mode === 'dusk' ? 1.0 : 2.2; sun.color.set(mode === 'dusk' ? '#ffb08a' : '#ffe8c0'); };
  return { scene, bed, blanket, tin, lid, key, light, exp: 1, env: .5 };
}

// ---------- the hospital ward: two rows of beds, every one taken, a FULL sign ----------
export const WARD = { beds: [[-2.6, -2.2], [-2.6, 0], [-2.6, 2.2], [2.6, -2.2], [2.6, 0], [2.6, 2.2]] };
export function makeWard() {
  const scene = room(8.5, 3.2, 8, ctex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#dfe6e2' : '#cfd8d4'; g.fillRect(i * 64, j * 64, 64, 64); } }, [4, 4]), '#cfe6dc', '#f2f4f2');
  scene.add(new THREE.HemisphereLight('#f4fbff', '#8a9a96', 1.7)); const d = new THREE.DirectionalLight('#ffffff', 1.6); d.position.set(0, 6, 3); scene.add(d);
  for (const [x, z] of WARD.beds) { const s = Math.sign(x); const bed = new THREE.Group(); bed.position.set(x, 0, z); scene.add(bed);
    B(bed, 2.1, .1, 1.1, '#c8ccd0', 0, .55, 0, { m: { metalness: .4 } }); B(bed, 2.0, .2, 1.0, '#ffffff', 0, .7, 0, { r: .05 }); B(bed, .5, .14, .7, '#ffffff', s * .72, .85, 0, { r: .06 });
    B(bed, 1.2, .1, 1.04, '#8fb8d8', -s * .3, .82, 0, { r: .04 }); B(bed, .08, .9, 1.1, '#aab0b6', s * 1.06, .9, 0, { m: { metalness: .4 } });
    for (const [dx, dz] of [[-.95, -.5], [.95, -.5], [-.95, .5], [.95, .5]]) B(bed, .06, .5, .06, '#9aa0a6', dx, .27, dz);
    B(bed, .06, 1.6, .06, '#b8bec4', s * .9, .8, .7); B(bed, .22, .3, .06, '#e0f0ff', s * .9, 1.55, .7, { r: .03, cast: false }); }
  textPlane(scene, [['WARD 3', 'bold 64px Arial', '#ffffff'], ['FULL', 'bold 96px Arial', '#ffd23a']], { w: 1.4, h: .9, bg: '#3a6a8a', fg: '#fff', border: '#ffffff', px: 256 }, 0, 2.3, -3.88);
  for (const x of [-2.6, 2.6]) windowLight(scene, x, 2.0, -3.88, 0, 1.6, 1.0, '#eaf4ff');
  return { scene, exp: 1, env: .5 };
}
