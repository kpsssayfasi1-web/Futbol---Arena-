// "Renkli Stüdyo": aynı hikâye (Levitsky – Marshall 1912, 23...Vg3!!), oyuncak gibi taşlar. Sahne t'nin saf fonksiyonudur.
import { clamp, lerp, seg, ss, smoother, outCubic, pulse } from '../gercek-cekim/util.mjs';
import { VO, TAKES, T, ATT, ATT2, BASE, sq, clock, coinTime as oldCoin, FPS, DUR } from '../gercek-cekim/story.mjs';
export { VO, TAKES, T, ATT, ATT2, BASE, sq, FPS, DUR };
export const TOP = 0.0, HOP = { slide: 0.75, jump: 1.75, take: 0.95, rush: 0.0 };
const startPos = (k) => Object.fromEntries(BASE.map((p) => [p.id, sq(TAKES[k].pre && p.id === 'qc3' ? TAKES[k].pre : p.at)]));
export const RESETS = TAKES.map((k) => [k.t1, k.rw]);
const wave = (t, x) => { for (const [a, d] of RESETS) if (t >= a - 0.02 && t < a + d + 0.35) { const s = a + (x + 4) / 8 * d * 0.62; return { u: seg(s, s + d * 0.38 + 0.06, t), a }; } return null; };
const spring = (u) => u <= 0 ? 0 : 1 - Math.exp(-u * 9) * Math.cos(u * 21), rise = (t, a, z) => spring(t - a + 0.05) * (1 - ss(z - 0.2, z, t));
// Tahta sabittir: kareler oynamaz ve renk değiştirmez, ok yoktur (kullanıcı 23 Aralık'ta istemedi). Tehdidi taşların kendi hareketi anlatır.
// esc: şahın kaçamadığı boş kareler, yalnızca test.mjs denetler
export const MATES = [{ t: T.n1, end: 11.2, by: 'nd4', at: 'g1', esc: ['h1', 'h2'] }, { t: T.rf, end: 16.0, by: 'rf8', at: 'h1', esc: ['g1'] }];
export const BADGES = [{ at: 'g3', t: T.q2 + 0.02, end: ATT[0][1] - 0.02 }];
// fondaki ışın demeti ve halka: önemli anlarda parlar
export const HITS = [T.q1, T.q2, T.n1, T.rf, T.pour + 0.4];
export const rays = (t) => 0.25 + 0.75 * Math.max(pulse(t, T.q1 - 0.05, 3.5, 0.2, 0.5), pulse(t, T.n1 - 0.03, 11.3, 0.12, 0.3), pulse(t, T.rf - 0.03, 16.3, 0.12, 0.3), pulse(t, T.pour + 0.4, 24.4, 0.5, 0.8), pulse(t, 27.0, 28.3, 0.3, 0.3)) - 0.25 * pulse(t, VO.E[1] + 1.0, T.pour, 0.5, 0.4);
export const hitAge = (t) => { let a = 9; for (const h of HITS) if (t >= h) a = t - h; return a; };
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
  const g3 = sq('g3'), Q = L.find((p) => p.id === 'qc3');
  for (const [A, end] of [[ATT, VO.C[1] + 0.45], [ATT2, 27.9]]) { if (t > end) continue;
    for (const [s, a] of A) { const w = t - a + 0.06; if (w < 0) continue; const p = L.find((q) => q.at === s), dx = g3[0] - p.xz[0], dz = g3[1] - p.xz[1], l = Math.hypot(dx, dz) || 1, u = clamp(w / 0.30), k = 0.17 * rise(t, a + 0.1, end); p.y += 0.62 * 4 * u * (1 - u); p.sy *= u < 1 ? 1 + 0.10 * Math.sin(Math.PI * u) : 1 - 0.18 * Math.exp(-(w - 0.30) * 10) * Math.cos((w - 0.30) * 27); p.lean = [p.lean[0] + dx / l * k, p.lean[1] + dz / l * k]; // sırası gelen zıplar ve vezire doğru eğilir
      const h = w - 0.30; if (h > 0 && h < 0.5) Q.lean = [Q.lean[0] + 0.075 * Math.exp(-h * 6) * Math.sin(h * 50), Q.lean[1]]; } } // her tehditte vezir titrer
  for (const m of MATES) { const w = t - m.t - 0.05; if (w > 0 && w < 0.7) { const k = L.find((p) => p.id === 'Kg1'); k.lean = [k.lean[0] + 0.07 * Math.exp(-w * 5) * Math.sin(w * 48), k.lean[1]]; } } // mat olan şah titrer, devrilmez
  for (const m of MATES) { const p = L.find((q) => q.id === m.by), z = sq(m.at), dx = z[0] - p.xz[0], dz = z[1] - p.xz[1], l = Math.hypot(dx, dz) || 1, k = 0.15 * rise(t, m.t + 0.22, m.end); p.lean = [p.lean[0] + dx / l * k, p.lean[1] + dz / l * k]; } // mat eden, şaha doğru eğilir
  const sg = ss(VO.E[1] + 0.9, VO.E[1] + 1.9, t) * (1 - ss(T.pour - 0.2, T.pour + 0.1, t)), K = L.find((p) => p.id === 'Kg1'); K.sy *= 1 - 0.17 * sg; K.lean = [K.lean[0] - 0.05 * sg, K.lean[1] + 0.13 * sg];
  return L;
}
export const flag = (t) => { const a = VO.E[1] + 1.82; return spring(t - a) * (1 - ss(T.pour - 0.25, T.pour, t)); };
const LAST = RESETS[RESETS.length - 1], SWAP = LAST[0] + LAST[1] * 0.55; // son dalgada altınlar önce küçülüp kaybolur, sonra videonun başındaki yağmur belirir
export const coinTime = (t) => t >= SWAP ? oldCoin(0) - 0.62 * (DUR - t) : oldCoin(t >= RESETS[0][0] && t < RESETS[0][0] + RESETS[0][1] ? RESETS[0][0] - 1e-3 : Math.min(t, LAST[0] - 1e-3));
export const coinScale = (t, x) => { if (t >= SWAP) return ss(SWAP, DUR - 0.02, t); for (const [a, d] of [RESETS[0], LAST]) if (t >= a && t <= a + d) { const s = a + (x + 4) / 8 * d * 0.25; return 1 - ss(s, s + d * 0.28, t); } return 1; };
// fon rengi: bölüm değişince dalgayla birlikte döner
export const MOR = '#6a4df4', TURKUAZ = '#10b3a3', LACI = '#2f2a78';
const BG = [[0, MOR], [VO.C[1] - 0.1, TURKUAZ], [TAKES[2].t1 + 0.1, MOR], [VO.E[1] + 1.0, LACI], [T.pour - 0.15, MOR]];
export function bg(t) { let i = 0; BG.forEach((b, k) => { if (b[0] <= t) i = k; }); return { a: BG[Math.max(0, i - 1)][1], b: BG[i][1], u: i ? smoother(seg(BG[i][0], BG[i][0] + 0.55, t)) : 1 }; }
// dev yazılar: [metin, giriş, çıkış, renk, yatay kayma]: kayma, siyah şahın harfi kapatmaması içindir
export const WORDS = [['Vg3!!', T.q1 - 0.02, 2.62, 'white'], ['ALTIN', 2.74, 3.86, 'gold'], ['1912', 4.12, 6.42, 'white', 0.19], ['1', ATT[0][1], ATT[1][1] - 0.02, 'gold'], ['2', ATT[1][1], ATT[2][1] - 0.02, 'gold'], ['3  TAŞ', ATT[2][1], VO.C[1] + 0.2, 'gold', 0.0],
  ['MAT', T.n1 - 0.01, 11.38, 'white', 0.12], ['MAT', T.rf - 0.02, 16.3, 'white', 0.07], ['TERK', VO.E[1] + 2.02, T.pour - 0.15, 'white'], ['ALTIN', VO.F[1] + 1.94, 24.3, 'gold'], ['VEZİR', VO.G[1] + 1.76, 26.95, 'white'], ['CHESSLAB', 27.05, 28.15, 'gold']];
