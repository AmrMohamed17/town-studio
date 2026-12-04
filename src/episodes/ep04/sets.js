// Episode 4 "The Mirror": sets. Built only from approved pieces: episode 3's town and house (makeTown, makeHome), episode 1's
// interior helpers (B, ctex, noise, woodFloor-style textures), episode 3's materials. New here: snow on the ground, the pond behind the
// house, and the bathroom mirror.
//
// The mirror is plain geometry, no render-to-texture: the back wall has an opening, and behind it stands a mirrored copy of the
// bathroom (a group scaled -1 in z about the wall). A "reflection" is a second character inside that group, posed with the SAME
// state as the real one -- the group mirrors it, so it moves and turns like a real reflection. "Tomorrow" = that twin looks different
// (a black eye, a new haircut), or is not there at all (the empty mirror). Lights are symmetric about the wall (one ceiling light per
// side, no shadows from the room lights), so the reflection is lit like the real person.
import * as THREE from 'three';
import { B, ctex, noise, glow } from '../../engine/world.js';
import { mat } from '../../engine/blocky.js';
import { HOME } from '../ep03/sets.js';

export const POND = { x: -24, z: 45, r: 3.6 };      // behind episode 3's house (its back wall is at x -16)

// snow: the town's grass becomes snow; a few soft snow banks along the yard
export function snowTown(town) {
  const ground = town.scene.children.find(o => o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 600);
  if (ground) { ground.material.map = ctex(512, 512, noise('#d6e0e8', .05, 4000, 8), [70, 70]); ground.material.color.set('#e8eef3'); ground.material.needsUpdate = true; }
  // lawns, hedges and leaves (green materials) turn to snow; trunks, houses and roads keep their colours
  const seen = new Set(); town.scene.traverse(o => { const m = o.material; if (!o.isMesh || !m || !m.color || seen.has(m)) return; seen.add(m);
    const c = m.color, hsl = {}; c.getHSL(hsl); if (hsl.h > .17 && hsl.h < .45 && hsl.s > .2) { m.color.set(hsl.l > .3 ? '#e4ebf1' : '#cdd8e0'); m.map = null; m.needsUpdate = true; } });
  const bank = mat('#dfe7ee', { roughness: .95 });
  for (const [x, z, s] of [[-17.5, 40, 1.2], [-18.5, 50.5, 1.5], [-29, 42, 1.8], [-28, 49.5, 1.4], [-21, 39.5, 1.0], [-25.5, 51.5, 1.1]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 10), bank); m.scale.set(1.6, .35, 1); m.position.set(x, 0, z); m.receiveShadow = true; m.castShadow = true; town.scene.add(m);
  }
  // snow on episode 3's roof: a thin white slab on each slope
  const roofSnow = mat('#f7fafc', { roughness: .9 });
  for (const s of [-1, 1]) { const slab = new THREE.Mesh(new THREE.BoxGeometry(HOME.w + .6, .08, 3.7), roofSnow); slab.position.set(HOME.x + s * 1.75, HOME.h + 1.22, HOME.z); slab.rotation.set(0, Math.PI / 2, 0); slab.rotateX(s * -.92); slab.castShadow = true; town.scene.add(slab); }
}

