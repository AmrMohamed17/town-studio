// node tools/quickpic.cjs [t0] [t1] [w] -> out/qp.mp4 (10 fps, quick local proxy for match_episode's picture rows), then prints motion/brightness
// EP=ep04. Frames come from debug.html like tools/frames.cjs; the numbers approximate a Lambda render (calibrate once against a real preview).
const { chromium } = require('playwright'); const serve = require('./serve.cjs'); const path = require('path'); const fs = require('fs'); const { execFileSync } = require('child_process');
(async () => { const root = path.resolve(__dirname, '..'); const { server, port } = await serve(root);
  const t0 = +(process.argv[2] || 0), W = +(process.argv[4] || 180);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
  await p.goto(`http://127.0.0.1:${port}/debug.html?w=${W}&ep=${process.env.EP || 'ep04'}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  const dur = await p.evaluate(() => window.duration || 0); const t1 = +(process.argv[3] || dur || 114);
  const dir = path.join(root, 'out/qp'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); let n = 0;
  for (let t = t0; t < t1; t += .1) { const d = await p.evaluate(f => window.frame(f), Math.round(t * 30)); fs.writeFileSync(path.join(dir, `f${String(n++).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); server.close();
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '10', '-i', path.join(dir, 'f%05d.jpg'), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', path.join(root, 'out/qp.mp4')]);
  console.log(execFileSync(path.join(root, '.venv/bin/python'), ['-c', `import sys;sys.path.insert(0,'tools');import match_episode as m;print(m.picture('out/qp.mp4'))`], { cwd: root }).toString()); })();
