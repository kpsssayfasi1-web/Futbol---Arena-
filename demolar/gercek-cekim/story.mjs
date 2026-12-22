// Levitsky – Marshall, Breslau 1912, 23...Vg3!! : hamleler, zamanlar, kamera. Tüm sahne t'nin saf fonksiyonudur.
import { clamp, lerp, seg, ss, smoother, outCubic, pulse } from './util.mjs';
export const FPS = 30, DUR = 28.6;
export const FEN = '5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1'; // 23...Vg3 öncesi
export const sq = (s) => ['abcdefgh'.indexOf(s[0]) - 3.5, 4.5 - +s[1]];
export const BASE = []; FEN.split('/').forEach((row, ri) => { let f = 0; for (const c of row) { if (/\d/.test(c)) { f += +c; continue; } BASE.push({ type: c.toLowerCase(), dark: c === c.toLowerCase(), at: 'abcdefgh'[f] + (8 - ri), id: c + 'abcdefgh'[f] + (8 - ri) }); f++; } });
export const afterQg3 = () => BASE.map((p) => p.id === 'qc3' ? { ...p, at: 'g3' } : p);

// [dosya, başlangıç, süre]
export const VO = { A: ['01', 0.0, 3.58], B: ['03', 4.05, 3.81], C: ['04', 7.9, 3.24], D: ['05', 11.72, 4.21], E: ['09', 16.55, 2.53], F: ['10', 19.2, 3.4], G: ['12', 22.72, 4.21] };
const b = (k, d) => VO[k][1] + d;
// Çekimler: t0-t1 arası oynar, sonraki çekimden önce rw saniyede geri sarılır. Hamle: [taş, hedef, başlangıç, süre, biçim]
const Q = ['qc3', 'g3'];
export const TAKES = [
  { t0: 0, t1: 3.56, rw: 0.46, moves: [[...Q, -0.42, 1.0, 'slide']], coins: (t) => 0.42 + 0.62 * t + 0.10 * Math.sin(t) },
  { t0: 4.02, t1: 11.2, rw: 0.46, moves: [[...Q, b('B', 1.12), 0.86, 'slide'], ['Ph2', 'g3', b('C', 0.62), 0.62, 'take', 'qc3'], ['nd4', 'e2', b('C', 1.72), 0.62, 'jump']] },
  { t0: 11.66, t1: 16.0, rw: 0.46, pre: 'g3', moves: [['Pf2', 'g3', b('D', 0.4), 0.58, 'take', 'qc3'], ['nd4', 'e2', b('D', 1.72), 0.58, 'jump'], ['Kg1', 'h1', b('D', 2.42), 0.62, 'slide'], ['rf8', 'f1', b('D', 3.32), 0.5, 'rush', 'Rf1']] },
  { t0: 16.46, t1: 28.0, rw: 0.6, pre: 'g3', moves: [], coins: (t) => Math.max(0, t - b('F', 1.42)) * 0.86 },
];
export const mv = (k, i) => TAKES[k].moves[i], land = (m) => m[2] + m[3];
export const T = { q1: land(mv(0, 0)), q2: land(mv(1, 0)), hx: land(mv(1, 1)), n1: land(mv(1, 2)), fx: land(mv(2, 0)), n2: land(mv(2, 1)), kh: land(mv(2, 2)), rf: land(mv(2, 3)), pour: b('F', 1.42), end: 28.0 };
export const ATT = [[ 'h2', b('B', 2.70)], ['f2', b('B', 2.98)], ['g5', b('B', 3.26)]]; // "Üçü de onu alabiliyor"
export const ATT2 = [['h2', b('G', 2.90)], ['f2', b('G', 3.16)], ['g5', b('G', 3.42)]];

