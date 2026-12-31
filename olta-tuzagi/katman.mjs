// 2B katman: hamle çizgisi, tek satır konuşma balonu, maskot, logo
import { HAMLE_AD, MOVES, SETLER, MOODS, LINES, clamp, lerp } from './hikaye.mjs';
import { W } from './set.mjs';
import { ustunluk } from './not.mjs';
import { DENEME } from './deneme.mjs';
const CS = window.CS, M = { x: 834, y: 92, k: 200 }, BALON = { x: 48, y: 122, h: 128, en: 756 }, PUNTO = 62, ARA = 17; let OBEK = null;
Object.assign(CS, { lerp, clamp, hexA: (h, a) => `rgba(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',')},${a})`, roundRect: (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }, ease: { outCubic: (p) => 1 - (1 - p) ** 3 }, LAYOUT: { mascot: { x: 0, y: 0, w: 252, h: 252 } } });
export function katmanKur(g) {
  g.font = `800 ${PUNTO}px Poppins`; OBEK = []; LINES.forEach((l) => { let cur = [], w = 0; const kapat = () => { if (cur.length) OBEK.push({ k: cur, w }); cur = []; w = 0; }; l.words.forEach(([t, a, b]) => { const q = g.measureText(t).width; if (cur.length && w + ARA + q > BALON.en - 72) kapat(); w += (cur.length ? ARA : 0) + q; cur.push({ t, a: l.at + a, b: l.at + b, w: q }); if (/[.,]$/.test(t)) kapat(); }); kapat(); });
  OBEK.forEach((o, i) => { o.bas = o.k[0].a - 0.05; o.son = Math.min(o.k.at(-1).b + 0.4, OBEK[i + 1] ? OBEK[i + 1].k[0].a - 0.05 : 99); }); return OBEK;
}
function balon(g, t, set) {
  const o = OBEK.find((q) => t >= q.bas && t < q.son); if (!o) return; const e = 1 - (1 - clamp((t - o.bas) / 0.14)) ** 3, w = o.w + 72, x = BALON.x + BALON.en - w, y = BALON.y; g.save(); g.globalAlpha = t < 0.2 ? 1 : e; g.fillStyle = '#0c0c0f'; g.beginPath(); g.roundRect(x, y, w, BALON.h, 34); g.fill(); g.beginPath(); g.moveTo(x + w - 6, y + 46); g.lineTo(x + w + 22, y + 66); g.lineTo(x + w - 6, y + 86); g.fill();
  g.font = `800 ${PUNTO}px Poppins`; g.textBaseline = 'middle'; let q = x + 36; o.k.forEach((k) => { const now = t >= k.a - 0.04 && t < k.b + 0.03, gecti = t >= k.a - 0.04; g.fillStyle = now ? SETLER[set][1] : gecti ? '#ffffff' : 'rgba(255,255,255,0.34)'; g.fillText(k.t, q, y + BALON.h / 2 + 5); q += k.w + ARA; }); g.restore();
}
function maskot(g, t, zarf) {
  let i = 0; MOODS.forEach((m, k) => { if (m[0] <= t) i = k; }); const cur = MOODS[i], prev = MOODS[Math.max(0, i - 1)], l = LINES.find((q) => t >= q.at && t <= q.at + q.src[2]), yas = t - cur[0];
  g.save(); g.translate(M.x, M.y); g.scale(M.k / 252, M.k / 252); CS.LAYOUT.mascot = { x: 0, y: 0, w: 252, h: 252 }; CS.drawMascot(g, { t, mood: cur[1], prevMood: prev[1], moodP: clamp(yas / 0.3), speaking: !!l, envelope: zarf ? clamp((zarf[Math.floor(t * 60)] || 0) * 1.5) : null, look: yas < 1 ? [-5, 6] : null, pop: 0 }, 'CHESSLAB', '#f4efe6'); g.restore();
}
// hamle hapı: kim, hangi hamle. Rengi o tarafın taş rengidir
function hap(g, t) {
  const w = HAMLE_AD.find((q) => t >= q.at && t < q.son); if (!w) return; const sen = w.kim === 'sen', ac = w.at < 0 ? 1 : 1 - (1 - clamp((t - w.at) / 0.24)) ** 3, h = 66, y = 288, P = 26; g.save(); g.textBaseline = 'middle'; g.font = '700 34px Poppins'; const kim = sen ? 'SEN' : 'RAKİP', a = g.measureText(kim).width; g.font = '800 40px Poppins'; const tam = 2 * P + a + 18 + g.measureText(w.yazi).width;
  g.fillStyle = sen ? '#0c0c0f' : '#f6efe2'; g.beginPath(); g.roundRect(48, y, Math.max(h, tam * ac), h, h / 2); g.fill(); g.clip(); g.globalAlpha = clamp((ac - 0.3) / 0.4); g.fillStyle = sen ? 'rgba(255,255,255,0.62)' : 'rgba(12,12,15,0.58)'; g.font = '700 34px Poppins'; g.fillText(kim, 48 + P, y + h / 2 + 3); g.fillStyle = sen ? '#ffffff' : '#0c0c0f'; g.font = '800 40px Poppins'; g.fillText(w.yazi, 48 + P + a + 18, y + h / 2 + 3); g.restore();
}
// üstünlük çubuğu: solda rakibin (beyaz), sağda senin (siyah) payın. Değer Stockfish ölçümüdür
const CUBUK = { x: 632, y: 315, w: 400, h: 28 };
function cubuk(g, t) {
  const { x, y, w, h } = CUBUK, sen = clamp(ustunluk(t) / 100, 0.04, 1), k = x + w * (1 - sen); g.save(); g.fillStyle = 'rgba(12,12,15,0.9)'; g.beginPath(); g.roundRect(x - 4, y - 4, w + 8, h + 8, h / 2 + 4); g.fill(); g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.clip(); g.fillStyle = '#f6efe2'; g.fillRect(x, y, w, h); g.fillStyle = '#17171c'; g.fillRect(k, y, w, h);
  g.textBaseline = 'middle'; g.font = '800 21px Poppins'; g.textAlign = 'right'; g.fillStyle = '#ffffff'; const yazi = `SEN %${Math.round(ustunluk(t))}`; if (w * sen > 100) g.fillText(yazi, x + w - 15, y + h / 2 + 1.5); g.restore();
}
const FILDISI = '#f6efe2', KARA = '#0c0c0f', yuzde = (t) => `%${Math.round(ustunluk(t))}`, hareketli = (t) => clamp(Math.abs(ustunluk(t + 0.05) - ustunluk(t - 0.05)) / 6); // hareketli: değer kayarken 0..1
function rozet(g, x, y, yazi, p, hiza) { g.font = `800 ${p}px Poppins`; const w = g.measureText(yazi).width + p * 0.8, h = p * 1.45, x0 = hiza === 'sag' ? x - w : x; g.fillStyle = KARA; g.beginPath(); g.roundRect(x0, y - h / 2, w, h, h / 2); g.fill(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(yazi, x0 + w / 2, y + p * 0.07); }
function dikey(g, t) { // solda dikey: alttan senin payın yükselir
  const x = 22, y = 640, w = 18, h = 860, k = y + h * (1 - clamp(ustunluk(t) / 100, 0.02, 1)); g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 14; g.fillStyle = FILDISI; g.beginPath(); g.roundRect(x, y, w, h, w / 2); g.fill(); g.shadowBlur = 0; g.clip(); g.fillStyle = KARA; g.fillRect(x, k, w, h); g.restore(); g.save(); rozet(g, x, Math.max(k, y + 30), yuzde(t), 38 + 8 * hareketli(t)); g.restore();
}
function ustte(g, t) { // en üstte, boydan boya: solda rakip, sağda sen
  const x = 48, y = 24, w = W - 96, h = 38, sen = clamp(ustunluk(t) / 100, 0.02, 1), k = x + w * (1 - sen); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 12); g.clip(); g.fillStyle = FILDISI; g.fillRect(x, y, w, h); g.fillStyle = KARA; g.fillRect(k, y, w, h); g.font = '800 27px Poppins'; g.textBaseline = 'middle'; if (w * (1 - sen) > 190) { g.fillStyle = KARA; g.fillText(`RAKİP %${100 - Math.round(ustunluk(t))}`, x + 16, y + h / 2 + 2); } g.textAlign = 'right'; g.fillStyle = '#ffffff'; if (w * sen > 150) g.fillText(`SEN ${yuzde(t)}`, x + w - 16, y + h / 2 + 2); g.restore();
}
function cevre(g, t) { // maskotun çerçevesi: senin payın arttıkça çerçeve dolar
  const b = 14, x = M.x - 9, y = M.y - 9, k = M.k + 18, r = 40, yol = () => { g.beginPath(); g.moveTo(x + k / 2, y); g.arcTo(x + k, y, x + k, y + k, r); g.arcTo(x + k, y + k, x, y + k, r); g.arcTo(x, y + k, x, y, r); g.arcTo(x, y, x + k, y, r); g.closePath(); }, boy = 4 * (k - 2 * r) + 2 * Math.PI * r; g.save(); g.lineWidth = b; g.strokeStyle = FILDISI; yol(); g.stroke(); g.strokeStyle = KARA; g.setLineDash([boy * clamp(ustunluk(t) / 100), boy * 2]); yol(); g.stroke(); g.setLineDash([]); rozet(g, M.x + M.k + 14, 352, `SEN ${yuzde(t)}`, 38 + 8 * hareketli(t), 'sag'); g.restore();
}
function etiket(g, yazi) { g.save(); g.font = '800 50px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(yazi).width + 80; g.fillStyle = FILDISI; g.beginPath(); g.roundRect(540 - w / 2, 1660, w, 100, 50); g.fill(); g.fillStyle = KARA; g.fillText(yazi, 540, 1714); g.restore(); }
export function katman(g, t, no, set, logo, zarf) {
  const n = MOVES.length, x0 = 48, en = W - 96, b = 8, w = (en - b * (n - 1)) / n; if (DENEME.cubuk !== 2) for (let i = 0; i < n; i++) { g.fillStyle = i < no ? '#fff6e8' : 'rgba(255,246,232,0.28)'; g.beginPath(); g.roundRect(x0 + i * (w + b), 46, w, 8, 4); g.fill(); }
  hap(g, t); balon(g, t, set); [cubuk, dikey, ustte, cevre][DENEME.cubuk](g, t); maskot(g, t, zarf); if (DENEME.etiket) etiket(g, DENEME.etiket); g.save(); g.globalAlpha = 0.6; const h = 46, lw = h * logo.width / logo.height; g.drawImage(logo, 48, 66, lw, h); g.fillStyle = '#fff6e8'; g.font = '700 21px Poppins'; g.letterSpacing = '3px'; g.textBaseline = 'middle'; g.fillText('CHESSLAB', 48 + lw + 10, 92); g.restore();
}
