// Senaryo zamanı: t = video saniyesi. e = "olay zamanı"; kaçan fırsat dalı e ile çalışır ve geri sarılabilir.
import { clamp, lerp, ss, seg, ease, outCubic, sq } from './util.mjs';
export const DUR = 20.8;
export const T = {
  kingFrom: 0.35, kingTo: 2.55,
  vision: 4.75, jump1: 6.72, land1: 7.4, rook0: 7.66, rook1: 8.3, jump2: 9.0, land2: 9.7,
  fuse0: 10.2, fuse1: 11.76, boom: 11.88, rewind0: 13.6, rewind1: 14.42,
  pawn0: 16.9, pawn1: 17.6, leave0: 18.2, leave1: 19.0, logo: 19.6,
};
const TAU_END = 0.46;
// patlama: ilk an gerçek hızda, sonra neredeyse donar
function tauOf(dt) { return dt < 0.17 ? dt : 0.17 + (TAU_END - 0.17) * (1 - Math.exp(-(dt - 0.17) * 0.95)); }
export function eventTime(t) {
  if (t < T.boom) return t;
  if (t < T.rewind0) return T.boom + tauOf(t - T.boom);
  const top = T.boom + tauOf(T.rewind0 - T.boom);
  const k = seg(T.rewind0, T.rewind1, t);
  // patlama yavaşça geri toplanır, sonra hamleler hızla geri akar
  const a = 0.42;
  if (k < a) return lerp(top, T.boom, ss(0, 1, k / a));
  return lerp(T.boom, 6.4, ease((k - a) / (1 - a)));
}
const P = (s, y = 0) => { const [x, z] = sq(s); return [x, y, z]; };
const slide = (a, b, k) => { const p = P(a), q = P(b); return [lerp(p[0], q[0], k), 0, lerp(p[2], q[2], k)]; };
function hop(a, b, k, h) { const p = P(a), q = P(b), m = ss(0, 1, k); return [lerp(p[0], q[0], m), h * 4 * k * (1 - k), lerp(p[2], q[2], m)]; }

export const FUSE = [P('c4'), P('d4'), P('d3'), P('d2')].map((p) => [p[0], p[2]]);
export function fusePoint(k) {
  const d = clamp(k) * 3, i = Math.min(2, Math.floor(d)), f = d - i;
  return [lerp(FUSE[i][0], FUSE[i + 1][0], f), lerp(FUSE[i][1], FUSE[i + 1][1], f)];
}