// the frozen pond: ice, a snowy rim, reeds, a crack that grows (k 0..1), and the hole that opens under Bea
export function makePond(scene) {
  const g = new THREE.Group(); g.position.set(POND.x, 0, POND.z); scene.add(g);
  const iceTex = ctex(512, 512, (c, w, h) => { c.fillStyle = '#cfe4ee'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(255,255,255,${.15 + (i % 5) * .05})`; c.lineWidth = 1 + (i % 3); c.beginPath(); const x = (i * 97) % w, y = (i * 61) % h; c.moveTo(x, y); c.lineTo(x + 40 + (i % 7) * 9, y + (i % 2 ? 12 : -9)); c.stroke(); } });
  const ice = new THREE.Mesh(new THREE.CylinderGeometry(POND.r, POND.r, .06, 48), new THREE.MeshStandardMaterial({ color: '#d8ecf5', map: iceTex, roughness: .12, metalness: .08 }));
  ice.position.y = .03; ice.receiveShadow = true; g.add(ice);
  const rim = mat('#dde6ed', { roughness: .95 });
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, s = .45 + ((i * 37) % 10) / 30; const m = new THREE.Mesh(new THREE.SphereGeometry(s, 10, 8), rim); m.scale.set(1.4, .45, 1); m.position.set(Math.cos(a) * (POND.r + .25), .02, Math.sin(a) * (POND.r + .25)); m.rotation.y = -a; m.receiveShadow = true; g.add(m); }
  for (let i = 0; i < 14; i++) { const a = 2.2 + i * .13, r = POND.r + .3 + (i % 3) * .12; B(g, .04, .5 + (i % 4) * .12, .04, '#9a8a5a', Math.cos(a) * r, .3, Math.sin(a) * r, { rot: [(i % 3 - 1) * .12, 0, (i % 2 ? .1 : -.1)] }); }
  // the crack: dark lines radiating from a point, drawn in by k
  const crack = new THREE.Group(); g.add(crack); const segs = [];
  const cm = new THREE.MeshBasicMaterial({ color: '#2a4a5c', transparent: true, opacity: .9 });
  const branch = (x, z, a, len, n, depth) => { for (let i = 0; i < n; i++) { const l = len / n, x2 = x + Math.cos(a) * l, z2 = z + Math.sin(a) * l; segs.push({ x, z, x2, z2, d: depth + i / n }); x = x2; z = z2; a += (Math.sin(i * 7.3 + depth * 3) * .5); if (i === 1 && depth < 1) branch(x, z, a + 1.1, len * .5, 3, depth + .5); } };
  for (let b = 0; b < 6; b++) branch(0, 0, b * 1.05 + .3, 1.6 + (b % 3) * .5, 5, 0);
  for (const s of segs) { const len = Math.hypot(s.x2 - s.x, s.z2 - s.z); const m = new THREE.Mesh(new THREE.BoxGeometry(len, .005, .025), cm); m.position.set((s.x + s.x2) / 2, .062, (s.z + s.z2) / 2); m.rotation.y = -Math.atan2(s.z2 - s.z, s.x2 - s.x); m.userData.d = s.d; crack.add(m); }
  const hole = new THREE.Mesh(new THREE.CircleGeometry(.75, 28), new THREE.MeshStandardMaterial({ color: '#0e2a38', roughness: .05, metalness: .3 })); hole.rotation.x = -Math.PI / 2; hole.position.y = .065; g.add(hole);
  const chunks = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const m = new THREE.Mesh(new THREE.BoxGeometry(.45, .06, .32), new THREE.MeshStandardMaterial({ color: '#d8ecf5', roughness: .15 })); m.userData.a = a; g.add(m); chunks.push(m); }
  // at(x, z): put the crack centre under a world point; set(k crack 0..1, open 0..1)
  const set = (cx, cz, k = 0, open = 0) => {
    crack.position.set(cx - POND.x, 0, cz - POND.z); crack.visible = k > 0;
    for (const m of crack.children) m.visible = m.userData.d < k * 2.2;
    hole.visible = open > 0; hole.position.set(cx - POND.x, .065, cz - POND.z); hole.scale.setScalar(Math.max(.01, open));
    chunks.forEach((m, i) => { m.visible = open > 0; const a = m.userData.a; m.position.set(cx - POND.x + Math.cos(a) * .8 * open, .05 - open * .05 * (i % 2), cz - POND.z + Math.sin(a) * .8 * open); m.rotation.set(Math.sin(a) * .5 * open, -a, Math.cos(a) * .5 * open); });
  };
  set(0, 0, 0, 0);
  return { group: g, set, ice };
}

// the bathroom: a mirror over the sink on the back wall (z = ZW); behind the opening, the mirrored copy of the room
export const BATH = { w: 3.2, d: 3.4, h: 2.7, ZW: -1.7, mir: { x: 0, y0: 1.18, y1: 2.18, w: 1.1 } };
function bathRoom(g, back) {
  const { w, d, h, ZW, mir } = BATH;
  const tiles = ctex(256, 256, (c) => { c.fillStyle = '#f2f4f2'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#a9b8c0'; c.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }, [4, 4]);
  const floorT = ctex(256, 256, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#5e7f95' : '#e6ecef'; c.fillRect(x * 32, y * 32, 32, 32); } }, [3, 3]);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: floorT, roughness: .6 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const wall = new THREE.MeshStandardMaterial({ color: '#8fc4cf', roughness: .9 }), tile = new THREE.MeshStandardMaterial({ map: tiles, roughness: .5 });
  const T = .1, z0 = ZW - T / 2;
  if (back) {   // the back wall around the mirror opening (only in the real room)
    const x0 = mir.x - mir.w / 2, x1 = mir.x + mir.w / 2;
    B(g, x0 + w / 2, h, T, wall, (-w / 2 + x0) / 2, h / 2, z0, { cast: false }); B(g, w / 2 - x1, h, T, wall, (x1 + w / 2) / 2, h / 2, z0, { cast: false });
    B(g, mir.w, mir.y0, T, wall, mir.x, mir.y0 / 2, z0, { cast: false }); B(g, mir.w, h - mir.y1, T, wall, mir.x, (mir.y1 + h) / 2, z0, { cast: false });
    // the frame: a thin wooden border round the opening, on the room side
    for (const [ww, hh, x, y] of [[mir.w + .12, .06, mir.x, mir.y0 - .03], [mir.w + .12, .06, mir.x, mir.y1 + .03], [.06, mir.y1 - mir.y0, x0 - .03, (mir.y0 + mir.y1) / 2], [.06, mir.y1 - mir.y0, x1 + .03, (mir.y0 + mir.y1) / 2]]) B(g, ww, hh, .04, '#d9c7a4', x, y, ZW + .02, { cast: false });
  }
  B(g, T, h, d, wall, -w / 2 - T / 2, h / 2, 0, { cast: false }); B(g, T, h, d, wall, w / 2 + T / 2, h / 2, 0, { cast: false }); B(g, w, h, T, wall, 0, h / 2, d / 2 + T / 2, { cast: false });
  B(g, w + .2, T, d + .2, '#f4f1ea', 0, h + T / 2, 0, { cast: false });
  // tiles up to 1.1 m on the side walls
  B(g, .02, 1.1, d, tile, -w / 2 + .01, .55, 0, { cast: false }); B(g, .02, 1.1, d, tile, w / 2 - .01, .55, 0, { cast: false });
  // vanity and basin under the mirror, a tap, a cup with toothbrushes, a towel on the right wall, a small window on the left wall, a plant
  B(g, 1.3, .82, .55, '#f3efe6', mir.x, .41, ZW + .3, { r: .03 }); B(g, 1.36, .06, .6, '#fbfbf8', mir.x, .85, ZW + .3, { r: .02 });
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(.24, .2, .05, 24), mat('#dfe6ea', { roughness: .2 })); basin.position.set(mir.x, .87, ZW + .32); g.add(basin);
  B(g, .05, .16, .05, '#c8ced4', mir.x, .96, ZW + .1, { r: .01 }); B(g, .05, .04, .14, '#c8ced4', mir.x, 1.03, ZW + .16, { r: .01 });
  B(g, .1, .14, .1, '#6ab0d8', mir.x + .45, .95, ZW + .14, { r: .02 }); for (const [dx, c] of [[-.02, '#ff6a8a'], [.025, '#ffd23a']]) B(g, .015, .18, .015, c, mir.x + .45 + dx, 1.05, ZW + .14);
  B(g, .04, .04, .6, '#c8ced4', w / 2 - .06, 1.45, .2); B(g, .05, .7, .5, '#e8845a', w / 2 - .08, 1.12, .2, { r: .02 });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(.7, .8), new THREE.MeshBasicMaterial({ color: '#eaf4ff', toneMapped: false })); win.position.set(-w / 2 + .012, 1.7, .4); win.rotation.y = Math.PI / 2; g.add(win);
  for (const [ww, hh, y, z] of [[.06, .9, 1.7, .02], [.06, .9, 1.7, .78], [.06, .82, 2.12, .4], [.06, .82, 1.28, .4], [.04, .8, 1.7, .4]]) B(g, .04, hh, ww === .06 && hh === .82 ? .82 : ww, '#f6f3ec', -w / 2 + .03, y, z, { cast: false, rot: hh === .82 ? [Math.PI / 2, 0, 0] : [0, 0, 0] });
  B(g, .24, .22, .24, '#c86a4a', -w / 2 + .3, .11, -1.2, { r: .04 }); for (let i = 0; i < 5; i++) B(g, .05, .4, .05, '#4f8a5a', -w / 2 + .3 + Math.sin(i * 1.3) * .06, .4, -1.2 + Math.cos(i * 1.3) * .06, { rot: [Math.sin(i) * .3, 0, Math.cos(i) * .3] });
  B(g, .9, .02, .6, '#7fb0c8', .2, .01, .6, { r: .01, cast: false });   // bath mat
}
export function makeBathroom() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b0b10');
  const real = new THREE.Group(); scene.add(real); bathRoom(real, true);
  const mirror = new THREE.Group(); mirror.scale.z = -1; mirror.position.z = 2 * BATH.ZW; scene.add(mirror); bathRoom(mirror, false);
  // glass: a faint cool sheen over the opening (most of the "mirror" look is the mirrored room itself)
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(BATH.mir.w, BATH.mir.y1 - BATH.mir.y0), new THREE.MeshStandardMaterial({ color: '#dff0ff', transparent: true, opacity: .1, roughness: .05, metalness: .6, depthWrite: false }));
  glass.position.set(BATH.mir.x, (BATH.mir.y0 + BATH.mir.y1) / 2, BATH.ZW - .005); scene.add(glass);
  // the black cloth that covers a mirror (Leo's house): hangs over the frame
  const cloth = new THREE.Group(); { const m = mat('#16161c', { roughness: 1 }); B(cloth, BATH.mir.w + .3, BATH.mir.y1 - BATH.mir.y0 + .35, .03, m, 0, 0, 0); B(cloth, BATH.mir.w + .3, .05, .12, m, 0, (BATH.mir.y1 - BATH.mir.y0 + .35) / 2, -.05); }
  cloth.position.set(BATH.mir.x, (BATH.mir.y0 + BATH.mir.y1) / 2 - .05, BATH.ZW + .04); cloth.visible = false; scene.add(cloth);
  // lights, symmetric about the mirror wall (so a reflection is lit like the person): a ceiling light per side, soft fill, window light
  const hemi = new THREE.HemisphereLight('#f4f8ff', '#9a8f80', .9); scene.add(hemi);
  for (const z of [0, 2 * BATH.ZW]) { const p = new THREE.PointLight('#fff2de', 5, 9, 1.4); p.position.set(0, BATH.h - .25, z); scene.add(p); }
  B(scene, .5, .05, .5, '#ffffff', 0, BATH.h - .03, 0, { cast: false }); glow(scene, '#fff2de', .9, 0, BATH.h - .1, 0, .25);
  return { scene, real, mirror, glass, cloth, exp: .85, env: .55 };
}

// a black eye for a character's reflection: a soft dark patch round the left eye, on the head
export function blackEye(ch) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(.11, 20), new THREE.MeshBasicMaterial({ color: '#4a2a5a', transparent: true, opacity: .75, depthWrite: false }));
  m.position.set(ch.HW * .24, -ch.HH * .02, ch.HW * .5 + .004); m.scale.set(1.15, .85, 1); m.renderOrder = 3; ch.head.add(m); return m;
}
