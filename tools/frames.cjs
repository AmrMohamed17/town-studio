// node tools/frames.cjs t1,t2,... [w] -> out/fr_*.jpg + out/fr_sheet.jpg (times in seconds)
const { chromium } = require('playwright'); const serve = require('./serve.cjs'); const path = require('path'); const fs = require('fs'); const { execFileSync } = require('child_process');
(async () => { const root = path.resolve(__dirname, '..'); const { server, port } = await serve(root); const ts = process.argv[2].split(',').map(Number); const W = +(process.argv[3] || 360);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
  await p.goto(`http://127.0.0.1:${port}/debug.html?w=${W}&ep=${process.env.EP || 'ep02'}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  const dir = path.join(root, 'out/fr'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); let n = 0;
  for (const t of ts) { const d = await p.evaluate(f => window.frame(f), Math.round(t * 30)); fs.writeFileSync(path.join(dir, `f${String(n++).padStart(3, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); server.close(); execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '1', '-i', path.join(dir, 'f%03d.jpg'), '-vf', `tile=${Math.min(n, 6)}x${Math.ceil(n / 6)}`, '-frames:v', '1', '-q:v', '3', path.join(root, 'out/fr_sheet.jpg')]); })();