export function state(t) {
  const e = eventTime(t);
  const past = t >= T.rewind1; // geri sarma bitti: gerçek oyun
  const s = { t, e };
  s.tau = !past && e > T.boom ? e - T.boom : 0;
  s.boom = s.tau > 0;
  // vizyon (kaçan yol) açılışı
  s.vision = past ? 0 : ss(T.vision, T.vision + 0.7, t) * (1 - ss(T.rewind0 + 0.35, T.rewind1, t));
  s.wave = t < T.boom ? (t - T.vision) * 7.5 : 99;
  // beyaz şah
  if (t < T.leave0) { const k = ease(seg(T.kingFrom, T.kingTo, t)); s.king = slide('c1', 'd2', k); s.king[1] = 0.05 * Math.sin(Math.PI * k); }
  else { const k = ease(seg(T.leave0, T.leave1, t)); s.king = slide('d2', 'e2', k); s.king[1] = 0.12 * Math.sin(Math.PI * k); }
  // at
  const ev = past ? 0 : e;
  if (ev < T.land1) s.knight = hop('g6', 'e5', seg(T.jump1, T.land1, ev), 1.15);
  else s.knight = hop('e5', 'c4', seg(T.jump2, T.land2, ev), 1.0);
  s.knightLean = (ev < T.land1 ? Math.sin(Math.PI * 2 * seg(T.jump1, T.land1, ev)) : Math.sin(Math.PI * 2 * seg(T.jump2, T.land2, ev))) * 0.28;
  s.shE5 = ev - (T.land1 - 0.05); s.shC4 = ev - (T.land2 - 0.05); s.shG8 = ev - (T.rook1 - 0.07);
  s.rook = slide('g4', 'g8', Math.pow(seg(T.rook0, T.rook1, ev), 1.8));
  s.path = past ? 0 : clamp((t - 5.5) / 1.0) * s.vision;
  // fitil
  s.fuse = ev > T.fuse0 ? Math.pow(seg(T.fuse0, T.fuse1, ev), 1.25) : 0;
  s.fuseOn = ev > T.fuse0 && ev < T.boom + 0.02 ? 1 : 0;
  // mayın ışığı: yanıp söner, şah basınca hızlanır
  const landed = t > T.kingTo;
  const rate = !landed ? 1.55 : 2.4;
  let ph = (t * rate) % 1; if (t < T.kingTo) ph = ((t + 0.18) * rate) % 1;
  let blink = Math.exp(-ph * 3.2) * 0.85 + 0.35;
  if (!past && ev > T.fuse0) blink = lerp(blink, 1.5, seg(T.fuse0, T.fuse1, ev));
  if (s.boom) blink = 0;
  s.press = Math.exp(-Math.pow((t - T.kingTo - 0.02) / 0.16, 2)) + 0; // basma anı
  s.mine = blink + s.press * 2.2;
  s.off = ss(T.leave1 - 0.25, T.leave1 + 0.25, t); // şah çekilince mayın söner
  s.mine *= (1 - s.off) * (past ? 1.5 : 1);
  s.a5 = slide('a5', 'a4', ease(seg(T.pawn0, T.pawn1, t)));
  s.gold = ss(T.leave0 + 0.2, T.leave1 + 0.6, t);
  return s;
}

