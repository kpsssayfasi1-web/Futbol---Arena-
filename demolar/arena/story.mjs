// "Arena": Levitsky – Marshall, Breslau 1912, 23...Vg3!! Gün batımında dev taşlar, dolu tribünler, film gibi ayrı planlar. Sahne t'nin saf fonksiyonudur.
import { clamp, lerp, seg, ss, smoother, rng } from '../gercek-cekim/util.mjs';
import { BASE, sq, FEN } from '../gercek-cekim/story.mjs';
export { BASE, sq, FEN };
export const FPS = 30, DUR = 30;
export const VO = { A: ['01', 0.15, 3.58], B: ['03', 4.3, 3.81], C: ['04', 8.55, 3.24], D: ['05', 12.45, 4.21], E: ['09', 17.35, 2.53], F: ['10', 20.45, 3.4], G: ['12', 24.3, 4.21] };
// Perde: aynı konumdan başlayan hamle dizisi. [taş, hedef, başlangıç, süre, biçim, aldığı taş, kırılma kümesi]
export const TAKES = [
  { t0: 0, t1: 3.9, moves: [['qc3', 'g3', -0.95, 2.25, 'fall']] },
  { t0: 3.9, t1: 11.95, moves: [['qc3', 'g3', 5.3, 1.48, 'slide'], ['Ph2', 'g3', 9.08, 0.58, 'smash', 'qc3', 0], ['nd4', 'e2', 10.28, 0.92, 'jump']] },
  { t0: 11.95, t1: 12.45, rewind: [1, 11.2, 8.95] },
  { t0: 12.45, t1: 17.3, pre: 'g3', moves: [['Pf2', 'g3', 12.92, 0.52, 'smash', 'qc3', 1], ['nd4', 'e2', 13.86, 0.72, 'jump'], ['Kg1', 'h1', 14.86, 0.68, 'slide'], ['rf8', 'f1', 15.52, 0.76, 'rush', 'Rf1', 2]] },
  { t0: 17.3, t1: 30, pre: 'g3', moves: [] },
];
const end = (m) => m[2] + m[3], M = (k, i) => TAKES[k].moves[i];
export const T = { q1: end(M(0, 0)), q2: end(M(1, 0)), hx: end(M(1, 1)), n1: end(M(1, 2)), fx: end(M(3, 0)), n2: end(M(3, 1)), kh: end(M(3, 2)), rf: end(M(3, 3)), pour: 21.1 };
export const HITF = { smash: 0.86, rush: 0.93 }; // çarpma anı, hamlenin yüzdesi
export const BREAKS = [{ set: 0, take: 1, t: 9.08 + 0.58 * HITF.smash }, { set: 1, take: 3, t: 12.92 + 0.52 * HITF.smash }, { set: 2, take: 3, t: 15.52 + 0.76 * HITF.rush }];
// yere inişler: toz, sarsıntı, ses. [an, kare, güç, perde]
export const HITS = [[T.q1, 'g3', 1.0, 0], [T.q2, 'g3', 0.3, 1], [BREAKS[0].t, 'g3', 0.9, 1], [T.n1, 'e2', 0.7, 1], [BREAKS[1].t, 'g3', 0.9, 3], [T.n2, 'e2', 0.6, 3], [BREAKS[2].t, 'f1', 0.7, 3]];
export function clock(t) { let i = TAKES.findIndex((k) => t < k.t1); if (i < 0) i = TAKES.length - 1; const k = TAKES[i]; if (k.rewind) { const [r, a, b] = k.rewind; return { i: r, lt: lerp(a, b, smoother(seg(k.t0, k.t1 - 0.06, t))), rew: 1 }; } return { i, lt: t, rew: 0 }; }
// kırılma benzetiminin saati: çarpmadan hemen sonra ağır çekim
export const slow = (d) => d < 0.07 ? d : 0.07 + (d - 0.07) * (d < 0.9 ? 0.42 : 0.42) + 0.16 * Math.max(0, d - 0.75);
export function chunks(t) { const c = clock(t); return BREAKS.filter((b) => b.take === c.i && c.lt >= b.t).map((b) => ({ set: b.set, ct: slow(c.lt - b.t) })); }
const spin = (u) => u + 0.095 * Math.sin(2 * Math.PI * u); // tepe noktasında asılı kalır
export function pieces(t) {
  const c = clock(t), k = TAKES[c.i], lt = c.lt, L = BASE.map((p) => ({ ...p, xz: sq(k.pre && p.id === 'qc3' ? k.pre : p.at), y: 0, lean: [0, 0], ry: 0, gone: false })), by = Object.fromEntries(L.map((p) => [p.id, p]));
  for (const [id, to, s, d, style, cap] of k.moves) {
    const p = by[id], r = (lt - s) / d; if (r <= 0) continue; const u = clamp(r), a = p.xz, z = sq(to), dx = z[0] - a[0], dz = z[1] - a[1], l = Math.hypot(dx, dz) || 1; let e = smoother(u), y = 0, ln = 0;
    if (style === 'jump') { const w = spin(u); e = w; y = 1.75 * 4 * w * (1 - w); ln = 0.30 * Math.cos(Math.PI * w); }
    if (style === 'fall') { e = 1 - Math.pow(1 - u, 1.6); y = 3.6 * (1 - Math.pow(u, 3.2)); ln = 0.20 * (1 - u); }
    if (style === 'smash') { e = Math.pow(u, 1.35); y = 1.15 * 4 * u * (1 - u); ln = 0.34 * Math.sin(Math.PI * u); }
    if (style === 'rush') { e = u < 0.93 ? Math.pow(u / 0.93, 1.9) * 0.965 : 0.965 + 0.035 * seg(0.93, 1, u); ln = -0.13 * seg(0, 0.3, u) * (1 - seg(0.9, 1, u)); }
    if (style === 'slide') ln = 0.05 * Math.sin(2 * Math.PI * u);
    if (r > 1) { const w = lt - s - d; ln = (style === 'rush' ? 0.13 : 0.05) * Math.exp(-w * 8) * Math.sin(w * 30); }
    p.xz = [lerp(a[0], z[0], e), lerp(a[1], z[1], e)]; p.y = y; p.lean = [dx / l * ln, dz / l * ln];
    if (cap && r >= HITF[style]) by[cap].gone = true;
  }
  if (c.i === 1) for (const [id, a] of ATT) { const v = ss(a, a + 0.12, lt) * (1 - ss(8.3, 8.7, lt)), p = by[id], g = sq('g3'), dx = g[0] - p.xz[0], dz = g[1] - p.xz[1], l = Math.hypot(dx, dz) || 1; if (p.at !== 'g5' || lt < 9) { p.lean = [p.lean[0] + dx / l * 0.09 * v, p.lean[1] + dz / l * 0.09 * v]; } }
  if (c.i === 4) { const s = ss(18.7, 19.9, lt) * (1 - ss(20.6, 21.0, lt)); by.Kg1.lean = [0.03 * s, 0.15 * s]; } // Levitsky bırakır: şah başını eğer, devrilmez
  return L;
}
export const ATT = [['Ph2', 7.04], ['Pf2', 7.48], ['Qg5', 7.92]];
export const coinTime = (t) => t < 3.9 ? (t - 1.72) * 1.0 : t >= T.pour && t >= 17.3 ? (t - T.pour) * (t < 24 ? 0.72 : 0.72) : -1;
// Planlar: [baş, son, konum0, konum1, bakış0, bakış1, fov0, fov1, netlik, mercek]
const S = (a, b, p0, p1, l0, l1, f0, f1, focus, ap = 0.02) => ({ a, b, p0, p1, l0, l1, f0, f1, focus, ap });
export const SHOTS = [
  S(0, 1.95, [-1.15, 0.50, 3.75], [0.25, 0.50, 2.20], [2.3, 2.55, 1.45], [2.45, 0.98, 1.5], 56, 50, 'qc3', 0.022),
  S(1.95, 3.9, [-3.4, 3.2, 8.6], [-4.2, 5.6, 10.6], [1.2, 1.75, 0.6], [0.7, 2.15, 0.0], 50, 54, [2.5, 0.8, 1.5], 0.012),
  S(3.9, 7.02, [-4.5, 1.35, 2.75], [0.05, 1.45, 2.05], [0.4, 0.75, 1.2], [2.75, 0.62, 1.62], 46, 50, 'qc3', 0.022),
  S(7.02, 7.46, [4.75, 0.80, 4.15], [4.65, 0.78, 4.0], [2.9, 0.80, 1.75], [2.9, 0.80, 1.75], 40, 38, 'Ph2', 0.03),
  S(7.46, 7.90, [0.35, 0.75, 3.75], [0.45, 0.74, 3.65], [2.1, 0.75, 1.9], [2.1, 0.75, 1.9], 42, 40, 'Pf2', 0.03),
  S(7.90, 8.45, [3.35, 1.75, -2.55], [3.28, 1.68, -2.35], [2.45, 0.85, 1.0], [2.45, 0.85, 1.0], 46, 43, 'Qg5', 0.03),
  S(8.45, 10.2, [0.0, 1.05, 0.25], [0.35, 0.92, 0.55], [2.75, 0.70, 1.75], [2.6, 0.62, 1.6], 52, 46, [2.5, 0.7, 1.5], 0.018),
  S(10.2, 11.95, [-1.35, 1.75, -1.75], [-0.75, 1.62, -0.75], [0.62, 1.30, 2.4], [1.42, 0.74, 2.9], 56, 47, 'nd4', 0.014),
  S(11.95, 12.45, [0.35, 0.92, 0.55], [0.0, 1.05, 0.25], [2.6, 0.62, 1.6], [2.75, 0.70, 1.75], 46, 52, [2.5, 0.7, 1.5], 0.018),
  S(12.45, 13.8, [5.15, 1.25, -1.35], [4.75, 1.05, -0.95], [2.2, 0.72, 1.85], [2.3, 0.66, 1.75], 50, 45, [2.5, 0.7, 1.5], 0.018),
  S(13.8, 15.62, [0.35, 2.75, 10.1], [0.75, 2.25, 9.3], [1.6, 1.05, 3], [1.95, 0.85, 3], 54, 51, 'Kg1', 0.012),
  S(15.62, 16.62, [0.70, 1.95, 6.6], [0.85, 1.70, 6.35], [1.5, 0.95, 1.0], [1.6, 0.85, 2.2], 48, 48, 'rf8', 0.014),
  S(16.62, 17.3, [-0.75, 1.75, 6.9], [-0.45, 1.6, 6.6], [2.5, 0.80, 3.35], [2.55, 0.78, 3.35], 50, 47, 'Kg1', 0.014),
  S(17.3, 20.35, [3.85, 0.55, 6.15], [3.65, 0.62, 5.70], [2.30, 1.22, 2.7], [2.32, 1.27, 2.6], 44, 43, 'Kg1', 0.028),
  S(20.35, 21.75, [0.2, 0.75, 2.9], [0.4, 0.62, 2.75], [6.0, 2.9, -0.6], [6.0, 2.7, -0.9], 58, 54, [9, 2.4, -2], 0.02),
  S(21.75, 24.25, [0.45, 0.40, 3.05], [0.05, 0.46, 1.75], [2.4, 1.30, 1.45], [2.45, 1.12, 1.45], 56, 50, 'qc3', 0.022),
  S(24.25, 25.72, [0.55, 0.22, 0.75], [0.80, 0.20, 0.95], [2.5, 0.22, 1.5], [2.5, 0.26, 1.5], 38, 36, [1.75, 0.05, 1.3], 0.014),
  S(25.72, 28.55, [-0.15, 0.85, 0.15], [0.35, 2.75, -1.75], [2.55, 0.85, 1.6], [2.55, 0.55, 1.75], 50, 46, 'qc3', 0.016),
  S(28.55, 30, [-5.2, 5.2, 11.4], [-6.0, 6.4, 12.9], [0.9, 2.5, 0], [0.8, 3.1, -0.6], 52, 55, [2.5, 0.8, 1.5], 0.010),
];
export const shake = (t) => { const c = clock(t); let a = 0; if (c.rew) return 0; for (const [h, , f, k] of HITS) if (k === c.i && t >= h) a += f * Math.exp(-(t - h) * 6.5); return a; };
export function camera(t) {
  t = clamp(t, 0, DUR - 1e-4); const s = SHOTS.find((q) => t < q.b), u = (t - s.a) / (s.b - s.a), e = lerp(u, smoother(u), 0.45), mix = (a, b) => a.map((v, i) => lerp(v, b[i], e)); const pos = mix(s.p0, s.p1), look = mix(s.l0, s.l1), P = pieces(t);
  if (s.a === 3.9) { const q = P.find((p) => p.id === 'qc3'), k = seg(-1.5, 2.5, q.xz[0]), w = smoother(seg(3.9, 5.3, t)) * 0.22; const f = Math.max(k, 0); for (let i = 0; i < 3; i++) { pos[i] = lerp(s.p0[i] + [0.7, -0.05, -0.25][i] * w / 0.22 * (1 - f), s.p1[i], f); look[i] = lerp(s.l0[i], s.l1[i], f); } } // vezirin peşinden
  if (s.a === 0) { const q = P.find((p) => p.id === 'qc3'), k = ss(1.0, 1.6, t); look[1] = lerp(q.y * 0.92 + 1.15, s.l1[1], k); look[0] = lerp(q.xz[0], s.l1[0], k); look[2] = lerp(q.xz[1], s.l1[2], k); } // düşen vezire bakar
  const a = shake(t); pos[0] += a * 0.045 * Math.sin(t * 71); pos[1] += a * 0.060 * Math.sin(t * 83 + 1); look[0] += a * 0.05 * Math.sin(t * 67 + 2); look[1] += a * 0.06 * Math.sin(t * 91); // elde tutulan kameranın hafif nefesi
  pos[0] += 0.010 * Math.sin(t * 1.7); pos[1] += 0.008 * Math.sin(t * 2.3 + 1);
  let f = s.focus; if (typeof f === 'string') { const p = P.find((q) => q.id === f); f = [p.xz[0], p.y + 0.75, p.xz[1]]; }
  return { pos, look, fov: lerp(s.f0, s.f1, e), focus: f, ap: Math.min(s.ap, 0.012), bg: s.ap, cut: s.a };
}
// seyirci coşkusu 0..1, ışığın kısılması, geri sarma
export const cheer = (t) => Math.max(ss(1.4, 2.2, t) * (1 - ss(3.6, 3.9, t)), 0.8 * ss(T.n1, T.n1 + 0.2, t) * (1 - ss(11.7, 11.95, t)), 0.9 * ss(T.rf, T.rf + 0.2, t) * (1 - ss(17.0, 17.3, t)), ss(20.2, 20.9, t) * (1 - 0.35 * ss(24.2, 24.6, t)));
export const dim = (t) => ss(17.3, 17.9, t) * (1 - ss(20.1, 20.5, t));
export const rew = (t) => clock(t).rew ? Math.sin(Math.PI * seg(11.95, 12.45, t)) : 0;
// iri yazılar: [metin, giriş, çıkış, alt satır]
export const TITLES = [['1912', 4.25, 6.3, 'BRESLAU'], ['1', 7.04, 7.44], ['2', 7.48, 7.88], ['3', 7.92, 8.42], ['ŞAH MAT', T.n1 + 0.02, 11.9], ['ŞAH MAT', T.rf + 0.08, 17.25], ['LEVITSKY', 18.95, 20.3, 'TERK ETTİ'], ['CHESSLAB', 28.65, 29.95]];
void rng;
