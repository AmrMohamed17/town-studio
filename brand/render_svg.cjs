// node brand/render_svg.cjs <in.svg> <out.png> <width> [height] : rasterise an SVG with Chromium
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [inp, out, w, h] = process.argv.slice(2); const W = +w, H = +(h || w);
  const b = await chromium.launch(); const p = await b.newPage(); await p.setViewportSize({ width: W, height: H });
  const svg = fs.readFileSync(inp, 'utf8').replace(/<svg([^>]*?) width="[^"]*" height="[^"]*"/, `<svg$1 width="${W}" height="${H}"`);
  await p.setContent(`<!doctype html><html><body style="margin:0">${svg}</body></html>`); await p.screenshot({ path: out }); await b.close(); console.log('wrote', out, W, H); })();