// kamera: tek plan. [t, konum, hedef, dikey fov, diyafram, yatıklık]
export const CAM = [
  // mayına yakın plan, şah üstüne gelirken geri çekiliş
  [0.0, [0.55, 1.0, 4.35], [-0.5, -0.12, 2.5], 38, 0.022, -0.08],
  [1.0, [0.8, 1.05, 4.95], [-0.62, 0.2, 2.6], 41, 0.024, -0.05],
  [2.0, [1.05, 0.95, 5.65], [-0.55, 0.76, 2.6], 43, 0.022, -0.01],
  [2.7, [0.6, 1.1, 5.95], [-0.55, 0.85, 2.4], 43, 0.02, 0.0],
  // tahtanın çevresinden Anand'ın omzunun arkasına
  [3.28, [-3.6, 2.7, 4.7], [-0.9, 0.7, 1.6], 45, 0.012, 0.03],
  [3.82, [-5.6, 3.5, -0.4], [-1.3, 0.6, 0.9], 45, 0.012, 0.03],
  [4.36, [-2.95, 3.0, -5.95], [-1.92, 0.6, 0.1], 44, 0.013, 0.0],
  [4.85, [-2.4, 2.8, -6.2], [-1.95, 0.6, 0.0], 43, 0.014, 0.0],
  // kaçan yol: yukarıdan, kaleler görüşü kapatmaz
  [5.8, [3.6, 4.2, -5.9], [0.65, 0.5, -0.1], 48, 0.014, -0.04],
  [6.6, [4.3, 3.35, -5.0], [1.0, 0.68, -0.55], 47, 0.018, 0.0],
  [7.5, [3.9, 3.05, -4.75], [0.75, 0.62, -0.25], 47, 0.018, 0.03],
  [8.3, [4.35, 3.7, -5.3], [1.25, 0.62, -1.0], 50, 0.014, 0.0],
  [9.15, [2.7, 2.3, -3.6], [-0.4, 0.45, 0.2], 46, 0.02, -0.04],
  [9.85, [0.75, 1.75, -2.35], [-1.0, 0.4, 0.8], 46, 0.02, 0.0],
  [10.7, [-0.05, 1.75, -1.75], [-0.68, 0.45, 1.6], 47, 0.02, 0.03],
  [11.75, [-0.35, 0.95, -0.55], [-0.5, 0.6, 2.4], 48, 0.02, 0.0],
  [12.1, [-0.7, 1.35, -2.7], [-0.5, 1.75, 2.5], 54, 0.008, -0.04],
  [12.85, [-3.9, 1.55, -1.1], [-0.5, 1.85, 2.5], 54, 0.008, 0.0],
  [13.6, [-5.5, 1.45, 2.6], [-0.5, 1.8, 2.5], 54, 0.008, 0.04],
  // oyunda: yine Anand'ın omzundan, mayın önünde duruyor
  [14.4, [-5.5, 3.1, -2.6], [-1.6, 0.5, 0.6], 47, 0.012, 0.03],
  [15.4, [-2.5, 3.2, -6.95], [-2.1, 0.5, 0.0], 47, 0.013, 0.0],
  [16.8, [-2.25, 3.0, -6.8], [-2.27, 0.5, 0.0], 47, 0.013, 0.0],
  [17.65, [-2.35, 2.9, -6.6], [-2.35, 0.5, 0.1], 46, 0.013, 0.0],
  [17.86, [-2.75, 2.95, -6.35], [-2.3, 0.5, 0.2], 46, 0.013, 0.0],
  [18.36, [-5.6, 3.3, -1.6], [-1.3, 0.55, 1.3], 46, 0.013, 0.03],
  [18.88, [-4.0, 2.2, 4.4], [-0.3, 0.75, 2.3], 44, 0.014, 0.03],
  // kapanış: sönmüş mayının yanında kazanan şah
  [19.45, [-0.1, 1.5, 7.05], [0.38, 1.12, 2.5], 43, 0.01, 0.0],
  [20.0, [0.7, 1.33, 7.0], [0.46, 1.17, 2.5], 42, 0.01, 0.0],
  [20.8, [1.1, 1.25, 6.85], [0.48, 1.19, 2.5], 41, 0.01, 0.0],
];
function hermite(i, u, get) {
  const K = CAM, a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)];
  const h = c[0] - b[0], pb = get(b), pc = get(c);
  const m1 = (get(c) - get(a)) / Math.max(1e-6, c[0] - a[0]) * h, m2 = (get(d) - get(b)) / Math.max(1e-6, d[0] - b[0]) * h;
  const mono = (m, p, q) => m;
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * pb + (u3 - 2 * u2 + u) * mono(m1) + (-2 * u3 + 3 * u2) * pc + (u3 - u2) * mono(m2);
}
export function camera(t) {
  let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] <= t) i++;
  const u = clamp((t - CAM[i][0]) / (CAM[i + 1][0] - CAM[i][0]));
  const g = (f) => hermite(i, u, f);
  const c = { pos: [0, 1, 2].map((k) => g((r) => r[1][k])), tgt: [0, 1, 2].map((k) => g((r) => r[2][k])), fov: g((r) => r[3]), ap: Math.max(0.004, g((r) => r[4])), roll: g((r) => r[5]) };
  const sh = (t0, a, d) => (t > t0 ? a * Math.exp(-(t - t0) / d) : 0);
  const A = sh(T.kingTo, 0.012, 0.18) + sh(T.land1, 0.02, 0.15) + sh(T.rook1, 0.03, 0.18) + sh(T.land2, 0.025, 0.15) + sh(T.boom, 0.13, 0.22) + sh(T.rewind1 - 0.05, 0.02, 0.15);
  c.pos[0] += A * Math.sin(t * 71); c.pos[1] += A * Math.sin(t * 93 + 1); c.roll += A * 0.4 * Math.sin(t * 57 + 2);
  c.pos[0] += 0.012 * Math.sin(t * 1.3); c.pos[1] += 0.01 * Math.sin(t * 1.7 + 1);
  return c;
}
// kamera hızı (birim/sn): hızlı geçişte daha çok alt kare çizilir, iz kesik kesik görünmez
export function camSpeed(t) { const a = camera(Math.max(0, t - 0.01)), b = camera(t + 0.01); return Math.hypot(...[0, 1, 2].map((k) => b.pos[k] - a.pos[k])) / 0.02; }
