// node ciz.cjs --kare kanca,mat --palet gece,zumrut [--n 64] → cikti/<palet>-<kare>.png
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; }, KOK = __dirname, CIKTI = path.join(KOK, 'cikti'); fs.mkdirSync(CIKTI, { recursive: true });
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.ttf': 'font/ttf' };
(async () => {
  const is = arg('palet', 'gece').split(',').flatMap((p) => arg('kare', 'kanca').split(',').map((k) => [k, p])); let s = 0;
  await Promise.all(Array.from({ length: Math.min(4, is.length) }, async () => { const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.error('HATA', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.error(m.text().slice(0, 600)); });
    await p.route('http://yerel.test/**', (r) => { const f = path.join(KOK, decodeURIComponent(new URL(r.request().url()).pathname)); if (!f.startsWith(KOK) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ contentType: TUR[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
    await p.goto('http://yerel.test/index.html'); await p.waitForFunction(() => window.DIL, null, { timeout: 30000 });
    while (s < is.length) { const [k, pal] = is[s++], t = Date.now(), d = await p.evaluate(([k, pal, n]) => window.DIL.kare(k, pal, n), [k, pal, +arg('n', 64)]); fs.writeFileSync(path.join(CIKTI, `${pal}-${k}.png`), Buffer.from(d, 'base64')); console.log(pal, k, ((Date.now() - t) / 1000).toFixed(0) + ' sn'); } await b.close(); }));
})().catch((e) => { console.error(e.message); process.exit(1); });
