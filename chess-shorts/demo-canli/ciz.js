// node demo-canli/ciz.js --kare 0,1.3,5.5 [--n 14]   → build/canli/kontrol.png
// node demo-canli/ciz.js --video [--n 14]            → output/demo-canli.mp4 (önce: python3 demo-canli/ses.py)
const fs = require('fs'); const path = require('path'); const { spawn, spawnSync } = require('child_process'); const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'); const OUT = path.join(ROOT, 'build', 'canli'); fs.mkdirSync(OUT, { recursive: true });
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.ttf': 'font/ttf' };
const N = +arg('n', 14); const FPS = 60; const T = 15; const WORKERS = 4;
async function open() {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', (e) => console.error('HATA', e.message)); page.on('console', (m) => { if (m.type() === 'error') console.error(m.text().slice(0, 600)); });
  await page.route('http://chesslab.local/**', (r) => { const f = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await page.goto('http://chesslab.local/demo-canli/index.html'); await page.waitForFunction(() => window.CS3 && window.CS3.ready, null, { timeout: 60000 });
  const ef = path.join(OUT, 'zarf.json'); await page.evaluate((e) => window.DEMO.init(e), fs.existsSync(ef) ? JSON.parse(fs.readFileSync(ef)) : null);
  return { b, page };
}
const frame = (page, t) => page.evaluate(([tt, n]) => { window.DEMO.renderFrame(tt, n); return document.getElementById('c').toDataURL('image/jpeg', 0.96).split(',')[1]; }, [t, N]).then((d) => Buffer.from(d, 'base64'));
(async () => {
  if (arg('kare')) {
    const ts = arg('kare').split(',').map(Number); const files = ts.map((_, i) => path.join(OUT, `k${i}.jpg`)); let next = 0; const t0 = Date.now();
    await Promise.all(Array.from({ length: Math.min(WORKERS, ts.length) }, async () => { const { b, page } = await open(); while (next < ts.length) { const i = next++; fs.writeFileSync(files[i], await frame(page, ts[i])); } await b.close(); }));
    const c = files.length; spawnSync('ffmpeg', ['-v', 'error', '-y', ...files.flatMap((f) => ['-i', f]), '-filter_complex', files.map((_, i) => `[${i}]scale=${arg('w', 480)}:-1[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + (c > 1 ? `hstack=${c}` : 'null'), path.join(OUT, 'kontrol.png')], { stdio: 'inherit' });
    console.log(c, 'kare', ((Date.now() - t0) / 1000).toFixed(1), 'sn'); return;
  }
  const total = Math.round(T * FPS); const dir = path.join(OUT, 'fin'); fs.mkdirSync(dir, { recursive: true });
  const todo = Array.from({ length: total }, (_, i) => i).filter((i) => !fs.existsSync(path.join(dir, `${String(i).padStart(4, '0')}.jpg`))); let next = 0; const t0 = Date.now();
  await Promise.all(Array.from({ length: WORKERS }, async () => { const { b, page } = await open(); while (next < todo.length) { const i = todo[next++]; const f = path.join(dir, `${String(i).padStart(4, '0')}.jpg`); fs.writeFileSync(f + '.tmp', await frame(page, i / FPS)); fs.renameSync(f + '.tmp', f); if (next % 20 === 0) console.log(next, '/', todo.length, ((Date.now() - t0) / 1000 / next).toFixed(2), 'sn/kare'); } await b.close(); }));
  fs.mkdirSync(path.join(ROOT, 'output'), { recursive: true });
  await new Promise((res, rej) => spawn('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, '%04d.jpg'), '-i', path.join(OUT, 'mix.wav'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-t', String(total / FPS), '-movflags', '+faststart', path.join(ROOT, 'output', 'demo-canli.mp4')], { stdio: 'inherit' }).on('close', (c) => (c ? rej(new Error('ffmpeg')) : res())));
  console.log('Hazır: output/demo-canli.mp4');
})().catch((e) => { console.error(e.message); process.exit(1); });
