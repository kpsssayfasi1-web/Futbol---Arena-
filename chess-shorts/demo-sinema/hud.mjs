// 2B katman: sunucu maskot, tek satırlık konuşma balonu, etiketler, logo. Zamanlar seslendirmenin gerçek kelime zamanlarıdır.
import { clamp, ss, seg, outBack, outCubic } from './util.mjs';
import { T } from './story.mjs';
const G = '#ffc75a', Wt = '#ffffff', RED = '#ff7a62';
// [başlangıç, [[kelime, s, e, renk?], ...]]
const at = (o, l) => l.map(([w, s, e, c]) => ({ w, s: s + o, e: e + o, c }));
const V1 = 0.15, V5 = 4.8, V6 = 8.42 - 1.78, V7 = 11.1 - 4.93, V8 = 14.45, V11 = 18.2 - 3.1;
export const CH = [
  at(V1, [['Dünya', 0, .48], ['şampiyonu,', .48, 1.24]]), at(V1, [['şahını', 1.38, 1.7], ['bir', 1.7, 1.96], ['mayının', 1.96, 2.24, RED]]), at(V1, [['üstüne', 2.24, 2.64], ['koyuyor.', 2.64, 3.2]]),
  at(V1, [['Rakibi', 3.44, 3.78], ['bunu', 3.78, 4.0]]), at(V1, [['görmüyor.', 4.0, 4.55]]),
  at(V5, [['Anand\u2019ın', 0, .54], ['görmediği', .54, 1.16]]), at(V5, [['yol', 1.16, 1.3], ['şu.', 1.3, 1.7]]), at(V5, [['At', 1.92, 2.1], ['piyonu', 2.1, 2.46], ['alıyor.', 2.46, 2.95]]),
  at(V6, [['At', 1.86, 2.02], ['hemen', 2.02, 2.44]]), at(V6, [['c4\u2019teki', 2.44, 3.02], ['piyonu', 3.02, 3.42], ['da', 3.42, 3.52]]), at(V6, [['şah', 3.52, 3.74, RED], ['çekerek', 3.74, 4.08], ['alıyor.', 4.08, 4.42]]),
  at(V7, [['Mayın', 5.0, 5.2], ['patlıyor.', 5.2, 5.72]]),
  at(V8, [['Ama', 0, .36], ['Anand', .36, .8]]), at(V8, [['mayını', .8, 1.32, RED], ['görmüyor.', 1.32, 1.9]]), at(V8, [['Piyonunu', 2.0, 2.46], ['bir', 2.46, 2.68], ['kare', 2.68, 2.88]]), at(V8, [['ileri', 2.88, 3.18], ['sürüyor.', 3.18, 3.6]]),
  at(V11, [['Hatayı', 3.14, 3.48], ['yapan', 3.48, 3.9]]), at(V11, [['şampiyon', 3.9, 4.5], ['kazanıyor.', 4.5, 5.1]]),
];
// sessiz kapanış yazısı (kural: video doruk anında biter, ardından en fazla 1,5 sn yazı)
const LINES = [...CH, [{ w: 'CHESSLAB', s: 20.55, e: 20.55, c: '#f5c04a', mute: 1 }, { w: '·', s: 20.55, e: 20.55, mute: 1 }, { w: 'ABONE OL', s: 20.55, e: 20.55, mute: 1 }]];
let logo, env = null;
export async function loadHud() {
  logo = new Image(); logo.src = '/branding/kapak-logo.png'; await logo.decode(); await Promise.all(['900 40px Pop', '800 40px Pop', '600 40px Pop', '700 40px Poppins', '800 40px Poppins'].map((f) => document.fonts.load(f, 'İŞĞı')));
  const r = await fetch('/demo-sinema/zarf.json'); if (r.ok) env = await r.json(); // seslendirmenin yükseklik eğrisi: dudaklar bununla oynar
}
// --- sunucu maskot (renderer/mascot.js): [zaman, ruh hâli, zıplama, tahtaya bakış]
const CARD = { x: 842, y: 118, s: 206 };
export const MOODS = [[-1, 'worried', 0, 1], [T.kingTo, 'shock', 1, 1], [3.45, 'smug', 0, 1], [4.8, 'think', 0, 0], [5.9, 'smile', 0, 1], [T.land1, 'excited', 1, 1], [T.rook1, 'smile', 0, 1], [T.land2, 'excited', 1, 1],
  [T.fuse0, 'worried', 0, 1], [T.boom, 'shock', 1, 0], [T.rewind0, 'neutral', 0, 0], [14.45, 'think', 0, 1], [15.3, 'worried', 0, 1], [T.pawn1, 'shock', 1, 1], [T.leave0, 'smile', 0, 1], [19.0, 'excited', 1, 0]];
