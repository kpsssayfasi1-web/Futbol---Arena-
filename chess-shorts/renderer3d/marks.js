// ChessLab 3B: tahtanın üstündeki çizim katmanı (kareler, nişangâhlar, dalgalar, oklar, ışıklar).
// Tek bir tuvale çizilir; scene.js bu tuvali tahtanın hemen üstündeki saydam düzleme doku olarak koyar.
import { clamp, lerp, ease, prog, rng, sqXZ, makeCanvas, ARROW } from './util.js';

export const MARK_UNITS = 12;
export const MPX = 128;
export const marksCanvas = makeCanvas(MARK_UNITS * MPX, MARK_UNITS * MPX);
export const mctx = marksCanvas.getContext('2d');

export function px(sq) {
  const { x, z } = sqXZ(sq);
  return { x: (x + MARK_UNITS / 2) * MPX, y: (z + MARK_UNITS / 2) * MPX };
}
export function fillSq(sq, color, a) {
  const p = px(sq);
  mctx.globalAlpha = a;
  mctx.fillStyle = color;
  mctx.fillRect(p.x - MPX / 2, p.y - MPX / 2, MPX, MPX);
  mctx.globalAlpha = 1;
}
export function hatchSq(sq, color, a = 0.85) {
  const p = px(sq);
  const g = mctx;
  g.save();
  g.beginPath(); g.rect(p.x - 64, p.y - 64, 128, 128); g.clip();
  g.globalAlpha = a; g.fillStyle = color; g.fillRect(p.x - 64, p.y - 64, 128, 128);
  g.globalAlpha = 0.35; g.strokeStyle = '#ffffff'; g.lineWidth = 5;
  for (let k = -128; k < 256; k += 18) { g.beginPath(); g.moveTo(p.x - 64 + k, p.y - 64); g.lineTo(p.x - 64 + k - 128, p.y + 64); g.stroke(); }
  g.restore();
}
export function line(a, b, color, k, width = 9, alpha = 1) {
  if (k <= 0) return;
  const p = px(a);
  const q = px(b);
  const ex = lerp(p.x, q.x, k);
  const ey = lerp(p.y, q.y, k);
  const ang = Math.atan2(q.y - p.y, q.x - p.x);
  const g = mctx;
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(ex - Math.cos(ang) * 16, ey - Math.sin(ang) * 16); g.stroke();
  g.beginPath();
  g.moveTo(ex, ey);
  g.lineTo(ex - Math.cos(ang - 0.45) * 34, ey - Math.sin(ang - 0.45) * 34);
  g.lineTo(ex - Math.cos(ang + 0.45) * 34, ey - Math.sin(ang + 0.45) * 34);
  g.closePath(); g.fill();
  g.restore();
}
// köşeleri yuvarlak kare dalga (ChessLab imzası: daire değil kare yayılır)
export function ring(sq, color, age, maxR = 2.6) {
  if (!sq || age < 0 || age > 1) return;
  const p = px(sq);
  const e = ease.out(age);
  const half = lerp(0.5, maxR * 0.8, e) * MPX;
  mctx.save();
  mctx.globalAlpha = 0.8 * (1 - age);
  mctx.strokeStyle = color;
  mctx.lineWidth = lerp(22, 6, age);
  mctx.beginPath();
  mctx.roundRect(p.x - half, p.y - half, half * 2, half * 2, half * 0.32);
  mctx.stroke();
  mctx.restore();
}
export function roundSq(sq, color, a, inset = 6) {
  if (a <= 0) return;
  const p = px(sq);
  const h = MPX / 2 - inset;
  mctx.save();
  mctx.globalAlpha = a;
  mctx.fillStyle = color;
  mctx.beginPath(); mctx.roundRect(p.x - h, p.y - h, h * 2, h * 2, 22); mctx.fill();
  mctx.restore();
}
// köşeli nişangâh: dört köşe dışarıdan dönerek kareye kapanır (k: 0→1)
export function reticle(sq, color, k, alpha = 1) {
  if (k <= 0 || alpha <= 0) return;
  const p = px(sq);
  const e = ease.out(k);
  const half = lerp(1.25, 0.5, e) * MPX;
  const arm = MPX * 0.24;
  mctx.save();
  mctx.translate(p.x, p.y);
  mctx.rotate((1 - e) * Math.PI * 0.5);
  mctx.globalAlpha = alpha * Math.min(1, k * 3);
  mctx.strokeStyle = color;
  mctx.lineWidth = 9;
  mctx.lineCap = 'round';
  mctx.lineJoin = 'round';
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
    mctx.beginPath();
    mctx.moveTo(sx * half, sy * (half - arm));
    mctx.lineTo(sx * half, sy * half);
    mctx.lineTo(sx * (half - arm), sy * half);
    mctx.stroke();
  });
  mctx.restore();
}
// dönen artı nişangâh (tehdit, şah, mat)
export function crosshair(sq, color, rot, alpha = 1, size = 1) {
  if (alpha <= 0) return;
  const p = px(sq);
  const r = MPX * 0.36 * size;
  mctx.save();
  mctx.translate(p.x, p.y);
  mctx.rotate(rot);
  mctx.globalAlpha = alpha;
  mctx.strokeStyle = color;
  mctx.lineWidth = 7;
  mctx.lineCap = 'round';
  mctx.beginPath(); mctx.arc(0, 0, r, 0, Math.PI * 2); mctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    mctx.beginPath(); mctx.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55); mctx.lineTo(Math.cos(a) * r * 1.32, Math.sin(a) * r * 1.32); mctx.stroke();
  }
  mctx.restore();
}
// noktalı yol: noktalar kaynaktan hedefe sırayla belirir
export function dotPath(a, b, color, k, alpha) {
  if (k <= 0 || alpha <= 0) return;
  const p = px(a);
  const q = px(b);
  const len = Math.hypot(q.x - p.x, q.y - p.y);
  const n = Math.max(2, Math.round(len / (MPX * 0.32)));
  mctx.save();
  mctx.fillStyle = color;
  for (let i = 1; i < n; i++) {
    const f = i / n;
    const show = clamp((k - f * 0.85) * 6);
    if (show <= 0) continue;
    mctx.globalAlpha = alpha * show;
    mctx.beginPath(); mctx.arc(lerp(p.x, q.x, f), lerp(p.y, q.y, f), 9 * (0.6 + 0.4 * show), 0, Math.PI * 2); mctx.fill();
  }
  mctx.restore();
}
// kıvılcım: alınan taşın karesinden dışa saçılan noktalar
export function burst(sq, color, age, seed = 1) {
  if (age < 0 || age > 1) return;
  const p = px(sq);
  const r = rng(seed * 97 + 13);
  mctx.save();
  mctx.fillStyle = color;
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2;
    const d = (0.35 + r() * 0.9) * MPX * ease.out(age);
    mctx.globalAlpha = 0.9 * (1 - age);
    mctx.beginPath(); mctx.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, (5 + r() * 7) * (1 - age * 0.6), 0, Math.PI * 2); mctx.fill();
  }
  mctx.restore();
}
// "rings": "d7", ["d7", "green"] ya da { square, color }
export function ringSpec(r) {
  if (typeof r === 'string') return { sq: r, col: null };
  if (Array.isArray(r)) return { sq: r[0], col: r[1] };
  return { sq: r && r.square, col: r && r.color };
}
// ışıklar (ev kuralı 14) tahtanın üstünde: hüzme parlayan çizgi, hat sırayla yanan kareler, spot çevreyi karartır
export function glowLine(a, b, color, k, alpha) {
  if (k <= 0 || alpha <= 0) return;
  const p = px(a);
  const q = px(b);
  const g = mctx;
  g.save();
  g.lineCap = 'round';
  [[34, 0.18], [18, 0.35], [7, 1]].forEach(([w, al]) => {
    g.globalAlpha = al * alpha;
    g.strokeStyle = w === 7 ? '#fff6dc' : color;
    g.lineWidth = w;
    g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(lerp(p.x, q.x, k), lerp(p.y, q.y, k)); g.stroke();
  });
  g.restore();
}
export function laneSquares(a, b) {
  const f0 = a.charCodeAt(0); const r0 = +a[1]; const f1 = b.charCodeAt(0); const r1 = +b[1];
  const n = Math.max(Math.abs(f1 - f0), Math.abs(r1 - r0));
  const out = [];
  for (let k = 0; k <= n; k++) out.push(String.fromCharCode(f0 + Math.sign(f1 - f0) * k) + (r0 + Math.sign(r1 - r0) * k));
  return out;
}
export function drawLights(st, t) {
  const fadeOut = 1 - prog(t, st.t1 - 0.35, 0.35);
  (st.beams || []).forEach(([a, b, col], i) => {
    const at = st.t0 + (st.beamsAt ? st.beamsAt[i] : 0.3);
    const k = ease.out(prog(t, at, 0.35));
    glowLine(a, b, ARROW[col] || col, k, fadeOut);
    const flash = prog(t, at + 0.35, 0.5);
    if (flash > 0 && flash < 1) ring(b, ARROW[col] || col, flash, 1.2);
  });
  (st.lanes || []).forEach(([a, b, col], i) => {
    const at = st.t0 + (st.lanesAt ? st.lanesAt[i] : 0.3);
    laneSquares(a, b).forEach((sq, k) => fillSq(sq, ARROW[col] || col, 0.55 * prog(t, at + k * 0.08, 0.2) * fadeOut));
  });
  if ((st.spotlight || []).length) {
    const k = prog(t, st.t0 + 0.2, 0.4) * fadeOut;
    const lit = new Set(st.spotlight);
    for (let f = 0; f < 8; f++) for (let r = 1; r <= 8; r++) {
      const sq = String.fromCharCode(97 + f) + r;
      if (!lit.has(sq)) fillSq(sq, '#1e2026', 0.42 * k);
    }
  }
}

