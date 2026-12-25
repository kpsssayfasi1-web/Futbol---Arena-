// node cek.mjs <senaryo.js> [--kare t1,t2] [--aralik a,b]  -> cikti/<ad>/
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const [, , senaryo, ...arg] = process.argv; const al = (k) => { const i = arg.indexOf(k); return i < 0 ? null : arg[i + 1].split(',').map(Number); };
const kok = path.dirname(new URL(import.meta.url).pathname); const tip = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(kok, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(kok) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': tip[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((k) => srv.listen(0, k)); const url = `http://localhost:${srv.address().port}/index.html`;
const s = await import(path.join(kok, senaryo)); const ad = path.basename(senaryo, '.js'); const cik = path.join(kok, 'cikti', ad); fs.mkdirSync(cik, { recursive: true });
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const sayfa = await b.newPage({ viewport: { width: s.AYAR.en, height: s.AYAR.boy } }); sayfa.on('console', (m) => { if (m.type() === 'error') console.log(m.text()); }); sayfa.on('pageerror', (e) => console.log('HATA', e.message));
await sayfa.goto(url); await sayfa.waitForFunction('window.hazir'); await sayfa.evaluate((f) => import(f).then((m) => { window.sn = m; return window.kur(m.AYAR); }), `./${senaryo}`);
const kareler = al('--kare') ? al('--kare').map((t) => [t, `kare-${t}`]) : (() => { const [a, z] = al('--aralik') || [0, s.AYAR.sure]; const c = []; for (let i = Math.round(a * s.AYAR.fps); i < Math.round(z * s.AYAR.fps); i++) c.push([i / s.AYAR.fps, String(i).padStart(5, '0')]); return c; })();
const bas = Date.now();
for (const [t, isim] of kareler) { const d = await sayfa.evaluate((t) => { window.kare(window.sn.durum(t)); return document.querySelector('canvas').toDataURL('image/jpeg', 0.96); }, t); fs.writeFileSync(path.join(cik, `${isim}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
console.log(ad, kareler.length, 'kare', ((Date.now() - bas) / 1000).toFixed(1), 'sn'); await b.close(); srv.close();
