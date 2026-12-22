// node shot.js t1,t2,... out.png [k] [n] [query]  -> kontrol kareleri tek sayfada
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'); const { execFileSync } = require('child_process');
const MT = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(__dirname, '..', decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  const [ts, o, k = '0.4', n = '4', extra = ''] = process.argv.slice(2); await new Promise((r) => srv.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage();
  let nc=0; p.on('console', (m) => !/stall|useProgram/.test(m.text()) && nc++<4 && console.log('[c]', m.text().slice(0, 1500))); p.on('pageerror', (e) => console.log('[e]', e.message));
  await p.goto(`http://localhost:${srv.address().port}/demo-stiller/index.html?stil=${process.env.STIL}&k=${k}&n=${n}${extra}`); await p.waitForFunction('window.READY', null, { timeout: 120000 });
  const L = ts.split(',').map(Number), fl = [];
  for (const t of L) { const d = await p.evaluate(([t]) => renderFrame(t), [t]); const f = `${require('os').tmpdir()}/_${process.env.STIL}${process.pid}_${fl.length}.jpg`; fs.writeFileSync(f, Buffer.from(d, 'base64')); fl.push(f); console.log(t, Math.round(await p.evaluate('lastMs')), 'ms'); }
  const c = Math.min(6, fl.length), r = Math.ceil(fl.length / c); execFileSync('ffmpeg', ['-v', 'error', '-y', ...fl.flatMap((f) => ['-i', f]), '-filter_complex', fl.map((_, i) => `[${i}]scale=${process.env.SW || 360}:-1[a${i}]`).join(';') + ';' + (fl.length > 1 ? fl.map((_, i) => `[a${i}]`).join('') + `xstack=inputs=${fl.length}:fill=black:layout=${fl.map((_, i) => `${(i % c) * (process.env.SW || 360)}_${Math.floor(i / c) * Math.round((process.env.SW || 360) * 16 / 9)}`).join('|')}` : '[a0]null'), '-frames:v', '1', o]);
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