// Tehdit halkası (ChessLab): taşın altında yumuşak kırmızı ışık ve yavaş dönen kesik çizgili çember;
// üç küçük ok çembere doğru içeri bakar (taş baskı altında)
export function dangerRing(sq, color, t, alpha = 1, size = 1) {
  if (alpha <= 0) return;
  const p = px(sq);
  const r = MPX * 0.44 * size;
  mctx.save();
  mctx.translate(p.x, p.y);
  const glow = mctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.25);
  glow.addColorStop(0, color + 'aa');
  glow.addColorStop(1, color + '00');
  mctx.globalAlpha = alpha * (0.7 + 0.3 * Math.sin(t * 6.5));
  mctx.fillStyle = glow;
  mctx.beginPath(); mctx.arc(0, 0, r * 1.25, 0, Math.PI * 2); mctx.fill();
  mctx.globalAlpha = alpha;
  mctx.rotate(t * 0.9);
  mctx.strokeStyle = color;
  mctx.lineWidth = 6;
  mctx.setLineDash([16, 11]);
  mctx.beginPath(); mctx.arc(0, 0, r, 0, Math.PI * 2); mctx.stroke();
  mctx.setLineDash([]);
  mctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    mctx.save();
    mctx.rotate((i * Math.PI * 2) / 3);
    const d = r * (1.42 - 0.12 * (0.5 + 0.5 * Math.sin(t * 6.5)));
    mctx.beginPath(); mctx.moveTo(d - 20, 0); mctx.lineTo(d + 4, -13); mctx.lineTo(d + 4, 13); mctx.closePath(); mctx.fill();
    mctx.restore();
  }
  mctx.restore();
}
// Şah baskısı: köşeli dalgalar dışarıdan şaha doğru daralır (dalganın tersi)
export function closingIn(sq, color, t, alpha = 1) {
  const p = px(sq);
  mctx.save();
  mctx.strokeStyle = color;
  for (let k = 0; k < 2; k++) {
    const a = ((t * 1.1 + k * 0.5) % 1);
    const half = lerp(1.5, 0.52, ease.out(a)) * MPX;
    mctx.globalAlpha = alpha * Math.sin(a * Math.PI) * 0.85;
    mctx.lineWidth = lerp(5, 12, a);
    mctx.beginPath(); mctx.roundRect(p.x - half, p.y - half, half * 2, half * 2, half * 0.3); mctx.stroke();
  }
  mctx.restore();
}
