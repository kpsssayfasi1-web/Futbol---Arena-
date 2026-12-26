// ChessLab 3B taş setleri. Birim: bir kare = 1, taşın tabanı y = 0'da durur.
// Kural (kanal sahibi, 2026-12-14): her taş türü kuşbakışı ve eğik kamerada bile ilk bakışta tanınır.
//   piyon: en kısa, yuvarlak baş · kale: geniş, düz kule, iri dişler · fil: ince uzun, sivri başlık, eğik yarık
//   at: yandan at başı profili · vezir: dikenli taç · şah: en uzun, büyük haç
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const SEG = 64;

// (yarıçap, yükseklik) noktalarına yay ekler: merkez (cx, cy), yarıçap r, açı a0'dan a1'e (derece)
function arc(pts, cx, cy, r, a0, a1, n = 10) {
  for (let i = 0; i <= n; i++) {
    const a = THREE.MathUtils.degToRad(a0 + ((a1 - a0) * i) / n);
    pts.push([Math.max(0, cx + r * Math.cos(a)), cy + r * Math.sin(a)]);
  }
}

// Staunton tabanı: geniş, iki halkalı
function base(r) {
  const p = [[0, 0], [r, 0]];
  arc(p, r - 0.035, 0.035, 0.035, -90, 90, 6);
  p.push([r - 0.05, 0.075]);
  arc(p, r - 0.07, 0.1, 0.028, -90, 90, 6);
  p.push([r - 0.1, 0.13]);
  return p;
}

const lathe = (points) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(Math.max(0.0001, x), y)), SEG);
const flat = (g) => (g.index ? g.toNonIndexed() : g);
const merge = (parts) => mergeGeometries(parts.map(flat));
function at(g, x, y, z) { g.translate(x, y, z); return g; }

// Üçgen ayıklayarak yarık açar (fil başlığı): test(cx, cy, cz) doğruysa o üçgen atılır, arkası görünür
function cutSlit(geo, test) {
  const g = flat(geo);
  const names = Object.keys(g.attributes);
  const pos = g.attributes.position;
  const keep = [];
  for (let i = 0; i < pos.count; i += 3) {
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
    if (!test(cx, cy, cz)) keep.push(i);
  }
  const out = new THREE.BufferGeometry();
  names.forEach((n) => {
    const a = g.attributes[n];
    const arr = new Float32Array(keep.length * 3 * a.itemSize);
    keep.forEach((i, k) => {
      for (let v = 0; v < 3; v++) for (let c = 0; c < a.itemSize; c++) arr[(k * 3 + v) * a.itemSize + c] = a.array[(i + v) * a.itemSize + c];
    });
    out.setAttribute(n, new THREE.BufferAttribute(arr, a.itemSize));
  });
  return out;
}
// eğik yarık: sol üstten sağ alta, başlığın ön yarısında
const slitTest = (cy0, y0, y1, w = 0.026) => (x, y, z) => y > y0 && y < y1 && z > -0.03 && Math.abs((x + (y - cy0)) * Math.SQRT1_2) < w;

// --- klasik (Staunton) ----------------------------------------------------------------------------------------
function pawn() {
  // gerçek piyon: kısa ama tıknaz değil; ince gövde, yaka ve iri yuvarlak baş
  const p = base(0.27);
  p.push([0.2, 0.15], [0.14, 0.22], [0.105, 0.34], [0.09, 0.46]);
  arc(p, 0.09, 0.485, 0.025, -90, 0, 3);
  p.push([0.175, 0.495]);
  arc(p, 0.175, 0.51, 0.018, -90, 90, 5);
  p.push([0.1, 0.535], [0.085, 0.55]);
  arc(p, 0, 0.67, 0.155, -50, 90, 16);
  return flat(lathe(p));
}

function rook() {
  const p = base(0.32);
  p.push([0.25, 0.15], [0.23, 0.22], [0.21, 0.42], [0.215, 0.56], [0.24, 0.6]);
  arc(p, 0.25, 0.615, 0.018, -90, 90, 4);
  p.push([0.235, 0.635], [0.265, 0.66], [0.275, 0.74], [0.185, 0.74], [0.185, 0.69], [0, 0.69]);
  const parts = [lathe(p)];
  // dört iri diş: kuşbakışı da kale olduğu belli olur
  const n = 4;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 + Math.PI / 4 - 0.5;
    const a1 = a0 + 1.0;
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.275, a0, a1, false);
    s.absarc(0, 0, 0.185, a1, a0, true);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2, curveSegments: 12 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0.74, 0);
    parts.push(g);
  }
  return merge(parts);
}

