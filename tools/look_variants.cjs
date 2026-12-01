// node tools/look_variants.cjs <ep> '<json array of LOOKV variants>' t1,t2,... [width=300]
// Renders the same frames with each look variant (the film reads window.LOOKV: tm, exp, hemi, env, sun, ao) and stacks them:
// one row per variant -> out/variants.jpg. Used to pick episode 3's look by eye (Neutral, exp 1.05, hemi .5, env .5).
const { chromium } = require('playwright'); const serve = require('./serve.cjs'); const path = require('path'); const fs = require('fs'); const { execFileSync } = require('child_process');
(async () => { const root = path.resolve(__dirname, '..'); const [ep, vj, tj, w = '300'] = process.argv.slice(2); const V = JSON.parse(vj), times = tj.split(',').map(Number);
  const { server, port } = await serve(root); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const tmp = path.join(root, 'out', 'variants_tmp'); fs.mkdirSync(tmp, { recursive: true });
  for (let vi = 0; vi < V.length; vi++) { const p = await b.newPage(); await p.addInitScript(v => { window.LOOKV = v; }, V[vi]);
    await p.goto(`http://127.0.0.1:${port}/debug.html?w=${w}&ep=${ep}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
    for (const t of times) { const d = await p.evaluate(f => window.frame(f), Math.round(t * 30)); fs.writeFileSync(path.join(tmp, `v${vi}_${t}.jpg`), Buffer.from(d.split(',')[1], 'base64')); } await p.close(); }
  const n = times.length, args = []; V.forEach((_, vi) => times.forEach(t => args.push('-i', path.join(tmp, `v${vi}_${t}.jpg`))));
  const fc = V.map((_, ri) => times.map((_, ci) => `[${ri * n + ci}]`).join('') + `hstack=${n}[r${ri}]`).join(';') + ';' + V.map((_, ri) => `[r${ri}]`).join('') + `vstack=${V.length}`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...args, '-filter_complex', fc, path.join(root, 'out', 'variants.jpg')]); await b.close(); server.close(); console.log('out/variants.jpg'); })();
