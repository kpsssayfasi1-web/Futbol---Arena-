// Hareketli demo. İki aşama: çiz (3B parçalar, önbelleğe) ve birlestir (parçalar + yazı → video karesi).
// Duran anlar bir kez çizilir; hamlede yalnız taşın geçtiği bölge kare kare çizilir, gerisi iki duruşun arasından gelir.
import { kur, ekranda, yerXZ } from './sahne.mjs';
import { kimlik, altyazi, buyukYazi } from './katman.mjs';
import { PALET } from './kareler.mjs';
import { FPS, SURE, PALET_ADI, TAM, YAKIN, HAMLE_SURESI, HAMLE, DURUS, GECIS, SUZULME, YAZI, RUH } from './demo.mjs';

const W = 1080, H = 1920, N_DURUS = 32, N_HAREKET = 24, N_SUZULME = 14, ORTAC = 0.5; // ORTAC: kare süresinin ne kadarında perde açık
const BATIS = 2.6; // alınan taş saydamlaşmaz (silüet kalmasın), karesine gömülür
const DEGME = 0.95; // alan taş bu kadar yaklaşınca (kare) gömülme başlar
const sinir = (v) => Math.min(1, Math.max(0, v)), yumusak = (v) => { const x = sinir(v); return x * x * x * (x * (x * 6 - 15) + 10); };
const kareSayisi = (sn) => Math.round(sn * FPS);
const HAMLE_KARE = kareSayisi(HAMLE_SURESI), SUZULME_KARE = kareSayisi(SUZULME.sure);
const sonHamle = (n) => { const h = n ? HAMLE[n - 1] : HAMLE[0].onceki; return [h.nereden, h.nereye]; };
const fen = (n) => (n ? HAMLE[n - 1] : HAMLE[0].onceki).fen;
const sahneTanimi = (d) => ({ fen: fen(d.konum), son: sonHamle(d.konum), isaret: d.isaret, kamera: TAM, hava: d.hava });
const palet = (d) => PALET[PALET_ADI][d.hava || 'sakin'];

// ---- 3B parçalar ----
export const isler = () => [
  ...Object.keys(DURUS).map((ad) => ({ tur: 'durus', ad })),
  ...HAMLE.flatMap((_, h) => Array.from({ length: HAMLE_KARE - 1 }, (_, i) => ({ tur: 'hamle', h, i: i + 1, ad: `hamle${h}-${i + 1}` }))),
  ...Array.from({ length: SUZULME_KARE }, (_, i) => ({ tur: 'suzulme', i: i + 1, ad: `suzulme-${i + 1}` })),
];
function hamleBolgesi({ nereden, nereye }) { // taş, yüksekliği ve gölgesinin ekranda kapladığı alan
  const [a, b] = [nereden, nereye].map((s) => yerXZ(s)), xs = [Math.min(a[0], b[0]) - 1, Math.max(a[0], b[0]) + 2], zs = [Math.min(a[1], b[1]) - 1, Math.max(a[1], b[1]) + 1.7];
  const n = xs.flatMap((x) => zs.flatMap((z) => [0, 2.9].map((y) => ekranda([x, y, z], TAM)))), px = n.map((q) => q[0]), py = n.map((q) => q[1]);
  const x = Math.max(0, Math.floor(Math.min(...px))), y = Math.max(0, Math.floor(Math.min(...py)));
  return { x, y, w: Math.min(W, Math.ceil(Math.max(...px))) - x, h: Math.min(H, Math.ceil(Math.max(...py))) - y };
}
let acik = null; // aynı sahne art arda kullanılırsa yeniden kurulmaz
function sahne(anahtar, tanim, p) { if (acik?.anahtar !== anahtar) { acik?.S.birak(); acik = { anahtar, S: kur(tanim, p) }; } return acik.S; }
function hareket(S, h, i) {
  const { nereden, nereye, alinan } = HAMLE[h], q = S.esya[nereden], hedef = alinan ? S.esya[nereye] : null, [ax, az] = yerXZ(nereden), [bx, bz] = yerXZ(nereye), kalkis = 0.32 + 0.04 * Math.hypot(bx - ax, bz - az);
  S.sonHamle(sonHamle(h), sonHamle(h + 1), yumusak(i / HAMLE_KARE));
  return (k, N) => { const u = (i + (((k * 0.618) % 1) - 0.5) * ORTAC) / HAMLE_KARE, p = yumusak(u); q.position.set(ax + (bx - ax) * p, kalkis * Math.sin(Math.PI * p), az + (bz - az) * p); if (hedef) { const b = sinir((DEGME - Math.hypot(bx - ax, bz - az) * (1 - p)) / (DEGME - 0.12)) ** 1.3; hedef.position.y = -BATIS * b; hedef.visible = b < 1; } };
}
const karisik = (a, b, k) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((n) => [n, (a[n] || 0) + ((b[n] || 0) - (a[n] || 0)) * k]));
const TAM_KAMERA = { az: 0, el: 63, d: 44, ...TAM };
export function ciz(is, oran = 1) {
  const n = (v) => Math.max(4, Math.round(v * oran));
  if (is.tur === 'durus') { const d = DURUS[is.ad]; return sahne(is.ad, sahneTanimi(d), palet(d)).ciz({ N: n(N_DURUS) }); }
  if (is.tur === 'hamle') { const S = sahne('h' + is.h, sahneTanimi({ konum: is.h }), palet({})); return S.ciz({ N: n(N_HAREKET), bolge: hamleBolgesi(HAMLE[is.h]), altKare: hareket(S, is.h, is.i) }); }
  const d = DURUS.a5son, son = SUZULME_KARE - is.i; return sahne('a5son', sahneTanimi(d), palet(d)).ciz({ N: n(son === 0 ? N_DURUS * 1.5 : son < 8 ? N_HAREKET : N_SUZULME), kamera: karisik(TAM_KAMERA, YAKIN, yumusak(is.i / SUZULME_KARE)) });
}

