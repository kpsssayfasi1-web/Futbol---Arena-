// 2B katman: hamle çizgisi, başlık, küçük hap, tek satır altyazı, maskot, logo. Hepsi ekranın üst dörtte birinde, tahtanın üstünde kalır.
import { AMAC, SETLER, MOODS, LINES, SOZLER, clamp, lerp } from './hikaye.mjs';
import { W } from './set.mjs';
const CS = window.CS, M = { x: 834, y: 78, k: 200 }, YAZI = { punto: 54, ara: 15, ic: 36, enAz: 42 };
export const DUZEN = { kenar: 48, hap: { y: 132, h: 56 }, baslik: { taban: 330, boy: 104, en: 750 }, balon: { y: 362, h: 100 }, alt: 462 }; // alt: yazı bölgesinin bittiği yer; taşlar bunun altında kalır
let OBEK = null; const acil = (t, a, d) => 1 - (1 - clamp((t - a) / d)) ** 3;
Object.assign(CS, { lerp, clamp, hexA: (h, a) => `rgba(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',')},${a})`, roundRect: (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }, ease: { outCubic: (p) => 1 - (1 - p) ** 3 }, LAYOUT: { mascot: { x: 0, y: 0, w: 252, h: 252 } } });
export function katmanKur(g) { // altyazı parçaları hikaye.mjs içindeki parca sayılarından gelir; uzun parça aynı satıra sığacak kadar küçülür
  const enCok = W - 2 * DUZEN.kenar - 2 * YAZI.ic; OBEK = LINES.flatMap((l) => { let i = 0; return l.parca.map((n) => { const k = l.words.slice(i, i += n).map(([t, a, b]) => ({ t, a: l.at + a, b: l.at + b })), olc = (p) => { g.font = `800 ${p}px Poppins`; k.forEach((q) => { q.w = g.measureText(q.t).width; }); return k.reduce((w, q) => w + q.w, 0) + YAZI.ara * (n - 1); }; let p = YAZI.punto, w = olc(p); while (w > enCok) w = olc(--p); if (p < YAZI.enAz) throw new Error(`altyazı sığmıyor: ${k.map((q) => q.t).join(' ')} (${p}px)`); return { k, w, p }; }); });
  OBEK.forEach((o, i) => { o.bas = o.k[0].a - 0.05; o.son = Math.min(o.k.at(-1).b + 0.4, OBEK[i + 1] ? OBEK[i + 1].k[0].a - 0.05 : 99); }); return OBEK;
}
function balon(g, t, set) {
  const o = OBEK.find((q) => t >= q.bas && t < q.son); if (!o) return; const { y, h } = DUZEN.balon, w = o.w + 2 * YAZI.ic, x = W - DUZEN.kenar - w, uc = M.x + M.k / 2; g.save(); g.globalAlpha = t < 0.2 ? 1 : acil(t, o.bas, 0.14); g.fillStyle = '#0c0c0f'; g.beginPath(); g.roundRect(x, y, w, h, 30); g.fill(); g.beginPath(); g.moveTo(uc - 18, y + 4); g.lineTo(uc, y - 18); g.lineTo(uc + 18, y + 4); g.fill();
  g.font = `800 ${o.p}px Poppins`; g.textBaseline = 'middle'; let q = x + YAZI.ic; o.k.forEach((k) => { const now = t >= k.a - 0.04 && t < k.b + 0.03, gecti = t >= k.a - 0.04; g.fillStyle = now ? SETLER[set][1] : gecti ? '#ffffff' : 'rgba(255,255,255,0.4)'; g.fillText(k.t, q, y + h / 2 + 4); q += k.w + YAZI.ara; }); g.restore();
}
function maskot(g, t, zarf) {
  let i = 0; MOODS.forEach((m, k) => { if (m[0] <= t) i = k; }); const cur = MOODS[i], prev = MOODS[Math.max(0, i - 1)], l = LINES.find((q) => t >= q.at && t <= q.at + q.src[2]), yas = t - cur[0];
  g.save(); g.translate(M.x, M.y); g.scale(M.k / 252, M.k / 252); CS.LAYOUT.mascot = { x: 0, y: 0, w: 252, h: 252 }; CS.drawMascot(g, { t, mood: cur[1], prevMood: prev[1], moodP: clamp(yas / 0.3), speaking: !!l, envelope: zarf ? clamp((zarf[Math.floor(t * 60)] || 0) * 1.5) : null, look: yas < 1 ? [-5, 6] : null, pop: 0 }, 'CHESSLAB', '#f4efe6'); g.restore();
}
function baslik(g, t) {
  const w = SOZLER.find((q) => t >= q.at && t < q.son); if (!w) return; const { taban, boy, en } = DUZEN.baslik; g.save(); g.font = '400 100px Anton'; const buyuk = g.measureText('H').actualBoundingBoxAscent; let p = 100 * boy / buyuk; g.font = `400 ${p}px Anton`; const q = g.measureText(w.soz).width; if (q > en) { p *= en / q; g.font = `400 ${p}px Anton`; }
  const k = w.at < 0 ? 1 : acil(t, w.at, 0.3); g.beginPath(); g.rect(0, taban - boy * 1.5, W, boy * 1.5 + 34); g.clip(); g.globalAlpha = k; g.fillStyle = '#fbf1df'; g.textBaseline = 'alphabetic'; g.fillText(w.soz, DUZEN.kenar, taban + (1 - k) * 60); g.restore();
}
// küçük hap: önce kim oynuyor, hamleden sonra o hamlenin amacı. Rengi o tarafın taş rengidir
function hap(g, t) {
  const am = AMAC.find((q) => t >= q.at && t < q.son), w = am || SOZLER.find((q) => t >= q.at && t < q.son); if (!w || !w.kim) return; const sen = w.kim === 'sen', { y, h } = DUZEN.hap, yazi = am ? am.yazi : sen ? 'SEN OYNUYORSUN' : 'RAKİP OYNUYOR', ac = am ? acil(t, am.at, 0.24) : 1; g.save(); g.font = '800 34px Poppins'; g.textBaseline = 'middle'; const enCok = DUZEN.baslik.en - 48, ham = g.measureText(yazi).width; if (ham > enCok) g.font = `800 ${Math.floor(34 * enCok / ham)}px Poppins`; const tam = Math.min(ham, enCok) + 48;
  g.fillStyle = sen ? '#0c0c0f' : '#f6efe2'; g.beginPath(); g.roundRect(DUZEN.kenar, y, Math.max(100, tam * ac), h, h / 2); g.fill(); g.clip(); g.fillStyle = sen ? '#ffffff' : '#0c0c0f'; g.fillText(yazi, DUZEN.kenar + 24, y + h / 2 + 2); g.restore();
}
export function katman(g, t, no, set, logo, zarf) {
  const x0 = DUZEN.kenar, b = 8, w = (W - 2 * x0 - b * 9) / 10; for (let i = 0; i < 10; i++) { g.fillStyle = i < no ? '#fff6e8' : 'rgba(255,246,232,0.28)'; g.beginPath(); g.roundRect(x0 + i * (w + b), 46, w, 8, 4); g.fill(); }
  hap(g, t); baslik(g, t); balon(g, t, set); maskot(g, t, zarf); g.save(); g.globalAlpha = 0.6; const h = 46, lw = h * logo.width / logo.height; g.drawImage(logo, 48, 70, lw, h); g.fillStyle = '#fff6e8'; g.font = '700 21px Poppins'; g.letterSpacing = '3px'; g.textBaseline = 'middle'; g.fillText('CHESSLAB', 48 + lw + 10, 96); g.restore();
}
