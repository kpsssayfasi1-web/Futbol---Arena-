// "Toprağın Altındaki Mayın": hamleler, inen sütunlar, zamanlar ve tek plan kamera. Her şey yalnızca t'ye bağlıdır.
// e = olay zamanı: kaçan fırsat dalı e ile çalışır, bu yüzden geri sarılabilir.
import { clamp, lerp, ss, seg, ease, sq } from '../demo-sinema/util.mjs';
export const DUR = 20.8;
export const FEN = '6rr/1k3p2/1pb1p1np/p1p1P2R/2P3R1/2P1B3/P1B2PP1/2K5';
export const T = {
  kingFrom: 1.75, kingTo: 2.55, close0: 2.95, close1: 3.5, open0: 3.45, open1: 4.25,
  vision: 4.75, jump1: 6.72, land1: 7.4, rook0: 7.66, rook1: 8.3, jump2: 9.0, land2: 9.7,
  fuse0: 10.05, fuse1: 11.76, boom: 11.88, rewind0: 13.6, rewind1: 14.42,
  pawn0: 16.95, pawn1: 17.6, leave0: 18.3, leave1: 18.95, front0: 18.55, front1: 19.2, logo: 19.6,
};
const TAU_END = 0.5;
const tauOf = (dt) => (dt < 0.2 ? dt : 0.2 + (TAU_END - 0.2) * (1 - Math.exp(-(dt - 0.2) * 0.95)));
export function eventTime(t) {
  if (t < T.boom) return t;
  if (t < T.rewind0) return T.boom + tauOf(t - T.boom);
  const top = T.boom + tauOf(T.rewind0 - T.boom), k = seg(T.rewind0, T.rewind1, t), a = 0.42;
  return k < a ? lerp(top, T.boom, ss(0, 1, k / a)) : lerp(T.boom, 6.4, ease((k - a) / (1 - a)));
}
export const D2 = sq('d2');
// --- sütunlar: çekmece gibi inen kareler, vuruşta esneme, gün batımı dalgası, patlama dalgası
const FRONT = 1.5, STAIR = { 5: 0.35, 4: 0.85, 3: 1.3 };
const LAND = [[T.kingTo, 'd2', 0.10], [T.land1, 'e5', 0.12], [T.rook1, 'g8', 0.12], [T.land2, 'c4', 0.12]];
const spring = (dt) => (dt <= 0 ? 0 : Math.sin(dt * 17) * Math.exp(-dt * 6.5));
export const stairOpen = (t) => ss(T.open0, T.open1, t) * (1 - ss(T.leave0 - 0.1, T.leave0 + 0.45, t));
export function colY(x, z, t, e = eventTime(t)) {
  let y = 0; const file = Math.round(x + 3.5), rank = Math.round(4.5 - z), past = t >= T.rewind1;
  if (file === 3) {
    if (rank === 1) y -= FRONT * (1 - ss(T.close0, T.close1, t) + ss(T.front0, T.front1, t));
    if (STAIR[rank]) y -= STAIR[rank] * stairOpen(t);
  }
  for (const [t0, s, a] of LAND) { if (past && t0 > 3) continue; const [a0, b0] = sq(s), d = Math.hypot(x - a0, z - b0); y -= a * Math.exp(-d * 1.05) * spring((past ? t : e) - t0 - d * 0.045); }
  for (const [t0, s, a] of [[T.pawn1, 'a4', 0.08], [T.leave1, 'e2', 0.1]]) { const [a0, b0] = sq(s), d = Math.hypot(x - a0, z - b0); y -= a * Math.exp(-d * 1.05) * spring(t - t0 - d * 0.045); }
  if (!past && e > T.vision && e < T.vision + 2.2) { const [a0, b0] = sq('b7'), d = Math.hypot(x - a0, z - b0), q = (d - (e - T.vision) * 7.5) / 0.75; y += 0.16 * Math.exp(-q * q); }
  if (!past && e > T.boom) { const d = Math.hypot(x - D2[0], z - D2[1]), tau = e - T.boom, q = (d - 0.6 - tau * 8.5) / 1.0; if (d > 0.5) y += 0.5 * Math.exp(-q * q) * Math.exp(-d * 0.16) * clamp(tau * 9); }
  return y;
}
const at = (s) => { const [x, z] = sq(s); return [x, z]; };
function hop(a, b, k, h, t, e) { const p = at(a), q = at(b), m = ss(0, 1, k), x = lerp(p[0], q[0], m), z = lerp(p[1], q[1], m); const ya = colY(...p, t, e), yb = colY(...q, t, e); return [x, lerp(ya, yb, m) + h * 4 * k * (1 - k), z]; }
// esneme: zıplamadan önce çöker, havada uzar, inince yaylanır
function squash(t, t0, t1) { if (t < t0 - 0.22 || t > t1 + 0.6) return 1; if (t < t0) return 1 - 0.13 * Math.sin(Math.PI * 0.5 * seg(t0 - 0.22, t0, t)); if (t < t1) return 1 + 0.10 * Math.sin(Math.PI * seg(t0, t1, t)) - 0.13 * (1 - seg(t0, t0 + 0.08, t)); const d = t - t1; return 1 - 0.2 * Math.exp(-d * 8) * Math.cos(d * 22); }

