// node ciz.cjs --bak <stil> t1,t2,... <çıktı.jpg> [k] [n] [genişlik] [sütun]   -> kontrol kareleri
// node ciz.cjs <stil> <k> <n> <işçi>                                           -> bütün kareler uretim/kare-<stil>/ (var olanı atlar)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const TUR = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(__dirname, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TUR[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
async function ac(stil, k, n) {
  const b = await chromium.launch({ args: GL }), p = await b.newPage(); let c = 0, hata = null;
  p.on('console', (m) => !/stall|useProgram/.test(m.text()) && c++ < 6 && console.log('[c]', m.text().slice(0, 1500))); p.on('pageerror', (e) => { hata = e; console.log('[hata]', e.message); });
  await p.goto(`http://localhost:${srv.address().port}/index.html?stil=${stil}&k=${k}&n=${n}`);
  for (let i = 0; i < 300 && !(await p.evaluate('window.READY')); i++) { if (hata) throw hata; await new Promise((r) => setTimeout(r, 100)); } return [b, p];
}
(async () => {
  const A = process.argv.slice(2); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  if (A[0] === '--bak') {
    const [, stil, ts, cikti, k = '0.35', n = '3', sw = '330', sut = '8'] = A, L = ts.split(',').map(Number), q = L.map((t, i) => [t, i]), gec = fs.mkdtempSync(path.join(__dirname, 'uretim', 'bak-')), fl = [];
    await Promise.all(Array.from({ length: Math.min(3, L.length) }, async () => { const [b, p] = await ac(stil, k, n); while (q.length) { const [t, i] = q.shift(), d = await p.evaluate((t) => renderFrame(t), t); fl[i] = path.join(gec, i + '.jpg'); fs.writeFileSync(fl[i], Buffer.from(d, 'base64')); process.stdout.write(`${t}:${Math.round(await p.evaluate('lastMs'))}ms `); } await b.close(); }));
    const c = Math.min(+sut, fl.length), h = Math.round(sw * 8 / 9) * 2; execFileSync('ffmpeg', ['-v', 'error', '-y', ...fl.flatMap((f) => ['-i', f]), '-filter_complex', fl.map((_, i) => `[${i}]scale=${sw}:${h}[a${i}]`).join(';') + (fl.length > 1 ? ';' + fl.map((_, i) => `[a${i}]`).join('') + `xstack=inputs=${fl.length}:fill=black:layout=${fl.map((_, i) => `${(i % c) * sw}_${Math.floor(i / c) * h}`).join('|')}` : ';[a0]null'), '-frames:v', '1', '-q:v', '2', cikti]); fs.rmSync(gec, { recursive: true }); console.log(); return srv.close();
  }
  const [stil, k, n, w] = A, dir = path.join(__dirname, 'uretim', 'kare-' + stil); fs.mkdirSync(dir, { recursive: true });
  const [b0, p0] = await ac(stil, .1, 1), DUR = await p0.evaluate('DUR'), AD = await p0.evaluate('ADIM'); await b0.close(); const F = []; for (let i = 0; i < Math.round(DUR * 30); i += AD) { const f = path.join(dir, String(i / AD).padStart(5, '0') + '.jpg'); if (!fs.existsSync(f)) F.push([i, f]); }
  const t0 = Date.now(), tot = F.length; let done = 0;
  await Promise.all(Array.from({ length: +w }, async () => { while (F.length) { const [b, p] = await ac(stil, k, n); for (let g = 0; g < 12 && F.length; g++) for (const [i, f] of F.splice(0, 10)) { const d = await p.evaluate((t) => renderFrame(t), i / 30); fs.writeFileSync(f + '.tmp', Buffer.from(d, 'base64')); fs.renameSync(f + '.tmp', f); if (++done % 60 === 0) console.log(`${stil} ${done}/${tot} ${((Date.now() - t0) / 1000 / done).toFixed(2)} sn/kare`); } await b.close(); } }));
  srv.close(); console.log('bitti', stil, done, 'kare', Math.round((Date.now() - t0) / 1000), 'sn');
})().catch((e) => { console.error(e.message || e); process.exit(1); });
