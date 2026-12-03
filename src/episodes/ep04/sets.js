// Episode 4 "Except Me": the bell tower (clock, open belfry, bell, rope, outside stairs), the living room with the kitchen fire,
// the fire station with its truck, a café table, and a small bird. Mom's house is episode 3's house (../ep03/sets.js).
// Everything is plain boxes, like episode 1.
import * as THREE from 'three';
import { mat } from '../../engine/blocky.js';
import { B, ctex, room, woodFloor, windowLight, floorPatch, glow, textPlane } from '../../engine/world.js';

// ---------- clock faces (cached by time) ----------
const CLK = {};
export function clockTex(h, m) {
  const key = h + ':' + m; if (CLK[key]) return CLK[key];
  return (CLK[key] = ctex(256, 256, (g) => {
    g.fillStyle = '#f7f2e4'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#2b2b2b'; g.lineWidth = 12; g.stroke();
    g.lineWidth = 3; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; g.beginPath(); g.moveTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke(); }   // minute marks: 8:58 reads as two minutes to nine
    g.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(128 + Math.cos(a) * 94, 128 + Math.sin(a) * 94); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke(); }
    const hand = (ang, len, w) => { g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ang) * len, 128 - Math.cos(ang) * len); g.stroke(); };
    hand(((h % 12) + m / 60) / 12 * 6.283, 58, 14); hand(m / 60 * 6.283, 88, 9); g.fillStyle = '#2b2b2b'; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
  }));
}

