// 3B taşı üst üste kesilmiş kâğıt katmanlarına çevirir: önden yükseklik haritası çıkarır, her derinlikte kesit alır.
import * as THREE from 'three';
const RES = 130;
function heightmap(g) {
  g.computeBoundingBox(); const b = g.boundingBox, pad = 4, w = Math.ceil((b.max.x - b.min.x) * RES) + pad * 2, h = Math.ceil((b.max.y - b.min.y) * RES) + pad * 2, F = new Float32Array(w * h).fill(-1), P = g.attributes.position, I = g.index;
  const px = (i) => [(P.getX(i) - b.min.x) * RES + pad, (P.getY(i) - b.min.y) * RES + pad, P.getZ(i)];
  for (let k = 0; k < I.count; k += 3) {
    const A = px(I.getX(k)), B = px(I.getX(k + 1)), C = px(I.getX(k + 2)), d = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (Math.abs(d) < 1e-9) continue;
    const x0 = Math.floor(Math.min(A[0], B[0], C[0])), x1 = Math.ceil(Math.max(A[0], B[0], C[0])), y0 = Math.floor(Math.min(A[1], B[1], C[1])), y1 = Math.ceil(Math.max(A[1], B[1], C[1]));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = ((x - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (y - A[1])) / d, v = ((B[0] - A[0]) * (y - A[1]) - (x - A[0]) * (B[1] - A[1])) / d; if (u < -0.02 || v < -0.02 || u + v > 1.02) continue; const z = A[2] + u * (B[2] - A[2]) + v * (C[2] - A[2]); if (z > F[y * w + x]) F[y * w + x] = z; }
  }
  return { F, w, h, ox: b.min.x - pad / RES, oy: b.min.y - pad / RES, zm: b.max.z };
}
// yürüyen kareler: F > c bölgesinin kapalı sınırları
function contours(M, c) {
  const { F, w, h } = M, f = (x, y) => Math.max(F[y * w + x], c - 0.05) - c, nx = new Map(), key = (p) => Math.round(p[0] * 64) * 100000 + Math.round(p[1] * 64);
  const L = (x0, y0, x1, y1) => { const a = f(x0, y0), b = f(x1, y1), t = a / (a - b); return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; };
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const k = (f(x, y) > 0 ? 1 : 0) | (f(x + 1, y) > 0 ? 2 : 0) | (f(x + 1, y + 1) > 0 ? 4 : 0) | (f(x, y + 1) > 0 ? 8 : 0); if (!k || k === 15) continue;
    const a = () => L(x, y, x + 1, y), r = () => L(x + 1, y, x + 1, y + 1), t = () => L(x, y + 1, x + 1, y + 1), l = () => L(x, y, x, y + 1);
    const S = { 1: [[a, l]], 2: [[r, a]], 3: [[r, l]], 4: [[t, r]], 5: [[a, l], [t, r]], 6: [[t, a]], 7: [[t, l]], 8: [[l, t]], 9: [[a, t]], 10: [[r, a], [l, t]], 11: [[r, t]], 12: [[l, r]], 13: [[a, r]], 14: [[l, a]] }[k];
    for (const [p, q] of S) { const A = p(), B = q(); nx.set(key(A), [A, B]); }
  }
  const out = []; while (nx.size) { const [k0, s0] = nx.entries().next().value; const pts = []; let k = k0, s = s0; while (s) { pts.push(s[0]); nx.delete(k); k = key(s[1]); s = nx.get(k); } if (pts.length > 12) out.push(pts); }
  return out;
}
const area = (p) => p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
function smooth(p, n) { for (let k = 0; k < n; k++) p = p.map((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; }); return p; }
function simplify(p, tol) { const o = [p[0]]; let a = p[0], k = 0; for (let i = 1; i < p.length; i++) { let ok = true; const b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; for (let j = k + 1; j < i; j++) if (Math.abs((p[j][0] - a[0]) * dy - (p[j][1] - a[1]) * dx) / l > tol) { ok = false; break; } if (!ok || l > 14) { a = p[i - 1]; k = i - 1; o.push(a); } } o.push(p[p.length - 1]); return o; }
const inside = (p, q) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > q[1]) !== (p[j][1] > q[1]) && q[0] < (p[j][0] - p[i][0]) * (q[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const LEV = [0, 0.24, 0.47, 0.69, 0.87], TH = 0.034;
// -> her katman için geometri; userData.k = katman sırası (-4..4)
export function layersOf(g) {
  const M = heightmap(g), out = [];
  LEV.forEach((lv, k) => {
    const cs = contours(M, k ? lv * M.zm : -0.02).map((p) => simplify(smooth(p, 3), 0.22).map(([x, y]) => [x / RES + M.ox, y / RES + M.oy])).filter((p) => p.length > 3 && Math.abs(area(p)) > 0.0009); if (!cs.length) return;
    const big = cs.reduce((a, b) => (Math.abs(area(b)) > Math.abs(area(a)) ? b : a)), sg = Math.sign(area(big)), outer = cs.filter((p) => Math.sign(area(p)) === sg), holes = cs.filter((p) => Math.sign(area(p)) !== sg && Math.abs(area(p)) > 0.002);
    const shapes = outer.map((p) => { const s = new THREE.Shape(p.map((q) => new THREE.Vector2(...q))); holes.filter((h) => inside(p, h[0])).forEach((h) => s.holes.push(new THREE.Path(h.map((q) => new THREE.Vector2(...q))))); return s; });
    for (const d of k ? [1, -1] : [1]) { const e = new THREE.ExtrudeGeometry(shapes, { depth: TH, bevelEnabled: false }); e.translate(0, 0, d * lv * M.zm - TH / 2); e.userData.k = d * k; const n = e.attributes.position.count; e.setAttribute('aL', new THREE.BufferAttribute(new Float32Array(n).fill(k / 4), 1)); out.push(e); }
  });
  return out;
}
