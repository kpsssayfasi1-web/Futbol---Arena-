// 2B katman: tek satır kelime kelime altyazı, ince etiketler, logo. Zamanlar seslendirmenin gerçek kelime zamanlarıdır.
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
let logo;
export async function loadHud() { logo = new Image(); logo.src = '/branding/kapak-logo.png'; await logo.decode(); await Promise.all(['900 40px Pop', '800 40px Pop', '600 40px Pop'].map((f) => document.fonts.load(f, 'İŞĞı'))); }
const CY = 1462, FS = 92;
function captions(x, t) {
  let i = -1; CH.forEach((c, k) => { if (t >= c[0].s - 0.1) i = k; }); if (i < 0) return;
  const c = CH[i], nx = CH[i + 1], end = Math.min(c[c.length - 1].e + 0.3, nx ? nx[0].s - 0.1 : 99); const a = ss(c[0].s - 0.1, c[0].s, t) * (1 - ss(end - 0.08, end, t)); if (a <= 0) return;
  x.save(); let fs = FS; x.font = `900 ${fs}px Pop`; const sum = () => c.reduce((q, w) => q + x.measureText(w.w).width, 0) + fs * 0.26 * (c.length - 1); let tot = sum();
  if (tot > 900) { fs *= 900 / tot; x.font = `900 ${fs}px Pop`; tot = sum(); }
  x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; let px = 540 - tot / 2;
  // cümlecik baştan ortalı durur; söylenmeyen kelime soluk, söylenen kelime yanar (yazı sola kaymış görünmez)
  for (const w of c) {
    const wd = x.measureText(w.w).width, k = seg(w.s - 0.04, w.s + 0.12, t), on = k > 0 && t < w.e + 0.02, sc = 1 + 0.07 * Math.sin(Math.PI * seg(w.s - 0.04, w.s + 0.22, t));
    x.save(); x.globalAlpha = a * (0.42 + 0.58 * k); x.translate(px + wd / 2, CY); x.scale(sc, sc);
    x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 24; x.shadowOffsetY = 5; x.strokeStyle = 'rgba(6,8,14,.9)'; x.lineWidth = 15; x.strokeText(w.w, -wd / 2, 0);
    x.shadowColor = 'transparent'; x.fillStyle = k > 0 ? w.c || (on ? G : Wt) : Wt; x.fillText(w.w, -wd / 2, 0); x.restore(); px += wd + fs * 0.26;
  }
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
// taşı gösteren ince etiket: nokta, çizgi, isim
function plate(x, p, text, sub, a, side = 1, len = 70) {
  if (a <= 0 || !p[2]) return; const k = outCubic(clamp(a)); x.save(); x.globalAlpha = clamp(a * 1.4); const [X, Y] = p, x2 = X + side * len * k, y2 = Y - 70 * k;
  x.strokeStyle = G; x.lineWidth = 3; x.beginPath(); x.moveTo(X, Y); x.lineTo(x2, y2); x.lineTo(x2 + side * 210 * k, y2); x.stroke(); x.fillStyle = G; x.beginPath(); x.arc(X, Y, 7, 0, 7); x.fill();
  x.beginPath(); x.rect(Math.min(x2, x2 + side * 330 * k), y2 - 90, 330 * k, 150); x.clip(); x.textAlign = side > 0 ? 'left' : 'right'; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 16;
  x.fillStyle = '#fff'; x.font = '900 50px Pop'; x.fillText(text, x2 + side * 6, y2 - 16); x.fillStyle = '#d5dbe4'; x.font = '800 32px Pop'; x.fillText(sub, x2 + side * 6, y2 + 42); x.restore();
}
function tag(x, y, text, a, col = '#fff', px = 34, ls = 8) {
  if (a <= 0) return; x.save(); x.globalAlpha = a; x.font = `800 ${px}px Pop`; x.letterSpacing = ls + 'px'; x.textAlign = 'center'; x.fillStyle = col; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 18; x.fillText(text, 540 + ls / 2, y);
  const w = x.measureText(text).width; x.shadowBlur = 0; x.strokeStyle = col; x.lineWidth = 2.5; const l = 60 * a; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(540 + s * (w / 2 + 22), y - px * 0.34); x.lineTo(540 + s * (w / 2 + 22 + l), y - px * 0.34); x.stroke(); } x.restore();
}
const io = (t, a, b, f = 0.25) => ss(a, a + f, t) * (1 - ss(b - f, b, t));
export function drawHud(x, t, s, project) {
  // küçük saydam at logosu
  const wm = ss(3.1, 3.5, t) * (1 - ss(T.logo - 0.2, T.logo + 0.1, t)); if (wm > 0) { x.save(); x.globalAlpha = 0.5 * wm; x.drawImage(logo, 20, 20, 285, 400, 54, 110, 68, 95); x.restore(); }
  tag(x, 262, 'SOÇİ, 2014', io(t + 0.3, 0.0, 1.75, 0.2), '#ffffff', 46, 10);
  const K = (dx, y) => project(s.king[0] + dx, y + s.king[1], s.king[2]);
  plate(x, K(0.12, 1.2), 'CARLSEN', 'Dünya şampiyonu', io(t, 1.6, 2.95, 0.25), 1, 110);
  blunder(x, K(-0.46, 1.5), io(t, T.kingTo + 0.03, 3.3, 0.08), seg(T.kingTo + 0.03, T.kingTo + 0.26, t));
  plate(x, project(-2.5, 1.45, -2.5), 'ANAND', 'Eski şampiyon', io(t, 4.12, 5.0, 0.2), 1, 60);
  tag(x, 262, 'KAÇAN FIRSAT', io(t, 5.0, 6.75, 0.25), '#8fdcff', 50, 10);
  tag(x, 262, 'KALELER DEĞİŞİYOR', io(t, T.rook0 - 0.05, 8.95, 0.2), '#8fdcff', 46, 7);
  { const p = project(0.5, 0, 0.5); p[1] += 190; count(x, p, '1. PİYON', io(t, T.land1, T.land1 + 0.95, 0.12), seg(T.land1, T.land1 + 0.95, t)); }
  count(x, project(-1.5, 1.55, 0.5), '2. PİYON', io(t, T.land2, T.land2 + 0.85, 0.12), seg(T.land2, T.land2 + 0.85, t));
  // geri sarma işareti
  const r = io(t, T.rewind0 + 0.02, T.rewind1 + 0.12, 0.12); if (r > 0) { x.save(); x.globalAlpha = r * (0.65 + 0.35 * Math.sin(t * 30)); x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 20; for (const o of [0, 74]) { x.beginPath(); x.moveTo(470 + o, 262); x.lineTo(540 + o, 218); x.lineTo(540 + o, 306); x.closePath(); x.fill(); } x.restore(); }
  tag(x, 262, 'OYUNDA', io(t, 14.6, 17.4, 0.25), '#ffffff', 50, 10);
  blunder(x, project(-3.5, 1.35, 0.5), io(t, T.pawn1 - 0.02, 18.15, 0.08), seg(T.pawn1 - 0.02, T.pawn1 + 0.22, t));
  captions(x, t);
  const L = ss(T.logo, T.logo + 0.45, t); if (L > 0) { x.save(); x.globalAlpha = L; const w = 500 * (0.94 + 0.06 * outCubic(L)); x.drawImage(logo, 540 - w / 2, 118, w, w * logo.height / logo.width); x.restore(); }
}
