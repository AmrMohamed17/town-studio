// Episode 3 "One Undo": the family house at the south end of Main Street (world x -13, z 45, front facing +x toward the street),
// with an eave gutter Dad can hang from, a TV antenna, a ladder that can lean, slide and fall, a tree for the lightning,
// an above-ground pool beside the house, a passing car, rain and a lightning bolt. Everything is plain boxes, like episode 1.
import * as THREE from 'three';
import { mat } from '../../engine/blocky.js';
import { B, ctex } from '../../engine/world.js';

export const HOME = { x: -13, z: 45, w: 7, d: 6, h: 3.4 };  // house centre and size (local: x = width along the street, z = depth toward the street)
// world helpers for the house frame: local (lx, ly, lz) -> world, the front faces +x
export const homeW = (lx, ly, lz) => [HOME.x + lz, ly, HOME.z - lx];

export function makeHome(scene) {
  const g = new THREE.Group(); g.position.set(HOME.x, 0, HOME.z); g.rotation.y = Math.PI / 2; scene.add(g);
  const { w, d, h } = HOME;
  const sid = ctex(256, 256, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 16) { c.fillStyle = 'rgba(0,0,0,.10)'; c.fillRect(0, y + 13, 256, 3); } }, [3, 2]);
  B(g, w, h, d, new THREE.MeshStandardMaterial({ color: '#7fb8d8', map: sid, roughness: .9 }), 0, h / 2, 0); B(g, w + .2, .25, d + .2, '#cfc6b4', 0, .12, 0);
  // gable roof with the ridge along the front, so the front has an eave (and a gutter) at wall height
  const rs = new THREE.Shape(); rs.moveTo(-d / 2 - .45, 0); rs.lineTo(0, 2.3); rs.lineTo(d / 2 + .45, 0); rs.closePath();
  const rg = new THREE.ExtrudeGeometry(rs, { depth: w + .6, bevelEnabled: false }); rg.translate(0, 0, -(w + .6) / 2); rg.rotateY(Math.PI / 2);
  const roof = new THREE.Mesh(rg, mat('#b8483a', { roughness: .85 })); roof.position.y = h; roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
  const gutter = new THREE.Group(); gutter.position.set(0, h - .02, d / 2 + .5); g.add(gutter);
  B(gutter, w + .6, .16, .2, mat('#e9e4d8', { roughness: .5 }), 0, 0, 0);
  // the bendable middle piece of the gutter, where Dad hangs
  const bend = new THREE.Group(); bend.position.set(-1.2, 0, 0); gutter.add(bend); B(bend, 1.6, .18, .22, mat('#d9d3c6', { roughness: .5 }), 0, 0, .01);
  // TV antenna on the roof
  const ant = new THREE.Group(); ant.position.set(-1.2, h + 1.7, .9); g.add(ant);  // world (-12.1, 5.1, 46.2), above the ladder
  B(ant, .07, 1.8, .07, '#8a9099', 0, .9, 0); for (const [y, L] of [[1.5, 1.3], [1.15, 1.0], [.8, .7]]) B(ant, L, .05, .05, '#8a9099', 0, y, 0);
  // door, windows, step, bushes
  B(g, 1.15, 2.1, .14, '#6b4329', -1.4, 1.3, d / 2 + .05); B(g, 1.6, .22, 1.0, '#bdb4a2', -1.4, .2, d / 2 + .5); B(g, .12, .12, .1, '#e8c65a', -1.0, 1.3, d / 2 + .14);
  const win = new THREE.MeshStandardMaterial({ color: '#9fc6e0', roughness: .25, emissive: '#ffcf7a', emissiveIntensity: 0 });
  for (const wx of [1.4, -3.0 + .3]) { B(g, 1.3, 1.2, .1, win, wx + (wx > 0 ? 0 : 0), 2.0, d / 2 + .03, { cast: false }); B(g, 1.5, .12, .16, '#f4efe4', wx, 1.34, d / 2 + .06); }
  for (let i = 0; i < 3; i++) B(g, 1.0, .7, .9, '#4f8a45', .4 + i * 1.05, .4, d / 2 + .7, { r: .25 });
  // lawn and a path to the sidewalk
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(10.3, 28), mat('#78ad55', { roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set(-10.85, .02, HOME.z + 1); lawn.receiveShadow = true; scene.add(lawn);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.1), mat('#cfc8b8', { roughness: 1 })); path.rotation.x = -Math.PI / 2; path.position.set(-7.6, .025, HOME.z + 1.4); scene.add(path);
  // the tree the lightning hits (beside the front yard)
  const tree = new THREE.Group(); tree.position.set(-6.4, 0, 49.8); scene.add(tree);
  { const tr = new THREE.Mesh(new THREE.CylinderGeometry(.22, .32, 2.6, 8), mat('#6a4a30')); tr.position.y = 1.3; tr.castShadow = true; tree.add(tr);
    for (const [y, s] of [[3.0, 1.5], [3.9, 1.15], [4.6, .8]]) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), mat('#4f9a4a', { flatShading: true })); c.position.y = y; c.castShadow = true; tree.add(c); } }
  // above-ground pool beside the house
  const pool = new THREE.Group(); pool.position.set(-7.4, 0, 52.4); scene.add(pool);
  B(pool, 3.4, .62, 2.4, mat('#f2f2ee', { roughness: .6 }), 0, .31, 0);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.1), new THREE.MeshStandardMaterial({ color: '#3fa8e0', roughness: .15, metalness: .1, transparent: true, opacity: .88 }));
  water.rotation.x = -Math.PI / 2; water.position.y = .64; pool.add(water); B(pool, 3.5, .06, 2.5, mat('#3f8fd0', { roughness: .4 }), 0, .63, 0, { cast: false });
  water.renderOrder = 2;
  // neighbours' houses on both sides so the street looks lived in
  for (const [x, z, col] of [[-13, 33.5, '#e8c07a'], [-13, 56.5, '#d98a8a'], [13, 39, '#a8c88a'], [13, 51, '#c8b8e0']]) {
    const n = new THREE.Group(); n.position.set(x, 0, z); n.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(n);
    B(n, 6.6, 3.6, 6, new THREE.MeshStandardMaterial({ color: col, map: sid, roughness: .9 }), 0, 1.8, 0);
    const s2 = new THREE.Shape(); s2.moveTo(-3.75, 0); s2.lineTo(0, 2.3); s2.lineTo(3.75, 0); s2.closePath(); const rg2 = new THREE.ExtrudeGeometry(s2, { depth: 6.8, bevelEnabled: false }); rg2.translate(0, 0, -3.4);
    const rm = new THREE.Mesh(rg2, mat('#6a5a55', { roughness: .85 })); rm.position.y = 3.6; rm.castShadow = true; n.add(rm);
    B(n, 1.1, 2.1, .14, '#5a3a24', -1, 1.25, 3.05); B(n, 1.3, 1.2, .1, win, 1.6, 2.0, 3.03, { cast: false });
  }
  return { group: g, gutter, bend, ant, tree, pool, water, win };
}

