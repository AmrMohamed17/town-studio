// node brand/banner.cjs -> brand/youtube_banner_2560x1440.png : white, the moose and the tagline, all inside
// YouTube's safe area (the centre 1546x423 that every device shows)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const dir = __dirname, F = (w) => 'data:font/woff2;base64,' + fs.readFileSync(path.resolve(dir, `../node_modules/@fontsource/poppins/files/poppins-latin-${w}-normal.woff2`)).toString('base64');
const mark = fs.readFileSync(path.join(dir, 'moose_mark.svg'), 'utf8').replace(/width="[^"]*" height="[^"]*"/, 'height="380" style="display:block"');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:P;src:url(${F(800)}) format('woff2');font-weight:800}@font-face{font-family:P;src:url(${F(500)}) format('woff2');font-weight:500}
html,body{margin:0;width:2560px;height:1440px;background:#fff;font-family:P}
.g{position:absolute;left:0;top:508px;width:2560px;height:423px;display:flex;align-items:center;justify-content:center;gap:90px}
.t1{font-weight:800;font-size:92px;line-height:1.04;color:#14282b;letter-spacing:.3px}.t2{font-weight:500;font-size:44px;margin-top:22px;color:#ab7d4c}
</style></head><body><div class="g">${mark}<div><div class="t1">Every town has<br>one strange rule.</div><div class="t2">New story every day</div></div></div></body></html>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.setViewportSize({ width: 2560, height: 1440 }); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => { const g = document.querySelector('.g'); const k = [...g.children].map(e => e.getBoundingClientRect()); return [Math.min(...k.map(x => x.left)), Math.min(...k.map(x => x.top)), Math.max(...k.map(x => x.right)), Math.max(...k.map(x => x.bottom))]; });
  console.log('content box', r.map(Math.round), 'safe area 507,508,2053,931'); await p.screenshot({ path: path.join(dir, 'youtube_banner_2560x1440.png') }); await b.close(); })();
