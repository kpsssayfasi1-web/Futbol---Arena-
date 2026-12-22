// "Renkli Stüdyo": aynı hikâye (Levitsky – Marshall 1912, 23...Vg3!!), oyuncak gibi taşlar. Sahne t'nin saf fonksiyonudur.
import { clamp, lerp, seg, ss, smoother, outCubic, pulse } from '../gercek-cekim/util.mjs';
import { VO, TAKES, T, ATT, ATT2, BASE, sq, clock, coinTime as oldCoin, FPS, DUR } from '../gercek-cekim/story.mjs';
export { VO, TAKES, T, ATT, ATT2, BASE, sq, FPS, DUR };
export const TOP = 0.0, HOP = { slide: 0.75, jump: 1.75, take: 0.95, rush: 0.0 };
const startPos = (k) => Object.fromEntries(BASE.map((p) => [p.id, sq(TAKES[k].pre && p.id === 'qc3' ? TAKES[k].pre : p.at)]));
const LANDS = TAKES.flatMap((k, i) => k.moves.map((m) => ({ t: m[2] + m[3], xz: sq(m[1]), a: m[4] === 'jump' ? 0.17 : m[4] === 'rush' ? 0.10 : 0.12, end: k.t1 + k.rw })));
export const RESETS = TAKES.map((k) => [k.t1, k.rw]);
const wave = (t, x) => { for (const [a, d] of RESETS) if (t >= a - 0.02 && t < a + d + 0.35) { const s = a + (x + 4) / 8 * d * 0.62; return { u: seg(s, s + d * 0.38 + 0.06, t), a }; } return null; };
// karolar: iniş dalgası, sıfırlama dalgası, saldıranların karesi yükselir
export function tileY(x, z, t) {
  let y = 0; for (const l of LANDS) { const d = Math.hypot(x - l.xz[0], z - l.xz[1]), w = t - l.t - d * 0.055; if (w > 0 && w < 0.9) y -= l.a * Math.exp(-w * 7.5) * Math.sin(w * 17) * Math.exp(-d * 0.62); }
  const w = wave(t, x); if (w && w.u > 0 && w.u < 1) y += 0.34 * Math.sin(Math.PI * w.u);
  for (const [s, a] of [...ATT, ...ATT2]) { const q = sq(s); if (q[0] === x && q[1] === z) y += 0.24 * rise(t, a, a > 20 ? 27.9 : VO.C[1] + 0.5); }
  return y;
}
const spring = (u) => u <= 0 ? 0 : 1 - Math.exp(-u * 9) * Math.cos(u * 21), rise = (t, a, z) => spring(t - a + 0.05) * (1 - ss(z - 0.2, z, t));
export const tint = (t) => { const L = {}; const put = (s, c, a) => { if (a > 0.001) L[s] = [c, Math.min(1, a)]; };
  for (const [s, a] of ATT) put(s, 'sun', outCubic(seg(a - 0.05, a + 0.15, t)) * (1 - ss(VO.C[1] + 0.3, VO.C[1] + 0.5, t))); for (const [s, a] of ATT2) put(s, 'sun', outCubic(seg(a - 0.05, a + 0.15, t)) * (1 - ss(27.7, 27.95, t)));
  put('g1', 'red', pulse(t, T.n1, 11.42, 0.14, 0.15)); put('g1', 'red', pulse(t, T.n2, T.kh - 0.2, 0.12, 0.2)); put('h1', 'red', pulse(t, T.rf - 0.04, 16.35, 0.14, 0.15)); return L; };
