// Hikâye: hamleler, zamanlar, kamera. Bütün anlar seslendirmenin gerçek kelime zamanlarına oturur (saniye).
import { clamp, lerp, seg, ss, smoother, outCubic, outBack, pulse, sq } from './util.mjs';
export const FEN = 'q2rkr2/pp2b1pp/8/3P4/8/7Q/PPP2PPP/4R1K1 w - - 0 1';
export const FPS = 30, DUR = 51.0;
export const VO = [0.25, 4.70, 11.55, 16.15, 21.75, 24.75, 30.25, 35.60, 41.00]; // 01..09.mp3 başlangıçları
// yan varyant (yanlış yol) ve asıl devam yolu; test/chess.js bunları doğrular
export const LINE_WRONG = ['Qe6', 'Rd7'], LINE_MAIN = ['Rxe7+', 'Kxe7', 'Qe6#'];
export const T = {
  q1a: 22.55, q1b: 23.36, r1a: 25.75, r1b: 26.62, rw0: 28.85, rw1: 29.90,
  rk0: 32.34, hit: 32.94, rk1: 33.20, check: 33.42, k0: 36.42, kc: 37.02, k1: 37.40, q0: 41.52, q1: 42.52,
  holo0: 12.10, holo1: 15.72, out0: 14.10, out1: 15.35, pay0: 46.15, pay1: 47.45, lift: 47.75, end: 49.45,
};
const START = []; FEN.split(' ')[0].split('/').forEach((row, r) => { let x = 0; for (const c of row) { if (/\d/.test(c)) x += +c; else { START.push({ id: 'abcdefgh'[x] + (8 - r), k: c.toLowerCase(), w: c !== c.toLowerCase() }); x++; } } });
export const PIECES = START;
const mv = (a, b, u) => { const [x0, z0] = sq(a), [x1, z1] = sq(b); return [lerp(x0, x1, u), lerp(z0, z1, u)]; };
// kayan taş: hafif kalkar, gidiş yönüne yatar, yumuşak oturur
const glide = (p, a, b, t0, t1, t, lift = 0.10, lean = 0.10) => { if (t < t0) return; const u = smoother(seg(t0, t1, t)); const [x, z] = mv(a, b, u), v = Math.sin(Math.PI * u); const [x0, z0] = sq(a), [x1, z1] = sq(b), L = Math.hypot(x1 - x0, z1 - z0); p.x = x; p.z = z; p.y = lift * Math.pow(v, 0.7); const l = lean * Math.sin(2 * Math.PI * smoother(seg(t0, t1, t))) * 1; p.rx = l * (z1 - z0) / L; p.rz = -l * (x1 - x0) / L; };
// yanlış yolda hikâye zamanı geri sarılır
export const wrongTime = (t) => (t < T.rw0 ? t : lerp(26.9, 22.4, smoother(seg(T.rw0, T.rw1, t))));
// devrilen fil: çarpmadan sonra ağır çekim; tahtaya ve masaya çarpıp dışarı yuvarlanır
export const slowTime = (t) => { const d = t - T.hit; if (d <= 0) return 0; const a = 0.10, s = 0.40, h = 1.35; if (d < a) return d; if (d < a + h) return a + (d - a) * s; return a + h * s + (d - a - h) * 0.95; };
function bishopFly(p, tau) {
  const [x0, z0] = sq('e7'); const g = 9.4; let x = x0, z = z0, y = 0, vx = 4.7, vy = 3.9, vz = -1.35, spin = 0, w = 5.2; const dt = 1 / 240; let n = Math.floor(tau / dt + 1e-6);
  for (let i = 0; i <= n; i++) { const h = i === n ? tau - n * dt : dt; vy -= g * h; x += vx * h; y += vy * h; z += vz * h; spin += w * h; const fl = Math.abs(x) < 4.6 && Math.abs(z) < 4.6 ? 0 : Math.hypot(x, z) < 7.2 ? -0.35 : -16; const lying = spin > 1.2 ? 0.16 : 0; if (y < fl + lying && vy < 0) { y = fl + lying; vy *= -0.34; vx *= 0.80; vz *= 0.8; w = Math.min(w, 3.2) * 0.9; } }
  p.x = x; p.y = y; p.z = z; p.tumble = spin; p.axis = [-0.32, 0.12, -0.94];
}
export function pieces(t) {
  const L = START.map((s) => ({ ...s, x: sq(s.id)[0], z: sq(s.id)[1], y: 0, rx: 0, rz: 0, a: 1, holo: 0, dis: 0, hot: 0 })); const P = (id) => L.find((p) => p.id === id);
  const w = wrongTime(t); if (t < T.rw1) { glide(P('h3'), 'h3', 'e6', T.q1a, T.q1b, w); glide(P('d8'), 'd8', 'd7', T.r1a, T.r1b, w, 0.05, 0.08); }
  // desenin şekli: şah altın hayal olarak öne çıkar, fil saydamlaşır (hamle değil, gösterim)
  const h = pulse(t, T.holo0, T.holo1 + 0.45, 0.35, 0.45), K = P('e8'), B = P('e7'); if (h > 0) { const u = smoother(seg(12.45, 13.35, t)) * (1 - smoother(seg(T.holo1 - 0.35, T.holo1 + 0.25, t))); [K.x, K.z] = mv('e8', 'e7', u); K.y = 0.12 * Math.sin(Math.PI * u); K.holo = h; B.a = 1 - 0.97 * pulse(t, T.holo0, T.holo1 + 0.6, 0.3, 0.35); }
  // asıl yol
  const R = P('e1'); if (t >= T.rk0) { const u = seg(T.rk0, T.hit, t), e = u < 1 ? u * u * (1.6 - 0.6 * u) : 1; const zc = sq('e7')[1] + 0.70; if (t < T.hit) { R.z = lerp(3.5, zc, e); R.y = 0.05 * Math.sin(Math.PI * u); R.rx = -0.13 * Math.sin(Math.PI * u); } else { const v = outCubic(seg(T.hit, T.rk1, t)); R.z = lerp(zc, -2.5, v); R.rx = 0.10 * Math.sin(Math.PI * v) * (1 - v); } }
  if (t >= T.hit) { bishopFly(B, slowTime(t)); B.a = B.y < -6 ? 0 : 1; B.shadowless = 0; }
  if (t >= T.k0) { const u = smoother(seg(T.k0, T.k1, t)); [K.x, K.z] = mv('e8', 'e7', u); K.y = 0.95 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.86)), 0.9); K.rx = 0.12 * Math.sin(2 * Math.PI * u); R.dis = ss(T.k0 + 0.18, T.k1 + 0.10, t); if (R.dis >= 1) R.a = 0; }
  if (t >= T.q0) glide(P('h3'), 'h3', 'e6', T.q0, T.q1, t, 0.12, 0.13);
  if (t > T.q1) { const d = t - T.q1; K.rz = 0.045 * Math.sin(d * 34) * Math.exp(-d * 6.5); }
  if (t > T.check && t < T.check + 1.2) { const d = t - T.check; K.rz = 0.035 * Math.sin(d * 34) * Math.exp(-d * 6); }
  return L.filter((p) => p.a > 0.004);
}
// --- parlayan kareler: [kare, renk, baş, son, güç]
const GOLD = [1.0, 0.37, 0.045], RED = [1.0, 0.10, 0.05], ICE = [0.25, 0.66, 1.0];
const GLOW = [
  ['d8', GOLD, 2.45, 4.30, 1], ['f8', GOLD, 2.70, 4.30, 1], ['e8', RED, 3.50, 4.75, 1.1],
  ['d8', GOLD, 5.65, 7.40, .9], ['f8', GOLD, 5.85, 7.40, .9], ['e8', GOLD, 6.10, 7.40, .5],
  ['e7', GOLD, 12.9, 16.0, .7], ['d8', GOLD, 13.45, 16.0, 1], ['f8', GOLD, 13.65, 16.0, 1],
  ['e6', GOLD, 17.45, 22.6, 1], ['d5', GOLD, 18.45, 20.2, .7], ['h3', GOLD, 19.75, 23.0, .7],
  ['e6', GOLD, 22.9, 29.3, .75], ['d7', RED, 26.3, 29.0, .7], ['d8', ICE, 27.35, 29.0, 1.25],
  ['e1', GOLD, 31.30, 33.6, .7], ['e7', GOLD, 31.75, 36.9, .9], ['e8', RED, 33.40, 36.6, 1.15],
  ['e7', RED, 37.35, 38.7, .55], ['d8', GOLD, 38.62, 40.9, 1], ['f8', GOLD, 38.85, 40.9, 1],
  ['h3', GOLD, 41.0, 43.0, .7], ['e6', GOLD, 41.6, 47.7, .9], ['e7', RED, 42.52, 47.7, 1.25],
  ['d7', RED, 42.95, 44.35, .42], ['f7', RED, 43.05, 44.35, .42], ['d6', RED, 43.15, 44.35, .42], ['f6', RED, 43.25, 44.35, .42], ['e8', RED, 43.25, 45.9, .5],
  ['d8', RED, 44.02, 44.62, .7], ['f8', RED, 44.20, 44.90, .7], ['d8', GOLD, 44.60, 47.7, 1.2], ['f8', GOLD, 44.94, 47.7, 1.2],
];
export function glow(t) { const M = {}; for (const [s, c, a, b, k] of GLOW) { const v = pulse(t, a, b, 0.22, 0.4) * k * (1 + 0.55 * Math.exp(-Math.max(0, t - a - 0.1) * 5)); if (v > 0.003) { const m = M[s] || (M[s] = [0, 0, 0]); c.forEach((x, i) => { m[i] += x * v; }); } } return M; }
// --- tahta üstü ışık çizgileri: [nereden, nereye, renk, çizim başı, çizim sonu, sönüş, genişlik, ok ucu, taşların üstünden mi]
export const RAYS = [
  ['d5', 'e6', GOLD, 18.60, 19.05, 22.4, 0.085, 1], ['h3', 'e6', GOLD, 19.85, 20.60, 22.7, 0.085, 1],
  ['e8', 'd8', ICE, 27.42, 28.05, 28.95, 0.10, 1], ['e1', 'e7', GOLD, 31.30, 32.10, 32.9, 0.085, 1], ['e7', 'e8', RED, 33.40, 33.62, 35.6, 0.11, 0],
  ['h3', 'e6', GOLD, 41.02, 41.55, 42.3, 0.085, 1], ['e6', 'e7', RED, 42.50, 42.68, 46.0, 0.11, 0], ['d5', 'e6', GOLD, 42.72, 43.05, 45.9, 0.085, 0],
];
export const TAILS = [[13.45, 14.05, 16.0], [38.66, 39.30, 40.95]]; // e7 -> d8 ve f8 çatal çizgileri
export const RINGS = [['e8', RED, 3.50, 1.0], ['e6', GOLD, 17.50, 1.1], ['e6', GOLD, T.q1b, 0.8], ['d8', ICE, 27.4, 0.9], ['e7', GOLD, T.hit, 1.0], ['e8', RED, T.check, 1.3], ['e7', RED, T.k1, 1.0], ['e6', GOLD, T.q1, 1.2], ['e7', RED, T.q1 + 0.12, 1.8], ['d8', GOLD, 44.62, 0.9], ['f8', GOLD, 44.96, 0.9]];
// --- kuş: konum, yön (baş), yalpa, çırpma, saydamlık
const bez = (P, u) => { const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (k) => P[clamp(k, 0, n)]; const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
const F1 = [[7.5, 10.5, 11], [4.2, 5.6, 6.0], [2.4, 3.1, 1.6], [0.3, 2.7, -1.6], [-2.6, 3.4, -3.6], [-5.4, 5.6, -7.5], [-8.5, 10, -15], [-9, 16, -26]];
const F2 = [[-7.5, 9, -11], [-3.6, 5.6, -9.0], [-0.4, 3.6, -6.6], [0.5, 2.75, -3.9], [0.5, 2.5, -1.95], [0.5, 2.45, -1.62]];
const F3 = [[0.5, 0.5, -1.62], [0.5, 1.5, -1.45], [0.7, 3.8, -0.6], [0.95, 8.2, 0.7], [0.4, 12.4, 1.55]];
export function bird(t) {
  const fly = (P, a, b, e = (x) => x) => { const u = e(seg(a, b, t)), p = bez(P, u), q = bez(P, Math.min(1, u + 0.012)), o = bez(P, Math.max(0, u - 0.03)); const d = q.map((x, i) => x - bez(P, Math.max(0, u - 0.012))[i]), d0 = p.map((x, i) => x - o[i]); const h = Math.atan2(d[0], d[2]), h0 = Math.atan2(d0[0], d0[2]); return { p, d, bank: clamp((h - h0) * 5, -0.9, 0.9) }; };
  if (t > 4.55 && t < 7.55) { const f = fly(F1, 4.55, 7.55, (x) => 0.12 * x + 0.88 * (x < .5 ? 2 * x * x * .55 + x * .45 : 1 - 2 * (1 - x) * (1 - x) * .55 - (1 - x) * .45)); const c = Math.sin((t - 4.55) * 13); const g = ss(5.4, 5.7, t) * (1 - ss(6.3, 6.6, t)); return { ...f, a: 1, s: 1.75, flap: lerp(0.18 + 0.62 * c, 0.12, g), bend: lerp(-0.42 * Math.cos((t - 4.55) * 13), -0.12, g), fork: 0.62 + 0.38 * g }; }
  if (t > 12.35 && t < T.out1) { const f = fly(F2, 12.35, 14.35, (x) => 1 - Math.pow(1 - x, 2.0)); const g = ss(13.2, 13.7, t), c = Math.sin((t - 12.35) * 12); return { ...f, d: t > 13.9 ? [0, -0.0001, 1] : f.d, bank: f.bank * (1 - g), a: 1 - ss(14.35, 14.95, t), s: 1.62, holo: ss(14.15, 14.6, t), flap: lerp(0.15 + 0.5 * c, 0.05, g), bend: -0.1, fork: lerp(0.6, 1, g) }; }
  if (t > T.lift && t < T.end + 0.5) { const u = seg(T.lift, T.end + 0.12, t); const f = fly(F3, T.lift, T.end + 0.12, (x) => Math.pow(x, 1.75)); const c = Math.sin((t - T.lift) * 12.5); return { ...f, d: u < 0.25 ? [0, 0.4 * u, 1] : [f.d[0] * 0.4, f.d[1] * 0.55, f.d[2] + 0.12], bank: 0.25 * Math.sin(u * 5) * u, a: ss(T.lift, T.lift + 0.4, t), s: 2.0, holo: 1 - ss(T.lift + 0.15, T.lift + 0.75, t), flap: 0.10 + 0.70 * c * ss(T.lift, T.lift + 0.35, t), bend: -0.4 * Math.cos((t - T.lift) * 12.5), fork: 1 - 0.3 * u }; }
  return null;
}
export const outlineState = (t) => { const a = { p: smoother(seg(T.out0, T.out1, t)), a: 1 - ss(T.holo1 - 0.1, T.holo1 + 0.4, t), k: 0.9 }; if (t < T.pay0 - 0.2) return a; return { p: smoother(seg(T.pay0, T.pay1, t)), a: 1 - ss(T.lift + 0.1, T.lift + 0.8, t), k: 1.35 }; };
// --- kamera: [t, konum, hedef, dikey açı, odak noktası, mercek yarıçapı, alt hız payı]
const K = [
  [-0.3, [2.70, 1.60, 1.45], [0.42, 0.92, -3.40], 47, [0.5, 1.0, -3.3], 0.060],
  [2.6, [1.45, 1.42, 1.05], [0.50, 0.95, -3.45], 46, [0.5, 1.0, -3.4], 0.060],
  [3.85, [0.72, 1.75, 0.70], [0.50, 0.98, -3.45], 43, [0.5, 1.1, -3.4], 0.060],
  [5.45, [1.2, 14.4, 17.8], [0.05, 0.55, -1.15], 41, [0, 0.5, -1.5], 0.10],
  [6.95, [-0.5, 14.0, 18.0], [0.0, 0.55, -1.25], 41, [0, 0.5, -2.5], 0.10],
  [8.45, [-14.0, 7.2, 35.5], [0.0, -4.6, 0], 43, [0, -1.0, 0], 0.11],
  [10.65, [-8.5, 5.6, 36.0], [0.0, -4.9, 0], 42, [0, -1.0, 0], 0.11],
  [12.55, [0.9, 14.2, 3.3], [0.50, 0.1, -2.05], 38, [0.5, 1.0, -2.8], 0.10],
  [15.60, [0.5, 13.2, 1.6], [0.50, 0.1, -2.15], 38, [0.5, 0.6, -2.6], 0.10],
  [17.45, [-2.9, 3.9, 4.0], [0.30, 0.15, -1.55], 43, [0.4, 0.1, -1.4], 0.085],
  [19.35, [-2.3, 4.3, 4.3], [0.45, 0.10, -1.35], 43, [0.4, 0.1, -1.3], 0.085],
  [21.00, [1.10, 10.4, 11.3], [1.62, 0.0, -0.75], 42, [1.4, 0.2, -0.5], 0.10],
  [22.60, [1.25, 9.9, 10.7], [1.50, 0.0, -0.90], 42, [1.2, 0.3, -0.8], 0.10],
  [23.55, [0.6, 8.0, 8.6], [0.75, 0.2, -1.65], 41, [0.5, 0.5, -1.8], 0.10],
  [25.60, [-4.4, 6.0, 3.6], [0.10, 0.3, -2.75], 42, [0.0, 0.5, -3.0], 0.09],
  [28.60, [-3.6, 6.3, 3.0], [0.00, 0.3, -2.85], 42, [0.0, 0.4, -3.1], 0.09],
  [30.35, [1.05, 3.0, 9.8], [0.50, 0.55, -0.9], 38, [0.5, 0.7, 2.6], 0.085],
  [32.25, [0.72, 2.45, 8.6], [0.50, 0.50, -0.9], 38, [0.5, 0.6, 3.2], 0.080],
  [33.05, [-0.75, 1.75, 1.75], [0.62, 0.72, -2.55], 46, [0.5, 0.8, -2.5], 0.055],
  [35.10, [-2.25, 1.95, 1.05], [0.85, 0.95, -2.70], 47, [0.6, 0.9, -2.7], 0.050],
  [36.80, [-1.85, 2.75, 2.35], [0.50, 0.85, -2.95], 45, [0.5, 1.0, -2.8], 0.060],
  [39.60, [0.62, 4.75, 4.25], [0.50, 0.55, -2.85], 43, [0.5, 0.8, -2.8], 0.070],
  [41.10, [5.75, 2.35, 4.45], [1.95, 0.70, -0.35], 42, [3.4, 0.9, 1.4], 0.070],
  [41.62, [5.20, 2.20, 3.85], [1.60, 0.72, -0.85], 42, [2.6, 0.9, 0.6], 0.070],
  [42.60, [2.70, 1.75, 1.55], [0.56, 0.85, -2.10], 46, [0.5, 0.9, -2.0], 0.055],
  [43.60, [2.75, 3.35, 1.70], [0.55, 0.62, -2.35], 47, [0.5, 0.9, -2.4], 0.060],
  [45.50, [2.10, 6.60, 3.00], [0.50, 0.30, -2.50], 44, [0.5, 0.6, -2.8], 0.080],
  [47.30, [0.50, 13.6, 1.9], [0.50, 0.10, -1.95], 38, [0.5, 0.5, -2.5], 0.10],
  [49.60, [0.50, 14.4, 2.1], [0.50, 0.10, -1.75], 38, [0.5, 0.5, -2.2], 0.10],
  [51.5, [0.50, 14.6, 2.1], [0.50, 0.10, -1.75], 38, [0.5, 0.5, -2.2], 0.10],
];
const flat = K.map((k) => [...k[1], ...k[2], k[3], ...k[4], k[5]]), KT = K.map((k) => k[0]);
// monoton kübik (Fritsch–Carlson): sıçrama ve taşma yok
const SL = flat[0].map((_, c) => { const n = KT.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((flat[i + 1][c] - flat[i][c]) / (KT[i + 1] - KT[i])); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const a = KT[i] - KT[i - 1], b = KT[i + 1] - KT[i]; m[i] = 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]); } } return m; });
export const SHAKES = [[T.hit, 0.055], [T.q1, 0.035], [3.5, 0.012], [T.k1, 0.012]];
export function camera(t) {
  let i = 0; while (i < KT.length - 2 && t > KT[i + 1]) i++; const h = KT[i + 1] - KT[i], u = clamp((t - KT[i]) / h), u2 = u * u, u3 = u2 * u; const v = flat[0].map((_, c) => (2 * u3 - 3 * u2 + 1) * flat[i][c] + (u3 - 2 * u2 + u) * h * SL[c][i] + (-2 * u3 + 3 * u2) * flat[i + 1][c] + (u3 - u2) * h * SL[c][i + 1]);
  let sx = 0, sy = 0; for (const [a, k] of SHAKES) if (t > a) { const d = t - a; const e = k * Math.exp(-d * 7); sx += e * Math.sin(d * 61); sy += e * Math.cos(d * 53); }
  return { pos: [v[0] + sx, v[1] + sy, v[2]], tgt: [v[3] + sx * 0.4, v[4] + sy * 0.4, v[5]], fov: v[6], focus: v.slice(7, 10), ap: v[10] };
}
// --- renk ve ışık ruh hâli
export const mood = (t) => ({
  cool: ss(23.3, 24.2, t) * (1 - ss(T.rw1 - 0.35, T.rw1 + 0.15, t)), rewind: pulse(t, T.rw0, T.rw1, 0.12, 0.15),
  spot: 1 - 0.55 * pulse(t, 3.3, 4.75, 0.35, 0.6) - 0.42 * pulse(t, 40.2, 42.75, 0.9, 0.25) - 0.35 * pulse(t, 42.8, 49.2, 0.6, 0.5) - 0.42 * pulse(t, 12.0, 16.3, 0.5, 0.6),
  flash: Math.exp(-Math.max(0, t - T.hit) * 9) * (t >= T.hit) * 0.5 + Math.exp(-Math.max(0, t - T.q1) * 7) * (t >= T.q1) * 0.6,
  bg: lerp(1, 1.5, pulse(t, 7.4, 11.4, 0.9, 0.7)), sharp: pulse(t, 7.2, 11.6, 0.8, 0.7), fade: 1 - ss(T.end - 0.35, T.end + 0.15, t), open: lerp(0.94, 1, ss(-0.02, 0.35, t)),
});
// noktasal renkli ışıklar: [x,y,z, r,g,b]
export function lamps(t) { const o = []; const add = (s, y, c, k) => { if (k > 0.004) { const [x, z] = sq(s); o.push([x, y, z, c[0] * k, c[1] * k, c[2] * k]); } };
  add('e8', 0.12, RED, 1.5 * pulse(t, 3.5, 4.75)); add('e8', 0.12, RED, 1.3 * pulse(t, T.check, 36.6)); add('e7', 0.12, RED, 1.6 * pulse(t, T.q1, 47.7)); add('e7', 0.2, GOLD, 5 * (t >= T.k0 + 0.2) * pulse(t, T.k0 + 0.2, T.k1 + 0.9, 0.25, 0.7)); add('e6', 0.10, GOLD, 1.0 * pulse(t, 17.45, 22.5)); add('e6', 0.10, GOLD, 0.7 * pulse(t, 41.6, 47.7)); add('d8', 0.10, ICE, 1.4 * pulse(t, 27.35, 29.0)); add('e7', 0.6, GOLD, 1.4 * pulse(t, 12.6, 15.9)); add('d8', 0.10, GOLD, 0.8 * pulse(t, 44.6, 47.7)); add('f8', 0.10, GOLD, 0.8 * pulse(t, 44.94, 47.7));
  return o.sort((a, b) => b[3] + b[4] + b[5] - a[3] - a[4] - a[5]).slice(0, 4); }
export { GOLD, RED, ICE };
