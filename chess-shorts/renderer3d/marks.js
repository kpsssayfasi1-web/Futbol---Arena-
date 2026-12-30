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
// ışıklı kare ("kalite": 3): kenardan içeri yumuşak ışık, ince parlak çerçeve, dışarı hafif taşma
export function glowSq(sq, color, a) {
  if (a <= 0) return;
  const p = px(sq);
  const h = MPX / 2 - 5;
  mctx.save();
  mctx.globalAlpha = 0.5 * a;
  const out = mctx.createRadialGradient(p.x, p.y, h * 0.7, p.x, p.y, h * 1.9);
  out.addColorStop(0, color + 'cc'); out.addColorStop(1, color + '00');
  mctx.fillStyle = out; mctx.fillRect(p.x - h * 2, p.y - h * 2, h * 4, h * 4);
  mctx.globalAlpha = a;
  const g = mctx.createRadialGradient(p.x, p.y, h * 0.2, p.x, p.y, h * 1.4);
  g.addColorStop(0, color + '77'); g.addColorStop(1, color + 'f0');
  mctx.fillStyle = g;
  mctx.beginPath(); mctx.roundRect(p.x - h, p.y - h, h * 2, h * 2, 14); mctx.fill();
  mctx.strokeStyle = 'rgba(255,255,255,0.75)'; mctx.lineWidth = 3;
  mctx.beginPath(); mctx.roundRect(p.x - h + 4, p.y - h + 4, h * 2 - 8, h * 2 - 8, 11); mctx.stroke();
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
// --- Tehdit ve şah (v3, 2026-12-14: "şah ve tehditteki animasyonu daha iyi yapalım") ------------------------------
// Fikir "fitil": saldıran taştan hedefe kızgın bir hat yanarak uzanır, üzerinde kıvılcım akar; hedef kare ısınır
// (kenarları kor gibi parlar, içi açık kalır, taş görünür). Şahta ayrıca şahtan dışarı şok dalgası yayılır.

// fitil hattı: k (0→1) hattın yanarak uzaması; hat hedef karenin kenarında durur
export function fuseLine(fromSq, toSq, color, t, k = 1, alpha = 1) {
  if (k <= 0 || alpha <= 0) return;
  const a = px(fromSq);
  const b = px(toSq);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < 1) return;
  const ux = (b.x - a.x) / len;
  const uy = (b.y - a.y) / len;
  const s0 = MPX * 0.3; // saldıran taşın dibinden başlar
  const s1 = len - MPX * 0.46; // hedef karenin kenarı
  const head = lerp(s0, s1, ease.inOut(clamp(k)));
  const P = (d) => [a.x + ux * d, a.y + uy * d];
  mctx.save();
  mctx.globalAlpha = alpha;
  mctx.lineCap = 'round';
  // dış ışıma
  mctx.strokeStyle = color + '40';
  mctx.lineWidth = 30;
  mctx.beginPath(); mctx.moveTo(...P(s0)); mctx.lineTo(...P(head)); mctx.stroke();
  // çekirdek: uçtan geriye doğru koyulaşan hat
  const g = mctx.createLinearGradient(...P(s0), ...P(Math.max(head, s0 + 1)));
  g.addColorStop(0, color + '66');
  g.addColorStop(1, color);
  mctx.strokeStyle = g;
  mctx.lineWidth = 9;
  mctx.beginPath(); mctx.moveTo(...P(s0)); mctx.lineTo(...P(head)); mctx.stroke();
  // yanan uç (hat uzarken) ya da hat boyunca akan kıvılcımlar (hat tamamlanınca)
  const sparks = k < 1 ? [head] : [0, 0.5].map((o) => lerp(s0, s1, ((t * 0.9 + o) % 1)));
  sparks.forEach((d) => {
    const [x, y] = P(d);
    const sg = mctx.createRadialGradient(x, y, 0, x, y, 26);
    sg.addColorStop(0, '#fff6e0');
    sg.addColorStop(0.35, color + 'ee');
    sg.addColorStop(1, color + '00');
    mctx.fillStyle = sg;
    mctx.beginPath(); mctx.arc(x, y, 26, 0, Math.PI * 2); mctx.fill();
  });
  // hedefte ok başı: kısa, kalın bir çentik
  if (k >= 1) {
    const [x, y] = P(s1);
    mctx.fillStyle = color;
    mctx.translate(x, y);
    mctx.rotate(Math.atan2(uy, ux));
    mctx.beginPath(); mctx.moveTo(6, 0); mctx.lineTo(-20, -15); mctx.lineTo(-13, 0); mctx.lineTo(-20, 15); mctx.closePath(); mctx.fill();
  }
  mctx.restore();
}

// ısınan kare: kenarlar kor gibi parlar, ortası açık; nefes alır gibi yanıp söner (frozen: matta sabit ve güçlü)
export function heatSquare(sq, color, t, alpha = 1, frozen = false) {
  if (alpha <= 0) return;
  const p = px(sq);
  const h = MPX / 2 - 5;
  const breath = frozen ? 1 : 0.72 + 0.28 * Math.sin(t * 5.2);
  mctx.save();
  mctx.globalAlpha = alpha * breath;
  const g = mctx.createRadialGradient(p.x, p.y, h * 0.35, p.x, p.y, h * 1.45);
  g.addColorStop(0, color + '18');
  g.addColorStop(0.6, color + '88');
  g.addColorStop(1, color + 'ee');
  mctx.fillStyle = g;
  mctx.beginPath(); mctx.roundRect(p.x - h, p.y - h, h * 2, h * 2, 20); mctx.fill();
  mctx.globalAlpha = alpha;
  mctx.strokeStyle = color;
  mctx.lineWidth = frozen ? 9 : 5 + 2 * breath;
  mctx.beginPath(); mctx.roundRect(p.x - h + 3, p.y - h + 3, h * 2 - 6, h * 2 - 6, 18); mctx.stroke();
  mctx.restore();
}

// şok dalgası: şahtan dışarı iki ince halka yayılıp söner (age: şahın gelişinden beri geçen süre)
export function shockwave(sq, color, age, alpha = 1) {
  if (age < 0 || alpha <= 0) return;
  const p = px(sq);
  mctx.save();
  mctx.strokeStyle = color;
  for (let w = 0; w < 2; w++) {
    const a = ((age + w * 0.6) % 1.2) / 1.2;
    const r = lerp(0.42, 1.55, ease.out(a)) * MPX;
    mctx.globalAlpha = alpha * (1 - a) * 0.8;
    mctx.lineWidth = lerp(10, 2, a);
    mctx.beginPath(); mctx.arc(p.x, p.y, r, 0, Math.PI * 2); mctx.stroke();
  }
  mctx.restore();
}