// ---------- the bell tower: base at (x, 0, z), the clock faces the street (+z) ----------
// local frame: body 3.6 x 12 x 3.6, belfry floor at y 12, bell pivot at y 14.75, roof to 17.6.
// Outside stairs: 12 flights round the tower (1 m rise each), from the front-right corner at the ground to the belfry landing.
export const TOWER = { x: 0, z: -70, floor: 12, r: 2.3 };
export function makeTower(scene) {
  const g = new THREE.Group(); g.position.set(TOWER.x, 0, TOWER.z); scene.add(g);
  const stone = ctex(256, 256, (gg) => { gg.fillStyle = '#e4dccb'; gg.fillRect(0, 0, 256, 256); gg.strokeStyle = 'rgba(0,0,0,.13)'; gg.lineWidth = 3; for (let y = 0; y <= 256; y += 32) { gg.beginPath(); gg.moveTo(0, y); gg.lineTo(256, y); gg.stroke(); for (let x = (y / 32 % 2) * 32; x < 256; x += 64) { gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x, y + 32); gg.stroke(); } } }, [2, 6]);
  const sm = new THREE.MeshStandardMaterial({ color: '#ffffff', map: stone, roughness: .9 });
  B(g, 3.6, 12, 3.6, sm, 0, 6, 0); B(g, 4.1, .35, 4.1, '#cfc6b4', 0, 12.0, 0);          // body and the belfry floor slab
  B(g, 4.0, .5, 4.0, '#cfc6b4', 0, .25, 0); B(g, 1.1, 2.0, .1, '#6b4329', 0, 1.0, 1.82);   // plinth and a door
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B(g, .5, 3.0, .5, sm, sx * 1.65, 13.65, sz * 1.65);   // belfry pillars
  B(g, 4.1, .45, 4.1, '#cfc6b4', 0, 15.35, 0);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.0, 2.4, 4), mat('#4e5a66', { roughness: .8 })); roof.position.y = 16.75; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  for (const sx of [-1, 1]) B(g, .16, .16, 3.6, '#6a4a30', sx * .45, 14.9, 0);           // beam the bell hangs from
  // clock faces on the front and the side toward the street corner
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshStandardMaterial({ map: clockTex(9, 0), emissiveMap: clockTex(9, 0), emissive: '#fff4d8', emissiveIntensity: 0, roughness: .6 }));
  face.position.set(0, 10.0, 1.86); g.add(face); B(g, 2.6, 2.6, .08, '#cfc6b4', 0, 10.0, 1.79);
  const face2 = face.clone(); face2.material = face.material; face2.position.set(1.815, 10.0, 0); face2.rotation.y = Math.PI / 2; g.add(face2);
  // a floodlight at the foot of the tower (night)
  const flood = new THREE.SpotLight('#ffe2b0', 0, 30, .55, .6, 1.4); flood.position.set(0, .6, 7); flood.target.position.set(0, 10, 0); g.add(flood, flood.target);
  // the bell: a pivot under the beam; the bell swings about x
  const pivot = new THREE.Group(); pivot.position.set(0, 14.75, 0); g.add(pivot);
  const prof = []; for (let i = 0; i <= 12; i++) { const t = i / 12; prof.push(new THREE.Vector2(.28 + .62 * Math.pow(t, 1.7) + (t > .9 ? (t - .9) * 1.2 : 0), -t * 1.55)); }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshStandardMaterial({ color: '#c99a3a', metalness: .75, roughness: .32, side: THREE.DoubleSide })); bell.position.y = -.12; bell.castShadow = true; pivot.add(bell);
  B(pivot, .5, .3, .5, '#6a4a30', 0, 0, 0); const clap = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 10), mat('#5a5048', { metalness: .5 })); clap.position.y = -1.45; pivot.add(clap);
  // the rope: from a wheel on the bell's axle, over a pulley beam that sticks out over the top landing (front-right corner),
  // then straight down in front of the landing, so whoever pulls it stands on the landing facing out (we see their face)
  B(g, .14, .14, 2.2, '#6a4a30', 2.05, 15.2, 2.05, { rot: [0, Math.PI / 4, 0] });   // the pulley beam, diagonal out of the corner
  const pul = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .1, 14), mat('#5a4a3a')); pul.rotation.x = Math.PI / 2; pul.rotation.z = Math.PI / 4; pul.position.set(2.75, 15.1, 2.75); g.add(pul);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 8), mat('#c8a46a', { roughness: 1 })); g.add(rope);
  const rope2 = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 8), mat('#c8a46a', { roughness: 1 })); g.add(rope2);   // axle wheel -> pulley
  { const a = new THREE.Vector3(.45, 14.75, .45), b = new THREE.Vector3(2.75, 15.18, 2.75); rope2.scale.y = a.distanceTo(b); rope2.position.copy(a).add(b).multiplyScalar(.5); rope2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }
  const ROPE = { x: 2.82, z: 2.82, top: 15.05 };
  const setRope = (endY) => { const L = ROPE.top - endY; rope.scale.y = L; rope.position.set(ROPE.x, endY + L / 2, ROPE.z); };
  setRope(12.95);
  // the stairs: 12 flights, 4 per turn, from the front-right corner (+x, +z) anticlockwise seen from above
  const R = TOWER.r, cn = [[R, R], [-R, R], [-R, -R], [R, -R]];
  const wood = mat('#b98a5a', { roughness: .85 }), rail = mat('#7a5433', { roughness: .8 });
  for (let i = 0; i < 12; i++) {
    const [ax, az] = cn[i % 4], [bx, bz] = cn[(i + 1) % 4], n = 7;
    for (let s = 0; s < n; s++) { const t = (s + .5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = i + (s + 1) / n;
      const along = Math.abs(bx - ax) > .1; B(g, along ? 4.6 / n + .02 : .9, .1, along ? .9 : 4.6 / n + .02, wood, x, y - .05, z, { cast: true }); }
    // outer rail: posts at the corners and the middle, one sloping bar
    const ox = (v) => v * 1.2, mx = (ax + bx) / 2, mz = (az + bz) / 2;
    for (const [px, pz, py] of [[ax, az, i], [mx, mz, i + .5]]) B(g, .07, .9, .07, rail, ox(px) * (Math.abs(px) > 1 ? 1 : 1), py + .45, ox(pz), { cast: false });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, Math.hypot((bx - ax) * 1.2, (bz - az) * 1.2, 1)), rail); bar.position.set(ox(mx), i + .5 + .9, ox(mz));
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(ox(bx) - ox(mx), .5, ox(bz) - ox(mz)).normalize()); g.add(bar);   // along the flight, rising with it (local maths: the tower is not placed yet)
  }
  B(g, 1.3, .12, 1.3, wood, R + .1, 11.94, R + .1);   // top landing at the front-right corner, onto the belfry floor
  // the stair path for a climber: s in [0, 1] -> local point on the treads and the walking direction
  const stairAt = (s) => { const u = Math.min(11.999, Math.max(0, s * 12)), i = Math.floor(u), t = u - i; const [ax, az] = cn[i % 4], [bx, bz] = cn[(i + 1) % 4];
    return { x: ax + (bx - ax) * t, y: u, z: az + (bz - az) * t, yaw: Math.atan2(bx - ax, bz - az) }; };
  const toWorld = (p) => ({ ...p, x: p.x + TOWER.x, z: p.z + TOWER.z });
  return { group: g, face, face2, pivot, bell, rope, ROPE, setRope, stairAt: (s) => toWorld(stairAt(s)),
    setClock(h, m) { const t = clockTex(h, m); if (face.material.map !== t) { face.material.map = t; face.material.emissiveMap = t; face.material.needsUpdate = true; } },
    setNight(on) { face.material.emissiveIntensity = on ? .55 : 0; flood.intensity = on ? 45 : 0; } };
}

