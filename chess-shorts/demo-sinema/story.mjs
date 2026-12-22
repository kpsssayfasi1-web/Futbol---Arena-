// Senaryo zamanı: t = video saniyesi. e = "olay zamanı"; kaçan fırsat dalı e ile çalışır ve geri sarılabilir.
import { clamp, lerp, ss, seg, ease, outCubic, sq } from './util.mjs';
export const DUR = 21.8;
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
  // mayının tamamı, yukarıdan yakın plan; şah gelirken kamera geri çekilir
  [0.0, [0.1, 1.75, 4.05], [-0.5, -0.1, 2.42], 40, 0.03, -0.07],
  [0.9, [0.6, 2.2, 5.7], [-0.62, 0.62, 2.55], 44, 0.03, -0.05],
  [2.0, [0.85, 2.45, 6.6], [-0.54, 1.0, 2.5], 44, 0.028, -0.01],
  [2.7, [0.45, 2.45, 6.75], [-0.52, 1.02, 2.4], 44, 0.028, 0.0],
  // tahtanın çevresinden Anand'ın omzunun arkasına
  [3.28, [-3.9, 3.2, 5.1], [-0.9, 0.98, 1.6], 46, 0.02, 0.03],
  [3.82, [-6.0, 3.9, -0.5], [-1.3, 0.92, 0.9], 46, 0.02, 0.03],
  [4.36, [-3.1, 3.3, -6.5], [-1.92, 1.05, 0.1], 45, 0.022, 0.0],
  [4.85, [-2.5, 3.1, -6.8], [-1.95, 1.05, 0.0], 44, 0.024, 0.0],
  // kaçan yol: yukarıdan, kaleler görüşü kapatmaz
  [5.8, [3.7, 4.6, -6.3], [0.65, 1.0, -0.1], 49, 0.022, -0.04],
  [6.6, [4.5, 3.8, -5.4], [1.0, 1.12, -0.5], 48, 0.026, 0.0],
  [7.5, [4.1, 3.45, -5.1], [0.75, 1.05, -0.2], 48, 0.026, 0.03],
  [8.2, [5.5, 4.75, -6.9], [1.35, 1.0, -1.5], 52, 0.022, 0.0],
  [9.15, [2.9, 2.8, -4.2], [-0.4, 0.9, 0.2], 47, 0.026, -0.04],
  [9.85, [0.95, 2.3, -2.95], [-1.0, 0.85, 0.8], 47, 0.026, 0.0],
  [10.7, [0.0, 2.15, -2.1], [-0.66, 0.8, 1.6], 48, 0.026, 0.03],
  [11.75, [-0.4, 1.5, -1.1], [-0.5, 0.95, 2.4], 50, 0.026, 0.0],
  // patlama
  [12.12, [-0.8, 1.9, -5.0], [-0.5, 2.7, 2.5], 55, 0.012, -0.04],
  [12.85, [-5.1, 2.0, -2.7], [-0.5, 2.95, 2.5], 55, 0.012, 0.0],
  [13.6, [-7.0, 1.9, 1.9], [-0.5, 3.05, 2.5], 55, 0.012, 0.04],
  // oyunda: yine Anand'ın omzundan, mayın önünde duruyor
  [14.4, [-6.0, 3.6, -3.1], [-1.6, 0.95, 0.6], 47, 0.02, 0.03],
  [15.4, [-2.6, 3.45, -7.3], [-2.1, 1.05, 0.0], 47, 0.022, 0.0],
  [16.8, [-2.35, 3.2, -7.05], [-2.25, 1.05, 0.0], 47, 0.022, 0.0],
  [17.65, [-2.4, 3.1, -6.9], [-2.32, 1.05, 0.1], 46, 0.022, 0.0],
  [17.86, [-2.85, 3.15, -6.65], [-2.27, 1.02, 0.2], 46, 0.022, 0.0],
  [18.36, [-5.9, 3.6, -1.7], [-1.3, 0.95, 1.3], 46, 0.02, 0.03],
  [18.88, [-4.4, 3.0, 5.0], [-0.4, 0.95, 2.3], 45, 0.02, 0.03],
  // kapanış: sönmüş mayının yanında kazanan şah
  [19.45, [-0.7, 2.9, 7.9], [-0.12, 1.0, 2.4], 44, 0.02, 0.0],
  [20.0, [-0.45, 2.75, 7.75], [-0.1, 1.02, 2.4], 43, 0.02, 0.0],
  [21.8, [-0.1, 2.55, 7.35], [-0.08, 1.04, 2.4], 43, 0.02, 0.0],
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