// a wooden ladder: base at the origin, leaning along +y; rotate the group about x to lean or fall
export function makeLadder() {
  const g = new THREE.Group(); const L = 3.9, wood = mat('#c89a5a', { roughness: .8 });
  // rails side by side along local z (parallel to the wall when the ladder leans about z), rungs between them
  for (const s of [-1, 1]) B(g, .07, L, .07, wood, 0, L / 2, s * .24);
  for (let i = 0; i < 12; i++) B(g, .05, .05, .5, wood, 0, .28 + i * .31, 0);
  g.userData.L = L; g.userData.rung = (i) => .28 + i * .31; return g;
}

// a simple blocky car (body, cabin, wheels), driving along -z when rotation.y = PI
export function makeCar(color = '#c8483f') {
  const g = new THREE.Group();
  B(g, 1.9, .62, 4.1, color, 0, .62, 0, { r: .18, m: { roughness: .35, metalness: .2 } }); B(g, 1.7, .62, 2.1, color, 0, 1.2, -.25, { r: .16, m: { roughness: .35, metalness: .2 } });
  B(g, 1.72, .46, 1.9, new THREE.MeshStandardMaterial({ color: '#2a3442', roughness: .15, metalness: .3 }), 0, 1.22, -.25, { cast: false });
  for (const [x, z] of [[-.9, 1.3], [.9, 1.3], [-.9, -1.3], [.9, -1.3]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .25, 14), mat('#1c1c22')); w.rotation.z = Math.PI / 2; w.position.set(x, .34, z); w.castShadow = true; g.add(w); }
  for (const s of [-1, 1]) B(g, .3, .16, .05, new THREE.MeshBasicMaterial({ color: '#fff4c8', toneMapped: false }), s * .6, .7, 2.06, { cast: false });
  return g;
}

// rain: streaks around a point; dir -1 falls, +1 flies back up (the undo)
export function makeRain(n = 900) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#a9b8cf', transparent: true, opacity: .3, depthWrite: false }));
  lines.frustumCulled = false;
  const update = (T, c, dir = -1, R = 7, top = 9) => {
    const p = geo.attributes.position;
    for (let i = 0; i < n; i++) {
      const r = (k) => ((Math.sin(i * 91.7 + k * 13.1) * 43758.5453) % 1 + 1) % 1;
      const sp = 7 + r(4) * 3, y = ((r(2) * top + dir * T * sp) % top + top) % top;
      const x = c[0] + (r(1) - .5) * 2 * R, z = c[2] + (r(3) - .5) * 2 * R;
      p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x - .05, y + .32, z - .02);
    }
    p.needsUpdate = true;
  };
  return { lines, update };
}

// lightning bolt: a jagged emissive line from the sky to a point
export function makeBolt() {
  const pts = []; let x = 0, z = 0; for (let i = 0; i <= 10; i++) { pts.push(new THREE.Vector3(x, 16 - i * 1.6, z)); x += (Math.sin(i * 7.3) * .9); z += Math.cos(i * 5.1) * .5; }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#fff9e0', toneMapped: false, transparent: true }));
  line.frustumCulled = false; return line;
}
