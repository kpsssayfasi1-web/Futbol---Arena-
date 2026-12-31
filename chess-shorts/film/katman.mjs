// 2B katman: hamle çizgisi, tek satır konuşma balonu, maskot, logo
import { HAMLE_AD, MOVES, SETLER, MOODS, LINES, SEN, clamp, lerp } from './hikaye.mjs';
import { W } from './set.mjs';
import { aboneAni, aboneCiz } from './abone.mjs';
import { CUBUK, FARK_ESIK, cubukYeri, ustunluk } from './not.mjs';
const CS = window.CS, M = { x: 834, y: 92, k: 200 }, BALON = { x: 48, y: 122, h: 128, en: 756 }, PUNTO = 62, ARA = 17; let OBEK = null;
Object.assign(CS, { lerp, clamp, hexA: (h, a) => `rgba(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',')},${a})`, roundRect: (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }, ease: { outCubic: (p) => 1 - (1 - p) ** 3 }, LAYOUT: { mascot: { x: 0, y: 0, w: 252, h: 252 } } });
export function katmanKur(g) {
  g.font = `800 ${PUNTO}px Poppins`; OBEK = []; LINES.forEach((l) => { let cur = [], w = 0; const kapat = () => { if (cur.length) OBEK.push({ k: cur, w }); cur = []; w = 0; }; l.words.forEach(([t, a, b]) => { const q = g.measureText(t).width; if (cur.length && w + ARA + q > BALON.en - 72) kapat(); w += (cur.length ? ARA : 0) + q; cur.push({ t, a: l.at + a, b: l.at + b, w: q }); if (/[.,?!:;]$/.test(t)) kapat(); }); kapat(); });
  OBEK.forEach((o, i) => { o.bas = o.k[0].a - 0.05; o.son = Math.min(o.k.at(-1).b + 0.4, OBEK[i + 1] ? OBEK[i + 1].k[0].a - 0.05 : 99); }); return OBEK;
}
function balon(g, t, set) {
  const o = OBEK.find((q) => t >= q.bas && t < q.son); if (!o) return; const e = 1 - (1 - clamp((t - o.bas) / 0.14)) ** 3, w = o.w + 72, x = BALON.x + BALON.en - w, y = BALON.y; g.save(); g.globalAlpha = t < 0.2 ? 1 : e; g.fillStyle = '#0c0c0f'; g.beginPath(); g.roundRect(x, y, w, BALON.h, 34); g.fill(); g.beginPath(); g.moveTo(x + w - 6, y + 46); g.lineTo(x + w + 22, y + 66); g.lineTo(x + w - 6, y + 86); g.fill();
  g.font = `800 ${PUNTO}px Poppins`; g.textBaseline = 'middle'; let q = x + 36; o.k.forEach((k) => { const now = t >= k.a - 0.04 && t < k.b + 0.03, gecti = t >= k.a - 0.04; g.fillStyle = now ? SETLER[set][1] : gecti ? '#ffffff' : 'rgba(255,255,255,0.34)'; g.fillText(k.t, q, y + BALON.h / 2 + 5); q += k.w + ARA; }); g.restore();
}
function maskot(g, t, zarf) {
  let i = 0; MOODS.forEach((m, k) => { if (m[0] <= t) i = k; }); const cur = MOODS[i], prev = MOODS[Math.max(0, i - 1)], l = LINES.find((q) => t >= q.at && t <= q.at + q.src[2]), yas = t - cur[0];
  g.save(); g.translate(M.x, M.y); g.scale(M.k / 252, M.k / 252); CS.LAYOUT.mascot = { x: 0, y: 0, w: 252, h: 252 }; CS.drawMascot(g, { t, mood: cur[1], prevMood: prev[1], moodP: clamp(yas / 0.3), speaking: !!l, envelope: zarf ? clamp((zarf[Math.floor(t * 60)] || 0) * 1.5) : null, look: aboneAni(t) ? [-4, 9] : yas < 1 ? [-5, 6] : null, pop: 0 }, 'CHESSLAB', '#f4efe6'); g.restore();
}
const FILDISI = '#f6efe2', KARA = '#0c0c0f';
// hamle hapı: kim, hangi hamle. Rengi o tarafın taş rengidir
function hap(g, t) {
  const w = HAMLE_AD.find((q) => t >= q.at && t < q.son); if (!w) return; const sen = w.kim === 'sen', kara = sen === (SEN === 'b'), ac = w.at < 0 ? 1 : 1 - (1 - clamp((t - w.at) / 0.24)) ** 3, h = 66, y = 288, P = 26; g.save(); g.textBaseline = 'middle'; g.font = '700 34px Poppins'; const kim = sen ? 'SEN' : 'RAKİP', a = g.measureText(kim).width; g.font = '800 40px Poppins'; const tam = 2 * P + a + 18 + g.measureText(w.yazi).width;
  g.fillStyle = kara ? KARA : FILDISI; g.beginPath(); g.roundRect(48, y, Math.max(h, tam * ac), h, h / 2); g.fill(); g.clip(); g.globalAlpha = clamp((ac - 0.3) / 0.4); g.fillStyle = kara ? 'rgba(255,255,255,0.62)' : 'rgba(12,12,15,0.58)'; g.font = '700 34px Poppins'; g.fillText(kim, 48 + P, y + h / 2 + 3); g.fillStyle = kara ? '#ffffff' : KARA; g.font = '800 40px Poppins'; g.fillText(w.yazi, 48 + P + a + 18, y + h / 2 + 3); g.restore();
}
// üstünlük çubuğu: üstte rakibin, altta senin payın, taşların renginde. Değer Stockfish ölçümüdür; büyük değişimde fark da kısa süre görünür
const PAY_RENK = SEN === 'b' ? [FILDISI, '#1c1c22'] : ['#1c1c22', FILDISI];
function cubuk(g, t) {
  const { x, y, w, h, rozet: R } = CUBUK, c = cubukYeri(t); if (c.kay >= 1) return; g.save(); g.translate(-c.kay * 180, 0); g.shadowColor = 'rgba(0,0,0,0.32)'; g.shadowBlur = 16; g.fillStyle = KARA; g.beginPath(); g.roundRect(x - 4, y - 4, w + 8, h + 8, w / 2 + 4); g.fill(); g.shadowBlur = 0;
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, w / 2); g.clip(); g.fillStyle = PAY_RENK[0]; g.fillRect(x, y, w, c.sinir - y); g.fillStyle = PAY_RENK[1]; g.fillRect(x, c.sinir, w, h); g.fillStyle = 'rgba(128,122,112,0.9)'; g.fillRect(x, y + h / 2 - 2, w, 4); g.restore(); // ortadaki çentik: eşitlik
  const v = clamp(1 - c.yas / 0.7) * (Math.abs(c.fark) >= FARK_ESIK ? 1 : 0), p = 1 + 0.12 * Math.sin(Math.PI * v), rx = x - 4; g.save(); g.translate(rx, c.rozet); g.scale(p, p); g.shadowColor = 'rgba(0,0,0,0.32)'; g.shadowBlur = 16; g.fillStyle = KARA; g.beginPath(); g.roundRect(0, -R.h / 2, R.w, R.h, 16); g.fill(); g.shadowBlur = 0; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.font = `800 ${ustunluk(t) >= 99.5 ? 27 : 31}px Poppins`; g.fillText(`%${Math.round(ustunluk(t))}`, R.w / 2, 2); g.restore();
  if (Math.abs(c.fark) >= FARK_ESIK && c.yas < 1.7) { const a = 1 - (1 - clamp(c.yas / 0.3)) ** 3, s = clamp((c.yas - 1.4) / 0.3); g.globalAlpha = a * (1 - s); g.font = '800 27px Poppins'; const yazi = `${c.fark > 0 ? '+' : '−'}${Math.abs(c.fark)}`, en = g.measureText(yazi).width + 24, fy = c.rozet + (c.fark > 0 ? 1 : -1) * (R.h / 2 + 26) ; g.fillStyle = FILDISI; g.beginPath(); g.roundRect(rx, fy - 19, en, 38, 14); g.fill(); g.fillStyle = KARA; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(yazi, rx + en / 2, fy + 2); }
  g.restore();
}
export function katman(g, t, no, set, logo, zarf) {
  const n = MOVES.length, x0 = 48, en = W - 96, b = 8, w = (en - b * (n - 1)) / n; for (let i = 0; i < n; i++) { g.fillStyle = i < no ? '#fff6e8' : 'rgba(255,246,232,0.28)'; g.beginPath(); g.roundRect(x0 + i * (w + b), 46, w, 8, 4); g.fill(); }
  aboneCiz(g, t, SETLER[set][1]); hap(g, t); balon(g, t, set); cubuk(g, t); maskot(g, t, zarf); g.save(); g.globalAlpha = 0.6; const h = 46, lw = h * logo.width / logo.height; g.drawImage(logo, 48, 66, lw, h); g.fillStyle = '#fff6e8'; g.font = '700 21px Poppins'; g.letterSpacing = '3px'; g.textBaseline = 'middle'; g.fillText('CHESSLAB', 48 + lw + 10, 92); g.restore();
}
