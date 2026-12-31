// 2B taş setlerimizin 3B hâli (kanal sahibi, 2026-12-14: "o stilleri 3 boyutlu olarak çevirip monte edebilir miyiz?").
// Kaynak: assets/pieces/<set>/w?.svg (Lichess, açık lisans; assets/pieces/KAYNAK.md). Tarayıcıda çalışır:
//   1. SVG tuvale çizilir, saydam olmayan pikseller taşın silueti olur.
//   2. Gövde: siluetin her satırında eksene en uzak nokta → yarıçap; bu profil döndürülür (piyon, fil, kale, vezir, şah).
//   3. Süs: siluetin gövdenin üstünde kalan kısmı (şahın haçı, vezirin tacı, kalenin dişleri) kontur olarak çıkarılır,
//      kalınlık verilir ve iki dik düzlemde yerleştirilir: önden de yandan da 2B çizimin aynısı görünür.
//   4. At: siluetin tamamı kalınlaştırılır (yan profil), altına yuvarlak taban eklenir.
// Ölçüler pieces.js'teki gerçek boyutlara getirilir (fitReal).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fitReal } from './pieces.js';

const RES = 360; // tarama çözünürlüğü (piksel)
const SEG = 64;

function loadImage(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('SVG yüklenemedi: ' + src));
    img.src = src;
  });
}
async function maskOf(src) {
  const img = await loadImage(src);
  const c = document.createElement('canvas');
  c.width = c.height = RES;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0, RES, RES);
  const d = g.getImageData(0, 0, RES, RES).data;
  const m = new Uint8Array(RES * RES);
  for (let i = 0; i < RES * RES; i++) m[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  return m;
}
const at = (m, x, y) => (x >= 0 && y >= 0 && x < RES && y < RES ? m[y * RES + x] : 0);

// satırdaki dolu parçalar
function segments(m, y) {
  const out = [];
  let s = -1;
  for (let x = 0; x <= RES; x++) {
    const v = x < RES && at(m, x, y);
    if (v && s < 0) s = x;
    if (!v && s >= 0) { if (x - s >= 3) out.push([s, x - 1]); s = -1; } // kenar yumuşatmasından kalan kırıntılar sayılmaz
  }
  return out;
}

// marching squares: maskenin sınır çokgenleri (piksel koordinatı). Kenar orta noktaları ×2 tam sayı anahtardır;
// her nokta tam iki parçaya değer, zincir yön gözetmeden yürünür.
function contours(m) {
  const adj = new Map();
  const key = (p) => p[0] * 8192 + p[1];
  const link = (a, b) => {
    const ka = key(a); const kb = key(b);
    if (!adj.has(ka)) adj.set(ka, []);
    if (!adj.has(kb)) adj.set(kb, []);
    adj.get(ka).push(kb); adj.get(kb).push(ka);
  };
  for (let y = -1; y < RES; y++) {
    for (let x = -1; x < RES; x++) {
      const tl = at(m, x, y); const tr = at(m, x + 1, y); const br = at(m, x + 1, y + 1); const bl = at(m, x, y + 1);
      const c = tl * 8 + tr * 4 + br * 2 + bl;
      if (c === 0 || c === 15) continue;
      const X = 2 * x + 4; const Y = 2 * y + 4;
      const T = [X + 1, Y]; const R = [X + 2, Y + 1]; const B = [X + 1, Y + 2]; const L = [X, Y + 1];
      const segs = { 1: [[L, B]], 2: [[B, R]], 3: [[L, R]], 4: [[T, R]], 5: [[L, T], [B, R]], 6: [[T, B]], 7: [[L, T]],
        8: [[L, T]], 9: [[T, B]], 10: [[T, R], [L, B]], 11: [[T, R]], 12: [[L, R]], 13: [[B, R]], 14: [[L, B]] }[c];
      segs.forEach(([a, b]) => link(a, b));
    }
  }
  const polys = [];
  const seen = new Set();
  for (const k0 of adj.keys()) {
    if (seen.has(k0)) continue;
    const poly = [];
    let prev = -1; let k = k0;
    while (k !== undefined && !seen.has(k)) {
      seen.add(k);
      poly.push([(Math.floor(k / 8192) - 4) / 2, ((k % 8192) - 4) / 2]);
      const nx = adj.get(k).find((q) => q !== prev && !seen.has(q));
      prev = k; k = nx;
    }
    if (poly.length > 8) polys.push(simplify(poly, 0.7));
  }
  return polys;
}
// Ramer–Douglas–Peucker (kapalı çokgen)
function simplify(pts, eps) {
  const rdp = (a, b) => {
    let dmax = 0; let idx = -1;
    const [x1, y1] = pts[a]; const [x2, y2] = pts[b];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((y2 - y1) * pts[i][0] - (x2 - x1) * pts[i][1] + x2 * y1 - y2 * x1) / len;
      if (d > dmax) { dmax = d; idx = i; }
    }
    if (dmax > eps) return [...rdp(a, idx).slice(0, -1), ...rdp(idx, b)];
    return [pts[a], pts[b]];
  };
  const half = Math.floor(pts.length / 2);
  return [...rdp(0, half).slice(0, -1), ...rdp(half, pts.length - 1).slice(0, -1)];
}
function inside(pt, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]; const [xj, yj] = poly[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

// silüetten kalınlaştırılmış şekil; px → birim: (x - cx)·u, (bottom - y)·u
function extrudeMask(m, { cx, bottom, u, depth, minY = -1, maxY = RES }) {
  const crop = new Uint8Array(RES * RES);
  for (let y = 0; y < RES; y++) if (y >= minY && y <= maxY) for (let x = 0; x < RES; x++) crop[y * RES + x] = m[y * RES + x];
  const polys = contours(crop);
  // iç içelik sayısı: çiftse dış çizgi, tekse delik
  const depthOf = (p) => polys.filter((q) => q !== p && inside(p[0], q)).length;
  const outers = polys.filter((p) => depthOf(p) % 2 === 0);
  const holes = polys.filter((p) => depthOf(p) % 2 === 1);
  const toV = ([x, y]) => new THREE.Vector2((x - cx) * u, (bottom - y) * u);
  const shapes = outers.map((p) => {
    const s = new THREE.Shape(p.map(toV));
    holes.filter((h) => inside(h[0], p)).forEach((h) => s.holes.push(new THREE.Path(h.map(toV))));
    return s;
  });
  if (!shapes.length) return null;
  const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: depth * 0.25, bevelSize: u * 2.2, bevelSegments: 2, curveSegments: 1 });
  g.translate(0, 0, -depth / 2);
  return g.index ? g.toNonIndexed() : g;
}

