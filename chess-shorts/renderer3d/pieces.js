// ChessLab 3B taş seti: Staunton oranlarında, dönel profillerden (lathe) üretilen özgün taşlar.
// Birim: bir kare = 1. Taşın tabanı y = 0'da durur.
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

// ortak taban: geniş, iki halkalı Staunton tabanı
function base(r) {
  const p = [[0, 0], [r, 0]];
  arc(p, r - 0.035, 0.035, 0.035, -90, 90, 6); // alt halka
  p.push([r - 0.05, 0.075]);
  arc(p, r - 0.07, 0.1, 0.028, -90, 90, 6); // ikinci halka
  p.push([r - 0.1, 0.13]);
  return p;
}

function lathe(points) {
  const v = points.map(([x, y]) => new THREE.Vector2(Math.max(0.0001, x), y));
  return new THREE.LatheGeometry(v, SEG);
}

function pawn() {
  const p = base(0.3);
  p.push([0.2, 0.15], [0.15, 0.22], [0.12, 0.32], [0.105, 0.42]);
  arc(p, 0.105, 0.46, 0.04, -90, 0, 3); // yaka altı
  p.push([0.19, 0.47]);
  arc(p, 0.19, 0.495, 0.025, -90, 90, 5); // yaka
  p.push([0.1, 0.52], [0.09, 0.545]);
  arc(p, 0, 0.66, 0.135, -60, 90, 14); // baş
  return lathe(p);
}

function rook() {
  const p = base(0.33);
  p.push([0.24, 0.16], [0.21, 0.24], [0.195, 0.45], [0.2, 0.62], [0.23, 0.68]);
  arc(p, 0.235, 0.7, 0.02, -90, 90, 4);
  p.push([0.2, 0.72], [0.24, 0.78], [0.255, 0.86], [0.255, 0.9], [0.17, 0.9], [0.17, 0.84], [0, 0.84]);
  const body = lathe(p);
  // mazgallar: kulenin ağzında altı diş
  const parts = [body];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 + 0.16;
    const a1 = a0 + (Math.PI * 2) / n - 0.32;
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.255, a0, a1, false);
    s.absarc(0, 0, 0.17, a1, a0, true);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2, curveSegments: 10 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0.885, 0);
    parts.push(g.toNonIndexed());
  }
  return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
}

function bishop() {
  const p = base(0.31);
  p.push([0.21, 0.16], [0.15, 0.24], [0.115, 0.42], [0.1, 0.6]);
  p.push([0.18, 0.62]);
  arc(p, 0.18, 0.645, 0.025, -90, 90, 5);
  p.push([0.1, 0.67], [0.15, 0.69]);
  arc(p, 0.15, 0.705, 0.015, -90, 90, 3);
  p.push([0.09, 0.725], [0.115, 0.76], [0.15, 0.83], [0.155, 0.9], [0.14, 0.97], [0.1, 1.03], [0.05, 1.07], [0.025, 1.085]);
  arc(p, 0, 1.12, 0.045, -55, 90, 8); // tepe topu
  return lathe(p);
}

function queen() {
  const p = base(0.35);
  p.push([0.24, 0.16], [0.17, 0.26], [0.125, 0.48], [0.11, 0.72]);
  p.push([0.19, 0.75]);
  arc(p, 0.19, 0.775, 0.025, -90, 90, 5);
  p.push([0.11, 0.8], [0.16, 0.82]);
  arc(p, 0.16, 0.835, 0.015, -90, 90, 3);
  p.push([0.1, 0.86], [0.13, 0.95], [0.2, 1.08], [0.23, 1.14], [0.2, 1.15], [0.15, 1.13], [0.1, 1.15]);
  arc(p, 0, 1.15, 0.1, 0, 90, 8); // taç kubbesi
  const body = lathe(p);
  const parts = [body.toNonIndexed()];
  // taç: kenarda dokuz küçük boncuk, tepede top
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const s = new THREE.SphereGeometry(0.032, 16, 12);
    s.translate(Math.cos(a) * 0.215, 1.165, Math.sin(a) * 0.215);
    parts.push(s.toNonIndexed());
  }
  const top = new THREE.SphereGeometry(0.055, 24, 16);
  top.translate(0, 1.3, 0);
  parts.push(top.toNonIndexed());
  return mergeGeometries(parts);
}

