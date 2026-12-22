// node kareler.js <klasör> <k> <n> <işçi> [t0] [t1] : kareleri paralel çizer, var olanı atlar
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const MT = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html' };
const srv = http.createServer((q, r) => { const f = path.join(__dirname, '..', decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
(async () => {
  const [dir, k, n, w, a = '0', z = String((await import(`../${process.env.DEMO || 'demo-sinema'}/story.mjs`)).DUR)] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true }); await new Promise((r) => srv.listen(0, r));
  const F = []; for (let i = Math.round(+a * 30); i < Math.round(+z * 30); i++) { const f = path.join(dir, String(i).padStart(4, '0') + '.jpg'); if (!fs.existsSync(f)) F.push([i, f]); }
  const t0 = Date.now(); let done = 0;
  await Promise.all(Array.from({ length: +w }, async () => {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage(); p.on('pageerror', (e) => console.log('[e]', e.message)); p.setDefaultTimeout(600000);
    await p.goto(`http://localhost:${srv.address().port}/${process.env.DEMO || 'demo-sinema'}/index.html?k=${k}&n=${n}`); await p.waitForFunction('window.READY');
    while (F.length) { const [i, f] = F.shift(); const d = await p.evaluate((t) => renderFrame(t), i / 30); fs.writeFileSync(f + '.tmp', Buffer.from(d, 'base64')); fs.renameSync(f + '.tmp', f); done++; if (done % 20 === 0) console.log(done, 'kare', ((Date.now() - t0) / 1000 / done).toFixed(2), 's/kare'); }
    await b.close();
  })); srv.close(); console.log('bitti', (Date.now() - t0) / 1000);
})();
