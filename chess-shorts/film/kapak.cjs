// Shorts kapağı: VIDEO=<ad> node kapak.cjs [--taslak] [--referans] → output/<ad>-kapak-<a|b>.jpg (1080x1920, YouTube sınırı 2 MB) ve cikti/<ad>/kapak-kontrol.png (güvenli alan, küçük hâli)
// Her kapak bir dosyadır: videolar/<ad>/kapak/<a|b>.mjs. Sahne senaryo.mjs biçimindedir (FEN, YOL, simge), kare 1. saniyeden alınır; KAPAK yazıyı verir
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { chromium } = require('playwright');
const VIDEO = process.env.VIDEO, KOK = path.join(__dirname, '..'), KLASOR = path.join(__dirname, 'videolar', VIDEO || '-', 'kapak'), CIKTI = path.join(__dirname, 'cikti', VIDEO || '-'), OUTPUT = path.join(KOK, 'output');
if (!fs.existsSync(KLASOR)) { console.error('hangi video? VIDEO=<ad>; kapak sahneleri videolar/<ad>/kapak/*.mjs'); process.exit(1); }
const TASLAK = process.argv.includes('--taslak'), KAT = TASLAK ? 1 : 2, ALT_KARE = TASLAK ? 6 : 24, AN = 1;
// --referans: ChatGPT'ye verilecek örnek. 2:3 (1080x1620) çizilir, çünkü ChatGPT dikey resmi genelde 2:3 verir; 9:16'ya kırpılınca yanlardan 84'er piksel gider
const REFERANS = process.argv.includes('--referans'), KADRAJ = REFERANS ? { x: 0, y: 150, width: 1080, height: 1620 } : { x: 0, y: 0, width: 1080, height: 1920 };
const GUVENLI = REFERANS ? { x: 216, y: 340, w: 648, h: 1190 } : { x: 150, y: 300, w: 780, h: 1320 }; // yazı ve logo yalnız bu alanda: YouTube kapağı 4:5'e kadar kırpsa da okunur
// Düzen 2 (2 Ocak 2027, kanal sahibinin kararı: kalıcı ve varsayılan; eski düzen yalnız `duzen: 1` yazan eski kapaklarda): telefondaki Shorts rafı ölçülerek kuruldu. Raf kapağı 3:5 kırpar (y 60-1860) ve y 1480'den sonra videonun başlığını basar: yazı, logo ve yüz bunun üstünde kalır
const GUVENLI2 = { x: 100, y: 200, w: 880, h: 1280 }, yeni = (k) => (k.duzen ?? 2) === 2, alan = (k) => (yeni(k) && !REFERANS ? GUVENLI2 : GUVENLI);
const RAF = { ust: 60, boy: 1800, baslik: 1480 };
const TUR = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.json': 'application/json' };
const veriUrl = (f, tur) => `data:${tur};base64,${fs.readFileSync(f).toString('base64')}`;
async function sahne(tarayici, ad) {
  const p = await tarayici.newPage(); p.on('pageerror', (e) => console.error('HATA', e.message));
  await p.route('http://yerel.test/**', (r) => {
    const yol = decodeURIComponent(new URL(r.request().url()).pathname), f = yol.endsWith(`/${VIDEO}/senaryo.mjs`) ? path.join(KLASOR, `${ad}.mjs`) : path.join(KOK, yol);
    if (!f.startsWith(KOK + path.sep) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); return r.fulfill({ status: 200, contentType: TUR[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await p.goto(`http://yerel.test/film/index.html?kat=${KAT}&video=${VIDEO}`); await p.waitForFunction(() => window.FILM, null, { timeout: 45000 });
  const veri = await p.evaluate(([t, n]) => { window.FILM.kare(t, n); return document.getElementById('gl').toDataURL('image/png'); }, [AN, ALT_KARE]); await p.close(); return veri;
}
const maskotDosyasi = (ad) => [path.join(KLASOR, `maskot-${ad}.png`), path.join(KOK, 'branding/kapak-maskot.png')].find((f) => fs.existsSync(f)); // kapağın kendi pozu yoksa onaylı maskot
const isik = ({ isik: [x, y, renk, r = 560], alt }) => `<div style="position:absolute;inset:0;background:radial-gradient(circle ${r}px at ${x}px ${y}px, ${renk}, transparent);mix-blend-mode:screen"></div>|<div style="position:absolute;left:0;right:0;bottom:0;height:500px;background:linear-gradient(transparent, ${alt}d9 62%, ${alt})"></div>`.split('|'); // düzen 2: maskotun arkasında ışık, altta başlığın okunması için koyulaşma
const sayfa = (arka, { yazi, maskot = 530, maskotX = 0, maskotY = 0, logo = { x: GUVENLI.x, y: 790 }, ...k }, ad) => `<!DOCTYPE html><meta charset="utf-8"><style>
  @font-face { font-family: Anton; src: url(${veriUrl(path.join(__dirname, 'yazi/anton-latin-400-normal.woff2'), 'font/woff2')}); unicode-range: U+0000-00FF, U+2000-206F; }
  @font-face { font-family: Anton; src: url(${veriUrl(path.join(__dirname, 'yazi/anton-latin-ext-400-normal.woff2'), 'font/woff2')}); unicode-range: U+0100-02FF; }
  body { margin: 0; width: 1080px; height: 1920px; position: relative; overflow: hidden; background: url(${arka}) 0 0 / 1080px 1920px; }
  .satir { position: absolute; font-family: Anton; white-space: nowrap; line-height: 1; transform-origin: 0 0; filter: drop-shadow(0 10px 14px rgba(0,0,0,.38)); }
  .krem { color: #fbf3e4; } .sari { color: #ffd02e; }
  #maskot { position: absolute; left: ${maskotX}px; bottom: ${-maskotY}px; width: ${maskot}px; filter: drop-shadow(0 12px 34px rgba(0,0,0,.45)); } #logo { position: absolute; left: ${logo.x}px; top: ${logo.y}px; width: ${logo.en ?? 300}px; filter: drop-shadow(0 3px 8px rgba(0,0,0,.5)); }
</style>${yeni(k) ? isik(k)[0] : ''}<img id="maskot" src="${veriUrl(maskotDosyasi(ad), 'image/png')}">${yeni(k) ? isik(k)[1] : ''}<img id="logo" src="${veriUrl(path.join(KOK, 'branding/kapak-logo.png'), 'image/png')}">${yazi.map(([s, renk, punto = '']) => `<div class="satir ${renk}" data-punto="${punto}">${s}</div>`).join('')}`;
// satırlar güvenli alanın genişliğine göre büyür; harflerin gerçek sınırı ölçülür (İ'nin noktası dahil)
const yerlestir = ({ G, enBuyuk, bas }) => {
  const g = document.createElement('canvas').getContext('2d'); let y = bas ?? G.y; return [...document.querySelectorAll('.satir')].map((d) => {
    g.font = '400 100px Anton'; const m = g.measureText(d.textContent), en = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, p = Math.min(+d.dataset.punto || enBuyuk, (G.w / en) * 100), k = p / 100, ust = m.actualBoundingBoxAscent * k, boy = ust + m.actualBoundingBoxDescent * k;
    d.style.fontSize = `${p}px`; const taban = (m.fontBoundingBoxAscent + (100 - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2) * k; d.style.left = `${G.x + m.actualBoundingBoxLeft * k}px`; d.style.top = `${y + ust - taban}px`; const kutu = { x: G.x, y, w: en * k, h: boy }; y += boy + 26; return kutu;
  });
};
async function kapak(tarayici, ad) {
  const { KAPAK } = await import(pathToFileURL(path.join(KLASOR, `${ad}.mjs`))), G = alan(KAPAK); if (yeni(KAPAK) && !(KAPAK.isik && KAPAK.alt && KAPAK.logo)) throw new Error(`kapak ${ad}: isik, alt ve logo yazılmalı (KAPAK-STILI.md bölüm 3.2)`);
  const arka = await sahne(tarayici, ad), p = await tarayici.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(sayfa(arka, KAPAK, ad)); await p.evaluate(() => document.fonts.load('400 100px Anton', 'AŞĞİ')); const kutular = await p.evaluate(yerlestir, { G, bas: KAPAK.yaziY, enBuyuk: (KAPAK.enBuyuk ?? 330) * (GUVENLI.w / 780) });
  kutular.push(await p.evaluate(() => { const r = document.getElementById('logo').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
  const tasan = kutular.filter((k) => k.x < G.x - 1 || k.y < G.y - 1 || k.x + k.w > G.x + G.w + 1 || k.y + k.h > G.y + G.h + 1); if (tasan.length) throw new Error(`kapak ${ad}: yazı ya da logo güvenli alandan taşıyor ${JSON.stringify(tasan)}`);
  const L = kutular.at(-1); if (kutular.slice(0, -1).some((k) => L.x < k.x + k.w && k.x < L.x + L.w && L.y < k.y + k.h + 20 && k.y < L.y + L.h)) throw new Error(`kapak ${ad}: logo yazıya değiyor`);
  const resim = await p.screenshot({ type: 'jpeg', quality: 94, clip: KADRAJ }); if (resim.length > 2e6) throw new Error(`kapak ${ad}: 2 MB sınırını aşıyor`); fs.writeFileSync(path.join(OUTPUT, `${VIDEO}-kapak-${ad}${REFERANS ? '-referans' : ''}.jpg`), resim); await p.close(); return { resim: resim.toString('base64'), G };
}
async function kontrol(tarayici, resimler) { // solda güvenli alan, sağda telefondaki raf (3:5 kırpılmış, başlığın basıldığı yer koyu) ve 4:5 kırpılmışı
  const p = await tarayici.newPage({ viewport: { width: 830 * resimler.length, height: 960 } }), o = 200 / 1080;
  await p.setContent(`<body style="margin:0;display:flex;background:#181818">${resimler.map(({ resim, G: { x, y, w, h } }) => { const u = `data:image/jpeg;base64,${resim}`; return `<div style="position:relative;width:830px;height:960px"><img src="${u}" width=540 height=960><div style="position:absolute;box-sizing:border-box;left:${x / 2}px;top:${y / 2}px;width:${w / 2}px;height:${h / 2}px;border:2px dashed #fff"></div><div style="position:absolute;left:590px;top:60px;width:200px;height:${RAF.boy * o}px;overflow:hidden;border-radius:10px"><img src="${u}" width=200 style="position:absolute;top:${-RAF.ust * o}px"><div style="position:absolute;left:8px;right:8px;top:${(RAF.baslik - RAF.ust) * o}px;color:#fff;font:600 13px sans-serif">Videonun başlığı burada iki satır<br><span style="font-weight:400;font-size:11px">10 B görüntüleme</span></div></div><img src="${u}" width=180 height=225 style="position:absolute;left:590px;top:450px;border-radius:10px;object-fit:cover"></div>`; }).join('')}`);
  await p.screenshot({ path: path.join(CIKTI, 'kapak-kontrol.png') }); await p.close();
}
(async () => {
  [CIKTI, OUTPUT].forEach((d) => fs.mkdirSync(d, { recursive: true })); const b = await chromium.launch(), adlar = fs.readdirSync(KLASOR).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4)).sort();
  const resimler = await Promise.all(adlar.map((ad) => kapak(b, ad))); if (!REFERANS) await kontrol(b, resimler); await b.close(); console.log('Hazır:', adlar.map((a) => `output/${VIDEO}-kapak-${a}${REFERANS ? '-referans' : ''}.jpg`).join(', '));
})().catch((e) => { console.error(e.message); process.exit(1); });