// kamera: [t, yön°, yükseklik°, uzaklık, bakış x,y,z]
const KEYS = [[0, -20, 27, 23.5, 0.9, 0.95, 0.6], [2.6, -15, 29, 21.5, 1.55, 0.85, 0.7], [4.1, -24, 40, 24.5, 0.9, 0.5, 0.5], [6.6, -19, 38, 21.5, 1.9, 0.55, 0.9], [8.0, -20, 38, 20.5, 2.1, 0.5, 1.0], [10.2, -25, 35, 19.6, 1.95, 0.6, 1.5], [11.4, -23, 34, 19.0, 2.0, 0.65, 1.5],
  [12.4, -18, 39, 21.5, 1.95, 0.5, 1.0], [14.6, -22, 44, 24.5, 2.15, 0.3, 0.5], [16.2, -25, 37, 21.6, 2.9, 0.55, 1.4], [17.4, -23, 29, 18.8, 3.1, 0.85, 1.9], [19.6, -19, 28, 18.6, 3.1, 0.85, 1.9], [21.0, -16, 30, 23.5, 1.4, 0.9, 0.7], [23.2, -22, 33, 22.5, 1.5, 0.75, 0.8], [27.0, -14, 31, 19.5, 2.1, 0.75, 1.0], [28.0, -13, 31, 19.5, 2.05, 0.78, 1.0], [28.6, -20, 27, 23.5, 0.9, 0.95, 0.6]];
const n = KEYS.length, M = []; for (let c = 1; c < 7; c++) { const d = [], m = [0]; for (let i = 0; i < n - 1; i++) d.push((KEYS[i + 1][c] - KEYS[i][c]) / (KEYS[i + 1][0] - KEYS[i][0])); for (let i = 1; i < n - 1; i++) { const a = KEYS[i][0] - KEYS[i - 1][0], b = KEYS[i + 1][0] - KEYS[i][0]; m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]); } m[n - 1] = 0; M[c] = m; }
export function camera(t) { t = clamp(t, 0, DUR); let i = 0; while (i < n - 2 && t > KEYS[i + 1][0]) i++; const a = KEYS[i], z = KEYS[i + 1], h = z[0] - a[0], u = (t - a[0]) / h, v = []; for (let c = 1; c < 7; c++) v.push((2 * u ** 3 - 3 * u * u + 1) * a[c] + (u ** 3 - 2 * u * u + u) * h * M[c][i] + (3 * u * u - 2 * u ** 3) * z[c] + (u ** 3 - u * u) * h * M[c][i + 1]);
  const A = v[0] * Math.PI / 180, B = v[1] * Math.PI / 180, look = v.slice(3); return { look, dist: v[2], fov: 22, pos: [look[0] + v[2] * Math.cos(B) * Math.sin(A), look[1] + v[2] * Math.sin(B), look[2] + v[2] * Math.cos(B) * Math.cos(A)] }; }
