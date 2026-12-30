// node film.cjs ciz [--oran 1] [--isci 3] [--sure 100] [--sadece hamle0]   3B parçaları cikti/film/ içine çizer; kaldığı yerden sürer
// node film.cjs birlestir [--anlar 1.2,5]                                    karelerden sessiz video (ya da tek kareler) çıkarır
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { chromium } = require('playwright');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; }, KOK = __dirname, CIKTI = path.join(KOK, 'cikti'), PARCA = path.join(CIKTI, 'film');
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.ttf': 'font/ttf' };
fs.mkdirSync(PARCA, { recursive: true });
async function sayfa() {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.error('HATA', e.message));
  await p.route('http://yerel.test/**', (r) => { const f = path.join(KOK, decodeURIComponent(new URL(r.request().url()).pathname)); if (!f.startsWith(KOK) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); return r.fulfill({ contentType: TUR[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await p.goto('http://yerel.test/film.html'); await p.waitForFunction(() => window.FILM, null, { timeout: 30000 }); return { b, p };
}
async function ciz() {
  const bitis = Date.now() + 1000 * +arg('sure', 1e6), sadece = arg('sadece', ''); let kalan = null;
  await Promise.all(Array.from({ length: +arg('isci', 3) }, async () => {
    const { b, p } = await sayfa(); kalan ??= (await p.evaluate(() => window.FILM.isler)).filter((i) => i.ad.startsWith(sadece) && !fs.existsSync(path.join(PARCA, i.ad + '.png')));
    while (kalan.length && Date.now() < bitis) { const i = kalan.shift(), t = Date.now(), d = await p.evaluate(([i, o]) => window.FILM.ciz(i, o), [i, +arg('oran', 1)]); const y = path.join(PARCA, i.ad + '.png'); fs.writeFileSync(y + '.tmp', Buffer.from(d, 'base64')); fs.renameSync(y + '.tmp', y); console.log(i.ad, ((Date.now() - t) / 1000).toFixed(1)); }
    await b.close(); }));
  console.log('kalan', kalan.length);
}
async function birlestir() {
  const anlar = arg('anlar', ''), { b, p } = await sayfa(), { n, fps } = await p.evaluate(() => ({ n: window.FILM.kareler, fps: window.FILM.fps })), kare = async (q, f) => Buffer.from(await q.evaluate((f) => window.FILM.birlestir(f), f), 'base64');
  if (anlar) { for (const t of anlar.split(',')) fs.writeFileSync(path.join(CIKTI, `an-${t}.jpg`), await kare(p, Math.round(t * fps))); await b.close(); return; }
  await b.close(); const k = 3; // üç parça yan yana üretilir, sonra eklenir
  const yol = await Promise.all(Array.from({ length: k }, async (_, i) => { const { b, p } = await sayfa(), f0 = Math.floor(n * i / k), f1 = Math.floor(n * (i + 1) / k), c = path.join(CIKTI, `parca${i}.mp4`);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', c], { stdio: ['pipe', 'ignore', 'inherit'] }), bitti = new Promise((ok, ret) => ff.on('close', (s) => (s ? ret(new Error('ffmpeg ' + s)) : ok())));
    for (let f = f0; f < f1; f++) if (!ff.stdin.write(await kare(p, f))) await new Promise((ok) => ff.stdin.once('drain', ok));
    ff.stdin.end(); await bitti; await b.close(); return c; }));
  const l = path.join(CIKTI, 'parcalar.txt'); fs.writeFileSync(l, yol.map((y) => `file '${y}'`).join('\n')); await new Promise((ok) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', l, '-c', 'copy', path.join(CIKTI, 'sessiz.mp4')], { stdio: 'inherit' }).on('close', ok)); console.log('cikti/sessiz.mp4');
}
({ ciz, birlestir })[process.argv[2]]().catch((e) => { console.error(e.message); process.exit(1); });
