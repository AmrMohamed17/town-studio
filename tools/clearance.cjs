// node tools/clearance.cjs [ep=ep05x] [near=0.8] [share=0.25] -> a list of shots whose camera is blocked
// For every shot at k = .02 .25 .5 .75 .98: casts a 7x11 grid of rays from the camera through the frame and measures the first hit.
// A shot is flagged when at least `share` of the rays hit something nearer than `near` metres (a railing, a lamp post, a wall,
// an arm filling the frame), or when the centre ray hits within near/2. Sets, kit buildings, props and characters all count;
// particles, sprites, lines and see-through effects do not. Writes out/clearance.json.
const { chromium } = require('playwright'); const serve = require('./serve.cjs'); const path = require('path'); const fs = require('fs');
(async () => { const root = path.resolve(__dirname, '..'); const ep = process.argv[2] || 'ep05x'; const NEAR = +(process.argv[3] || .8), SHARE = +(process.argv[4] || .25);
  const { server, port } = await serve(root);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage();
  await p.goto(`http://127.0.0.1:${port}/debug.html?w=60&ep=${ep}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  const res = await p.evaluate(async ({ NEAR, SHARE }) => {
    const THREE = await import('three'); const film = window.film; const out = []; const rc = new THREE.Raycaster(); window.NO_DRAW = 1;
    const usable = (o) => { if (!o.visible) return false; for (let q = o; q; q = q.parent) if (!q.visible) return false;
      if (o.isPoints || o.isLine || o.isSprite) return false; const m = o.material; if (!m || (m.transparent && (m.opacity < .5 || m.depthWrite === false))) return false; return o.isMesh; };
    for (let i = 0; i < film.shots.length; i++) { const s = film.shots[i]; const bad = [];
      for (const k of [.02, .25, .5, .75, .98]) { const T = s.t0 + k * (s.t1 - s.t0); film.render(Math.round(T * 30));
        const cam = film.X.cam; cam.updateMatrixWorld(true); const scene = s.set === 'town' ? film.X.town.scene : film.X.SCN[s.set].scene; scene.updateMatrixWorld(true);
        const objs = []; scene.traverse(o => { if (usable(o)) objs.push(o); });
        let near = 0, n = 0, centre = Infinity;
        for (let a = 0; a < 7; a++) for (let c = 0; c < 11; c++) { const x = -.85 + a * (1.7 / 6), y = -.85 + c * (1.7 / 10); rc.setFromCamera(new THREE.Vector2(x, y), cam); rc.near = .01; rc.far = 30;
          const h = rc.intersectObjects(objs, false)[0]; n++; const d = h ? h.distance : Infinity; if (d < NEAR) near++; if (a === 3 && c === 5) centre = d; }
        if (near / n >= SHARE || centre < NEAR / 2) bad.push({ k, T: +T.toFixed(2), near: +(near / n).toFixed(2), centre: +centre.toFixed(2) }); }
      if (bad.length) out.push({ shot: i, set: s.set, t0: +s.t0.toFixed(2), t1: +s.t1.toFixed(2), bad }); }
    return out; }, { NEAR, SHARE });
  fs.writeFileSync(path.join(root, 'out/clearance.json'), JSON.stringify(res, null, 1));
  for (const r of res) console.log(`shot ${r.shot} ${r.set} ${r.t0}-${r.t1}: ` + r.bad.map(x => `k${x.k} near ${x.near} centre ${x.centre}`).join('; '));
  console.log(res.length ? `${res.length} shots blocked` : 'clear'); await b.close(); server.close(); })();