// ---- birleştirme ----
const resim = new Map();
function parca(ad) { if (!resim.has(ad)) resim.set(ad, new Promise((ok, ret) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ret(new Error('parça yok: ' + ad)); i.src = `cikti/film/${ad}.png`; })); return resim.get(ad); }
// Zaman çizgisi: her an hangi duruştan hangisine geçiliyor
const OLAY = [...GECIS, ...HAMLE.map((h, i) => ({ t: h.t, sure: HAMLE_SURESI, ne: 'a' + (i + 1), hamle: i }))].sort((a, b) => a.t - b.t);
OLAY.forEach((o, i) => { const s = OLAY[i + 1]; if (s && o.t + o.sure > s.t + 1e-6) throw new Error(`geçişler çakışıyor: ${o.ne} ve ${s.ne}`); });
const maske = document.createElement('canvas'); maske.width = W; maske.height = H; const mg = maske.getContext('2d');
function bolgeyiKoy(g, img, b) { // kenarları yumuşatarak yerleştirir
  mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, W, H); mg.drawImage(img, b.x, b.y, b.w, b.h, b.x, b.y, b.w, b.h); mg.globalCompositeOperation = 'destination-in'; const y = 28;
  [[b.x, 0, b.x + b.w, 0, b.w], [0, b.y, 0, b.y + b.h, b.h]].forEach(([x0, y0, x1, y1, l]) => { const d = mg.createLinearGradient(x0, y0, x1, y1), e = y / l; d.addColorStop(0, 'transparent'); d.addColorStop(e, '#000'); d.addColorStop(1 - e, '#000'); d.addColorStop(1, 'transparent'); mg.fillStyle = d; mg.fillRect(0, 0, W, H); });
  g.drawImage(maske, 0, 0);
}
async function tahtaKaresi(g, t) {
  const f = Math.round((t - SUZULME.t) * FPS); if (f >= 1) { g.drawImage(await parca(`suzulme-${Math.min(f, SUZULME_KARE)}`), 0, 0); return; }
  let onceki = 'a0', o = null; for (const x of OLAY) { if (x.t > t + 1e-6) break; if (o) onceki = o.ne; o = x; }
  const A = await parca(onceki); if (!o) { g.drawImage(A, 0, 0); return; }
  const k = sinir((t - o.t) / o.sure), B = await parca(o.ne); if (k >= 1 - 1e-6) { g.drawImage(B, 0, 0); return; }
  g.drawImage(A, 0, 0);
  if (o.sil) { const [a, b] = o.sil.map((s) => { const [x, z] = yerXZ(s); return ekranda([x, 0, z], TAM); }), d = [b[0] - a[0], b[1] - a[1]], p = yumusak(k), u = [a[0] + d[0] * p, a[1] + d[1] * p], l = Math.hypot(...d), n = [-d[1] / l * 3000, d[0] / l * 3000], ge = [-d[0] / l * 3000, -d[1] / l * 3000]; g.save(); g.beginPath(); g.moveTo(u[0] + n[0], u[1] + n[1]); g.lineTo(u[0] - n[0], u[1] - n[1]); g.lineTo(u[0] - n[0] + ge[0], u[1] - n[1] + ge[1]); g.lineTo(u[0] + n[0] + ge[0], u[1] + n[1] + ge[1]); g.clip(); g.drawImage(B, 0, 0); g.restore(); return; }
  g.globalAlpha = yumusak(k); g.drawImage(B, 0, 0); g.globalAlpha = 1;
  if (o.hamle !== undefined) { const i = Math.round(k * HAMLE_KARE); if (i > 0 && i < HAMLE_KARE) bolgeyiKoy(g, await parca(`hamle${o.hamle}-${i}`), hamleBolgesi(HAMLE[o.hamle])); }
}
const HARF_SURESI = 0.068, BELIRME = 0.1, SONME = 0.12;
function yaziKaresi(g, t) {
  const y = YAZI.find((x) => t >= x.t && t < x.son); if (!y) return false; const sonme = sinir((y.son - t) / SONME);
  if (y.buyuk) { buyukYazi(g, y.buyuk, Math.min((t - y.t) / 0.22, sonme), W); return true; }
  const soz = y.soz.split(' '); let u = y.t; const an = soz.map((s) => { const a = u; u += (s.length + 1) * HARF_SURESI; return a; });
  altyazi(g, soz, y.vurgu, (i) => Math.min(y.birden ? (t - y.t) / 0.25 : (t - an[i]) / BELIRME, sonme), W); return !y.birden && t < u;
}
const tuval = document.createElement('canvas'); tuval.width = W; tuval.height = H; const tg = tuval.getContext('2d');
export async function birlestir(f) {
  const t = f / FPS; await tahtaKaresi(tg, t); const konusuyor = yaziKaresi(tg, t), r = RUH.filter(([a]) => a <= t), [an, ruh] = r.at(-1);
  kimlik(tg, { t, ruh, oncekiRuh: r.at(-2)?.[1], gecis: r.length > 1 ? (t - an) / 0.3 : 1, konusuyor }, W, H); return tuval.toDataURL('image/jpeg', 0.96).split(',')[1];
}
const b64 = (c) => c.toDataURL('image/png').split(',')[1];
window.FILM = { isler: isler(), ciz: (i, o) => b64(ciz(i, o)), birlestir, kareler: Math.round(SURE * FPS), fps: FPS };