function bishop() {
  const p = base(0.29);
  p.push([0.2, 0.15], [0.14, 0.22], [0.095, 0.45], [0.075, 0.6]);
  arc(p, 0.075, 0.625, 0.025, -90, 0, 3);
  p.push([0.17, 0.635]);
  arc(p, 0.17, 0.65, 0.016, -90, 90, 5);
  p.push([0.09, 0.67], [0.095, 0.7], [0.125, 0.75], [0.14, 0.82], [0.132, 0.9], [0.106, 0.97], [0.07, 1.03], [0.035, 1.07], [0.02, 1.08]);
  arc(p, 0, 1.115, 0.042, -60, 90, 10);
  // yarığın içi boş görünmesin: başlığın içine küçük bir çekirdek (yarıktan bakınca oyuk gibi görünür)
  const core = [[0, 0.74], [0.085, 0.76], [0.1, 0.82], [0.095, 0.9], [0.075, 0.97], [0.04, 1.02], [0, 1.03]];
  return merge([cutSlit(lathe(p), slitTest(0.9, 0.78, 1.02, 0.03)), lathe(core)]);
}

function queen() {
  const p = base(0.32);
  p.push([0.22, 0.15], [0.16, 0.24], [0.105, 0.5], [0.085, 0.72]);
  arc(p, 0.085, 0.745, 0.025, -90, 0, 3);
  p.push([0.19, 0.755]);
  arc(p, 0.19, 0.77, 0.017, -90, 90, 5);
  p.push([0.1, 0.795], [0.115, 0.85], [0.17, 0.95], [0.205, 1.02], [0.2, 1.04], [0.15, 1.03], [0.12, 1.02]);
  arc(p, 0, 1.0, 0.12, 10, 90, 10);
  const parts = [lathe(p)];
  // dokuz diken ve uçlarında bilye
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const c = new THREE.ConeGeometry(0.03, 0.11, 12);
    c.rotateZ(-0.35);
    c.rotateY(-a);
    parts.push(at(c, Math.cos(a) * 0.19, 1.08, Math.sin(a) * 0.19));
    parts.push(at(new THREE.SphereGeometry(0.03, 12, 8), Math.cos(a) * 0.215, 1.14, Math.sin(a) * 0.215));
  }
  parts.push(at(new THREE.SphereGeometry(0.06, 20, 14), 0, 1.18, 0));
  return merge(parts);
}

// "kalite": 2 haçı: kolları uca doğru açılan, pahlı; yüzü yukarı bakacak kadar arkaya yatık (eğik kamerada haç okunur)
const CROSS_TILT = 0.5; // radyan
function flaredCross() {
  const s = new THREE.Shape();
  const w = 0.026, e = 0.062, L = 0.125; // orta yarı genişlik, uç yarı genişlik, kol uzunluğu
  const pts = [[-e, -L - 0.03], [e, -L - 0.03], [w, -w], [L, -e], [L, e], [w, w], [e, L], [-e, L], [-w, w], [-L, e], [-L, -e], [-w, -w]];
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 3 });
  g.translate(0, L + 0.03, -0.02);
  g.rotateX(-CROSS_TILT);
  return at(g, 0, 1.19, 0);
}
export function finerKing(geos) { return { ...geos, k: king(true) }; }

function king(fine = false) {
  const p = base(0.33);
  p.push([0.23, 0.15], [0.17, 0.24], [0.115, 0.55], [0.095, 0.8]);
  arc(p, 0.095, 0.825, 0.025, -90, 0, 3);
  p.push([0.2, 0.835]);
  arc(p, 0.2, 0.85, 0.017, -90, 90, 5);
  p.push([0.11, 0.875], [0.13, 0.94], [0.19, 1.05], [0.2, 1.09], [0.13, 1.09]);
  arc(p, 0, 1.08, 0.13, 5, 90, 10);
  const parts = [lathe(p)];
  if (fine) return merge([...parts, flaredCross()]);
  // büyük haç: en uzun taş, tepesi herkesten yüksekte
  parts.push(at(new THREE.BoxGeometry(0.075, 0.3, 0.075), 0, 1.33, 0));
  parts.push(at(new THREE.BoxGeometry(0.24, 0.075, 0.075), 0, 1.38, 0));
  return merge(parts);
}

