// node tools/anchors.cjs <ep> <time_s> <name1,name2,...>
// Prints where characters' head, face, feet and hands are at a time (to place cameras, check who lies which way, aim a grab).
const { chromium } = require('playwright'); const serve = require('./serve.cjs'); const path = require('path');
(async () => { const [ep, ts, names] = process.argv.slice(2);
  const { server, port } = await serve(path.resolve(__dirname, '..')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage();
  await p.addInitScript(() => { window.NO_DRAW = true; }); await p.goto(`http://127.0.0.1:${port}/debug.html?w=60&ep=${ep}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  console.log(await p.evaluate(({ ts, names }) => { window.film.render(Math.round(+ts * window.TL.fps)); return names.split(',').map(n => { const c = window.film.cast[n]; return n + ' ' + ['head', 'face', 'feet', 'handL', 'handR'].map(a => a + '=' + c.anchor(a).toArray().map(v => v.toFixed(2)).join(',')).join(' '); }).join('\n'); }, { ts, names }));
  await b.close(); server.close(); })();
