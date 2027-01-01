// Parça deposu ve yüzey üretici: aynı şekilli parçalar tek çizim çağrısında toplanır.
import * as T from 'three';
import { TAU, ucus, donus } from './zaman.mjs';
export const rast = (t) => () => { t = (t + 0x6d2b79f5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const V = (a) => new T.Vector3(...a);

// f(s,t) -> [x,y,z] yüzeyinden kalınlığı olan sac parça. dis: 'ust' | 'alt' | nokta -> dışarı yönü
export function yuzey(f, { ns = 8, nt = 8, kalin = 0.035, dis = 'ust', halka = false } = {}) {
  const P = [], N = [], e = 1e-3, yon = typeof dis === 'function' ? dis : () => [0, dis === 'ust' ? 1 : -1, 0];
  for (let i = 0; i <= ns; i++) for (let j = 0; j <= nt; j++) {
    const s = i / ns, t = j / nt, p = V(f(s, t)), a = V(f(Math.min(1, s + e), t)).sub(V(f(Math.max(0, s - e), t))), b = V(f(s, Math.min(1, t + e))).sub(V(f(s, Math.max(0, t - e))));
    let n = a.cross(b); if (n.length() < 1e-9) n = V(yon(p)); n.normalize(); if (n.dot(V(yon(p))) < 0) n.negate(); P.push(p); N.push(n);
  }
  const k = (i, j) => i * (nt + 1) + j, us = (i, j, d) => P[Math.min(ns, Math.max(0, i)) * (nt + 1) + j].distanceTo(P[d]);
  const ds = [], dt = []; // sac kenarına uzaklıklar (perçin ve kenar izi için)
  for (let j = 0; j <= nt; j++) { let u = 0; for (let i = 0; i <= ns; i++) { if (i) u += us(i - 1, j, k(i, j)); ds[k(i, j)] = u; } for (let i = 0; i <= ns; i++) ds[k(i, j)] = [ds[k(i, j)], u - ds[k(i, j)]]; }
  for (let i = 0; i <= ns; i++) { let u = 0; for (let j = 0; j <= nt; j++) { if (j) u += P[k(i, j)].distanceTo(P[k(i, j - 1)]); dt[k(i, j)] = u; } for (let j = 0; j <= nt; j++) dt[k(i, j)] = [dt[k(i, j)], u - dt[k(i, j)]]; }
  const pos = [], nor = [], kn = [], ic = P.map((p, i) => p.clone().addScaledVector(N[i], -kalin));
  const uc = (a, b, c, na, nb, nc, ka, kb, kc) => { const y = b.clone().sub(a).cross(c.clone().sub(a)); if (y.dot(na) + y.dot(nb) + y.dot(nc) < 0) { [b, c, nb, nc, kb, kc] = [c, b, nc, nb, kc, kb]; } for (const p of [a, b, c]) pos.push(p.x, p.y, p.z); for (const n of [na, nb, nc]) nor.push(n.x, n.y, n.z); for (const q of [ka, kb, kc]) kn.push(...q); };
  const K = (i) => [ds[i][0], ds[i][1], dt[i][0], dt[i][1]], dort = (a, b, c, d, n, q) => { uc(a, b, c, n, n, n, q, q, q); uc(a, c, d, n, n, n, q, q, q); }, O = [0, 0, 0, 0];
  for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) { const a = k(i, j), b = k(i + 1, j), c = k(i + 1, j + 1), d = k(i, j + 1); uc(P[a], P[b], P[c], N[a], N[b], N[c], K(a), K(b), K(c)); uc(P[a], P[c], P[d], N[a], N[c], N[d], K(a), K(c), K(d)); if (!kalin) continue; const m = [a, b, c, d].map((q) => N[q].clone().negate()); uc(ic[a], ic[b], ic[c], m[0], m[1], m[2], O, O, O); uc(ic[a], ic[c], ic[d], m[0], m[2], m[3], O, O, O); }
  const duvar = (a, b, g) => { const n = P[a].clone().sub(P[g]); n.addScaledVector(N[a], -n.dot(N[a])).normalize(); dort(P[a], P[b], ic[b], ic[a], n, O); };
  if (kalin > 0) { for (let j = 0; j < nt && !halka; j++) { duvar(k(0, j), k(0, j + 1), k(1, j)); duvar(k(ns, j), k(ns, j + 1), k(ns - 1, j)); } for (let i = 0; i < ns; i++) { duvar(k(i, 0), k(i + 1, 0), k(i, 1)); duvar(k(i, nt), k(i + 1, nt), k(i, nt - 1)); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('kn', new T.Float32BufferAttribute(kn, 4)); return g;
}
// Köşeleri yuvarlatılmış boru
export function boru(nk, r, n = 8, kose = 0.06) {
  const p = nk.map(V), c = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const a = p[i].clone().sub(p[i - 1]), b = p[i + 1].clone().sub(p[i]), q = Math.min(kose, a.length() * 0.45, b.length() * 0.45); c.push(p[i].clone().addScaledVector(a.normalize(), -q), p[i].clone().addScaledVector(b.normalize(), q)); } c.push(p[p.length - 1]);
  const e = new T.CatmullRomCurve3(c, false, 'centripetal', 0.5); return new T.TubeGeometry(e, Math.max(2, Math.min(90, Math.round(e.getLength() / 0.07) + c.length * 2)), r, n, false).toNonIndexed();
}
export const cubuk = (a, b, r, n = 8) => { const A = V(a), B = V(b), L = A.distanceTo(B), g = new T.CylinderGeometry(r, r, L, n).toNonIndexed(); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V([0, 1, 0]), B.clone().sub(A).normalize())); return g.translate(...A.add(B).multiplyScalar(0.5).toArray()); };