// at başı profili (yüz -x yönüne bakar); x, y: kare birimi
const HORSE = [
  [-0.2, 0.17], [-0.25, 0.31], [-0.21, 0.44], [-0.12, 0.52], [-0.2, 0.56], [-0.32, 0.58], [-0.42, 0.6],
  [-0.47, 0.66], [-0.45, 0.72], [-0.36, 0.76], [-0.22, 0.86], [-0.13, 0.95], [-0.09, 1.04], [-0.05, 1.13],
  [-0.01, 1.04], [0.04, 1.0], [0.14, 0.94], [0.2, 0.82], [0.24, 0.62], [0.25, 0.4], [0.22, 0.17],
];
function horseShape(smooth) {
  const s = new THREE.Shape();
  s.moveTo(HORSE[0][0], HORSE[0][1]);
  if (smooth) s.splineThru(HORSE.slice(1).map(([x, y]) => new THREE.Vector2(x, y)));
  else HORSE.slice(1).forEach(([x, y]) => s.lineTo(x, y));
  s.closePath();
  return s;
}

function knight() {
  const b = base(0.31);
  b.push([0.25, 0.15], [0.25, 0.19], [0, 0.19]);
  const parts = [lathe(b)];
  const head = new THREE.ExtrudeGeometry(horseShape(true), {
    depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 4, curveSegments: 40,
  });
  head.translate(0, 0, -0.05);
  parts.push(head);
  // yele: ensede iri bir sırt
  const m = new THREE.Shape();
  const mp = [[0.27, 0.3], [0.29, 0.55], [0.24, 0.78], [0.16, 0.92], [0.06, 1.0], [0.02, 0.96], [0.12, 0.86], [0.19, 0.72], [0.22, 0.5], [0.21, 0.3]];
  m.moveTo(mp[0][0], mp[0][1]);
  m.splineThru(mp.slice(1).map(([x, y]) => new THREE.Vector2(x, y)));
  m.closePath();
  const mane = new THREE.ExtrudeGeometry(m, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 3, curveSegments: 24 });
  parts.push(at(mane, 0.02, 0, -0.03));
  // yanaklar: başın iki yanında hafif şişkinlik (profil kalın görünmesin diye ince tutuldu)
  // gözler ve burun delikleri: yandan çıkıntı
  for (const z of [0.115, -0.115]) {
    const e = new THREE.SphereGeometry(0.035, 14, 10);
    e.scale(1.2, 0.8, 0.45);
    parts.push(at(e, -0.2, 0.86, z));
    const n = new THREE.SphereGeometry(0.025, 10, 8);
    n.scale(1, 0.8, 0.5);
    parts.push(at(n, -0.42, 0.7, z * 0.75));
  }
  return merge(parts);
}

// --- modern: geometrik, keskin silüetler ------------------------------------------------------------------------
function mBase(r) {
  return [[0, 0], [r, 0], [r, 0.05], [r - 0.02, 0.07], [r - 0.06, 0.08]];
}
function mPawn() {
  const p = mBase(0.26);
  p.push([0.16, 0.1], [0.1, 0.48], [0.17, 0.5], [0.17, 0.53], [0.085, 0.55]);
  arc(p, 0, 0.66, 0.15, -45, 90, 12);
  return flat(lathe(p));
}
function mRook() {
  // kare kule: kuşbakışı kare görünen tek taş
  const p = mBase(0.31);
  p.push([0, 0.08]);
  const parts = [lathe(p)];
  parts.push(at(new THREE.BoxGeometry(0.4, 0.6, 0.4), 0, 0.38, 0));
  parts.push(at(new THREE.BoxGeometry(0.48, 0.06, 0.48), 0, 0.69, 0));
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) parts.push(at(new THREE.BoxGeometry(0.15, 0.13, 0.15), x * 0.165, 0.785, z * 0.165));
  return merge(parts);
}
function mBishop() {
  const p = mBase(0.28);
  p.push([0.16, 0.1], [0.09, 0.56], [0.17, 0.58], [0.17, 0.61], [0.09, 0.63], [0.15, 0.74], [0.14, 0.86], [0.06, 0.98], [0.0, 1.03]);
  const core = [[0, 0.64], [0.1, 0.68], [0.105, 0.78], [0.08, 0.88], [0.03, 0.95], [0, 0.96]];
  return merge([cutSlit(lathe(p), slitTest(0.82, 0.7, 0.95, 0.03)), lathe(core)]);
}
function mQueen() {
  const p = mBase(0.32);
  p.push([0.18, 0.1], [0.11, 0.78], [0.19, 0.8], [0.19, 0.84], [0.1, 0.86], [0.13, 0.95], [0.21, 1.06], [0.0, 1.06]);
  const parts = [lathe(p)];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    parts.push(at(new THREE.SphereGeometry(0.045, 14, 10), Math.cos(a) * 0.19, 1.09, Math.sin(a) * 0.19));
  }
  parts.push(at(new THREE.SphereGeometry(0.075, 20, 14), 0, 1.16, 0));
  return merge(parts);
}
function mKing() {
  const p = mBase(0.33);
  p.push([0.2, 0.1], [0.12, 0.84], [0.2, 0.86], [0.2, 0.9], [0.11, 0.92], [0.13, 1.02], [0.2, 1.12], [0.0, 1.12]);
  const parts = [lathe(p)];
  parts.push(at(new THREE.BoxGeometry(0.08, 0.32, 0.08), 0, 1.3, 0));
  parts.push(at(new THREE.BoxGeometry(0.26, 0.08, 0.08), 0, 1.33, 0));
  return merge(parts);
}
function mKnight() {
  const b = mBase(0.3);
  b.push([0.2, 0.1], [0, 0.1]);
  const head = new THREE.ExtrudeGeometry(horseShape(false), { depth: 0.14, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 1, curveSegments: 4 });
  head.translate(0, -0.04, -0.07);
  return merge([lathe(b), head]);
}

