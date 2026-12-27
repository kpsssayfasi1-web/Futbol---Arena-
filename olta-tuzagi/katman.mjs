// 2B katman: hamle çizgisi, tek satır konuşma balonu, maskot, logo
import { AMAC, ETIKET, kamera, cekimNo, XZ, SETLER, MOODS, LINES, SOZLER, clamp, smooth, lerp } from './hikaye.mjs';
import { W } from './set.mjs';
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
// etiketler: taşın yanında rolü. ust = başının üstünde, sag = sağında, kare = boş karenin üstünde
const TN = Math.tan(13 * Math.PI / 180);
function nokta(p, X, Y0, Z) { const a = p.az * Math.PI / 180, e = p.el * Math.PI / 180, D = (q, w) => q[0] * w[0] + q[1] * w[1] + q[2] * w[2], r = [X - p.x, Y0 - p.y, Z - p.z], z = p.d - D(r, [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]); return [540 + 960 * D(r, [Math.cos(a), 0, -Math.sin(a)]) / z / TN, 960 * (1 - D(r, [-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)]) / z / TN + p.kay)]; }
function etiketler(g, t) {
  const p = kamera(t, cekimNo(t)); ETIKET.filter((q) => t >= q.at && t < q.son).forEach((q) => {
    const c = XZ(q.kare), ac = 1 - (1 - clamp((t - q.at) / 0.24)) ** 3, sen = q.kim === 'sen', sag = q.yer === 'sag', h = 72, [x, y] = nokta(p, c.x, q.yer === 'kare' ? 0.05 : sag ? 0.72 : 1.0, c.z), pay = 960 * 0.36 / p.d / TN; g.save(); g.globalAlpha = clamp((q.son - t) / 0.1); g.font = '800 42px Poppins'; g.textBaseline = 'middle';
    const tam = g.measureText(q.yazi).width + 48, en = Math.max(h * 0.6, tam * ac), X0 = sag ? Math.min(x + pay + 16, W - 24 - tam) : Math.max(24, Math.min(x - tam / 2, W - 24 - tam)), X = sag ? X0 : Math.max(X0, Math.min(X0 + tam - en, x - en / 2)), U0 = sag ? y - h / 2 : y - h - 16;
    g.fillStyle = sen ? '#0c0c0f' : '#f6efe2'; g.shadowColor = 'rgba(0,0,0,0.38)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.beginPath(); g.roundRect(X, U0, en, h, 20); g.fill(); g.shadowColor = 'transparent'; g.beginPath(); if (sag) { g.moveTo(X + 2, U0 + h / 2 - 13); g.lineTo(X - 15, U0 + h / 2); g.lineTo(X + 2, U0 + h / 2 + 13); } else { g.moveTo(x - 14, U0 + h - 2); g.lineTo(x, U0 + h + 15); g.lineTo(x + 14, U0 + h - 2); } g.fill();
    g.beginPath(); g.roundRect(X, U0, en, h, 20); g.clip(); g.globalAlpha *= clamp((ac - 0.35) / 0.4); g.fillStyle = sen ? '#fff' : '#0c0c0f'; g.fillText(q.yazi, X0 + 24, U0 + h / 2 + 3); g.restore(); });
}
// kim oynuyor: hap, o tarafın taş renginde
// taş inince aynı hap hamlenin amacına döner
function sira(g, t) {
  const am = AMAC.find((q) => t >= q.at && t < q.son), w = am || SOZLER.find((q) => t >= q.at && t < q.son); if (!w || !w.kim) return; const sen = w.kim === 'sen', yazi = am ? am.yazi : sen ? 'SEN OYNUYORSUN' : 'RAKİP OYNUYOR', ac = am ? 1 - (1 - clamp((t - am.at) / 0.24)) ** 3 : 1; g.save(); g.font = `800 ${am ? 42 : 36}px Poppins`; g.textBaseline = 'middle'; const tam = g.measureText(yazi).width + 52, en = am ? Math.max(120, tam * ac) : tam, h = am ? 72 : 62;
  g.fillStyle = sen ? '#0c0c0f' : '#f6efe2'; g.beginPath(); g.roundRect(48, 272, en, h, h / 2); g.fill(); g.clip(); g.fillStyle = sen ? '#ffffff' : '#0c0c0f'; g.fillText(yazi, 74, 272 + h / 2 + 2); g.restore();
}
export function katman(g, t, no, set, logo, zarf) {
  const x0 = 48, en = W - 96, b = 8, w = (en - b * 9) / 10; for (let i = 0; i < 10; i++) { g.fillStyle = i < no ? '#fff6e8' : 'rgba(255,246,232,0.28)'; g.beginPath(); g.roundRect(x0 + i * (w + b), 46, w, 8, 4); g.fill(); }
  etiketler(g, t); sira(g, t); balon(g, t, set); maskot(g, t, zarf); g.save(); g.globalAlpha = 0.6; const h = 46, lw = h * logo.width / logo.height; g.drawImage(logo, 48, 66, lw, h); g.fillStyle = '#fff6e8'; g.font = '700 21px Poppins'; g.letterSpacing = '3px'; g.textBaseline = 'middle'; g.fillText('CHESSLAB', 48 + lw + 10, 92); g.restore();
}
