// Şekiller: dişli, çark kolu, iskelet plaka, Roma rakamı. Hepsi koddan, hazır model yok.
import * as T from 'three';
import { toCreasedNormals, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TAU } from './mekanik.mjs';
const v = (x, y) => new T.Vector2(x, y), kutup = (r, a) => v(r * Math.cos(a), r * Math.sin(a));
export const cember = (r, n = 64, x = 0, y = 0) => Array.from({ length: n }, (_, i) => v(x + r * Math.cos((i / n) * TAU), y + r * Math.sin((i / n) * TAU)));
export function katila(dis, delik, kalin, pah = 0.018, z = 0, kat = 2) {
  const s = new T.Shape(dis); s.holes = delik.map((d) => new T.Path(d));
  const g = new T.ExtrudeGeometry(s, { depth: kalin - 2 * pah, bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah * 0.8, bevelOffset: -pah * 0.8, bevelSegments: kat, curveSegments: 24 });
  g.translate(0, 0, z - kalin / 2 + pah); return toCreasedNormals(g, 0.34);
}
export const birlestir = (gs) => mergeGeometries(gs.map((g) => { const k = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(k.attributes)) if (!['position', 'normal', 'uv'].includes(a)) k.deleteAttribute(a); return k; }));
export const silindir = (r, h, z = 0, n = 40, pah = 0.02) => { const p = Math.min(pah, h / 3, r / 3); return torna([[0, -h / 2], [r - p, -h / 2], [r, -h / 2 + p], [r, h / 2 - p], [r - p, h / 2], [0, h / 2]], n).rotateX(Math.PI / 2).translate(0, 0, z); };
export function torna(pts, n = 48) { return toCreasedNormals(new T.LatheGeometry(pts.map(([x, y]) => v(x, y)), n).toNonIndexed(), 0.5); }

// Evolvente yakın diş: ekseni 0 açısında bir diş
export function disProfil(N, r, m, uc = 0.95, dip = 1.15) {
  const a = TAU / N, p = []; 
  for (let i = 0; i < N; i++) for (const [rr, k] of [[r - dip * m, -0.3], [r - 0.35 * m, -0.262], [r + 0.35 * m, -0.19], [r + uc * m, -0.1], [r + uc * m, 0.1], [r + 0.35 * m, 0.19], [r - 0.35 * m, 0.262], [r - dip * m, 0.3]]) p.push(kutup(rr, (i + k) * a));
  return p;
}
// Graham kaçış çarkı: ince, eğik dişler (saat yönüne bakar)
export function kacisProfil(N, r) { const a = TAU / N, p = []; for (let i = 0; i < N; i++) for (const [rr, k] of [[r, 0.04], [r, -0.04], [r * 0.93, 0.12], [r * 0.85, 0.3], [r * 0.85, 0.72], [r * 0.9, 0.3 * 0 + 0.86 - 0]]) p.push(kutup(rr, (i + (k > 0.5 ? k - 1 + 0.28 * 0 : k)) * a)); return p.sort((x, y) => aci(x) - aci(y)); }
const aci = (p) => (Math.atan2(p.y, p.x) + TAU) % TAU;
// Kollar arası pencereler
export function pencere(r1, r2, n, kol, egri = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a0 = (i / n) * TAU, a1 = ((i + 1) / n) * TAU, p = [], K = 18, e = (r) => egri * ((r - r1) / (r2 - r1)) ** 2;
    const k1 = Math.asin(kol / r1 / 2), k2 = Math.asin(kol * 0.75 / r2 / 2);
    for (let j = 0; j <= K; j++) p.push(kutup(r2, a0 + k2 + e(r2) + ((a1 - a0 - 2 * k2) * j) / K));
    for (let j = K - 1; j > 0; j--) { const r = r1 + ((r2 - r1) * j) / K; p.push(kutup(r, a1 - Math.asin((kol * (1 - 0.25 * j / K)) / r / 2) + e(r))); }
    for (let j = K; j >= 0; j--) p.push(kutup(r1, a0 + k1 + ((a1 - a0 - 2 * k1) * j) / K));
    for (let j = 1; j < K; j++) { const r = r1 + ((r2 - r1) * j) / K; p.push(kutup(r, a0 + Math.asin((kol * (1 - 0.25 * j / K)) / r / 2) + e(r))); }
    return p;
  });
}
// İskelet plakanın dış çizgisi: altta geniş, üstte kemer
const yarim = new T.CurvePath();
yarim.add(new T.CubicBezierCurve(v(2.02, -3.85), v(2.05, -2.6), v(1.98, -1.6), v(1.78, -0.4)));
yarim.add(new T.CubicBezierCurve(v(1.78, -0.4), v(1.6, 0.7), v(1.5, 1.5), v(1.42, 2.6)));
yarim.add(new T.CubicBezierCurve(v(1.42, 2.6), v(1.36, 3.55), v(0.8, 4.16), v(0, 4.2)));
export const sag = yarim.getSpacedPoints(60);
export function cerceve(ic = 0) {
  const s = sag.map((p, i) => { const a = sag[Math.max(0, i - 1)], b = sag[Math.min(60, i + 1)], t = b.clone().sub(a).normalize(); return v(Math.max(0, p.x - t.y * ic), p.y + t.x * ic); });
  if (ic) { s[60] = v(0, 4.2 - ic); s[0].y = -3.85; while (s[0].y < -3.85 + ic && s[1].y < -3.85 + ic) s.shift(); s[0].y = -3.85 + ic; }
  return [...s, ...s.slice(0, -1).reverse().map((p) => v(-p.x, p.y))];
}
export const cubuk = (x0, y0, x1, y1, w) => { const d = v(x1 - x0, y1 - y0).normalize().multiplyScalar(w / 2); return [v(x0 + d.y, y0 - d.x), v(x1 + d.y, y1 - d.x), v(x1 - d.y, y1 + d.x), v(x0 - d.y, y0 + d.x)]; };