// ---------- the living room (night): couch on the back wall, the kitchen doorway on the left wall with the fire, a smoke alarm ----------
export function makeLiving() {
  const scene = room(8, 3.2, 7, woodFloor('#a8784a', [2, 2]), '#e6d2b0', '#efe6d4');
  // episode 4 v2: the right wall opens onto a 12-foot hall (x 4 -> 7.6) and his small bedroom past the town line (x 7.6 -> 10.6)
  for (const m of [...scene.children]) if (m.isMesh && Math.abs(m.position.x - 4) < .02 && m.position.y > .5) scene.remove(m);
  for (const m of [...scene.children]) if (m.isMesh && Math.abs(m.position.x - 3.88) < .02) scene.remove(m);
  // (the TV and its stand on the old right wall are removed below, after they are built)
  const HH = 3.2, wm = new THREE.MeshStandardMaterial({ color: '#e6d2b0', roughness: .95, map: room.plaster });
  B(scene, .2, HH, 2.75, wm, 4, HH / 2, -2.125, { cast: false }); B(scene, .2, HH, 2.75, wm, 4, HH / 2, 2.125, { cast: false }); B(scene, .2, HH - 2.3, 1.5, wm, 4, 2.3 + (HH - 2.3) / 2, 0, { cast: false });
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 3.4), new THREE.MeshStandardMaterial({ map: woodFloor('#a8784a', [2, 1]), roughness: .8 })); hf.rotation.x = -Math.PI / 2; hf.position.set(7.4, .001, 0); hf.receiveShadow = true; scene.add(hf);
  for (const sz of [-1, 1]) B(scene, 3.6, HH, .15, wm, 5.8, HH / 2, sz * .83, { cast: false });   // hall walls
  B(scene, 3.6, .2, 1.8, '#efe6d4', 5.8, HH + .1, 0, { cast: false });                              // hall ceiling
  // his bedroom: x 7.6 -> 10.6, z -1.6 -> 1.6, its door in the wall at x 7.6
  const bw = new THREE.MeshStandardMaterial({ color: '#b8d0e8', roughness: .95, map: room.plaster });
  B(scene, .15, HH, .85, bw, 7.6, HH / 2, -1.18, { cast: false }); B(scene, .15, HH, .85, bw, 7.6, HH / 2, 1.18, { cast: false }); B(scene, .15, HH - 2.3, 1.5, bw, 7.6, 2.3 + (HH - 2.3) / 2, 0, { cast: false });
  B(scene, .2, HH, 3.4, bw, 10.7, HH / 2, 0, { cast: false }); for (const sz of [-1, 1]) B(scene, 3.1, HH, .2, bw, 9.15, HH / 2, sz * 1.7, { cast: false }); B(scene, 3.2, .2, 3.4, '#f2eee4', 9.15, HH + .1, 0, { cast: false });
  const bed = new THREE.Group(); bed.position.set(9.2, 0, -1.05); scene.add(bed);
  B(bed, 1.9, .35, .95, '#6a4a30', 0, .18, 0); B(bed, 1.85, .2, .9, '#eef0f5', 0, .45, 0, { r: .05 }); B(bed, 1.2, .14, .92, '#3f8f5a', .3, .58, 0, { r: .05 }); B(bed, .45, .14, .6, '#ffffff', -.65, .6, 0, { r: .06 });
  const bwin = windowLight(scene, 10.58, 1.75, .35, -Math.PI / 2, 1.1, 1.0, '#5a78c8');
  for (const [x, y, c] of [[9.0, 2.2, '#e8a04a'], [9.9, 2.4, '#6ab0c8']]) B(scene, .6, .5, .03, c, x, y, 1.58, { cast: false });
  const roomLight = new THREE.PointLight('#ffd8a8', 5, 6, 1.5); roomLight.position.set(9.2, 2.6, 0); scene.add(roomLight);
  const hallLight = new THREE.PointLight('#ffd8a8', 3, 5, 1.5); hallLight.position.set(5.8, 2.8, 0); scene.add(hallLight);
  // the town line: a brass strip across the hall floor just before his door, and a small plaque (hidden until the reveal)
  const line = new THREE.Group(); scene.add(line);
  B(line, .16, .016, 1.5, new THREE.MeshStandardMaterial({ color: '#ffd84a', emissive: '#ffb020', emissiveIntensity: .45, roughness: .4 }), 7.4, .009, 0, { cast: false });   // painted bright, like a road line
  textPlane(line, [['TOWN LINE', 'bold 64px Arial, sans-serif', '#3a2a10']], { w: .7, h: .24, bg: '#e8c050', fg: '#3a2a10', border: '#8a6a20', px: 512 }, 7.4, 1.5, .74, [0, Math.PI, 0]);
  const hemi = new THREE.HemisphereLight('#c8d4ff', '#5a4a3a', 1.8); scene.add(hemi);
  const moon = new THREE.DirectionalLight('#a8c0ff', .9); moon.position.set(3, 5, 4); scene.add(moon);
  const lamp = new THREE.PointLight('#ffc98a', 6, 9, 1.6); lamp.position.set(3.0, 1.9, -2.6); scene.add(lamp);
  // couch against the back wall (z -3.5): seat top y .48
  const couch = new THREE.Group(); couch.position.set(.4, 0, -2.85); scene.add(couch);
  const fab = mat('#5a7a9a', { roughness: .95 });
  B(couch, 2.8, .4, .95, fab, 0, .22, 0, { r: .06 }); B(couch, 2.8, .78, .28, fab, 0, .7, -.38, { r: .08 });
  for (const sx of [-1, 1]) B(couch, .28, .62, .95, fab, sx * 1.52, .33, 0, { r: .08 });
  B(couch, .5, .3, .2, '#e8c65a', -1.05, .58, -.18, { r: .1 });   // a cushion
  // coffee table, rug, tv, lamp, shelf, pictures, a window with the night
  B(scene, 3.4, .02, 2.2, '#b8483a', .4, .01, -.9, { cast: false }); B(scene, 1.4, .08, .7, '#8a6a44', .4, .42, -.8); for (const [dx, dz] of [[-.6, -.28], [.6, -.28], [-.6, .28], [.6, .28]]) B(scene, .07, .4, .07, '#6a4a30', .4 + dx, .2, -.8 + dz);
  B(scene, .5, .06, .35, '#f1efe9', .2, .49, -.8, { r: .02 }); B(scene, .12, .14, .12, '#d8483f', .7, .53, -.75, { r: .02 });
  B(scene, .1, .9, 1.6, '#2a2a30', 3.85, 1.3, -.6); B(scene, .5, .5, 1.8, '#6a4a30', 3.7, .25, -.6);
  B(scene, .05, 1.4, .05, '#3a3a3e', 3.0, .7, -2.6); const shade = new THREE.Mesh(new THREE.CylinderGeometry(.2, .3, .35, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#fff0d0', emissive: '#ffd8a0', emissiveIntensity: .8, side: THREE.DoubleSide })); shade.position.set(3.0, 1.55, -2.6); scene.add(shade);
  for (const [x, c] of [[-.6, '#6ab0d8'], [1.4, '#e8a04a']]) B(scene, .7, .55, .04, c, x, 2.15, -3.38, { cast: false });
  windowLight(scene, 2.2, 1.9, 3.38, Math.PI, 1.4, 1.1, '#5a78c8');
  // the kitchen doorway on the left wall (x -4): a dark-orange opening, a frame, flames and a flickering fire light
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ color: '#ff7a2a', toneMapped: false })); door.position.set(-3.88, 1.1, -1.4); door.rotation.y = Math.PI / 2; scene.add(door);
  for (const dz of [-.66, .66]) B(scene, .14, 2.3, .12, '#f4efe4', -3.86, 1.15, -1.4 + dz, { cast: false }); B(scene, .14, .12, 1.44, '#f4efe4', -3.86, 2.3, -1.4, { cast: false });
  for (const m of [...scene.children]) if (m.isMesh && (Math.abs(m.position.x - 3.85) < .02 || Math.abs(m.position.x - 3.7) < .02)) scene.remove(m);   // the TV stood where the hall now opens
  const fire = new THREE.Group(); fire.position.set(-3.72, 0, -1.4); scene.add(fire); const flames = [];
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.16 + (i % 3) * .05, .6 + (i % 4) * .18, 7), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffb02a' : '#ff6a1a', toneMapped: false, transparent: true, opacity: .92 })); f.position.set(.05 + (i % 2) * .08, .3, -.45 + i * .11); fire.add(f); flames.push(f); }
  const fl = new THREE.PointLight('#ff8a3a', 14, 8, 1.5); fl.position.set(-3.2, 1.2, -1.4); scene.add(fl);
  const fglow = glow(scene, '#ff8a3a', 3.2, -3.6, 1.0, -1.4, .5);
  // smoke under the ceiling: soft dark puffs that thicken and sink (update: smoke 0..1)
  const puffTex = ctex(128, 128, (gg) => { const gr = gg.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 128, 128); });
  const smoke = []; for (let i = 0; i < 60; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#2e2e36', transparent: true, opacity: 0, depthWrite: false })); const r = (k) => ((Math.sin(i * 91.7 + k * 13.1) * 43758.5453) % 1 + 1) % 1; sp.userData = { x: -3.6 + r(1) * 7.4, z: -3.2 + r(2) * 6.4, y: r(3), s: .9 + r(4) * 1.2, ph: r(5) * 6 }; scene.add(sp); smoke.push(sp); }
  // the smoke alarm on the ceiling, above the couch; its strobe flashes
  const alarm = new THREE.Group(); alarm.position.set(.4, 3.17, -1.6); scene.add(alarm);
  const ab = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .07, 20), mat('#f4f2ec', { roughness: .5 })); ab.position.y = -.035; alarm.add(ab);
  const led = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .02, 14), new THREE.MeshBasicMaterial({ color: '#ff3a2a', toneMapped: false })); led.position.y = -.075; alarm.add(led);
  const strobe = glow(alarm, '#ffffff', 1.4, 0, -.12, 0, 0); const strobeL = new THREE.PointLight('#ffffff', 0, 5, 1.4); strobeL.position.y = -.3; alarm.add(strobeL);
  const update = (T, { fire: f = 1, smoke: sm = 0, strobe: st = 0 } = {}) => {
    flames.forEach((m, i) => { const k = .75 + .35 * Math.sin(T * (9 + i) + i * 1.7) + .15 * Math.sin(T * 23 + i); m.scale.set(f * (.8 + .2 * Math.sin(T * 13 + i)), f * k, f * (.8 + .2 * Math.cos(T * 11 + i))); m.position.y = .3 * f * k; m.visible = f > .02; });
    fl.intensity = f * (12 + 5 * Math.sin(T * 17) + 3 * Math.sin(T * 29)); door.material.color.setRGB(1, .45 + .1 * Math.sin(T * 13), .15).multiplyScalar(.6 + .4 * f); fglow.material.opacity = .5 * f;
    smoke.forEach((p) => { const u = p.userData; p.position.set(u.x + Math.sin(T * .3 + u.ph) * .3, 3.05 - u.y * (.35 + sm * 1.3), u.z); p.scale.setScalar(u.s * (1 + sm * .6)); p.material.opacity = Math.min(.6, sm * .5 * (1 - u.y * .5)); p.visible = sm > .01; });
    sparks.forEach((p, i) => { const ph = (T * .45 + i / sparks.length) % 1; p.position.set(-3.6 + ph * 1.6 + Math.sin(T * 2 + i) * .15, .4 + ph * 2.4, -1.4 + Math.sin(i * 3.7) * .5 + Math.sin(T * 1.3 + i) * .1); p.material.opacity = f * .9 * Math.sin(Math.PI * ph); p.visible = f > .05; });
    const on = st > 0 && Math.sin(T * 19) > .2; strobe.material.opacity = on ? .95 : 0; strobeL.intensity = on ? 6 * st : 0; led.material.color.set(on ? '#ffffff' : '#ff3a2a');
  };
  // ---- dressing (the user: "sets look cheap or empty"): the rooms are lived in ----
  const wood2 = mat('#7a5433', { roughness: .8 }), bookC = ['#c8483f', '#3f6fa8', '#e8c65a', '#4f8a6a', '#8a5a9a', '#e8845a', '#f1efe9'];
  const shelf = new THREE.Group(); shelf.position.set(-2.7, 0, -3.18); scene.add(shelf);
  B(shelf, 1.3, 2.0, .36, wood2, 0, 1.0, 0); for (let r = 0; r < 4; r++) { B(shelf, 1.22, .04, .32, '#6a4528', 0, .3 + r * .45, .02, { cast: false });
    let x = -.55; for (let i = 0; x < .5; i++) { const w = .06 + ((i * 7 + r * 3) % 5) * .015, h = .26 + ((i * 5 + r) % 4) * .03; B(shelf, w, h, .22, bookC[(i + r * 2) % bookC.length], x + w / 2, .32 + r * .45 + h / 2, .04, { cast: false }); x += w + .012; } }
  const plant = new THREE.Group(); plant.position.set(-1.55, 0, -3.05); scene.add(plant);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.2, .15, .38, 14), mat('#c8683a')); pot.position.y = .19; plant.add(pot);
  for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.09, .75, 5), mat(i % 2 ? '#4f9a4a' : '#3f8a3a', { flatShading: true })); l.position.set(Math.cos(i * 2.1) * .1, .7, Math.sin(i * 2.1) * .1); l.rotation.set(Math.sin(i * 1.3) * .5, 0, Math.cos(i * 1.7) * .5); plant.add(l); }
  const st = new THREE.Group(); st.position.set(2.15, 0, -3.0); scene.add(st); B(st, .5, .55, .45, wood2, 0, .275, 0); for (const [x, c] of [[-.12, '#e8c65a'], [.12, '#6ab0d8']]) B(st, .14, .18, .03, c, x, .66, 0, { cast: false });
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .05, 24), mat('#f4f1ea')); clock.rotation.x = Math.PI / 2; clock.position.set(1.0, 2.45, -3.36); scene.add(clock);
  B(scene, .03, .17, .02, '#222', 1.0, 2.5, -3.32, { cast: false }); B(scene, .12, .03, .02, '#222', 1.05, 2.45, -3.32, { cast: false });
  for (const dx of [-.95, .95]) B(scene, .35, 2.2, .1, '#c8483f', 2.2 + dx, 1.75, 3.3, { r: .04, cast: false });   // curtains by the window
  B(scene, 1.9, .1, .1, '#6a4528', 2.2, 2.85, 3.3, { cast: false });
  B(scene, .7, .06, .5, '#e8c65a', 1.95, .5, -2.4, { r: .03, rot: [0, .3, 0] });   // a throw blanket over the couch arm
  for (const [x, y, w, h, c] of [[-2.3, 2.2, .5, .4, '#e8845a'], [-1.6, 2.35, .35, .45, '#4f8a6a']]) { B(scene, w + .06, h + .06, .03, '#6a4528', x, y, -3.39, { cast: false }); B(scene, w, h, .035, c, x, y, -3.38, { cast: false }); }
  // the hall: pictures, coat hooks with coats, a runner
  for (const [x, z, c] of [[5.0, -.72, '#6ab0d8'], [6.4, .72, '#e8a04a'], [6.9, -.72, '#d86a9a']]) { B(scene, .45, .35, .03, '#6a4528', x, 1.7, z, { cast: false }); B(scene, .38, .28, .035, c, x, 1.7, z + (z > 0 ? -.01 : .01), { cast: false }); }
  for (const [x, c] of [[4.5, '#3f6fa8'], [4.85, '#c8483f']]) { B(scene, .05, .05, .1, '#3a3a3e', x, 1.95, .7); B(scene, .3, .7, .14, c, x, 1.55, .63, { r: .05 }); }
  B(scene, 2.9, .012, .7, '#8a5a9a', 5.6, .006, 0, { cast: false });
  // his room: a desk with a lamp, a poster, a rug, a toy box
  B(scene, .9, .06, .5, wood2, 10.25, .72, 1.15); for (const [dx, dz] of [[-.4, -.2], [.4, -.2], [-.4, .2], [.4, .2]]) B(scene, .05, .7, .05, wood2, 10.25 + dx, .35, 1.15 + dz);
  B(scene, .06, .4, .06, '#3a3a3e', 10.5, .95, 1.25); B(scene, .2, .12, .2, '#f2c230', 10.5, 1.15, 1.25, { cast: false });
  textPlane(scene, [['SPACE', 'bold 60px Arial', '#ffe9a8'], ['CAMP', 'bold 60px Arial', '#ffffff']], { w: .6, h: .8, bg: '#2a3a7a', fg: '#fff', border: '#ffe9a8', px: 256 }, 9.0, 1.9, 1.59, [0, Math.PI, 0]);
  B(scene, 1.3, .012, .9, '#3f8fd0', 9.3, .006, .3, { cast: false }); B(scene, .6, .4, .4, '#c8483f', 8.2, .2, 1.25, { r: .05 }); B(scene, .22, .22, .22, '#e8c65a', 8.1, .51, 1.25, { r: .05 });
  // sparks rising from the fire, drifting into the room
  const sparks = []; for (let i = 0; i < 26; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#ffb040', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(.06); scene.add(sp); sparks.push(sp); }
  return { scene, couch, alarm, update, hemi, lamp, line, bwin, SEAT: { x: .4, y: .42, z: -2.75 }, HALL: { x0: 4.1, x1: 7.4 }, BED: { x: 9.2, z: -1.05, y: .52 } };
}

