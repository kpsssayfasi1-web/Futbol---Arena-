// Animasyonlu ABONE OL: maskotun kartından açılan kırmızı düğmeye el imleci tıklar, düğme beyaza dönüp ABONE OLUNDU olur, zili sallanır, geri kapanır.
// Senaryoda abone: [başla, bas, bit]. Sesli söylenmez; hamle oynanırken ve duvarda söz varken görünmez. Zamanın saf fonksiyonudur.
import { ABONE, clamp } from './hikaye.mjs';
export const DUGME = { sag: 1034, y: 322, w: 430, h: 88 }; // sağ kenarı maskot kartıyla aynı hizada
const BEYAZ = '#ffffff', KIRMIZI = '#e8202a', KARA = '#0c0c0f', KAPAN = 0.32, cik = (x) => 1 - (1 - clamp(x)) ** 3;
export const aboneAni = (t) => { const a = ABONE.find((q) => t >= q.at && t < q.bit); return a ? { gecen: t - a.at, basili: t - a.bas, kapanan: clamp((t - a.bit + KAPAN) / KAPAN) ** 2 } : null; };
function zil(g, x, y, r, aci, renk) { // tepesinden sallanır
  g.save(); g.translate(x, y - r); g.rotate(aci); g.fillStyle = renk; g.beginPath(); g.arc(0, 0, r * 0.17, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-r * 0.86, r * 1.55); g.quadraticCurveTo(-r * 0.62, r * 1.3, -r * 0.6, r * 0.78); g.bezierCurveTo(-r * 0.58, r * 0.02, r * 0.58, r * 0.02, r * 0.6, r * 0.78); g.quadraticCurveTo(r * 0.62, r * 1.3, r * 0.86, r * 1.55); g.closePath(); g.fill();
  g.beginPath(); g.arc(Math.sin(aci * 1.6) * -r * 0.2, r * 1.66, r * 0.25, 0, Math.PI); g.fill(); g.restore();
}
function yuz(g, abone, basili) { // kırmızı düğme, basılınca beyaza döner
  const { w, h } = DUGME, yazi = abone ? 'ABONE OLUNDU' : 'ABONE OL', r = h * 0.2, ara = h * 0.2, renk = abone ? KIRMIZI : BEYAZ; g.fillStyle = abone ? BEYAZ : KIRMIZI; g.fillRect(0, 0, w, h); g.font = `800 ${h * (abone ? 0.40 : 0.50)}px Poppins`; g.textBaseline = 'middle'; g.textAlign = 'left'; const x = (w - g.measureText(yazi).width - ara - 2 * r) / 2;
  zil(g, x + r, h * 0.47, r, abone ? 0.42 * Math.exp(-2.6 * basili) * Math.sin(17 * basili) : 0, renk); g.fillStyle = renk; g.fillText(yazi, x + 2 * r + ara, h * 0.535);
}
// el imleci: (0, 0) işaret parmağının ucu. Parçalar önce koyu dış çizgiyle, sonra beyaz dolguyla çizilir; tek siluet olur
const EL = [[-9, 0, 18, 62, 9], [9, 30, 17, 40, 8.5], [25, 34, 16, 36, 8], [40, 39, 15, 32, 7.5], [-9, 48, 64, 44, 18]];
function el(g, x, y, olcek, saydam) {
  if (saydam <= 0) return; g.save(); g.globalAlpha *= saydam; g.translate(x, y); g.rotate(-0.16); g.scale(olcek, olcek); const sekil = () => { g.beginPath(); EL.forEach((q) => g.roundRect(...q)); };
  const basparmak = (en, renk) => { g.strokeStyle = renk; g.lineWidth = en; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, 52); g.lineTo(-2, 74); g.stroke(); };
  g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 14; g.shadowOffsetY = 6; g.strokeStyle = KARA; g.lineWidth = 9; sekil(); g.stroke(); g.shadowColor = 'transparent'; basparmak(25, KARA); g.fillStyle = BEYAZ; sekil(); g.fill(); basparmak(16, BEYAZ);
  g.strokeStyle = 'rgba(12,12,15,0.35)'; g.lineWidth = 2.5; [[9, 40, 58], [25, 42, 58], [40, 46, 58]].forEach(([a, b, c]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(a, c); g.stroke(); }); g.restore();
}
export function aboneCiz(g, t) {
  const a = aboneAni(t); if (!a) return; const { sag, y, w, h } = DUGME, b = a.basili, ac = cik(a.gecen / 0.34) * (1 - a.kapanan), en = Math.max(h, w * ac), px = w * 0.86, py = h * 0.74; // (px, py): parmağın bastığı nokta
  const bastir = clamp((b + 0.09) / 0.09) * (b < 0.05 ? 1 : Math.exp(-11 * (b - 0.05)) * Math.cos(15 * (b - 0.05))), olcek = 1 - 0.09 * bastir; // parmakla birlikte çöker, bırakınca yerine oturur
  g.save(); g.globalAlpha = clamp(ac * 4); g.translate(sag - w / 2, y + h / 2); g.save(); g.scale(olcek, olcek); g.translate(-w / 2, -h / 2);
  if (b > 0 && b < 0.6) [0, 0.1].forEach((bek) => { const u = clamp((b - bek) / 0.5), e = 30 * cik(u); if (u <= 0 || u >= 1) return; g.save(); g.strokeStyle = BEYAZ; g.globalAlpha = 0.75 * (1 - u); g.lineWidth = 5 * (1 - u) + 1; g.beginPath(); g.roundRect(-e, -e, w + 2 * e, h + 2 * e, h / 2 + e); g.stroke(); g.restore(); }); // iki ince halka
  g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = b > 0.42 ? BEYAZ : KIRMIZI; g.beginPath(); g.roundRect(w - en, 0, en, h, h / 2); g.fill(); g.shadowColor = 'transparent'; g.clip();
  yuz(g, false, 0); if (b > 0) { g.beginPath(); g.arc(px, py, cik(b / 0.42) * w * 1.0, 0, 7); g.clip(); yuz(g, true, b); } // yeni hâl, basılan noktadan daire olup yayılır
  g.restore(); g.restore(); g.translate(-w / 2, -h / 2);
  if (b > 0 && b < 0.36) { const u = b / 0.36, k = cik(u); g.save(); g.beginPath(); g.rect(-200, -200, w + 400, h + 400); g.roundRect(-4, -4, w + 8, h + 8, h / 2 + 4); g.clip('evenodd'); g.strokeStyle = BEYAZ; g.lineWidth = 6; g.lineCap = 'round'; g.globalAlpha *= 1 - u * u; for (let i = 0; i < 7; i++) { const q = Math.PI * (1.08 + 0.84 * (i / 6)), r1 = 34 + 40 * k, r2 = r1 + 22 * (1 - u) + 3; g.beginPath(); g.moveTo(px + Math.cos(q) * r1, py + Math.sin(q) * r1); g.lineTo(px + Math.cos(q) * r2, py + Math.sin(q) * r2); g.stroke(); } g.restore(); } // tık çizgileri, yalnız düğmenin dışında
  const gel = cik((b + 0.42) / 0.33), git = clamp((b - 0.38) / 0.28) ** 2; el(g, px + 70 * (1 - gel) + 46 * git, py + 96 * (1 - gel) + 70 * git - 10 * (1 - bastir) * (b < 0 ? 1 : 0.6), 1 - 0.10 * bastir, clamp((b + 0.42) / 0.12) * (1 - git));
  g.restore();
}
