// node tools/sheet.cjs [pos=0.5] [from] [to] -> out/sheet_*.jpg : one frame per shot
const { chromium } = require('playwright'); const serve = require('./serve.cjs'); const path = require('path'); const fs = require('fs'); const { execFileSync } = require('child_process');
(async () => {
  const root = path.resolve(__dirname, '..'); const { server, port } = await serve(root); const pos = +(process.argv[2] || .5); const from = +(process.argv[3] || 0), to = +(process.argv[4] || 999); const W = +(process.argv[5] || 360);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); p.on('console', m => m.type() === 'error' && console.log('[page]', m.text()));
  await p.goto(`http://127.0.0.1:${port}/debug.html?w=${W}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  const shots = await p.evaluate(() => window.shots); const dir = path.join(root, 'out/frames'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let n = 0; const t0 = Date.now();
  for (let i = Math.max(0, from); i < Math.min(shots.length, to + 1); i++) { const [a, z] = shots[i]; const f = Math.round((a + (z - a) * pos) * 30); const d = await p.evaluate(f => window.frame(f), f); fs.writeFileSync(path.join(dir, `f${String(n++).padStart(3, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
  console.log('shots', shots.length, 'rendered', n, 'in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  await b.close(); server.close();
  const cols = 8; const rows = Math.ceil(n / cols);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '1', '-i', path.join(dir, 'f%03d.jpg'), '-vf', `scale=${W === 360 ? 180 : W / 2}:-1,tile=${cols}x${rows}`, '-frames:v', '1', '-q:v', '3', path.join(root, `out/sheet_${from}_${pos}.jpg`)]);
})();
