// node tools/overlap.cjs [ep=ep03] [step=0.1] [tol=0.02]
// Finds bodies passing through each other: for every shot, renders a frame every `step` seconds and tests every body part
// (each box of each character, the ladder, the car...) of one body against every part of the others. A pair the shot allows
// (shot.allow, e.g. a hug) is skipped. A pair the shot marks as touching (shot.touch, e.g. hands on a ladder) may meet only with
// hands (at most 3.5 cm deep, resting on the surface) and shoes (at most 7 cm, a toe on a rung); any other part, or a hand sunk deeper, is reported.
// Reports: shot, time, the pair, and how deep they overlap. Exit code 1 if anything is found.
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
    const THREE = await import('three'); const { OBB } = await import('three/examples/jsm/math/OBB.js'); const film = window.film, fps = window.TL.fps, out = [];
    // every visible solid part as an oriented box (it turns with the part: leaning ladder rails, raised arms, rotated bodies)
    const parts = (obj) => { const L = []; obj.updateMatrixWorld(true); obj.traverse(o => {
      if (!o.isMesh || !o.visible) return; let v = o; while (v) { if (!v.visible) return; v = v.parent; }   // hidden parts (floaties off, ...) do not count
      const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.transparent || o.isPoints) return;   // faces, shadows, glows
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = new OBB().fromBox3(o.geometry.boundingBox); b.applyMatrix4(o.matrixWorld);
      b.limb = o.name === 'hand' ? .035 : o.name === 'shoe' ? .07 : 0; L.push(b); }); return L; };   // limb: how deep a touching hand / shoe may rest (a toe hooked on a rung)
    // penetration depth of two oriented boxes: the largest equal shrink of both that still leaves them intersecting
    const depthOf = (a, c) => { if (!a.intersectsOBB(c)) return 0; let lo = 0, hi = .4; for (let it = 0; it < 7; it++) { const m = (lo + hi) / 2; const A = a.clone(), Cc = c.clone();
        A.halfSize.subScalar(m / 2).max(new THREE.Vector3(.001, .001, .001)); Cc.halfSize.subScalar(m / 2).max(new THREE.Vector3(.001, .001, .001)); if (A.intersectsOBB(Cc)) lo = m; else hi = m; } return lo; };
    for (let si = 0; si < film.shots.length; si++) {
      const s = film.shots[si], allow = new Set((s.allow || []).map(a => [...a].sort().join('+'))), touch = new Set((s.touch || []).map(a => [...a].sort().join('+')));
      const worst = {};
      for (let T = Math.max(0, s.t0 + .02); T < s.t1 - .01; T += step) {
        film.render(Math.round(T * fps)); const B = film.bodies(); const names = Object.keys(B); const P = {}; for (const n of names) P[n] = parts(B[n]);
        for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
          const key = [names[i], names[j]].sort().join('+'); if (allow.has(key)) continue;
          const tch = touch.has(key); let depth = 0; for (const a of P[names[i]]) for (const c of P[names[j]]) { let dd = depthOf(a, c); if (tch && (a.limb || c.limb)) dd = dd > Math.max(a.limb || 0, c.limb || 0) ? dd : 0; depth = Math.max(depth, dd); }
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
