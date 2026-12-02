// node tools/overlap_debug.cjs <ep> <time_s> [nameA] [nameB]
// Explains an overlap that tools/overlap.cjs reported: prints every body's position at that time and, for the pair,
// which parts intersect (geometry type and box corner), so you can tell an arm swing from a real collision.
const { chromium } = require('playwright'); const serve = require('./serve.cjs'); const path = require('path');
(async () => { const [ep = 'ep03', ts = '0', A = '', Bn = ''] = process.argv.slice(2);
  const { server, port } = await serve(path.resolve(__dirname, '..')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage();
  await p.addInitScript(() => { window.NO_DRAW = true; }); await p.goto(`http://127.0.0.1:${port}/debug.html?w=60&ep=${ep}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  console.log(await p.evaluate(async ({ ts, A, Bn }) => { const THREE = await import('three'); window.film.render(Math.round(+ts * window.TL.fps)); const B = window.film.bodies();
    const lines = Object.entries(B).map(([k, o]) => `${k} at ${o.position.toArray().map(v => v.toFixed(2)).join(', ')}`);
    if (A && Bn && B[A] && B[Bn]) { const { OBB } = await import('three/examples/jsm/math/OBB.js');
      const parts = (o) => { const L = []; o.updateMatrixWorld(true); o.traverse(m => { if (!m.isMesh || !m.visible) return; let v = m; while (v) { if (!v.visible) return; v = v.parent; } const mt = Array.isArray(m.material) ? m.material[0] : m.material; if (mt.transparent) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = new OBB().fromBox3(m.geometry.boundingBox); b.applyMatrix4(m.matrixWorld); L.push([m, b]); }); return L; };
      const f = (v) => v.toArray().map(x => x.toFixed(2)).join(',');
      for (const [a, x] of parts(B[A])) for (const [c, y] of parts(B[Bn])) if (x.intersectsOBB(y)) lines.push(`  ${A} ${a.name || a.geometry.type} centre ${f(x.center)} size ${f(x.halfSize.clone().multiplyScalar(2))}  x  ${Bn} ${c.name || c.geometry.type} centre ${f(y.center)} size ${f(y.halfSize.clone().multiplyScalar(2))}`); }
    return lines.join('\n'); }, { ts, A, Bn }));
  await b.close(); server.close(); })();