// fitil: c4'ten basamakları inerek mayına
const ROPE = [[-1.5, 0.03, 0.72], [-1.12, 0.03, 0.62], [-0.97, 0.0, 0.58], [-0.93, -0.42, 0.55], [-0.88, -0.82, 0.55], [-0.62, -0.82, 0.62], [-0.45, -0.81, 0.88], [-0.45, -0.85, 1.03], [-0.47, -1.24, 1.08], [-0.55, -1.27, 1.45], [-0.45, -1.26, 1.85], [-0.5, -1.02, 2.12], [-0.5, -0.82, 2.24]];
export const ropePoints = ROPE;

export function state(t) {
  const e = eventTime(t), past = t >= T.rewind1, s = { t, e, past };
  s.tau = !past && e > T.boom ? e - T.boom : 0; s.boom = s.tau > 0;
  s.dusk = past ? 0 : ss(T.vision - 0.1, T.vision + 1.0, t) * (1 - ss(T.rewind0 + 0.3, T.rewind1, t));
  if (t < T.leave0) { s.king = hop('c1', 'd2', seg(T.kingFrom, T.kingTo, t), 0.62, t, e); s.kingS = squash(t, T.kingFrom, T.kingTo); s.kingLean = 0.16 * Math.sin(Math.PI * 2 * seg(T.kingFrom, T.kingTo, t)); }
  else { s.king = hop('d2', 'e2', seg(T.leave0, T.leave1, t), 0.55, t, e); s.kingS = squash(t, T.leave0, T.leave1); s.kingLean = 0.16 * Math.sin(Math.PI * 2 * seg(T.leave0, T.leave1, t)); }
  const ev = past ? 0 : e;
  s.knight = ev < T.land1 ? hop('g6', 'e5', seg(T.jump1, T.land1, ev), 1.3, t, e) : hop('e5', 'c4', seg(T.jump2, T.land2, ev), 1.1, t, e);
  s.knightS = ev < 8.2 ? squash(ev, T.jump1, T.land1) : squash(ev, T.jump2, T.land2);
  s.knightLean = 0.3 * Math.sin(Math.PI * 2 * (ev < 8.2 ? seg(T.jump1, T.land1, ev) : seg(T.jump2, T.land2, ev)));
  s.rook = hop('g4', 'g8', Math.pow(seg(T.rook0, T.rook1, ev), 1.6), 0.0, t, e);
  s.a5 = hop('a5', 'a4', seg(T.pawn0, T.pawn1, t), 0.28, t, e); s.a5S = squash(t, T.pawn0, T.pawn1);
  s.shE5 = ev - (T.land1 - 0.05); s.shC4 = ev - (T.land2 - 0.05); s.shG8 = ev - (T.rook1 - 0.07);
  s.path = past ? 0 : ss(5.45, 6.5, e) * s.dusk; s.prog = ev < T.land1 ? 0.5 * seg(T.jump1, T.land1, ev) : 0.5 + 0.5 * seg(T.jump2, T.land2, ev);
  s.fuse = ev > T.fuse0 ? Math.pow(seg(T.fuse0, T.fuse1, ev), 1.15) : 0; s.fuseOn = ev > T.fuse0 && ev < T.boom + 0.02;
  // mayın ışığı
  const rate = t < T.kingTo ? 1.55 : 2.2, ph = ((t + 0.18) * rate) % 1; s.mine = Math.exp(-ph * 3) * 1.0 + 0.35;
  if (!past && ev > T.fuse0) s.mine = lerp(s.mine, 1.7, seg(T.fuse0, T.fuse1, ev));
  s.mine += 1.6 * Math.exp(-Math.pow((t - T.kingTo - 0.02) / 0.16, 2)); s.dead = ss(T.leave1 - 0.1, T.leave1 + 0.35, t); s.mine *= 1 - s.dead; if (s.boom) s.mine = 0;
  s.stair = stairOpen(t); s.win = ss(19.05, 19.6, t);
  return s;
}
// kamera: tek plan. [t, konum, hedef, dikey fov, diyafram, yatıklık]
export const CAM = [
  // toprağın kesiti: üstte şah, altta mayın
  [0.0, [0.15, 0.1, 9.1], [-0.92, -0.32, 3.2], 41, 0.03, -0.03],
  [1.6, [-0.1, 0.45, 9.9], [-0.86, -0.22, 3.2], 41, 0.028, -0.01],
  [2.5, [-0.15, 0.7, 10.0], [-0.66, -0.12, 3.0], 41, 0.028, 0.0],
  [2.8, [-0.7, 0.95, 9.9], [-0.66, -0.08, 2.8], 42, 0.026, 0.0],
  // çevreden Anand'ın omzuna
  [3.42, [-5.0, 3.0, 5.9], [-1.0, 0.4, 1.6], 45, 0.018, 0.03],
  [3.95, [-6.6, 3.7, -0.8], [-1.3, 0.3, 0.8], 45, 0.018, 0.03],
  [4.45, [-3.3, 3.25, -6.2], [-1.85, 0.32, 0.2], 44, 0.02, 0.0],
  [4.95, [-2.5, 3.05, -6.55], [-1.85, 0.3, 0.1], 44, 0.02, 0.0],
  // kaçan yol, gün batımı
  [5.85, [3.5, 4.3, -6.5], [0.5, 0.35, 0.0], 49, 0.02, -0.03],
  [6.6, [4.4, 3.4, -5.5], [0.9, 0.55, -0.4], 48, 0.024, 0.0],
  [7.5, [4.0, 3.15, -5.15], [0.7, 0.5, -0.15], 48, 0.024, 0.02],
  [8.3, [4.5, 3.8, -5.7], [1.15, 0.5, -0.9], 51, 0.02, 0.0],
  [9.15, [2.9, 2.6, -4.3], [-0.3, 0.35, 0.1], 47, 0.024, -0.03],
  [9.85, [1.0, 2.1, -3.1], [-1.0, 0.25, 0.7], 47, 0.024, 0.0],
  // fitil basamakları iner, altta mayın üstte şah
  [10.8, [0.0, 1.75, -2.65], [-0.62, -0.05, 1.4], 48, 0.022, 0.02],
  [11.75, [-0.45, 1.2, -2.2], [-0.5, 0.2, 2.3], 48, 0.02, 0.0],
  [12.12, [-0.8, 1.9, -5.3], [-0.5, 2.3, 2.5], 56, 0.01, -0.03],
  [12.85, [-5.3, 2.1, -2.8], [-0.5, 2.4, 2.5], 56, 0.01, 0.0],
  [13.6, [-7.5, 2.0, 1.9], [-0.5, 2.35, 2.5], 56, 0.01, 0.03],
  // oyunda: yine Anand'ın omzundan
  [14.42, [-6.2, 3.5, -4.0], [-1.7, 0.3, 0.6], 47, 0.018, 0.02],
  [15.4, [-2.75, 3.5, -7.35], [-2.1, 0.25, 0.0], 47, 0.018, 0.0],
  [16.8, [-2.5, 3.3, -7.15], [-2.25, 0.25, 0.0], 47, 0.018, 0.0],
  [17.7, [-2.5, 3.15, -6.95], [-2.3, 0.25, 0.1], 46, 0.018, 0.0],
  [17.9, [-2.95, 3.2, -6.75], [-2.2, 0.27, 0.2], 46, 0.018, 0.0],
  [18.42, [-6.4, 3.6, -1.6], [-1.2, 0.4, 1.4], 46, 0.018, 0.03],
  [18.95, [-4.6, 2.5, 5.6], [-0.2, 0.6, 2.4], 45, 0.018, 0.02],
  // kapanış: sönmüş mayının yanında kazanan şah
  [19.55, [-0.75, 1.0, 9.9], [-0.28, 0.16, 2.6], 42, 0.016, 0.0],
  [20.1, [-0.35, 0.85, 9.8], [-0.26, 0.18, 2.6], 41, 0.016, 0.0],
  [20.8, [0.0, 0.72, 9.6], [-0.24, 0.19, 2.6], 41, 0.016, 0.0],
];
function hermite(i, u, get) {
  const K = CAM, a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)], h = c[0] - b[0], pb = get(b), pc = get(c);
  const m1 = (pc - get(a)) / Math.max(1e-6, c[0] - a[0]) * h, m2 = (get(d) - pb) / Math.max(1e-6, d[0] - b[0]) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * pb + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * pc + (u3 - u2) * m2;
}
export function camera(t) {
  let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] <= t) i++;
  const u = clamp((t - CAM[i][0]) / (CAM[i + 1][0] - CAM[i][0])), g = (f) => hermite(i, u, f);
  const c = { pos: [0, 1, 2].map((k) => g((r) => r[1][k])), tgt: [0, 1, 2].map((k) => g((r) => r[2][k])), fov: g((r) => r[3]), ap: Math.max(0.004, g((r) => r[4])), roll: g((r) => r[5]) };
  const sh = (t0, a, d) => (t > t0 ? a * Math.exp(-(t - t0) / d) : 0);
  const A = sh(T.kingTo, 0.012, 0.15) + sh(T.land1, 0.018, 0.14) + sh(T.rook1, 0.025, 0.16) + sh(T.land2, 0.02, 0.14) + sh(T.boom, 0.13, 0.22) + sh(T.rewind1 - 0.05, 0.015, 0.14);
  c.pos[0] += A * Math.sin(t * 71) + 0.012 * Math.sin(t * 1.3); c.pos[1] += A * Math.sin(t * 93 + 1) + 0.01 * Math.sin(t * 1.7 + 1); c.roll += A * 0.35 * Math.sin(t * 57 + 2);
  return c;
}
export function camSpeed(t) { const a = camera(Math.max(0, t - 0.01)), b = camera(t + 0.01); return Math.hypot(...[0, 1, 2].map((k) => b.pos[k] - a.pos[k])) / 0.02; }