export const PIECE_SHAPES = ['klasik', 'modern'];

// Gerçek boyutlar (kanal sahibi, 2026-12-14: "taş boyutları gerçek hayattaki gibi olsun"). FIDE turnuva takımı
// (El Kitabı C.02): yükseklik şah 9,5 · vezir 8,5 · fil 7 · at 6 · kale 5,5 · piyon 5 cm; taban çapı şahta
// yüksekliğin ~%42'si, piyonda karenin ~yarısı; kare 5,7 cm. Burada kare = 1 birim.
const SQUARE_CM = 5.7;
const REAL_CM = {
  k: { h: 9.5, d: 4.0 },
  q: { h: 8.5, d: 3.7 },
  b: { h: 7.0, d: 3.3 },
  n: { h: 6.0, d: 3.3 },
  r: { h: 5.5, d: 3.3 },
  p: { h: 5.0, d: 2.85 },
};
export const REAL_SIZE = Object.fromEntries(
  Object.entries(REAL_CM).map(([k, v]) => [k, { height: v.h / SQUARE_CM, baseRadius: v.d / 2 / SQUARE_CM }]),
);

// Taşı gerçek yüksekliğe ve taban yarıçapına getirir. Yükseklik farkı yalnızca gövdeye (taban ile boyun arası)
// dağıtılır: taban, yaka, taç, haç ve at başı biçimini korur, cüce ya da sündürülmüş görünmez.
export function measurePiece(geo) {
  geo.computeBoundingBox();
  const pos = geo.attributes.position;
  let r = 0;
  for (let i = 0; i < pos.count; i++) if (pos.getY(i) < 0.02) r = Math.max(r, Math.hypot(pos.getX(i), pos.getZ(i)));
  return { height: geo.boundingBox.max.y, baseRadius: r };
}
const BODY_FROM = 0.14; // tabanın üstü
const BODY_TO = 0.55; // yüksekliğin bu oranına kadar gövde
export function fitReal(geo, type, opts = {}) {
  const now = measurePiece(geo);
  const want = REAL_SIZE[type];
  // 2B setlerde taç ya da at başı tabandan geniş olabilir: taş kareden taşmasın
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const half = Math.max(-bb.min.x, bb.max.x, -bb.min.z, bb.max.z);
  const y0 = BODY_FROM;
  const y1 = now.height * BODY_TO;
  const k = (y1 - y0 + want.height - now.height) / (y1 - y0);
  const sxz = Math.min(want.baseRadius / now.baseRadius, opts.maxHalfWidth ? opts.maxHalfWidth / half : Infinity);
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > y0 && y < y1 && nor) {
      const nx = nor.getX(i) / sxz, ny = nor.getY(i) / k, nz = nor.getZ(i) / sxz;
      const l = Math.hypot(nx, ny, nz) || 1;
      nor.setXYZ(i, nx / l, ny / l, nz / l);
    }
    const ny = y <= y0 ? y : y < y1 ? y0 + (y - y0) * k : y + (want.height - now.height);
    pos.setXYZ(i, pos.getX(i) * sxz, ny, pos.getZ(i) * sxz);
  }
  pos.needsUpdate = true;
  if (nor) nor.needsUpdate = true;
  geo.computeBoundingBox();
  return geo;
}

export function buildPieceGeometries(shape = 'klasik') {
  const g = shape === 'modern'
    ? { p: mPawn(), r: mRook(), n: mKnight(), b: mBishop(), q: mQueen(), k: mKing() }
    : { p: pawn(), r: rook(), n: knight(), b: bishop(), q: queen(), k: king() };
  for (const t of Object.keys(g)) fitReal(g[t], t);
  return g;
}
