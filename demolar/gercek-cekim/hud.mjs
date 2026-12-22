// 2B katman: maskot kartı, tek satır balon (söylenen kelime altın), az sayıda etiket. Yatay sürümde aynı öğeler, hamle listesi eklenir.
import { clamp, lerp, seg, ss, outCubic, outBack, pulse } from './util.mjs';
import { VO, T, sq, DUR, clock } from './story.mjs';
const GOLD = '#ffc65c', RED = '#ff6f57', WHITE = '#fff';
const c = (k, l) => { const o = VO[k][1]; return l.map(([w, s, e, col]) => ({ w, s: s + o, e: e + o, col })); };
export const CHUNKS = [
  c('A', [['Anlatılana', 0, .68], ['göre', .68, 1.06]]), c('A', [['bu', 1.3, 1.38], ['hamleden', 1.38, 1.88], ['sonra', 1.88, 2.24]]), c('A', [['tahtaya', 2.24, 2.76], ['altın', 2.76, 3.24, GOLD], ['yağıyor.', 3.24, 3.5]]),
  c('B', [['Marshall', 0, .6], ['vezirini', .6, 1.18]]), c('B', [['üç', 1.18, 1.42, GOLD], ['taşın', 1.42, 1.7, GOLD], ['önüne', 1.7, 1.98], ['koyuyor.', 1.98, 2.52]]), c('B', [['Üçü', 2.74, 2.96, GOLD], ['de', 2.96, 3.08], ['onu', 3.08, 3.24], ['alabiliyor.', 3.24, 3.66]]),
  c('C', [['Kenardaki', 0, .6], ['piyon', .6, .9], ['alıyor.', .9, 1.46]]), c('C', [['At', 1.7, 2.0], ['tek', 2.0, 2.28], ['hamlede', 2.28, 2.74]]), c('C', [['mat', 2.74, 2.92, RED], ['ediyor.', 2.92, 3.14]]),
  c('D', [['Öteki', 0, .44], ['piyon', .44, .72], ['alıyor.', .72, 1.14]]), c('D', [['Bu', 1.36, 1.48], ['kez', 1.48, 1.82], ['at', 1.82, 2.12], ['şahı', 2.12, 2.34]]), c('D', [['köşeye', 2.34, 2.7], ['sürüyor,', 2.7, 3.26]]), c('D', [['kale', 3.44, 3.66], ['mat', 3.66, 3.88, RED], ['ediyor.', 3.88, 4.06]]),
  c('E', [['Levitsky', 0, .66], ['hamle', .66, 1.06], ['yapmıyor.', 1.06, 1.6]]), c('E', [['Oyunu', 1.74, 2.04], ['bırakıyor.', 2.04, 2.46]]),
  c('F', [['Marshall,', 0, .5], ['seyircilerin', .82, 1.44]]), c('F', [['tahtaya', 1.44, 1.96], ['altın', 1.96, 2.4, GOLD], ['para', 2.4, 2.56, GOLD]]), c('F', [['attığını', 2.56, 2.94], ['yazıyor.', 2.94, 3.34]]),
  c('G', [['Altınlar', 0, .64], ['tartışmalı.', .64, 1.42]]), c('G', [['Ama', 1.42, 1.76], ['vezir', 1.76, 2.42], ['hâlâ', 2.42, 2.92]]), c('G', [['üç', 2.92, 3.12, GOLD], ['taşın', 3.12, 3.44, GOLD], ['önünde', 3.44, 3.82]]), c('G', [['duruyor.', 3.82, 4.14]]),
  [{ w: 'CHESSLAB', s: 27.12, e: 27.5, col: WHITE }, { w: '·', s: 27.4, e: 27.5, col: GOLD }, { w: 'ABONE', s: 27.5, e: 27.75, col: GOLD }, { w: 'OL', s: 27.75, e: 28.2, col: GOLD }],
];
const MOODS = [[-1, 'excited', 0], [2.2, 'shock', 1], [4.0, 'smile', 0], [T.q2, 'shock', 1], [7.9, 'think', 0], [T.n1, 'excited', 1], [11.7, 'think', 0], [T.rf, 'excited', 1], [16.5, 'neutral', 0], [18.2, 'smug', 0], [T.pour + .4, 'shock', 1], [22.7, 'think', 0], [25.2, 'smile', 0], [28.2, 'excited', 0]];
let env = null, face, logo;
export async function loadHud() {
  await Promise.all(['600 40px Pop', '700 40px Pop', '800 40px Pop', '800 40px Poppins'].map((f) => document.fonts.load(f, 'İŞĞığşâ·')));
  try { env = await (await fetch('uretim/zarf.json')).json(); } catch { env = null; } face = document.createElement('canvas'); face.width = face.height = 504; logo = new Image(); logo.src = 'assets/kapak-logo.png'; await logo.decode();
}
const speaking = (t) => CHUNKS.slice(0, -1).some((g) => g.some((w) => t >= w.s - .02 && t <= w.e + .04));
function shadow(x, bx, by, w, h, r, blur, dy, al) { const n = 24; x.save(); x.fillStyle = `rgba(0,0,0,${1 - Math.pow(1 - al, 1.9 / n)})`; for (let i = 0; i < n; i++) { const e = blur * (1 - 1.7 * i / n); x.beginPath(); x.roundRect(bx - e, by - e + dy, w + 2 * e, h + 2 * e, Math.max(0, r + e)); x.fill(); } x.restore(); }
function mascot(x, t, X, Y, S) {
  const CS = window.CS, f = face.getContext('2d'); f.clearRect(0, 0, 504, 504); let i = 0; MOODS.forEach((m, k) => { if (m[0] <= t) i = k; }); const m = MOODS[i], p = MOODS[Math.max(0, i - 1)], age = t - m[0], e = env ? env.v[clamp(Math.floor(t * env.fps), 0, env.v.length - 1)] : .5;
  f.save(); f.scale(2, 2); CS.LAYOUT.mascot = { x: 0, y: 0, w: 252, h: 252 }; CS.drawMascot(f, { t, mood: m[1], prevMood: p[1], moodP: seg(m[0], m[0] + .25, t), speaking: speaking(t), envelope: clamp(e * 1.4), look: null, pop: m[2] && age < .5 ? Math.sin(age / .5 * Math.PI) * .6 : 0 }, '', GOLD); f.restore();
  const r = S * .2; shadow(x, X, Y, S, S, r, 22, 8, .5); const g = x.createLinearGradient(0, Y, 0, Y + S); g.addColorStop(0, '#33251c'); g.addColorStop(1, '#17100c'); x.fillStyle = g; x.beginPath(); x.roundRect(X, Y, S, S, r); x.fill(); x.save(); x.clip(); const k = S / 215; x.drawImage(face, X + S / 2 - 126 * k, Y + S / 2 - 119 * k, 252 * k, 252 * k); x.restore();
  x.strokeStyle = 'rgba(255,208,130,.55)'; x.lineWidth = 2.5; x.beginPath(); x.roundRect(X, Y, S, S, r); x.stroke();
  const pw = S * .80, ph = S * .185; x.fillStyle = GOLD; x.beginPath(); x.roundRect(X + (S - pw) / 2, Y + S - ph * .55, pw, ph, ph / 2); x.fill(); x.fillStyle = '#1b120b'; x.font = `800 ${ph * .66}px Pop`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CHESSLAB', X + S / 2, Y + S - ph * .55 + ph * .54);
}
function bubble(x, t, right, cy, max, FS, BH) {
  let i = -1; CHUNKS.forEach((k, n) => { if (t >= k[0].s - .1) i = n; }); if (i < 0) i = 0; const k = CHUNKS[i], nx = CHUNKS[i + 1], end = nx ? Math.min(k.at(-1).e + .6, nx[0].s - .1) : 28.25; const a = nx && end >= nx[0].s - .11 ? 1 : 1 - ss(end - .16, end, t); if (a <= 0) return;
  x.font = `700 ${FS}px Pop`; const sp = FS * .28, ws = k.map((w) => x.measureText(w.w).width), wid = (w, j) => j.reduce((p, v) => p + v, 0) + sp * (j.length - 1), tot = wid(0, ws); let pw = tot; if (i) { const q = CHUNKS[i - 1].map((w) => x.measureText(w.w).width); pw = wid(0, q); }
  const en = outCubic(seg(k[0].s - .13, k[0].s + .04, t)), pad = FS * .62, W = Math.min(max, lerp(pw, tot, i ? en : 1) + pad * 2), f = Math.min(1, (max - pad * 2) / tot), X = right - W, Y = cy - BH / 2;
  x.save(); x.globalAlpha = a; shadow(x, X, Y, W, BH, BH * .34, 24, 9, .5); x.fillStyle = 'rgba(20,14,10,.90)'; x.beginPath(); x.roundRect(X, Y, W, BH, BH * .34); x.fill(); x.beginPath(); x.moveTo(right - 2, cy - 13); x.lineTo(right + 17, cy); x.lineTo(right - 2, cy + 13); x.fill(); x.strokeStyle = 'rgba(255,214,150,.22)'; x.lineWidth = 2; x.beginPath(); x.roundRect(X + 1, Y + 1, W - 2, BH - 2, BH * .34); x.stroke();
  x.beginPath(); x.rect(X, Y, W, BH); x.clip(); x.translate(X + W / 2 - tot * f / 2, cy + FS * .05); x.scale(f, f); x.textAlign = 'left'; x.textBaseline = 'middle'; let px = 0; k.forEach((w, n) => { const said = t >= w.s - .03, on = said && t < w.e + .03; x.globalAlpha = a * (i ? en : 1) * (said ? 1 : .42); x.fillStyle = on ? GOLD : said && w.col ? w.col : WHITE; x.fillText(w.w, px, 0); px += ws[n] + sp; }); x.restore();
}
function tag(x, txt, cx, cy, a, FS, col = WHITE, sub) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.font = `700 ${FS}px Pop`; x.letterSpacing = FS * .10 + 'px'; const w = x.measureText(txt).width + FS * 1.6, w2 = sub ? x.measureText(sub).width + FS * .5 : 0, h = FS * 1.95, X = cx - (w + w2) / 2, Y = cy - h / 2 + 14 * (1 - a); shadow(x, X, Y, w + w2, h, h / 2, 18, 6, .45); x.fillStyle = 'rgba(20,14,10,.88)'; x.beginPath(); x.roundRect(X, Y, w + w2, h, h / 2); x.fill(); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(txt, X + FS * .8, Y + h / 2 + FS * .06); if (sub) { x.fillStyle = RED; x.fillText(sub, X + FS * .8 + w - FS * 1.1, Y + h / 2 + FS * .06); } x.restore(); }
function badge(x, P, t, t0, t1) { const a = pulse(t, t0, t1, .1, .25); if (a <= 0 || !P[2]) return; const k = outBack(seg(t0, t0 + .32, t), 2.4), g = x.createLinearGradient(0, -44, 0, 44); g.addColorStop(0, '#35cbb0'); g.addColorStop(1, '#0c7c69'); x.save(); x.globalAlpha = a; x.translate(P[0], P[1]); x.scale(k, k); shadow(x, -42, -42, 84, 84, 42, 16, 6, .5); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 42, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 3.5; x.stroke(); x.fillStyle = '#fff'; x.font = '800 50px Pop'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!!', 0, 4); x.restore(); }
// yatay: bölüm satırı ve hamle listesi
const LIST = [['23...', 'Vg3', '!!', T.q2, 99], ['24.', 'hxg3', '', T.hx, 11.3], ['24...', 'Ae2#', '', T.n1, 11.3], ['24.', 'fxg3', '', T.fx, 16.1], ['24...', 'Ae2+', '', T.n2, 16.1], ['25.', 'Şh1', '', T.kh, 16.1], ['25...', 'Kxf1#', '', T.rf, 16.1]];
function moves(x, t, X, Y) { const L = LIST.filter((m) => t >= m[3] - .05 && t < m[4] && (t < 28 || m[4] > 90)); const w = 252; L.forEach((m, i) => { const a = pulse(t, m[3] - .05, m[4], .2, .25), y = Y + i * 62; x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(20,14,10,.84)'; x.beginPath(); x.roundRect(X, y, w, 54, 14); x.fill(); x.font = '600 24px Pop'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = 'rgba(255,236,208,.55)'; x.fillText(m[0], X + 20, y + 29); x.font = '700 29px Pop'; x.fillStyle = m[1].includes('#') ? RED : WHITE; x.fillText(m[1], X + 88, y + 29); if (m[2]) { x.fillStyle = '#23b79c'; x.beginPath(); x.arc(X + w - 32, y + 27, 17, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 20px Pop'; x.textAlign = 'center'; x.fillText(m[2], X + w - 32, y + 29); } x.restore(); }); }
export function drawHud(x, t, project, wide) {
  const at = (s, y) => { const [a, b] = sq(s); return project(a, y, b); }, rw = clock(t);
  if (wide) {
    x.save(); x.globalAlpha = .62; x.drawImage(logo, 20, 20, 285, 400, 56, 44, 46, 64); x.restore(); x.save(); x.textBaseline = 'middle'; x.font = '800 30px Pop'; x.fillStyle = '#fff'; x.globalAlpha = .92; x.fillText('CHESSLAB', 118, 64); x.font = '600 20px Pop'; x.letterSpacing = '2px'; x.fillStyle = GOLD; x.fillText('03 / 07  ·  ÜÇ TAŞIN ÖNÜNDE', 119, 96); x.restore();
    mascot(x, t, 1920 - 52 - 190, 44, 190); bubble(x, t, 1920 - 52 - 190 - 28, 44 + 95, 1000, 46, 92); moves(x, t, 1920 - 52 - 252, 288); const P = at('g3', 1.75); badge(x, [P[0] + 74, P[1] + 40, P[2]], t, T.q2, 7.9); return;
  }
  x.save(); x.globalAlpha = .55; x.drawImage(logo, 20, 20, 285, 400, 44, 84, 40, 56); x.restore();
  mascot(x, t, 1080 - 44 - 178, 150, 178); bubble(x, t, 1080 - 44 - 178 - 26, 150 + 89, 786, 56, 112);
  const P = at('g3', 1.72), b = [clamp(P[0] + 92, 60, 1000), P[1] + 30, P[2]]; badge(x, b, t, T.q1 + .05, 3.5); badge(x, b, t, T.q2, 7.9);
  tag(x, 'BRESLAU, 1912', 540, 396, pulse(t, 4.35, 6.5, .22), 34);
  tag(x, '1. YOL', 540, 396, pulse(t, 8.2, 11.25, .22), 34, GOLD, t > T.n1 + .1 ? '·  ŞAH MAT' : ''); tag(x, '2. YOL', 540, 396, pulse(t, 12.0, 16.05, .22), 34, GOLD, t > T.rf ? '·  ŞAH MAT' : '');
  tag(x, 'LEVITSKY TERK ETTİ', 540, 396, pulse(t, VO.E[1] + 1.9, 20.3, .25), 34); void rw; void DUR; void outCubic;
}