const E = { slide: smoother, jump: smoother, take: smoother, rush: (k) => k < 0.86 ? Math.pow(k / 0.86, 2.1) * 0.985 : 0.985 + 0.015 * seg(0.86, 1, k) };
function run(k, lt) { // çekim k içinde lt anındaki taşlar
  const s0 = startPos(k), L = BASE.map((p) => ({ ...p, xz: s0[p.id], y: 0, sy: 1, lean: [0, 0], s: 1 })), by = Object.fromEntries(L.map((p) => [p.id, p]));
  for (const [id, to, s, d, style, cap] of TAKES[k].moves) {
    const p = by[id], r = (lt - s) / d, pre = seg(s - 0.13, s, lt); if (r <= 0) { if (pre > 0) p.sy = 1 - 0.13 * Math.sin(pre * Math.PI / 2); continue; }
    const e = E[style](clamp(r)), a = p.xz, z = sq(to), dx = z[0] - a[0], dz = z[1] - a[1], len = Math.hypot(dx, dz) || 1; p.xz = [lerp(a[0], z[0], e), lerp(a[1], z[1], e)]; const q = clamp(r);
    p.y = HOP[style] * 4 * q * (1 - q); if (r < 1) { const v = style === 'rush' ? -0.24 * seg(0, 0.4, q) * (1 - ss(0.8, 1, q)) : 0.20 * Math.cos(Math.PI * q); p.lean = [dx / len * v, dz / len * v]; p.sy = style === 'rush' ? 1 : lerp(0.87, 1.11, Math.min(1, q * 6)) - 0.02; }
    else { const w = lt - s - d; p.sy = 1 - 0.21 * Math.exp(-w * 9) * Math.cos(w * 27); if (style === 'rush') p.lean = [dx / len * 0.16 * Math.exp(-w * 8) * Math.cos(w * 24), dz / len * 0.16 * Math.exp(-w * 8) * Math.cos(w * 24)]; }
    if (cap) { const c = by[cap], g = seg(s + d * (style === 'rush' ? 0.72 : 0.80), s + d * (style === 'rush' ? 0.72 : 0.80) + 0.13, lt); if (g > 0) { c.s = Math.max(0, (1 + 0.25 * Math.sin(Math.PI * g)) * (1 - g * g)); c.sy = 1 - 0.45 * g; } }
  }
  return L;
}
export const POPS = TAKES.flatMap((k) => k.moves.filter((m) => m[5]).map((m) => ({ t: m[2] + m[3] * (m[4] === 'rush' ? 0.72 : 0.80), at: m[1], dark: BASE.find((b) => b.id === m[5]).dark })));
export function pieces(t) {
  const c = clock(t), i = c.i; let L = run(i, Math.min(c.lt, TAKES[i].t1)); if (t >= TAKES[i].t1) { // sıfırlama: dalga geçince her taş yerine zıplar
    const A = run(i, TAKES[i].t1), nx = (i + 1) % TAKES.length, B = run(nx, nx ? TAKES[nx].t0 : 0); L = A.map((a, n) => { const b = B[n], far = Math.hypot(a.xz[0] - b.xz[0], a.xz[1] - b.xz[1]), w = wave(t, a.s < 0.5 ? b.xz[0] : a.xz[0]), u = w ? w.u : 1, e = smoother(u); if (a.s < 0.5) return { ...b, s: spring(u * 0.5) * (u > 0 ? 1 : 0) }; return { ...a, xz: [lerp(a.xz[0], b.xz[0], e), lerp(a.xz[1], b.xz[1], e)], y: lerp(a.y, b.y, e) + (far > 0.1 ? 1.1 : 0) * Math.sin(Math.PI * u), sy: lerp(a.sy, b.sy, e), lean: [lerp(a.lean[0], b.lean[0], e), lerp(a.lean[1], b.lean[1], e)] }; }); }
  for (const p of L) p.y += tileY(Math.round(p.xz[0] - 0.5) + 0.5, Math.round(p.xz[1] - 0.5) + 0.5, t) * (1 - clamp(p.y * 2));
  const sg = ss(VO.E[1] + 0.9, VO.E[1] + 1.9, t) * (1 - ss(T.pour - 0.2, T.pour + 0.1, t)), K = L.find((p) => p.id === 'Kg1'); K.sy *= 1 - 0.17 * sg; K.lean = [K.lean[0] - 0.05 * sg, K.lean[1] + 0.13 * sg];
  return L;
}
export const flag = (t) => { const a = VO.E[1] + 1.82; return spring(t - a) * (1 - ss(T.pour - 0.25, T.pour, t)); };
export const coinTime = (t) => oldCoin(t >= TAKES[0].t1 && t < TAKES[0].t1 + TAKES[0].rw ? TAKES[0].t1 - 1e-3 : t);
export const coinScale = (t, x) => { const [a, d] = RESETS[0]; if (t < a || t > a + d) return 1; const s = a + (x + 4) / 8 * d * 0.6; return 1 - ss(s, s + d * 0.3, t); };
// fon rengi: bölüm değişince dalgayla birlikte döner
export const MOR = '#6a4df4', TURKUAZ = '#10b3a3', LACI = '#2f2a78';
const BG = [[0, MOR], [VO.C[1] - 0.1, TURKUAZ], [TAKES[2].t1 + 0.1, MOR], [VO.E[1] + 1.0, LACI], [T.pour - 0.15, MOR]];
export function bg(t) { let i = 0; BG.forEach((b, k) => { if (b[0] <= t) i = k; }); return { a: BG[Math.max(0, i - 1)][1], b: BG[i][1], u: i ? smoother(seg(BG[i][0], BG[i][0] + 0.55, t)) : 1 }; }
// dev yazılar: [metin, giriş, çıkış, renk]
export const WORDS = [['Vg3!!', T.q1 - 0.02, 2.62, 'white'], ['ALTIN', 2.74, 3.86, 'gold'], ['1912', 4.12, 6.42, 'white'], ['1', ATT[0][1], ATT[1][1] - 0.02, 'gold'], ['2', ATT[1][1], ATT[2][1] - 0.02, 'gold'], ['3 TAŞ', ATT[2][1], VO.C[1] + 0.2, 'gold'],
  ['MAT', T.n1 - 0.01, 11.38, 'white'], ['MAT', T.rf - 0.02, 16.3, 'white'], ['TERK', VO.E[1] + 2.02, T.pour - 0.15, 'white'], ['ALTIN', VO.F[1] + 1.94, 24.3, 'gold'], ['VEZİR', VO.G[1] + 1.76, 26.95, 'white'], ['CHESSLAB', 27.05, 28.15, 'gold']];