// ---------- the fire station: a brick building with an open garage (front faces -x, toward the street), a truck, a pole ----------
export const STATION = { x: 13.2, z: 63 };
export function makeStation(scene) {
  const g = new THREE.Group(); g.position.set(STATION.x, 0, STATION.z); g.rotation.y = -Math.PI / 2; scene.add(g);   // local +z = world -x (toward the street)
  const brick = ctex(256, 256, (gg) => { gg.fillStyle = '#b8503a'; gg.fillRect(0, 0, 256, 256); gg.strokeStyle = 'rgba(255,240,220,.35)'; gg.lineWidth = 3; for (let y = 0; y <= 256; y += 22) { gg.beginPath(); gg.moveTo(0, y); gg.lineTo(256, y); gg.stroke(); for (let x = (y / 22 % 2) * 26; x < 256; x += 52) { gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x, y + 22); gg.stroke(); } } }, [3, 2]);
  const bm = new THREE.MeshStandardMaterial({ color: '#ffffff', map: brick, roughness: .9 });
  const W = 8.5, H = 4.6, D = 7, OW = 4.4, OH = 3.5;
  B(g, W, H, .25, bm, 0, H / 2, -D / 2); for (const sx of [-1, 1]) B(g, .25, H, D, bm, sx * W / 2, H / 2, 0);   // back and sides
  B(g, (W - OW) / 2, H, .25, bm, -(W + OW) / 4, H / 2, D / 2); B(g, (W - OW) / 2, H, .25, bm, (W + OW) / 4, H / 2, D / 2); B(g, OW, H - OH, .25, bm, 0, OH + (H - OH) / 2, D / 2);  // front with the garage opening
  B(g, W + .4, .3, D + .4, '#8a3a2a', 0, H + .15, 0); B(g, W, .05, D, '#8a8a88', 0, .025, 0, { cast: false });   // roof and concrete floor
  B(g, W - .5, .08, D - .5, '#f0ece2', 0, H - .1, 0, { cast: false });   // ceiling
  textPlane(g, [['FIRE STATION', 'bold 80px Arial, sans-serif', '#ffffff']], { w: 4.2, h: .7, bg: '#8a2a20', fg: '#ffffff', border: '#ffd23a', px: 1024 }, 0, OH + .55, D / 2 + .14);
  const inner = new THREE.PointLight('#fff0d8', 10, 12, 1.2); inner.position.set(0, H - .6, 0); g.add(inner);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, H, 10), mat('#d8d8d8', { metalness: .8, roughness: .25 })); pole.position.set(-3.1, H / 2, -1.6); g.add(pole);
  B(g, .7, 1.8, .4, '#5a5a62', 3.3, .9, -3.1);   // lockers
  for (const [x, c] of [[2.4, '#e8c65a'], [3.0, '#e8c65a']]) { B(g, .32, .22, .32, c, x, 1.95, -3.25, { r: .08 }); }   // helmets on a shelf
  B(g, 1.4, .06, .3, '#6a4a30', 2.7, 1.82, -3.25);
  // the truck, facing out of the garage (local +z)
  const truck = new THREE.Group(); truck.position.set(.2, 0, .2); g.add(truck);
  B(truck, 2.1, 1.3, 5.2, '#d8302a', 0, 1.15, -.3, { r: .14, m: { roughness: .35, metalness: .2 } }); B(truck, 2.1, 1.0, 1.6, '#d8302a', 0, 2.2, 1.5, { r: .12, m: { roughness: .35, metalness: .2 } });
  B(truck, 2.12, .5, 1.3, new THREE.MeshStandardMaterial({ color: '#2a3442', roughness: .15, metalness: .3 }), 0, 2.3, 1.6, { cast: false });
  B(truck, 2.14, .16, 5.2, '#f2f2ee', 0, 1.25, -.3, { cast: false });   // white stripe
  for (const [x, z] of [[-1.02, 1.5], [1.02, 1.5], [-1.02, -1.8], [1.02, -1.8]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .3, 16), mat('#1c1c22')); w.rotation.z = Math.PI / 2; w.position.set(x, .45, z); w.castShadow = true; truck.add(w); }
  for (const sx of [-1, 1]) B(truck, .08, .08, 4.6, '#c8c8c8', sx * .45, 2.0, -.8, { m: { metalness: .7, roughness: .3 } }); for (let i = 0; i < 9; i++) B(truck, .9, .06, .06, '#c8c8c8', 0, 2.0, -2.9 + i * .5, { m: { metalness: .7, roughness: .3 } });   // the ladder on top
  const lights = []; for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.3, .16, .2), new THREE.MeshBasicMaterial({ color: sx < 0 ? '#ff3a2a' : '#3a8aff', toneMapped: false })); l.position.set(sx * .5, 2.78, 1.7); truck.add(l); lights.push(l); }
  // world helpers: local (lx, ly, lz) -> world
  const W2 = (lx, ly, lz) => { const v = g.localToWorld(new THREE.Vector3(lx, ly, lz)); return [v.x, v.y, v.z]; };
  return { group: g, truck, lights, pole, W: W2, OW, OH, D };
}

