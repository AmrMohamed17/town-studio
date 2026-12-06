// node tools/look.cjs '<json list of {t, p:[x,y,z], tg:[x,y,z], fov}>' [w] -> out/look/l*.jpg + out/look_sheet.jpg
// A free camera at the given time (the shot at that time decides the set, light and actors): for set previews and checks.
const { chromium } = require('playwright'); const serve = require('./serve.cjs'); const path = require('path'); const fs = require('fs'); const { execFileSync } = require('child_process');
(async () => { const root = path.resolve(__dirname, '..'); const L = JSON.parse(process.argv[2]); const W = +(process.argv[3] || 360); const { server, port } = await serve(root);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage();
  await p.goto(`http://127.0.0.1:${port}/debug.html?w=${W}&ep=${process.env.EP || 'ep05x'}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  const dir = path.join(root, 'out/look'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); let n = 0;
  for (const v of L) { const d = await p.evaluate((v) => { window.CAM = { p: v.p, t: v.tg, fov: v.fov || 50 }; return window.frame(Math.round(v.t * 30)); }, v); fs.writeFileSync(path.join(dir, `l${String(n++).padStart(3, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); server.close(); execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '1', '-i', path.join(dir, 'l%03d.jpg'), '-vf', `tile=${Math.min(n, 4)}x${Math.ceil(n / 4)}`, '-frames:v', '1', '-q:v', '3', path.join(root, 'out/look_sheet.jpg')]); })();