// kamera: [t, yön°, yükseklik°, uzaklık, bakış x,y,z]
const KEYS = [[0, -20, 27, 23.5, 0.9, 0.95, 0.6], [2.6, -15, 29, 21.5, 1.55, 0.85, 0.7], [4.1, -24, 40, 24.5, 0.9, 0.5, 0.5], [6.6, -19, 38, 21.5, 1.9, 0.55, 0.9], [8.0, -20, 38, 20.5, 2.1, 0.5, 1.0], [10.2, -25, 35, 19.6, 1.95, 0.6, 1.5], [11.4, -23, 34, 19.0, 2.0, 0.65, 1.5],
  [12.4, -18, 39, 21.5, 1.95, 0.5, 1.0], [14.6, -22, 44, 24.5, 2.15, 0.3, 0.5], [16.2, -25, 37, 21.6, 2.9, 0.55, 1.4], [17.4, -23, 29, 18.8, 3.1, 0.85, 1.9], [19.6, -19, 28, 18.6, 3.1, 0.85, 1.9], [21.0, -16, 30, 23.5, 1.4, 0.9, 0.7], [23.2, -22, 33, 22.5, 1.5, 0.75, 0.8], [27.0, -14, 31, 19.5, 2.1, 0.75, 1.0], [28.0, -13, 31, 19.5, 2.05, 0.78, 1.0], [28.6, -20, 27, 23.5, 0.9, 0.95, 0.6]];
const n = KEYS.length, M = []; for (let c = 1; c < 7; c++) { const d = [], m = [0]; for (let i = 0; i < n - 1; i++) d.push((KEYS[i + 1][c] - KEYS[i][c]) / (KEYS[i + 1][0] - KEYS[i][0])); for (let i = 1; i < n - 1; i++) { const a = KEYS[i][0] - KEYS[i - 1][0], b = KEYS[i + 1][0] - KEYS[i][0]; m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]); } m[n - 1] = 0; M[c] = m; }
export function camera(t) { t = clamp(t, 0, DUR); let i = 0; while (i < n - 2 && t > KEYS[i + 1][0]) i++; const a = KEYS[i], z = KEYS[i + 1], h = z[0] - a[0], u = (t - a[0]) / h, v = []; for (let c = 1; c < 7; c++) v.push((2 * u ** 3 - 3 * u * u + 1) * a[c] + (u ** 3 - 2 * u * u + u) * h * M[c][i] + (3 * u * u - 2 * u ** 3) * z[c] + (u ** 3 - u * u) * h * M[c][i + 1]);
  const A = v[0] * Math.PI / 180, B = v[1] * Math.PI / 180, look = v.slice(3); return { look, dist: v[2], fov: 22, pos: [look[0] + v[2] * Math.cos(B) * Math.sin(A), look[1] + v[2] * Math.sin(B), look[2] + v[2] * Math.cos(B) * Math.cos(A)] }; }