// ---------- a café table with two chairs and plates (sidewalk) ----------
export function makeCafe(scene, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .05, 24), mat('#f4f1ea', { roughness: .5 })); top.position.y = .74; top.castShadow = true; g.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .72, 8), mat('#3a3a3e')); leg.position.y = .36; g.add(leg); B(g, .5, .03, .5, '#3a3a3e', 0, .015, 0);
  const chairs = []; for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(0, 0, s * .72); c.rotation.y = s > 0 ? Math.PI : 0; g.add(c);
    B(c, .46, .05, .44, '#2f5a46', 0, .45, 0); B(c, .46, .5, .05, '#2f5a46', 0, .72, -.2); for (const [dx, dz] of [[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]]) B(c, .04, .45, .04, '#2f5a46', dx, .225, dz); chairs.push(c); }
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.16, .14, .03, 18), mat('#ffffff', { roughness: .4 })); p.position.set(0, .78, s * .2); g.add(p);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(.11, .12, .04, 14), mat('#e8a04a')); sp.position.set(0, .81, s * .2); g.add(sp); }
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.04, .035, .14, 10), new THREE.MeshStandardMaterial({ color: '#ff8aa0', roughness: .2, transparent: true, opacity: .85 })); glass.position.set(.25, .84, .25); g.add(glass);
  const umb = new THREE.Mesh(new THREE.ConeGeometry(1.1, .45, 8), mat('#f2c230', { roughness: .7 })); umb.position.y = 2.15; umb.castShadow = true; g.add(umb); const up = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.4, 6), mat('#e8e2d2')); up.position.y = 1.45; g.add(up);
  return { group: g, glass };
}