// zaman -> hangi çekim, çekim içi zaman (geri sarmada geriye akar)
export function clock(t) {
  for (let i = 0; i < TAKES.length; i++) { const k = TAKES[i]; if (t < k.t1) return { i, k, lt: t, rew: 0 };
    if (t < k.t1 + k.rw) { const u = smoother(seg(k.t1, k.t1 + k.rw, t)); const last = i === TAKES.length - 1; return { i, k, lt: k.t1 - u * (k.t1 - k.t0), rew: Math.sin(Math.PI * u), u, last }; } }
  return { i: 0, k: TAKES[0], lt: 0, rew: 0 };
}
const ease = { slide: (k) => smoother(k), jump: (k) => smoother(k), take: (k) => smoother(k), rush: (k) => k < 0.86 ? Math.pow(k / 0.86, 2.1) * 0.985 : 0.985 + 0.015 * seg(0.86, 1, k) };
export function pieces(t) {
  const c = clock(t), { k } = c; const L = BASE.map((p) => ({ ...p, xz: sq(k.pre && p.id === 'qc3' ? k.pre : p.at), y: 0, tilt: [0, 0], gone: 0 })), by = Object.fromEntries(L.map((p) => [p.id, p]));
  // son geri sarma: vezir de c3'e doğru döner, video başına bağlanır
  if (c.last) { const q = by.qc3, u = smoother(seg(0.35, 1, c.u)), v = ease.slide(0.42), a = sq('g3'), z = sq('c3'), h = lerp(1, v, u); q.xz = [lerp(z[0], a[0], h), lerp(z[1], a[1], h)]; q.y = slideY(lerp(1, 0.42, u)); }
  for (const [id, to, s, d, style, cap] of k.moves) {
    const p = by[id], r = (c.lt - s) / d; if (r <= 0) continue; const e = ease[style](clamp(r)), a = p.xz, z = sq(to); const dx = z[0] - a[0], dz = z[1] - a[1];
    p.xz = [lerp(a[0], z[0], e), lerp(a[1], z[1], e)]; const sw = Math.sin(Math.PI * clamp(r)), len = Math.hypot(dx, dz) || 1;
    p.y = style === 'jump' ? Math.pow(sw, 0.85) * 1.55 : style === 'rush' ? 0 : slideY(clamp(r)) * (style === 'take' ? 2.2 : 1);
    const v = style === 'rush' ? 0.10 * seg(0, 0.5, r) * (1 - ss(0.8, 1, r)) : 0.13 * Math.sin(2 * Math.PI * clamp(r)) * (style === 'jump' ? 1.25 : 1); p.tilt = [dx / len * v, dz / len * v];
    if (r > 1) { const w = (r - 1) * d, sh = Math.exp(-w * 11) * Math.sin(w * 46) * 0.018; p.tilt = [dx / len * sh, dz / len * sh]; }
    if (cap) { const q = by[cap], ct = s + d * (style === 'rush' ? 0.62 : 0.2), g = seg(ct, ct + 0.5, c.lt); if (g > 0) { const o = q.xz, m = g * g * (2.1 - 1.1 * g); q.xz = [o[0] + 0.5 * m, o[1] - 0.7 * m]; q.y = 7.5 * m; q.tilt = [0.22 * g, -0.1 * g]; q.gone = g >= 1 ? 1 : 0; } }
  }
  // "Üçü de onu alabiliyor": saldıran taş sırası gelince hafifçe kıpırdar
  for (const [s, a] of [...ATT, ...ATT2]) { const u = seg(a - 0.04, a + 0.30, t); if (u > 0 && u < 1) { const p = L.find((q) => q.at === s && !q.gone); p.y += 0.17 * Math.pow(Math.sin(Math.PI * u), 0.8); } }
  return L;
}
function slideY(r) { return 0.17 * Math.pow(Math.sin(Math.PI * clamp(r)), 0.7); }
export function coinTime(t) { const c = clock(t); if (!c.k.coins) return -1; if (c.last) { const e = c.k.coins(c.k.t1); return lerp(e, TAKES[0].coins(0), Math.pow(smoother(c.u), 0.8)); } if (c.rew && c.i === 0) return lerp(c.k.coins(c.k.t1), 0, smoother(c.u)); return c.k.coins(c.lt); }

