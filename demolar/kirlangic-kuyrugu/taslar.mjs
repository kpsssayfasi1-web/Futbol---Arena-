// Staunton taşları: torna profilleri, sert/yumuşak kenar ayrımı, pişmiş köşe karartması (AO), pirinç halkalar.
// Öznitelik "mix": x = AO, y = pirinç maskesi. Birim: bir kare = 1.
import * as THREE from 'three';
import { clamp } from './util.mjs';
class Prof {
  constructor() { this.p = []; this.m = 0; }
  to(r, y) { this.p.push([r, y, this.m]); return this; }
  metal(m) { this.m = m ? 1 : 0; const l = this.p[this.p.length - 1]; if (l) this.p.push([l[0], l[1], this.m]); return this; }
  q(cr, cy, r, y, n = 14) { const [a, b] = this.p[this.p.length - 1]; for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; this.to(u * u * a + 2 * u * t * cr + t * t * r, u * u * b + 2 * u * t * cy + t * t * y); } return this; }
  bead(r, y, h, k = h * 0.5, n = 8) { for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; this.to(r + k * Math.cos(a), y + h / 2 + h / 2 * Math.sin(a)); } return this; }
  ball(cy, rad, a0, n = 22) { for (let i = 0; i <= n; i++) { const a = a0 + (Math.PI / 2 - a0) * i / n; this.to(Math.max(0, rad * Math.cos(a)), cy + rad * Math.sin(a)); } return this; }
}
const foot = (R) => new Prof().to(0, 0.002).to(R - 0.012, 0.002).q(R, 0.002, R, 0.016, 4).to(R, 0.062).q(R, 0.078, R - 0.016, 0.082, 5).to(R - 0.03, 0.082).metal(1).bead(R - 0.036, 0.084, 0.026, 0.010, 7).metal(0).to(R - 0.05, 0.112);
const PROF = {
  p: () => foot(0.318).q(0.262, 0.115, 0.250, 0.165).q(0.236, 0.215, 0.165, 0.255).q(0.092, 0.315, 0.082, 0.500, 18).to(0.105, 0.508).bead(0.135, 0.510, 0.042, 0.026).to(0.092, 0.556).q(0.080, 0.566, 0.082, 0.580, 4).ball(0.700, 0.148, -0.955, 26),
  r: () => foot(0.365).q(0.300, 0.115, 0.290, 0.175).q(0.276, 0.235, 0.215, 0.275).q(0.158, 0.345, 0.155, 0.640, 18).metal(1).bead(0.176, 0.642, 0.026, 0.014).metal(0).to(0.178, 0.672).q(0.186, 0.715, 0.262, 0.735, 9).to(0.268, 0.748),
  b: () => foot(0.350).q(0.290, 0.115, 0.278, 0.170).q(0.262, 0.228, 0.180, 0.275).q(0.092, 0.345, 0.082, 0.665, 18).to(0.110, 0.674).bead(0.150, 0.676, 0.040, 0.024).to(0.108, 0.720).metal(1).bead(0.098, 0.722, 0.028, 0.016).metal(0).to(0.086, 0.754).q(0.150, 0.800, 0.163, 0.890, 14).q(0.166, 1.000, 0.040, 1.128, 22).q(0.026, 1.140, 0.030, 1.150, 4).metal(1).ball(1.182, 0.044, -0.85, 14),
  q: () => foot(0.400).q(0.330, 0.115, 0.316, 0.185).q(0.296, 0.262, 0.200, 0.315).q(0.108, 0.400, 0.094, 0.900, 22).to(0.128, 0.910).bead(0.168, 0.912, 0.044, 0.026).to(0.122, 0.960).metal(1).bead(0.106, 0.962, 0.030, 0.018).metal(0).to(0.100, 0.996).q(0.112, 1.130, 0.232, 1.300, 20).to(0.236, 1.318).to(0.222, 1.324).q(0.150, 1.270, 0.110, 1.290, 8).q(0.080, 1.352, 0.030, 1.372, 8).metal(1).ball(1.418, 0.056, -0.95, 16),
  k: () => foot(0.412).q(0.340, 0.115, 0.326, 0.190).q(0.306, 0.270, 0.210, 0.325).q(0.118, 0.410, 0.104, 0.980, 22).to(0.138, 0.990).bead(0.180, 0.992, 0.046, 0.028).to(0.132, 1.042).metal(1).bead(0.116, 1.044, 0.030, 0.018).metal(0).to(0.110, 1.078).q(0.118, 1.200, 0.206, 1.338, 18).q(0.214, 1.352, 0.198, 1.362, 4).q(0.150, 1.420, 0.052, 1.436, 12).metal(1).bead(0.044, 1.436, 0.030, 0.016).to(0.024, 1.468),
};
export const HEIGHT = { p: 0.85, r: 0.98, b: 1.226, q: 1.474, k: 1.74 };
// profilin dış yarıçapı üzerinden ışın yürüterek köşe karartması
function aoFn(P) {
  const H = Math.max(...P.map((p) => p[1])), N = 220, R = new Float32Array(N + 1);
  for (let i = 1; i < P.length; i++) { const [r0, y0] = P[i - 1], [r1, y1] = P[i]; const a = Math.round(y0 / H * N), b = Math.round(y1 / H * N); for (let k = Math.min(a, b); k <= Math.max(a, b); k++) { const t = a === b ? 1 : (k - a) / (b - a); R[k] = Math.max(R[k], r0 + (r1 - r0) * clamp(t)); } }
  const rad = (y) => (y < 0 ? 9 : y > H ? 0 : R[Math.round(y / H * N)]); const D = []; for (let i = 0; i < 72; i++) { const z = 1 - (i + 0.5) / 72 * 2, a = i * 2.39996, s = Math.sqrt(1 - z * z); D.push([s * Math.cos(a), z, s * Math.sin(a)]); }
  return (r, y, nr, ny) => { let o = 0, w = 0; for (const [dx, dy, dz] of D) { const c = dx * nr + dy * ny; if (c <= 0.02) continue; w += c; let hit = 0; for (let k = 1; k <= 16; k++) { const s = 0.012 + 0.030 * k * (1 + k * 0.05), px = r + dx * s, py = y + dy * s + ny * 0.004, pz = dz * s; if (py < 0) { hit = 0.55; break; } if (Math.hypot(px, pz) < rad(py) - 0.004) { hit = 1 - k / 26; break; } } o += c * hit; } return clamp(1 - o / w * 1.15, 0.12, 1); };
}
function lathe(P, segs, warp) {
  const pos = [], nor = [], mix = [], idx = [], ao = aoFn(P); let row = -1; const rows = [];
  const S = []; for (let i = 1; i < P.length; i++) { const dr = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], l = Math.hypot(dr, dy); S.push(l < 1e-6 ? null : [dy / l, -dr / l]); }
  const ring = (p, n) => { const A = ao(p[0], p[1], n[0], n[1]); for (let j = 0; j <= segs; j++) { const a = j / segs * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let q = [p[0] * c, p[1], p[0] * s]; if (warp) q = warp(q, a, p); pos.push(...q); nor.push(n[0] * c, n[1], n[0] * s); mix.push(A, p[2]); } return ++row; };
  for (let i = 0; i < S.length; i++) { if (!S[i]) continue; const n = S[i]; let a = i - 1; while (a >= 0 && !S[a]) a--; let b = i + 1; while (b < S.length && !S[b]) b++; const sm = (m) => { if (!m) return n; const d = n[0] * m[0] + n[1] * m[1]; if (d < 0.80) return n; const x = n[0] + m[0], y = n[1] + m[1], l = Math.hypot(x, y); return [x / l, y / l]; }; const mm = P[i + 1][2]; rows.push([ring([P[i][0], P[i][1], mm], sm(S[a])), ring([P[i + 1][0], P[i + 1][1], mm], sm(S[b]))]); }
  const w = segs + 1; for (const [a, b] of rows) for (let j = 0; j < segs; j++) { const p = a * w + j, q = b * w + j; idx.push(p, q, p + 1, q, q + 1, p + 1); }
  return { pos, nor, mix, idx };
}
function toGeo(L) { const pos = [], nor = [], mix = [], idx = []; let o = 0; for (const g of L) { for (const x of g.pos) pos.push(x); for (const x of g.nor) nor.push(x); for (const x of g.mix) mix.push(x); for (const i of g.idx) idx.push(i + o); o += g.pos.length / 3; }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('mix', new THREE.Float32BufferAttribute(mix, 2)); G.setIndex(idx); G.computeBoundingSphere(); return G; }
// düz yüzlü parçalar (kale mazgalı, haç)
function flat() { const g = { pos: [], nor: [], mix: [], idx: [] }; g.quad = (a, b, c, d, ao = [1, 1, 1, 1], m = 0, n) => { const e = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]], u = e(a, b), v = e(a, d); let N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...N) || 1; N = N.map((x) => x / l); const o = g.pos.length / 3; [a, b, c, d].forEach((p, i) => { g.pos.push(...p); g.nor.push(...(n ? n[i] : N)); g.mix.push(ao[i], m); }); g.idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }; return g; }
function rookTop() {
  const g = flat(), n = 6, seg = 16, R1 = 0.268, R0 = 0.182, y0 = 0.748, lo = 0.868, hi = 0.978, bv = 0.012, wall = 0.845; const P = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)]; const O = (a, s = 1) => [Math.cos(a) * s, 0, Math.sin(a) * s];
  const step = Math.PI * 2 / n, gap = 0.30; const angs = []; for (let k = 0; k < n; k++) { const a0 = k * step; for (let i = 0; i < seg; i++) { const f0 = i / seg, f1 = (i + 1) / seg; const mk = (f) => a0 + f * step * (1 - gap); angs.push([mk(f0), mk(f1), hi, i === 0, i === seg - 1]); } for (let i = 0; i < 6; i++) angs.push([a0 + step * (1 - gap) + i / 6 * step * gap, a0 + step * (1 - gap) + (i + 1) / 6 * step * gap, lo]); }
  for (const [a, b, h, first, last] of angs) {
    g.quad(P(R1, b, y0), P(R1, a, y0), P(R1, a, h - bv), P(R1, b, h - bv), [0.85, 0.85, 1, 1], 0, [O(b), O(a), O(a), O(b)]);
    g.quad(P(R1, b, h - bv), P(R1, a, h - bv), P(R1 - bv, a, h), P(R1 - bv, b, h));
    g.quad(P(R1 - bv, b, h), P(R1 - bv, a, h), P(R0 + bv, a, h), P(R0 + bv, b, h), h === lo ? [0.6, 0.6, 0.6, 0.6] : undefined);
    g.quad(P(R0 + bv, b, h), P(R0 + bv, a, h), P(R0, a, h - bv), P(R0, b, h - bv));
    g.quad(P(R0, b, h - bv), P(R0, a, h - bv), P(R0, a, wall), P(R0, b, wall), [0.6, 0.6, 0.25, 0.25], 0, [O(b, -1), O(a, -1), O(a, -1), O(b, -1)]);
    g.quad(P(R0, b, wall), P(R0, a, wall), P(0, a, wall), P(0, b, wall), [0.25, 0.25, 0.45, 0.45], 0, [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]]);
    if (first) g.quad(P(R0, a, hi - bv), P(R1, a, hi - bv), P(R1, a, lo - bv), P(R0, a, lo - bv), [1, 1, 0.5, 0.5]);
    if (last) g.quad(P(R1, b, hi - bv), P(R0, b, hi - bv), P(R0, b, lo - bv), P(R1, b, lo - bv), [1, 1, 0.5, 0.5]);
  } return g;
}
function cross() { // pahlı haç: orta hat boyunca kabaran dört kol
  const g = flat(), cy = 1.605, d = 0.036; const arms = [[0, 0.132], [Math.PI / 2, 0.105], [Math.PI, 0.150], [-Math.PI / 2, 0.105]];
  for (const [a, L] of arms) { const c = Math.cos(a), s = Math.sin(a), T = (u, v, z) => [u * c + v * s, cy + v * c - u * s, z]; const w0 = 0.022, w1 = 0.058, b = 0.010;
    for (const z of [1, -1]) { const q = (p) => (z > 0 ? p : [p[1], p[0], p[3], p[2]]); g.quad(...q([T(-w0 + b, 0, z * d), T(w0 - b, 0, z * d), T(w1 - b, L - b, z * d), T(-w1 + b, L - b, z * d)]), undefined, 1); g.quad(...q([T(w0 - b, 0, z * d), T(w0, 0, z * (d - b)), T(w1, L, z * (d - b)), T(w1 - b, L - b, z * d)]), undefined, 1); g.quad(...q([T(-w0, 0, z * (d - b)), T(-w0 + b, 0, z * d), T(-w1 + b, L - b, z * d), T(-w1, L, z * (d - b))]), undefined, 1); g.quad(...q([T(-w1 + b, L - b, z * d), T(w1 - b, L - b, z * d), T(w1, L, z * (d - b)), T(-w1, L, z * (d - b))]), undefined, 1); }
    const e = d - b; g.quad(T(w0, 0, e), T(w0, 0, -e), T(w1, L, -e), T(w1, L, e), undefined, 1); g.quad(T(-w0, 0, -e), T(-w0, 0, e), T(-w1, L, e), T(-w1, L, -e), undefined, 1); g.quad(T(-w1, L, e), T(w1, L, e), T(w1, L, -e), T(-w1, L, -e), undefined, 1); }
  return g;
}
export function buildPieces() {
  const G = {}; for (const k of 'prbqk') { const P = PROF[k]().p, parts = [];
    if (k === 'q') { const n = 9; parts.push(lathe(P, 180, (q, a, p) => { const m = clamp((p[1] - 1.215) / 0.10) * (p[0] > 0.17 ? 1 : 0); if (!m) return q; const f = Math.pow(Math.abs(Math.sin(a * n / 2)), 0.62); q[1] -= m * 0.075 * (1 - f); const s = 1 + 0.02 * m * f; q[0] *= s; q[2] *= s; return q; })); }
    else if (k === 'b') { const c = [0.10, 0.985], nx = -0.62, ny = 0.785; parts.push(lathe(P, 144, (q, a, p) => { if (p[1] < 0.80 || p[1] > 1.12) return q; const u = (q[0] - c[0]) * nx + (q[1] - c[1]) * ny, v = q[0] * 0.785 + (q[1] - 0.93) * 0.62; const w = clamp(1 - Math.abs(u) / 0.017) , on = clamp((v - 0.035) / 0.02); const s = 1 - 0.34 * clamp(w * 2.2) * on; q[0] *= s; q[2] *= s; return q; })); }
    else parts.push(lathe(P, 96)); if (k === 'r') parts.push(rookTop()); if (k === 'k') parts.push(cross()); G[k] = toGeo(parts); }
  return G;
}