// ---------- a small bird (flaps its wings) ----------
export function makeBird() {
  const g = new THREE.Group();
  B(g, .1, .09, .16, '#4a6aa8', 0, 0, 0, { r: .03 }); B(g, .08, .08, .08, '#4a6aa8', 0, .06, .08, { r: .025 }); B(g, .03, .02, .05, '#f2a030', 0, .055, .14, { cast: false });
  const wings = []; for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * .05, .02, 0); g.add(p); B(p, .14, .015, .09, '#3a5a90', s * .07, 0, 0, { cast: false }); wings.push(p); }
  g.userData.flap = (T, sp = 30) => { wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(T * sp) * .9; }); };
  return g;
}

// ---------- episode 4 v2: his window can be seen from outside (a real opening in episode 3's house, a small lit room behind it) ----------
// the house front faces +x (world); the window is the right-hand one (local x 1.4 -> world z 43.6). Who stands there is seen from the street.
export function openWindow(home, HOME) {
  const g = home.group, { w, d, h } = HOME; const body = g.children[0]; g.remove(body);
  const sm = body.material, hx0 = .62, hx1 = 2.18, hy0 = 1.3, hy1 = 2.95, nd = .95;   // the opening and the depth of the room behind it
  B(g, w, h, d - nd, sm, 0, h / 2, -nd / 2);                                                  // the back of the house
  B(g, hx0 + w / 2, h, nd, sm, (-w / 2 + hx0) / 2, h / 2, d / 2 - nd / 2); B(g, w / 2 - hx1, h, nd, sm, (hx1 + w / 2) / 2, h / 2, d / 2 - nd / 2);
  B(g, hx1 - hx0, hy0, nd, sm, (hx0 + hx1) / 2, hy0 / 2, d / 2 - nd / 2); B(g, hx1 - hx0, h - hy1, nd, sm, (hx0 + hx1) / 2, (h + hy1) / 2, d / 2 - nd / 2);
  const inner = mat('#b8d0e8', { roughness: .95 }); B(g, hx1 - hx0, hy1 - hy0, .05, inner, (hx0 + hx1) / 2, (hy0 + hy1) / 2, d / 2 - nd + .03, { cast: false });   // his bedroom wall, seen through the window
  B(g, hx1 - hx0, .05, nd - .05, '#a8784a', (hx0 + hx1) / 2, .9, d / 2 - nd / 2, { cast: false });    // his floor (raised: the room is up a step)
  for (const m of [...g.children]) if (m.isMesh && Math.abs(m.position.x - 1.4) < .01 && m.position.z > d / 2) g.remove(m);   // the old glass and sill on this window
  B(g, hx1 - hx0 + .2, .12, .2, '#f4efe4', (hx0 + hx1) / 2, hy0 - .04, d / 2 + .05);
  const lamp = new THREE.PointLight('#ffd8a8', 4, 3.2, 1.6); lamp.position.set(1.4, 2.6, d / 2 - .5); g.add(lamp);
  return { floorY: .925, at: (lx, lz = d / 2 - .45) => [HOME.x + lz, .925, HOME.z - lx], lamp };
}

