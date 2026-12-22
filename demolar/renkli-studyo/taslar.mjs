// Tombul oyuncak taşlar: yumuşak torna profilleri. Şah haçıyla, vezir taç toplarıyla ayrılır.
import * as THREE from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const lathe = (pts, seg = 56) => { const c = new THREE.SplineCurve(pts.map(([a, b]) => new THREE.Vector2(a, b))); const p = c.getPoints(pts.length * 7).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)); return new THREE.LatheGeometry(p, seg); };
const ball = (r, x, y, z, k = 1) => { const g = new THREE.SphereGeometry(r, 32, 22); g.scale(1, k, 1); g.translate(x, y, z); return g; };
const join = (L) => mergeGeometries(L.map((g) => { const h = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(h.attributes)) if (!['position', 'normal'].includes(k)) h.deleteAttribute(k); return h; }));
const BASE = (R) => [[0, 0], [R * .9, 0], [R, .035], [R + .012, .10], [R - .01, .165], [R * .84, .205]];
export function geometries(knight) {
  const G = {};
  G.p = join([lathe([...BASE(.34), [.21, .31], [.150, .44], [.135, .54], [.10, .60], [0, .61]]), ball(.215, 0, .72, 0), lathe([[0, .50], [.20, .515], [.222, .545], [.20, .575], [0, .59]])]);
  const r = [lathe([...BASE(.37), [.275, .30], [.235, .48], [.235, .64], [.29, .74], [.305, .80], [.30, .84], [0, .845]])]; for (let i = 0; i < 6; i++) { const b = new RoundedBoxGeometry(.175, .17, .12, 3, .035); b.translate(0, .885, .235); b.rotateY(i * Math.PI / 3); r.push(b); } G.r = join(r);
  const crown = [lathe([...BASE(.39), [.26, .33], [.175, .60], [.160, .84], [.185, .98], [.27, 1.12], [.315, 1.205], [.29, 1.225], [.16, 1.27], [0, 1.30]]), lathe([[0, .86], [.22, .875], [.245, .91], [.22, .945], [0, .96]]), ball(.088, 0, 1.365, 0)]; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; crown.push(ball(.062, Math.cos(a) * .285, 1.245, Math.sin(a) * .285)); } G.q = join(crown);
  const v = new RoundedBoxGeometry(.115, .36, .115, 4, .045), h = new RoundedBoxGeometry(.31, .115, .115, 4, .045); v.translate(0, 1.60, 0); h.translate(0, 1.625, 0);
  G.k = join([lathe([...BASE(.40), [.28, .33], [.195, .62], [.180, .90], [.205, 1.02], [.275, 1.17], [.305, 1.29], [.285, 1.35], [.15, 1.425], [0, 1.44]]), lathe([[0, .92], [.245, .935], [.27, .97], [.245, 1.005], [0, 1.02]]), v, h]);
  const k = knight.clone(); k.scale(1.24, 1.06, 1.42); G.n = k; return G;
}