function king() {
  const p = base(0.36);
  p.push([0.25, 0.16], [0.18, 0.26], [0.13, 0.5], [0.115, 0.8]);
  p.push([0.2, 0.83]);
  arc(p, 0.2, 0.855, 0.025, -90, 90, 5);
  p.push([0.115, 0.88], [0.17, 0.9]);
  arc(p, 0.17, 0.915, 0.015, -90, 90, 3);
  p.push([0.105, 0.94], [0.13, 1.02], [0.19, 1.14], [0.2, 1.2], [0.15, 1.22]);
  arc(p, 0, 1.2, 0.12, 20, 90, 8);
  p.push([0.04, 1.33], [0, 1.33]);
  const body = lathe(p);
  // haç
  const v = new THREE.BoxGeometry(0.055, 0.22, 0.055);
  v.translate(0, 1.43, 0);
  const h = new THREE.BoxGeometry(0.17, 0.055, 0.055);
  h.translate(0, 1.45, 0);
  return mergeGeometries([body.toNonIndexed(), v.toNonIndexed(), h.toNonIndexed()]);
}

function knight() {
  const b = base(0.33);
  b.push([0.24, 0.16], [0.2, 0.19], [0, 0.19]);
  const parts = [lathe(b).toNonIndexed()];
  // at başı: yontulmuş hacimlerden (boyun, göğüs, kafa, burun, kulaklar); yüz -x yönüne bakar
  const add = (g, [x, y, z], [sx, sy, sz] = [1, 1, 1], rz = 0, rx = 0) => {
    g.scale(sx, sy, sz);
    g.rotateX(rx);
    g.rotateZ(rz);
    g.translate(x, y, z);
    parts.push(g.toNonIndexed());
  };
  add(new THREE.CylinderGeometry(0.12, 0.2, 0.62, 40, 6), [0.05, 0.47, 0], [1, 1, 0.78], 0.22); // boyun
  add(new THREE.SphereGeometry(0.17, 40, 28), [-0.02, 0.37, 0], [0.92, 1.12, 0.74]); // göğüs
  add(new THREE.SphereGeometry(0.14, 40, 28), [0.0, 0.86, 0], [1.05, 1, 0.82]); // ense
  add(new THREE.SphereGeometry(0.15, 44, 30), [-0.14, 0.8, 0], [1.55, 0.82, 0.74], 0.62); // kafa
  add(new THREE.SphereGeometry(0.1, 36, 24), [-0.29, 0.655, 0], [1.25, 0.95, 0.78], 0.5); // burun
  add(new THREE.SphereGeometry(0.075, 28, 20), [-0.17, 0.635, 0], [1.6, 0.7, 0.8], 0.15); // çene
  for (const z of [0.055, -0.055]) {
    add(new THREE.ConeGeometry(0.042, 0.11, 20), [0.03, 1.0, z], [1, 1, 0.75], 0.35, z > 0 ? 0.14 : -0.14); // kulaklar
  }
  for (const z of [0.1, -0.1]) {
    const nn = new THREE.SphereGeometry(0.024, 12, 8);
    add(nn, [-0.36, 0.67, z * 0.75], [1, 0.7, 0.6]); // burun delikleri
  }
  // yele: başın arkasında ince bir sırt
  const m = new THREE.Shape();
  const mp = [[0.235, 0.3], [0.245, 0.5], [0.2, 0.7], [0.14, 0.86], [0.08, 0.97], [0.04, 1.0], [0.03, 0.94], [0.1, 0.84], [0.15, 0.7], [0.18, 0.52], [0.18, 0.32]];
  m.moveTo(mp[0][0], mp[0][1]);
  m.splineThru(mp.slice(1).map(([x, y]) => new THREE.Vector2(x, y)));
  m.closePath();
  const mane = new THREE.ExtrudeGeometry(m, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 3, curveSegments: 24 });
  mane.translate(-0.01, 0.0, -0.015);
  parts.push(mane.toNonIndexed());
  // gözler
  for (const z of [0.13, -0.13]) {
    const e = new THREE.SphereGeometry(0.025, 12, 8);
    e.scale(1, 0.8, 0.5);
    e.translate(-0.15, 0.85, z * 0.84);
    parts.push(e.toNonIndexed());
  }
  return mergeGeometries(parts);
}