function baseDisk(r) {
  const p = [[0, 0], [r, 0], [r, 0.05], [r * 0.92, 0.09], [r * 0.8, 0.11], [0, 0.11]];
  return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(Math.max(1e-4, x), y)), SEG).toNonIndexed();
}

async function pieceFrom(set, type) {
  const m = await maskOf(`../assets/pieces/${set}/w${type.toUpperCase()}.svg`);
  // dolu satırlar
  let top = RES; let bottom = -1;
  for (let y = 0; y < RES; y++) if (segments(m, y).length) { top = Math.min(top, y); bottom = Math.max(bottom, y); }
  // eksen: siluetin yatay ortası (filin kurdele tabanı gibi ortası boş tabanlar da olur)
  let minX = RES; let maxX = 0;
  for (let y = top; y <= bottom; y++) segments(m, y).forEach(([a, b]) => { minX = Math.min(minX, a); maxX = Math.max(maxX, b); });
  const cx = type === 'n' ? (minX + maxX) / 2 : (minX + maxX) / 2;
  const baseSeg = [minX, maxX];
  const u = 1 / (bottom - top); // yükseklik 1 birim; gerçek ölçü sonra verilir
  if (type === 'n') {
    const head = extrudeMask(m, { cx, bottom, u, depth: 0.3 });
    const r = Math.min(((baseSeg[1] - baseSeg[0]) / 2) * u, 0.4);
    return mergeGeometries([baseDisk(r), head]);
  }
  // gövde: alttan yukarı. Satır "dolu" sayılır: eksen satırın içinde ve satırın en az %72'si dolu (filin yarığı,
  // kalenin dişleri gövdeye dahil). Vezirin tacı ve şahın haçı süstür: düz siluet, kalınlık verilip dik düzlemlerde.
  const prof = [];
  let solidTop = bottom;
  let widest = 0;
  let crenelFrom = null;
  const H = bottom - top;
  for (let y = bottom; y >= top; y--) {
    const segs = segments(m, y);
    if (!segs.length) break;
    const a0 = segs[0][0];
    const b0 = segs[segs.length - 1][1];
    const fill = segs.reduce((acc, [p, q]) => acc + q - p + 1, 0) / (b0 - a0 + 1);
    const hasAxis = a0 <= cx && b0 >= cx;
    const need = type === 'r' ? 0.4 : 0.72;
    // ortası boş ya da kıvrımlı taban (filin kurdelesi): dolu ilk satırdan başla
    if ((!hasAxis || fill < need) && !prof.length && bottom - y < H * 0.25) continue;
    const r = Math.max(cx - a0, b0 - cx);
    if (!hasAxis || fill < need) break;
    // şahın haçı: üst yarıda gövde birden incelirse haç başlar
    if (type === 'k' && bottom - y > H * 0.55 && r < widest * 0.42) break;
    if (type === 'r' && segs.length > 1 && bottom - y > H * 0.6 && crenelFrom === null) crenelFrom = (bottom - y) * u;
    widest = Math.max(widest, r);
    if (!prof.length && y < bottom) prof.push([r * u, 0]);
    solidTop = y;
    if ((bottom - y) % 2 === 0) prof.push([r * u, (bottom - y) * u]);
  }
  if (!prof.length) throw new Error(`${set} ${type}: gövde silueti bulunamadı`);
  const last = prof[prof.length - 1];
  prof.push([last[0] * (type === 'r' ? 0.75 : 0.5), last[1]], [0, last[1]]);
  const pts = [[0, 0], ...prof].map(([x, y]) => new THREE.Vector2(Math.max(1e-4, x), y));
  let body = new THREE.LatheGeometry(pts, SEG).toNonIndexed();
  const parts = [];
  if (type === 'r' && crenelFrom !== null) {
    // kalenin dişleri: üst bantta dört boşluk oyulur, içine biraz alçak bir çekirdek konur
    const yTop = last[1];
    const rIn = last[0] * 0.72;
    body = cutTriangles(body, (x, y, z) => y > crenelFrom + 0.004 && Math.abs(((Math.atan2(z, x) + Math.PI * 2) % (Math.PI / 2)) - Math.PI / 4) < 0.24);
    parts.push(new THREE.LatheGeometry([[0, 0], [rIn, 0], [rIn, crenelFrom + 0.01], [0, crenelFrom + 0.01]].map(([x, y]) => new THREE.Vector2(Math.max(1e-4, x), y)), SEG).toNonIndexed());
    parts.push(new THREE.LatheGeometry([[0, crenelFrom - 0.01], [last[0] * 0.98, crenelFrom - 0.01], [last[0] * 0.98, yTop - 0.002], [rIn, yTop - 0.002]].map(([x, y]) => new THREE.Vector2(Math.max(1e-4, x), y)), SEG, Math.PI / 4 - 0.24, 0.48).toNonIndexed());
  }
  parts.unshift(body);
  // süs: gövdenin üstündeki kısım dik düzlemlerde (vezirin tacı üç düzlem, haç iki düzlem)
  if (bottom - solidTop < H - 3) {
    const orn = extrudeMask(m, { cx, bottom, u, depth: type === 'k' ? 0.07 : 0.06, maxY: solidTop + 2 });
    if (orn) {
      const n = type === 'q' ? 3 : 2;
      for (let i = 0; i < n; i++) { const c = orn.clone(); c.rotateY((i * Math.PI) / n); parts.push(c); }
    }
  }
  return mergeGeometries(parts);
}

// üçgen ayıklama (merkezi test'i geçen üçgenler atılır)
function cutTriangles(g, test) {
  const pos = g.attributes.position;
  const keep = [];
  for (let i = 0; i < pos.count; i += 3) {
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
    if (!test(cx, cy, cz)) keep.push(i);
  }
  const out = new THREE.BufferGeometry();
  Object.keys(g.attributes).forEach((n) => {
    const a = g.attributes[n];
    const arr = new Float32Array(keep.length * 3 * a.itemSize);
    keep.forEach((i, k) => { for (let v = 0; v < 3; v++) for (let c = 0; c < a.itemSize; c++) arr[(k * 3 + v) * a.itemSize + c] = a.array[(i + v) * a.itemSize + c]; });
    out.setAttribute(n, new THREE.BufferAttribute(arr, a.itemSize));
  });
  return out;
}

export const SVG_SETS = ['cburnett', 'merida', 'mpchess'];
export async function buildSvgPieceGeometries(set) {
  const out = {};
  for (const t of ['p', 'n', 'b', 'r', 'q', 'k']) out[t] = fitReal(await pieceFrom(set, t), t, { maxHalfWidth: t === 'n' ? 0.42 : 0.4 });
  return out;
}
