// Uzun video: tahta yüzeyine çizilen işaretler. İki dil:
//   gece   : mürekkep. El çizimi gibi titrek oklar (çizilerek uzar), kareyi saran kalem halkası, taramalı kare.
//   studyo : neon. Parlayan ışık tüpü oklar, LED kare, tarayan çizgi.
// Ok renklerinin anlamı değişmez: kırmızı saldırı, yeşil iyi hamle/koruma, mavi plan, sarı dikkat.
import { clamp, ease, prog, rng, sqXZ, makeCanvas } from '../renderer3d/util.js';

export const UNITS = 12;
export const PPU = 128;
export const canvas = makeCanvas(UNITS * PPU, UNITS * PPU);
const g = canvas.getContext('2d');
let S = null;
export function setMarkStyle(style) { S = style; }
export function clear() { g.clearRect(0, 0, canvas.width, canvas.height); }
export function px(sq) {
  const c = sqXZ(sq);
  return { x: (c.x + UNITS / 2) * PPU, y: (c.z + UNITS / 2) * PPU };
}
const col = (c) => (S.ink[c] || c);
function hexA(hex, a) {
  if (!hex.startsWith('#')) return hex;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
const seedOf = (s) => [...s].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0;

// --- çizgi: noktalar boyunca k oranına kadar ---------------------------------------------------------------------
function partial(pts, k) {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const want = len[len.length - 1] * clamp(k);
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (len[i] <= want) { out.push(pts[i]); continue; }
    const f = (want - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]);
    out.push({ x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f });
    break;
  }
  return out;
}
function inkStroke(pts, color, width, alpha, seed) {
  const r = rng(seed);
  // iki geçiş: biri koyu, biri hafif kaymış ve saydam (kalem izi gibi)
  [[0, 1], [1, 0.45]].forEach(([j, a]) => {
    g.strokeStyle = hexA(color, alpha * a);
    g.lineWidth = width * (j ? 0.7 : 1);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach((p, i) => {
      const jx = j ? (r() - 0.5) * width * 0.5 : 0;
      const jy = j ? (r() - 0.5) * width * 0.5 : 0;
      if (i) g.lineTo(p.x + jx, p.y + jy); else g.moveTo(p.x + jx, p.y + jy);
    });
    g.stroke();
  });
}
function neonStroke(pts, color, width, alpha) {
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.shadowColor = color;
  g.shadowBlur = width * 2.2;
  g.strokeStyle = hexA(color, 0.85 * alpha);
  g.lineWidth = width;
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.stroke();
  g.shadowBlur = 0;
  g.strokeStyle = `rgba(255,255,255,${0.9 * alpha})`;
  g.lineWidth = width * 0.32;
  g.stroke();
  g.restore();
}
function stroke(pts, color, width, alpha, seed) {
  if (S.name === 'gece') inkStroke(pts, color, width, alpha, seed);
  else neonStroke(pts, color, width * 0.8, alpha);
}

// --- ok: el çizimi eğri (gece) ya da düz ışık tüpü (stüdyo), çizilerek uzar; uç en son çıkar -----------------------
export function arrow(a, b, c, k, alpha = 1) {
  if (k <= 0) return;
  const A = px(a);
  const B = px(b);
  const seed = seedOf(a + b);
  const r = rng(seed);
  const dx = B.x - A.x, dy = B.y - A.y;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const bend = S.name === 'gece' ? (r() < 0.5 ? -1 : 1) * len * 0.08 : 0;
  const pts = [];
  const N = 28;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const w = S.name === 'gece' ? Math.sin(t * Math.PI * 3 + seed) * 2.5 : 0;
    // ok ucuna 0,3 kare kala biter: uç karenin ortasına oturur
    const e = t * (1 - 0.3 * PPU / len);
    pts.push({ x: A.x + dx * e + nx * (Math.sin(Math.PI * e) * bend + w), y: A.y + dy * e + ny * (Math.sin(Math.PI * e) * bend + w) });
  }
  const color = col(c);
  const width = S.name === 'gece' ? 0.1 * PPU : 0.09 * PPU;
  stroke(partial(pts, k / 0.85), color, width, alpha, seed);
  const hk = prog(k, 0.8, 0.2);
  if (hk <= 0) return;
  const end = pts[pts.length - 1];
  const prev = pts[pts.length - 4];
  const ang = Math.atan2(end.y - prev.y, end.x - prev.x);
  const hl = 0.36 * PPU * ease.out(hk);
  [-1, 1].forEach((sd) => {
    const a2 = ang + Math.PI - sd * 0.5;
    stroke([end, { x: end.x + Math.cos(a2) * hl, y: end.y + Math.sin(a2) * hl }], color, width, alpha, seed + sd);
  });
}