// ---------- the town line outside: a painted line across the lawn and the road, and a sign (hidden until the reveal) ----------
export function makeTownLine(scene, z) {
  const g = new THREE.Group(); scene.add(g);
  const paint = new THREE.MeshStandardMaterial({ color: '#f4f0e0', roughness: .7 });
  for (let x = -22; x < 3.5; x += 1.2) B(g, .8, .02, .14, paint, x, .03, z, { cast: false });
  for (const s of [-1, 1]) B(g, .1, 2.2, .1, '#6a6a70', -5.4 + s * .5, 1.1, z + .3);
  textPlane(g, [['TOWN LIMIT', 'bold 60px Arial, sans-serif', '#ffffff'], ['NINEBELL  |  PINE HILL', 'bold 40px Arial, sans-serif', '#ffe9a0']], { w: 1.5, h: .8, bg: '#2f5a46', fg: '#ffffff', border: '#ffffff', px: 512 }, -5.4, 1.85, z + .36, [0, Math.PI / 2, 0]);
  return g;
}

// ---------- Jake's hill (a sled slope) and the cow field beyond the town limit ----------
export function makeField(scene) {
  const g = new THREE.Group(); scene.add(g);
  const slope = B(g, 3.2, .5, 11, mat('#6fa04e', { roughness: 1 }), -30, 1.35, 56, { rot: [.28, 0, 0] });
  B(g, 6, 2.9, 4, mat('#6fa04e', { roughness: 1 }), -30, 1.45, 49.2);     // the hilltop
  for (let i = 0; i < 9; i++) { B(g, .1, .9, .1, '#8a6a44', -36 + i * 1.5, .45, 63.5); } B(g, 12, .08, .06, '#8a6a44', -30, .7, 63.5); B(g, 12, .08, .06, '#8a6a44', -30, .35, 63.5);
  const sign = new THREE.Group(); sign.position.set(-27.4, 0, 64.4); g.add(sign); for (const s of [-1, 1]) B(sign, .1, 2, .1, '#6a6a70', s * .5, 1, 0);
  textPlane(sign, [['TOWN LIMIT', 'bold 60px Arial, sans-serif', '#ffffff'], ['PINE HILL', 'bold 48px Arial, sans-serif', '#ffe9a0']], { w: 1.4, h: .75, bg: '#2f5a46', fg: '#ffffff', border: '#ffffff', px: 512 }, 0, 1.7, .06, [0, 0, 0]);
  const sled = new THREE.Group(); scene.add(sled); B(sled, .55, .08, 1.0, '#c8302a', 0, .1, 0, { r: .03 }); for (const s of [-1, 1]) B(sled, .05, .05, 1.1, '#c8c8c8', s * .24, .03, .02); B(sled, .5, .2, .05, '#c8302a', 0, .2, .5);
  return { group: g, sign, sled, slope: { top: [-30, 3.16, 51.0], bottom: [-30, .1, 61.2] } };
}