// Roma rakamı (I, V, X çizgilerinden), ortası 0, yüksekliği h
const YAZI = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
export function roma(i, h, kalin) {
  const gen = { I: 0.3, V: 0.66, X: 0.66 }, w = YAZI[i].length > 3 ? 0.86 : 1, top = [...YAZI[i]].reduce((t, c) => t + gen[c] * h * w, 0), g = []; let x = -top / 2;
  const ek = (...a) => g.push(katila(cubuk(...a), [], kalin, 0.008, 0, 1)), y = h / 2;
  for (const c of YAZI[i]) { const e = gen[c] * h * w, o = x + e / 2, t = h * 0.15, s = h * 0.055, serif = (ox, oy, u) => ek(ox - u, oy, ox + u, oy, s);
    if (c === 'I') { ek(o, -y, o, y, t); serif(o, y, h * 0.13 * w); serif(o, -y, h * 0.13 * w); }
    if (c === 'V') { ek(o - e * 0.3, y, o, -y, t); ek(o + e * 0.3, y, o, -y, t * 0.45); serif(o - e * 0.3, y, h * 0.12 * w); serif(o + e * 0.3, y, h * 0.1 * w); }
    if (c === 'X') { ek(o - e * 0.3, y, o + e * 0.3, -y, t); ek(o + e * 0.3, y, o - e * 0.3, -y, t * 0.45); for (const [a, b] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) serif(o + a * e * 0.3, b * y, h * 0.1 * w); }
    x += e; }
  return birlestir(g);
}
// Çapa (Graham): göbek, iki kıvrık kol, içe bakan uçlar. Merkezi çapa mili.
export function capaProfil(r) {
  const d = [], ic = [], K = 22, D = Math.PI / 180, ux = r * Math.SQRT1_2, uy = -r * Math.SQRT1_2;
  const orta = (t) => v(ux * 1.06 * Math.sin(t * Math.PI / 2) ** 0.9, 0.05 + (uy - 0.05) * (1 - Math.cos(t * Math.PI / 2)) ** 1.05);
  for (let i = 0; i <= K; i++) { const t = i / K, p = orta(t), q = orta(Math.min(1, t + 0.01)), o = orta(Math.max(0, t - 0.01)), n = v(-(q.y - o.y), q.x - o.x).normalize(), w = 0.15 - 0.07 * t; d.push(v(p.x + n.x * w, p.y + n.y * w)); ic.push(v(p.x - n.x * w, p.y - n.y * w)); }
  const sagYan = [...d, ...ic.reverse().slice(0, -1)], a = d[0], s = [v(0, a.y), ...d.slice(1)], alt = ic.slice(0, -1);
  return { dis: [...s, ...alt, ...alt.slice().reverse().map((p) => v(-p.x, p.y)), ...d.slice(1).reverse().map((p) => v(-p.x, p.y))], uc: [ux, uy], sagYan, D };
}
