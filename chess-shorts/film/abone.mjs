// Animasyonlu ABONE OL: maskotun kartından açılan düğme basılır, ABONE OLUNDU olur, zili sallanır, geri kapanır.
// Senaryoda abone: [başla, bas, bit]. Sesli söylenmez; hamle oynanırken ve duvarda söz varken görünmez. Zamanın saf fonksiyonudur.
import { ABONE, clamp } from './hikaye.mjs';
export const DUGME = { sag: 1034, y: 322, w: 560, h: 116 }; // sağ kenarı maskot kartıyla aynı hizada
const FILDISI = '#f6efe2', KARA = '#0c0c0f', KAPAN = 0.32, cik = (x) => 1 - (1 - clamp(x)) ** 3;
export const aboneAni = (t) => { const a = ABONE.find((q) => t >= q.at && t < q.bit); return a ? { gecen: t - a.at, basili: t - a.bas, kapanan: clamp((t - a.bit + KAPAN) / KAPAN) ** 2 } : null; };
function zil(g, x, y, r, aci, renk) { // tepesinden sallanır
  g.save(); g.translate(x, y - r); g.rotate(aci); g.fillStyle = renk; g.beginPath(); g.arc(0, 0, r * 0.17, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-r * 0.86, r * 1.55); g.quadraticCurveTo(-r * 0.62, r * 1.3, -r * 0.6, r * 0.78); g.bezierCurveTo(-r * 0.58, r * 0.02, r * 0.58, r * 0.02, r * 0.6, r * 0.78); g.quadraticCurveTo(r * 0.62, r * 1.3, r * 0.86, r * 1.55); g.closePath(); g.fill();
  g.beginPath(); g.arc(Math.sin(aci * 1.6) * -r * 0.2, r * 1.66, r * 0.25, 0, Math.PI); g.fill(); g.restore();
}
function yuz(g, abone, basili, vurgu) {
  const { w, h } = DUGME, yazi = abone ? 'ABONE OLUNDU' : 'ABONE OL', r = h * 0.2, ara = h * 0.2; g.fillStyle = abone ? KARA : FILDISI; g.fillRect(0, 0, w, h); g.font = `800 ${h * (abone ? 0.40 : 0.50)}px Poppins`; g.textBaseline = 'middle'; g.textAlign = 'left'; const x = (w - g.measureText(yazi).width - ara - 2 * r) / 2;
  zil(g, x + r, h * 0.47, r, abone ? 0.42 * Math.exp(-2.6 * basili) * Math.sin(17 * basili) : 0, abone ? vurgu : KARA); g.fillStyle = abone ? '#ffffff' : KARA; g.fillText(yazi, x + 2 * r + ara, h * 0.535);
}
export function aboneCiz(g, t, vurgu) {
  const a = aboneAni(t); if (!a) return; const { sag, y, w, h } = DUGME, b = a.basili, ac = cik(a.gecen / 0.34) * (1 - a.kapanan), en = Math.max(h, w * ac), olcek = b > 0 ? 1 - 0.07 * Math.exp(-9 * b) * Math.cos(16 * b) : 1;
  g.save(); g.globalAlpha = clamp(ac * 4); g.translate(sag - w / 2, y + h / 2); g.scale(olcek, olcek); g.translate(-w / 2, -h / 2);
  if (b > 0 && b < 0.6) { const u = b / 0.6, e = 26 * cik(u); g.save(); g.strokeStyle = FILDISI; g.globalAlpha = 0.7 * (1 - u); g.lineWidth = 5; g.beginPath(); g.roundRect(-e, -e, w + 2 * e, h + 2 * e, h / 2 + e); g.stroke(); g.restore(); } // basınca dışarı açılan ince halka
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 26; g.shadowOffsetY = 8; g.fillStyle = FILDISI; g.beginPath(); g.roundRect(w - en, 0, en, h, h / 2); g.fill(); g.shadowColor = 'transparent'; g.clip();
  yuz(g, false, 0, vurgu); if (b > 0) { g.beginPath(); g.arc(w - 100, 0, cik(b / 0.42) * w * 1.05, 0, 7); g.clip(); yuz(g, true, b, vurgu); } // yeni hâli maskotun yanından daire olup yayılır
  g.restore();
}
