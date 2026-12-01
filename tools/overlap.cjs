// node tools/overlap.cjs [ep=ep03] [step=0.1] [tol=0.02]
// Finds bodies passing through each other: for every shot, renders a frame every `step` seconds and tests every body part
// (each box of each character, the ladder, the car...) of one body against every part of the others. A pair the shot allows
// (shot.allow, e.g. a hug) is skipped. Reports: shot, time, the pair, and how deep they overlap. Exit code 1 if anything is found.
// The episode's film must return bodies(): { name: Object3D } of the visible bodies (see src/episodes/ep03/film.js).
const { chromium } = require('playwright'); const serve = require('./serve.cjs'); const path = require('path');
(async () => {
  const ep = process.argv[2] || 'ep03', step = +(process.argv[3] || .1), tol = +(process.argv[4] || .02);
  const root = path.resolve(__dirname, '..'); const { server, port } = await serve(root);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
  await p.addInitScript(() => { window.NO_DRAW = true; });  // films that support it skip drawing: only positions are needed
  await p.goto(`http://127.0.0.1:${port}/debug.html?w=60&ep=${ep}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  const res = await p.evaluate(async ({ step, tol }) => {
    const THREE = await import('three'); const film = window.film, fps = window.TL.fps, out = [];
    const parts = (obj) => { const L = []; obj.updateMatrixWorld(true); obj.traverse(o => {
      if (!o.isMesh || !o.visible) return; let v = o; while (v) { if (!v.visible) return; v = v.parent; }   // hidden parts (floaties off, ...) do not count
      const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.transparent || o.isPoints) return;   // faces, shadows, glows
      const bb = new THREE.Box3().setFromObject(o); const c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3()).multiplyScalar(.42);   // shrink 16%: rotated boxes are inflated
      L.push(new THREE.Box3(c.clone().sub(s), c.clone().add(s))); }); return L; };
    for (let si = 0; si < film.shots.length; si++) {
      const s = film.shots[si], allow = new Set((s.allow || []).map(a => [...a].sort().join('+')));
      const worst = {};
      for (let T = Math.max(0, s.t0 + .02); T < s.t1 - .01; T += step) {
        film.render(Math.round(T * fps)); const B = film.bodies(); const names = Object.keys(B); const P = {}; for (const n of names) P[n] = parts(B[n]);
        for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
          const key = [names[i], names[j]].sort().join('+'); if (allow.has(key)) continue;
          let depth = 0; for (const a of P[names[i]]) for (const c of P[names[j]]) { if (!a.intersectsBox(c)) continue; const I = a.clone().intersect(c), sz = I.getSize(new THREE.Vector3()); depth = Math.max(depth, Math.min(sz.x, sz.y, sz.z)); }
          if (depth > tol && (!worst[key] || depth > worst[key].depth)) worst[key] = { shot: si, t: +T.toFixed(2), pair: key, depth: +depth.toFixed(3) };
        }
      }
      out.push(...Object.values(worst));
    }
    return out;
  }, { step, tol });
  if (!res.length) console.log('no overlaps'); else { console.log(res.length, 'overlap(s):'); for (const r of res) console.log(`  shot ${r.shot} at ${r.t}s: ${r.pair} (${(r.depth * 100).toFixed(0)} cm)`); }
  await b.close(); server.close(); process.exit(res.length ? 1 : 0);
})();