// ---------- a blocky cow ----------
export function makeCow() {
  const g = new THREE.Group();
  const hide = ctex(128, 128, (c) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#2a2a2e'; for (const [x, y, r] of [[30, 40, 22], [90, 80, 26], [70, 20, 14], [20, 100, 16]]) { c.beginPath(); c.ellipse(x, y, r, r * .8, .4, 0, 7); c.fill(); } });
  const hm = new THREE.MeshStandardMaterial({ map: hide, roughness: .9 });
  B(g, .75, .7, 1.45, hm, 0, .95, 0, { r: .12 }); B(g, .5, .5, .55, hm, 0, 1.2, .95, { r: .1 }); B(g, .42, .24, .2, '#f2a8a8', 0, 1.05, 1.24, { r: .06 });
  for (const s of [-1, 1]) { B(g, .07, .14, .07, '#e8e2d2', s * .18, 1.5, .92); B(g, .16, .06, .1, '#2a2a2e', s * .3, 1.32, .95); }
  for (const [x, z] of [[-.25, .5], [.25, .5], [-.25, -.5], [.25, -.5]]) B(g, .16, .6, .16, hm, x, .3, z);
  B(g, .05, .5, .05, '#2a2a2e', 0, .85, -.75, { rot: [.3, 0, 0] });
  const eye = new THREE.MeshBasicMaterial({ color: '#111' }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.05, .07, .02), eye); e.position.set(s * .14, 1.3, 1.23); g.add(e); }
  return g;
}

// ---------- Ray's hedge (in his front yard, across the sidewalk from our window) ----------
export function makeHedge(scene, x, z) { return B(scene, .9, .9, 2.6, mat('#3f7a3a', { roughness: 1 }), x, .45, z, { r: .25 }); }