// --- "modern" set: yalın, geometrik silüetler (klasik setten açıkça ayrışır) ---------------------------------
function mBase(r) {
  return [[0, 0], [r, 0], [r, 0.05], [r - 0.02, 0.07], [r - 0.06, 0.08]];
}
function mPawn() {
  const p = mBase(0.27);
  p.push([0.15, 0.1], [0.1, 0.4], [0.16, 0.42], [0.16, 0.45], [0.085, 0.47]);
  arc(p, 0, 0.59, 0.125, -45, 90, 12);
  return lathe(p);
}
function mRook() {
  const p = mBase(0.31);
  p.push([0.21, 0.1], [0.2, 0.66], [0.17, 0.68], [0.17, 0.71], [0.23, 0.73], [0.23, 0.88], [0.15, 0.88], [0.15, 0.82], [0, 0.82]);
  return lathe(p);
}
function mBishop() {
  const p = mBase(0.29);
  p.push([0.17, 0.1], [0.1, 0.62], [0.17, 0.64], [0.17, 0.67], [0.09, 0.69], [0.13, 0.78], [0.135, 0.9], [0.1, 1.0], [0.05, 1.05]);
  arc(p, 0, 1.09, 0.045, -60, 90, 8);
  const body = lathe(p).toNonIndexed();
  // eğik kesik: başın önünde ince bir disk (piskopos şapkasının yarığı)
  const cut = new THREE.CylinderGeometry(0.15, 0.15, 0.018, 40);
  cut.rotateZ(0.75);
  cut.translate(-0.02, 0.9, 0);
  return mergeGeometries([body, cut.toNonIndexed()]);
}
function mQueen() {
  const p = mBase(0.33);
  p.push([0.19, 0.1], [0.11, 0.74], [0.19, 0.76], [0.19, 0.8], [0.1, 0.82], [0.12, 0.92], [0.22, 1.12], [0.22, 1.15], [0.16, 1.15], [0.12, 1.12]);
  arc(p, 0, 1.12, 0.12, 0, 90, 8);
  const body = lathe(p).toNonIndexed();
  const top = new THREE.SphereGeometry(0.06, 24, 16);
  top.translate(0, 1.3, 0);
  return mergeGeometries([body, top.toNonIndexed()]);
}
function mKing() {
  const p = mBase(0.34);
  p.push([0.2, 0.1], [0.12, 0.84], [0.2, 0.86], [0.2, 0.9], [0.11, 0.92], [0.12, 1.02], [0.19, 1.2], [0.19, 1.24], [0, 1.24]);
  const body = lathe(p).toNonIndexed();
  const v = new THREE.BoxGeometry(0.07, 0.26, 0.07);
  v.translate(0, 1.37, 0);
  const h = new THREE.BoxGeometry(0.2, 0.07, 0.07);
  h.translate(0, 1.4, 0);
  return mergeGeometries([body, v.toNonIndexed(), h.toNonIndexed()]);
}
function mKnight() {
  const b = mBase(0.31);
  b.push([0.2, 0.1], [0, 0.1]);
  // köşeli, stilize at başı: düz yüzeyler ve pahlı kenarlar
  const pts = [[0.2, 0.08], [0.22, 0.5], [0.15, 0.82], [0.06, 1.02], [0.02, 1.12], [-0.04, 1.0], [-0.3, 0.82], [-0.34, 0.68], [-0.22, 0.64], [-0.08, 0.6], [-0.18, 0.3], [-0.2, 0.08]];
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  pts.slice(1).forEach(([x, y]) => s.lineTo(x, y));
  s.closePath();
  const head = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 1, curveSegments: 4 });
  head.translate(0, 0, -0.1);
  return mergeGeometries([lathe(b).toNonIndexed(), head.toNonIndexed()]);
}

export const PIECE_SHAPES = ['klasik', 'modern'];

export function buildPieceGeometries(shape = 'klasik') {
  const strip = (g) => (g.index ? g.toNonIndexed() : g);
  if (shape === 'modern') {
    return { p: strip(mPawn()), r: strip(mRook()), n: mKnight(), b: strip(mBishop()), q: strip(mQueen()), k: strip(mKing()) };
  }
  return {
    p: strip(pawn()),
    r: strip(rook()),
    n: knight(),
    b: strip(bishop()),
    q: strip(queen()),
    k: strip(king()),
  };
}