// kamera: [t, konum, bakış, fov, netlik noktası]; anahtarlar arası yumuşak, bekleyişlerde yavaş süzülme
const P = (s, y = 0.6) => { const [x, z] = sq(s); return [x, y, z]; };
const KEYS = [
  [0.0, [0.0, 3.3, 9.1], [1.35, 1.35, 0.7], 44, P('g3', 0.9)], [3.4, [0.75, 2.9, 8.3], [2.15, 1.3, 0.9], 40, P('g3', 0.9)],
  [4.2, [0.0, 5.7, 9.6], [1.55, 0.95, 0.4], 44, P('g3', 0.8)], [6.6, [0.45, 5.2, 9.2], [2.1, 0.9, 0.7], 41, P('g3', 0.8)], [8.0, [0.45, 5.1, 9.0], [2.1, 0.9, 0.8], 41, P('g3', 0.7)],
  [9.5, [-0.7, 4.7, 9.2], [2.05, 0.95, 1.3], 41, P('g3', 0.6)], [11.1, [-0.5, 4.5, 9.0], [2.05, 0.95, 1.5], 40, P('f1', 0.9)],
  [11.8, [-0.2, 5.4, 9.3], [1.9, 0.9, 0.9], 42, P('g3', 0.7)], [13.4, [-0.5, 5.4, 9.6], [2.15, 0.85, 0.9], 43, P('f2', 0.6)], [15.0, [-0.5, 6.4, 9.8], [2.55, 0.55, 0.6], 46, P('f1', 0.5)], [16.0, [0.1, 5.5, 9.7], [2.85, 0.75, 1.2], 42, P('f1', 0.7)],
  [16.9, [0.9, 3.3, 8.7], [2.3, 1.15, 1.8], 34, P('g1', 1.2)], [19.0, [1.25, 2.8, 8.3], [2.4, 1.2, 1.7], 32, P('g1', 1.2)],
  [20.5, [0.2, 4.0, 9.3], [1.85, 1.35, 0.6], 43, P('g3', 0.9)], [22.7, [0.4, 4.2, 9.0], [2.0, 1.1, 0.7], 41, P('g3', 0.9)],
  [25.3, [0.75, 3.8, 7.8], [2.25, 0.95, 1.0], 39, P('g3', 0.8)], [28.0, [0.95, 3.4, 7.1], [2.35, 1.05, 1.1], 38, P('g3', 0.9)], [28.6, [0.0, 3.3, 9.1], [1.35, 1.35, 0.7], 44, P('g3', 0.9)],
];
// monoton kübik (Fritsch–Carlson): anahtarlarda durmaz, aşım yapmaz
const flat = KEYS.map(([t, p, l, f, n]) => [t, ...p, ...l, f, ...n]); const M = []; {
  const n = flat.length; for (let c = 1; c < 11; c++) { const d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((flat[i + 1][c] - flat[i][c]) / (flat[i + 1][0] - flat[i][0])); m[0] = m[n - 1] = 0; for (let i = 1; i < n - 1; i++) { const h0 = flat[i][0] - flat[i - 1][0], h1 = flat[i + 1][0] - flat[i][0]; m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d[i - 1] + (h1 + 2 * h0) / d[i]); } M[c] = m; } }
export function camera(t) {
  t = clamp(t, 0, DUR); let i = 0; while (i < flat.length - 2 && t > flat[i + 1][0]) i++; const a = flat[i], z = flat[i + 1], h = z[0] - a[0], u = (t - a[0]) / h, v = [];
  for (let c = 1; c < 11; c++) v.push((2 * u ** 3 - 3 * u * u + 1) * a[c] + (u ** 3 - 2 * u * u + u) * h * M[c][i] + (3 * u * u - 2 * u ** 3) * z[c] + (u ** 3 - u * u) * h * M[c][i + 1]);
  return { pos: v.slice(0, 3), look: v.slice(3, 6), fov: v[6], focus: v.slice(7, 10) };
}
// ışık ve işaretler
export const state = (t) => {
  const E = pulse(t, b('E', 0.9), T.pour + 0.2, 1.0, 0.7);
  const att = (L, t1) => L.map(([s, a]) => [s, outCubic(seg(a - 0.05, a + 0.3, t)) * (1 - ss(t1 - 0.25, t1, t))]);
  const A = att(ATT, b('C', 0.55)), B = att(ATT2, 27.9);
  return { dim: E, att: A.map((x, i) => [x[0], Math.max(x[1], B[i][1])]), mate: Math.max(pulse(t, T.n1 + 0.1, 11.3, 0.25, 0.2), pulse(t, T.rf + 0.02, 16.1, 0.2, 0.2)), mateSq: t < 11.6 ? 'g1' : 'h1',
    chk: pulse(t, T.n2, T.kh, 0.12, 0.2), gold: Math.max(1 - ss(3.4, 4.0, t), ss(T.pour, T.pour + 1.2, t)) };
};