export class Depo {
  constructor() { this.P = []; this.r = rast(11); }
  // geo: dünya yerinde çizilmiş (yer verilmezse ortası bulunur) ya da yer/don/olcek ile yerleştirilen ortak şekil
  ekle(ad, B, geo, mal, o = {}) {
    let yer = o.yer, g = geo; if (!yer) { geo.computeBoundingBox(); const c = geo.boundingBox.getCenter(new T.Vector3()); geo.translate(-c.x, -c.y, -c.z); yer = c.toArray(); }
    const r = this.r, q = new T.Quaternion().setFromEuler(new T.Euler(...(o.don || [0, 0, 0]), 'ZYX'));
    const p = { ad, B, D: o.D || 1.1, yer: V(yer), q, olcek: V(o.olcek || [1, 1, 1]), nereden: V(o.nereden || [yer[0] * 2, 5, 0]), takla: V(o.takla || [(r() - 0.5) * 2, (r() - 0.5) * 2, (r() - 0.5) * 2]), mil: o.mil || 0, teker: o.teker, ton: r(), isi: o.isi ?? 1, gs: [[g, mal], ...(o.ek || [])] }; this.P.push(p); return p;
  }
  kur(M, kok, golge) {
    const A = new Map(); for (const p of this.P) for (const [g, m] of p.gs) { const k = g.uuid + m; if (!A.has(k)) A.set(k, { g, m, l: [] }); A.get(k).l.push(p); }
    this.K = [...A.values()].map(({ g, m, l }) => { const gg = g.index ? g.toNonIndexed() : g.clone(); if (!gg.attributes.kn) gg.setAttribute('kn', new T.Float32BufferAttribute(new Float32Array(gg.attributes.position.count * 4).fill(9), 4)); const ek = new T.InstancedBufferAttribute(new Float32Array(l.length * 2), 2); ek.setUsage(T.DynamicDrawUsage); gg.setAttribute('ek', ek); const me = new T.InstancedMesh(gg, M[m], l.length); if (!M[m]) throw new Error('malzeme yok: ' + m); me.instanceMatrix.setUsage(T.DynamicDrawUsage); me.frustumCulled = false; me.castShadow = !M[m].transparent; me.receiveShadow = true; me.customDepthMaterial = golge; l.forEach((p, i) => ek.setY(i, p.ton)); kok.add(me); return { me, ek, l }; });
  }
  guncelle(b, teker) {
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), x = new T.Vector3(), o = new T.Vector3(), a = donus(b), zz = new T.Vector3(0, 0, 1);
    for (const p of this.P) { const u = ucus(p, b); p.u = u; if (!u) { p.m = null; continue; } q.setFromEuler(e.set(p.takla.x * u.don, p.takla.y * u.don, p.takla.z * u.don)).multiply(p.q); if (p.mil) q.multiply(new T.Quaternion().setFromAxisAngle(zz, a * p.mil)); x.copy(p.yer).addScaledVector(p.nereden, u.uzak); p.m = (p.m || new T.Matrix4()).compose(x, q, o.copy(p.olcek).multiplyScalar(Math.max(1e-4, u.boy))); if (p.teker && teker > 0) { const [hx, hy, hz, ya] = p.teker; m.makeTranslation(hx, hy, hz).multiply(new T.Matrix4().makeRotationX(ya * teker)).multiply(new T.Matrix4().makeTranslation(-hx, -hy, -hz)); p.m.premultiply(m); if (teker > 0.98) p.m.makeScale(0, 0, 0); } }
    for (const { me, ek, l } of this.K) { let var_ = 0; l.forEach((p, i) => { me.setMatrixAt(i, p.m || m.makeScale(0, 0, 0)); ek.setX(i, p.u ? p.u.isi * p.isi : 0); if (p.m) var_ = 1; }); me.visible = !!var_; me.instanceMatrix.needsUpdate = true; ek.needsUpdate = true; }
  }
}
export const halkaNokta = (r, a) => [r * Math.cos(a), r * Math.sin(a)], tur = TAU;