// --- kareyi saran halka: kalemle bir buçuk tur (gece), dönen ışık çemberi (stüdyo) ------------------------------
export function circle(sq, c, k, alpha = 1, scale = 1) {
  if (k <= 0) return;
  const p = px(sq);
  const seed = seedOf(sq + c);
  const r = rng(seed);
  const R = 0.5 * PPU * scale;
  const a0 = r() * Math.PI * 2;
  const turns = S.name === 'gece' ? 1.12 : 1;
  const pts = [];
  for (let i = 0; i <= 64; i++) {
    const t = i / 64;
    const a = a0 + t * Math.PI * 2 * turns;
    const rr = R * (S.name === 'gece' ? 1 + 0.05 * Math.sin(a * 3 + seed) + 0.04 * t : 1);
    pts.push({ x: p.x + Math.cos(a) * rr, y: p.y + Math.sin(a) * rr * (S.name === 'gece' ? 0.94 : 1) });
  }
  stroke(partial(pts, k), col(c), (S.name === 'gece' ? 0.07 : 0.06) * PPU, alpha, seed);
}

// --- kare dolgusu: taramalı (gece) ya da LED karo (stüdyo) -------------------------------------------------------
export function fill(sq, c, k, alpha = 1) {
  if (k <= 0) return;
  const p = px(sq);
  const s = PPU;
  const color = col(c);
  g.save();
  g.beginPath(); g.rect(p.x - s / 2, p.y - s / 2, s, s); g.clip();
  if (S.name === 'gece') {
    g.fillStyle = hexA(color, 0.2 * alpha * k);
    g.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    const r = rng(seedOf(sq));
    g.strokeStyle = hexA(color, 0.55 * alpha);
    g.lineWidth = 3;
    const n = Math.floor(14 * k);
    for (let i = 0; i < n; i++) {
      const o = -s + (i / 13) * 2 * s;
      g.beginPath();
      g.moveTo(p.x - s / 2 + o + (r() - 0.5) * 4, p.y + s / 2);
      g.lineTo(p.x - s / 2 + o + s + (r() - 0.5) * 4, p.y - s / 2);
      g.stroke();
    }
  } else {
    g.fillStyle = hexA(color, 0.34 * alpha * k);
    g.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    g.shadowColor = color;
    g.shadowBlur = 18;
    g.strokeStyle = hexA(color, 0.95 * alpha * k);
    g.lineWidth = 6;
    g.strokeRect(p.x - s / 2 + 5, p.y - s / 2 + 5, s - 10, s - 10);
  }
  g.restore();
}

// son hamle: kaynak ve hedef karede yumuşak ışık (lamba lekesi / turkuaz karo)
export function lastMove(m, k = 1) {
  [[m.from, 0.45], [m.to, 1]].forEach(([sq, a]) => {
    const p = px(sq);
    const s = PPU;
    if (S.name === 'gece') {
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * 0.72);
      gr.addColorStop(0, S.last.replace(/[\d.]+\)$/, `${0.5 * a * k})`));
      gr.addColorStop(1, 'rgba(255,214,140,0)');
      g.fillStyle = gr;
      g.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    } else {
      g.fillStyle = S.last.replace(/[\d.]+\)$/, `${0.3 * a * k})`);
      g.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      g.strokeStyle = `rgba(47,224,210,${0.8 * a * k})`;
      g.lineWidth = 4;
      g.strokeRect(p.x - s / 2 + 3, p.y - s / 2 + 3, s - 6, s - 6);
    }
  });
}

// hamleden önce gidilecek yol: noktalı mürekkep (gece) / tarayan ışık (stüdyo)
export function preview(m, c, k, alpha) {
  if (k <= 0 || alpha <= 0) return;
  const A = px(m.from);
  const B = px(m.to);
  const n = 9;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (t > k) break;
    const x = A.x + (B.x - A.x) * t, y = A.y + (B.y - A.y) * t;
    g.fillStyle = hexA(col(c), 0.75 * alpha);
    g.beginPath(); g.arc(x, y, S.name === 'gece' ? 5 : 4, 0, Math.PI * 2); g.fill();
  }
}

// şah ve mat: kırmızı çift halka, matta kare kırmızıya boyanır
export function check(sq, age, mate) {
  const k = prog(age, 0, 0.35);
  circle(sq, 'red', k, 1, 1.0);
  circle(sq + 'x', 'red', prog(age, 0.15, 0.35), 0.7, 1.18);
  if (mate) fill(sq, 'red', prog(age, 0.2, 0.4), 0.9);
}
// tehdit: saldıran taştan hedefe ince kırmızı kesik çizgi
export function threat(fromSq, sq, k) {
  if (k <= 0) return;
  const A = px(fromSq);
  const B = px(sq);
  g.save();
  g.setLineDash(S.name === 'gece' ? [14, 12] : [6, 10]);
  g.lineDashOffset = -k * 60;
  g.strokeStyle = hexA(S.ink.red, 0.8);
  g.lineWidth = S.name === 'gece' ? 5 : 4;
  if (S.name !== 'gece') { g.shadowColor = S.ink.red; g.shadowBlur = 14; }
  const e = partial([A, B], k)[1];
  g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(e.x, e.y); g.stroke();
  g.restore();
}
