// node tools/shots_json.cjs [ep=ep02] -> episodes/<ep>/shots.json : [{t0, t1, set, mode, b0, flashback}] for the mixer
const { chromium } = require('playwright'); const serve = require('./serve.cjs'); const path = require('path'); const fs = require('fs');
(async () => { const root = path.resolve(__dirname, '..'); const ep = process.argv[2] || 'ep02'; const { server, port } = await serve(root);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage();
  await p.goto(`http://127.0.0.1:${port}/debug.html?w=60&ep=${ep}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  const s = await p.evaluate(() => window.film.shots.map(x => ({ t0: x.t0, t1: x.t1, set: x.set, mode: x.mode, b0: x.b0, flashback: !!(x.meta && x.meta.grade && x.meta.grade.sat < .6) })));
  fs.writeFileSync(path.join(root, 'episodes', ep, 'shots.json'), JSON.stringify(s)); console.log(s.length, 'shots'); await b.close(); server.close(); })();