function host(x, t) {
  const CS = window.CS; let i = 0; MOODS.forEach((m, k) => { if (m[0] <= t) i = k; }); const c = MOODS[i], pr = MOODS[Math.max(0, i - 1)], age = t - c[0]; const e = env ? env.v[Math.min(env.v.length - 1, Math.floor(t * env.fps))] : 0;
  const speaking = CH.some((g) => g.some((w) => w.e > w.s && !w.mute && t >= w.s - 0.03 && t <= w.e + 0.05)); x.save(); x.translate(CARD.x, CARD.y); x.scale(CARD.s / 252, CARD.s / 252); CS.LAYOUT.mascot = { x: 0, y: 0, w: 252, h: 252 };
  CS.drawMascot(x, { t, mood: c[1], prevMood: pr[1], moodP: seg(c[0], c[0] + 0.22, t), speaking, envelope: clamp(e * 1.5), look: c[3] ? [-5, 6] : null, pop: c[2] && age < 0.5 ? Math.sin(age / 0.5 * Math.PI) : 0 }, 'CHESSLAB', GOLD); x.restore();
}
// --- konuşma balonu: maskota yaslanır, tek satır; söylenen kelime altın olur ve altı çizilir
const GOLD = '#f5c04a', FS = 66, RIGHT = 806, CY = 221, BH = 126;
export const MAXW = 716;
function shape(x, x0, w) { const y0 = CY - BH / 2, r = x0 + w; x.beginPath(); x.roundRect(x0, y0, w, BH, 34); x.moveTo(r - 4, CY - 19); x.lineTo(r + 29, CY + 3); x.lineTo(r - 4, CY + 22); x.closePath(); }
function outline(x, x0, w) { const y0 = CY - BH / 2, r = x0 + w, q = 33; x.beginPath(); x.moveTo(r, CY - 19); x.lineTo(r, y0 + q); x.arcTo(r, y0, r - q, y0, q); x.lineTo(x0 + q, y0); x.arcTo(x0, y0, x0, y0 + q, q); x.lineTo(x0, y0 + BH - q); x.arcTo(x0, y0 + BH, x0 + q, y0 + BH, q); x.lineTo(r - q, y0 + BH); x.arcTo(r, y0 + BH, r, y0 + BH - q, q); x.lineTo(r, CY + 21); x.lineTo(r + 29, CY + 3); x.closePath(); }
function bubble(x, t) {
  let i = -1; LINES.forEach((c, k) => { if (t >= c[0].s - 0.1) i = k; }); if (i < 0) i = 0; const c = LINES[i], nx = LINES[i + 1], last = c[c.length - 1];
  const end = nx ? Math.min(last.e + 0.45, nx[0].s - 0.1) : 99, gap = nx && nx[0].s - 0.1 - end > 0.02; const a = (i ? ss(c[0].s - 0.1, c[0].s - 0.02, t) : 1) * (gap ? 1 - ss(end - 0.1, end, t) : 1); if (a <= 0) return;
  x.save(); x.font = `800 ${FS}px Pop`; const sp = FS * 0.36, ws = c.map((w) => x.measureText(w.w).width); let tot = ws.reduce((q, v) => q + v, 0) + sp * (c.length - 1); const f = Math.min(1, (MAXW - 72) / tot); const w = tot * f + 72, x0 = RIGHT - w, y0 = CY - BH / 2;
  x.globalAlpha = a; const k0 = i ? outBack(seg(c[0].s - 0.1, c[0].s + 0.14, t), 1.8) : 1, sc = 0.93 + 0.07 * k0; x.translate(RIGHT, CY); x.scale(sc, sc); x.translate(-RIGHT, -CY);
  x.save(); x.shadowColor = 'rgba(0,0,0,.62)'; x.shadowBlur = 34; x.shadowOffsetY = 10; x.fillStyle = '#10182c'; shape(x, x0, w); x.fill(); x.restore();
  x.save(); shape(x, x0, w); x.clip(); x.filter = 'blur(18px)'; x.drawImage(x.canvas, x0 - 40, y0 - 40, w + 110, BH + 80, x0 - 40, y0 - 40, w + 110, BH + 80); x.filter = 'none';
  let g = x.createLinearGradient(0, y0, 0, y0 + BH); g.addColorStop(0, 'rgba(32,45,78,.80)'); g.addColorStop(1, 'rgba(12,18,34,.92)'); x.fillStyle = g; x.fillRect(x0 - 2, y0, w + 40, BH); g = x.createLinearGradient(0, y0, 0, y0 + BH * 0.5); g.addColorStop(0, 'rgba(255,255,255,.17)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(x0 - 2, y0, w + 40, BH * 0.5); x.restore();
  x.strokeStyle = 'rgba(245,192,74,.62)'; x.lineWidth = 2.6; x.lineJoin = 'round'; outline(x, x0 + 1, w - 2); x.stroke();
  x.translate(x0 + 36, CY + 3); x.scale(f, f); x.textAlign = 'center'; x.textBaseline = 'middle'; let px = 0;
  c.forEach((q, k) => { const said = q.mute || t >= q.s - 0.03, on = !q.mute && said && t < q.e + 0.03, z = 1 + 0.06 * Math.sin(Math.PI * seg(q.s - 0.04, q.s + 0.2, t)); x.save(); x.translate(px + ws[k] / 2, 0); x.scale(z, z); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowOffsetY = 3; x.fillStyle = on ? GOLD : said ? q.c || Wt : '#93a0bb'; x.fillText(q.w, 0, 0); x.restore();
    const u = on ? outCubic(seg(q.s - 0.03, q.s + 0.12, t)) : 0; if (u > 0) { x.fillStyle = GOLD; x.beginPath(); x.roundRect(px + ws[k] * (1 - u) / 2, FS * 0.57, ws[k] * u, 7, 3.5); x.fill(); } px += ws[k] + sp; });
  x.restore();
}
// hata işareti: taşın yanında "??"
function blunder(x, p, a, k) {
  if (a <= 0 || !p[2]) return; x.save(); x.globalAlpha = clamp(a); x.translate(clamp(p[0], 100, 980), clamp(p[1], 330, 1300)); const sc = 0.4 + 0.6 * outBack(clamp(k), 2.6); x.scale(sc, sc);
  x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 26; x.shadowOffsetY = 6; x.fillStyle = '#e5382c'; x.beginPath(); x.arc(0, 0, 62, 0, 7); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = '#fff'; x.lineWidth = 6; x.stroke();
  x.fillStyle = '#fff'; x.font = '900 72px Pop'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '-4px'; x.fillText('??', -2, 6); x.restore();
}
// alınan piyon sayacı
function count(x, p, text, a, k) {
  if (a <= 0 || !p[2]) return; x.save(); x.globalAlpha = clamp(a); x.font = '900 74px Pop'; const w = x.measureText(text).width; x.translate(clamp(p[0], w / 2 + 60, 1020 - w / 2), clamp(p[1], 420, 1250) - 40 * outCubic(clamp(k))); const sc = 0.5 + 0.5 * outBack(clamp(k * 2.2), 2.4); x.scale(sc, sc);
  x.textAlign = 'center'; x.lineJoin = 'round'; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 24; x.strokeStyle = 'rgba(6,8,14,.9)'; x.lineWidth = 14; x.strokeText(text, 0, 0); x.shadowColor = 'transparent'; x.fillStyle = G; x.fillText(text, 0, 0); x.restore();
}
// taşı gösteren etiket: koyu cam kart, altın çizgi, isim
function plate(x, p, text, sub, a, side = 1, len = 70, rise = 60) {
  if (a <= 0 || !p[2]) return; const k = outCubic(clamp(a)); x.save(); x.globalAlpha = clamp(a * 1.4); x.font = '900 58px Pop'; const w1 = x.measureText(text).width; x.font = '600 33px Pop'; const w = Math.max(w1, x.measureText(sub).width) + 56, h = 142;
  const [X, Y] = p, x2 = X + side * len * k, y2 = Y - rise * k, bx = clamp(side > 0 ? x2 : x2 - w, 40, 1040 - w), by = y2 - h / 2; x.strokeStyle = G; x.lineWidth = 4; x.beginPath(); x.moveTo(X, Y); x.lineTo(side > 0 ? bx : bx + w, y2); x.stroke(); x.fillStyle = G; x.beginPath(); x.arc(X, Y, 9, 0, 7); x.fill();
  x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 28; x.shadowOffsetY = 8; x.fillStyle = 'rgba(11,16,30,.90)'; x.beginPath(); x.roundRect(bx, by, w, h, 26); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = G; x.beginPath(); x.roundRect(side > 0 ? bx : bx + w - 8, by + 22, 8, h - 44, 4); x.fill();
  x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '900 58px Pop'; x.fillText(text, bx + 28, by + 70); x.fillStyle = '#c9d2e2'; x.font = '600 33px Pop'; x.fillText(sub, bx + 28, by + 114); x.restore();
}
function tag(x, y, text, a, col = '#fff', px = 34, ls = 8) {
  if (a <= 0) return; x.save(); x.globalAlpha = a; x.font = `900 ${px}px Pop`; x.letterSpacing = ls + 'px'; x.textAlign = 'center'; x.textBaseline = 'middle'; const w = x.measureText(text).width + 70, h = px * 1.75, dy = 14 * (1 - a);
  x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 24; x.shadowOffsetY = 6; x.fillStyle = 'rgba(9,14,27,.82)'; x.beginPath(); x.roundRect(540 - w / 2, y - h / 2 + dy, w, h, h / 2); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = col; x.globalAlpha = a * 0.6; x.lineWidth = 2.5; x.stroke(); x.globalAlpha = a; x.fillStyle = col; x.fillText(text, 540 + ls / 2, y + 3 + dy); x.restore();
}
const TAGY = 408;
const io = (t, a, b, f = 0.25) => ss(a, a + f, t) * (1 - ss(b - f, b, t));
export function drawHud(x, t, s, project) {
  x.save(); x.globalAlpha = 0.55; x.drawImage(logo, 20, 20, 285, 400, 34, 40, 46, 64); x.restore();
  tag(x, TAGY, 'SOÇİ, 2014', io(t + 0.3, 0.0, 1.55, 0.2), '#ffffff', 42, 7);
  const K = (dx, y) => project(s.king[0] + dx, y + s.king[1], s.king[2]);
  plate(x, K(0.12, 1.2), 'CARLSEN', 'Dünya şampiyonu', io(t, 1.6, 2.95, 0.25), 1, 110);
  blunder(x, K(-0.46, 1.5), io(t, T.kingTo + 0.03, 3.3, 0.08), seg(T.kingTo + 0.03, T.kingTo + 0.26, t));
  plate(x, project(-2.5, 1.66, -2.5), 'ANAND', 'Eski şampiyon', io(t, 4.12, 5.0, 0.2), 1, 90, 250);
  tag(x, TAGY, 'KAÇAN FIRSAT', io(t, 5.0, 6.75, 0.25), '#8fdcff', 46, 7);
  tag(x, TAGY, 'KALELER DEĞİŞİYOR', io(t, T.rook0 - 0.05, 8.95, 0.2), '#8fdcff', 44, 5);
  { const p = project(0.5, 0, 0.5); p[1] += 190; count(x, p, '1. PİYON', io(t, T.land1, T.land1 + 0.62, 0.12), seg(T.land1, T.land1 + 0.62, t)); }
  count(x, project(-1.5, 1.55, 0.5), '2. PİYON', io(t, T.land2, T.land2 + 0.85, 0.12), seg(T.land2, T.land2 + 0.85, t));
  // geri sarma işareti
  const r = io(t, T.rewind0 + 0.2, T.rewind1 + 0.12, 0.12); if (r > 0) { x.save(); x.globalAlpha = r * (0.65 + 0.35 * Math.sin(t * 30)); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 20; for (const o of [0, 74]) { x.beginPath(); x.moveTo(470 + o, 408); x.lineTo(540 + o, 364); x.lineTo(540 + o, 452); x.closePath(); x.fill(); } x.restore(); }
  tag(x, TAGY, 'GERÇEK OYUN', io(t, 14.6, 17.4, 0.25), '#ffffff', 44, 7);
  blunder(x, project(-3.5, 1.35, 0.5), io(t, T.pawn1 - 0.02, 18.15, 0.08), seg(T.pawn1 - 0.02, T.pawn1 + 0.22, t));
  bubble(x, t); host(x, t);
}
