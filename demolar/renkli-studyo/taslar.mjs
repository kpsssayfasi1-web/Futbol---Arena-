// Tombul oyuncak taşlar, tek renk: vurgu (yaka, taç topları, haç, yele) gövdeyle aynı renktedir, yalnızca atın gözü ayrıdır. Renkler köşe rengiyle taşınır, malzeme tektir.
import * as THREE from 'three'; import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'; import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const lathe = (pts, seg = 56) => { const c = new THREE.SplineCurve(pts.map(([a, b]) => new THREE.Vector2(a, b))); const p = c.getPoints(pts.length * 7).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)); return new THREE.LatheGeometry(p, seg); };
const ball = (r, x, y, z, k = 1) => { const g = new THREE.SphereGeometry(r, 32, 22); g.scale(1, k, 1); g.translate(x, y, z); return g; };
const BODY = 0, ACC = 1, EYE = 2;
const paint = (g, c) => { const h = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(h.attributes)) if (!['position', 'normal'].includes(k)) h.deleteAttribute(k); const n = h.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); h.setAttribute('color', new THREE.BufferAttribute(a, 3)); return h; };
const BASE = (R) => [[0, 0], [R * .9, 0], [R, .035], [R + .012, .10], [R - .01, .165], [R * .84, .205]];
const collar = (r, y, h = .085) => lathe([[0, y - h * .5], [r * .88, y - h * .42], [r, y], [r * .88, y + h * .42], [0, y + h * .5]]);
function knight() { // yandan çizilmiş at başı, kenarları iyice yuvarlatılmış
  const P = [[.21, .24], [.235, .40], [.15, .55], [.13, .63], [.25, .615], [.37, .575], [.47, .62], [.50, .72], [.45, .82], [.33, .90], [.20, 1.02], [.13, 1.10], [.09, 1.23], [.015, 1.25], [-.045, 1.13], [-.17, 1.06], [-.27, .90], [-.30, .68], [-.29, .46], [-.27, .24]];
  const s = new THREE.Shape(new THREE.SplineCurve(P.map((p) => new THREE.Vector2(...p))).getPoints(130)), g = new THREE.ExtrudeGeometry(s, { depth: .10, bevelEnabled: true, bevelSize: .085, bevelOffset: -.085, bevelThickness: .115, bevelSegments: 9, curveSegments: 8 }); g.translate(0, 0, -.05); g.deleteAttribute('uv');
  const mane = [[.0, 1.215, .075], [-.115, 1.13, .085], [-.215, 1.02, .092], [-.285, .88, .095], [-.315, .72, .092], [-.315, .56, .085]].map(([x, y, r]) => ball(r, x, y, 0));
  return [[lathe([...BASE(.38), [.30, .25], [0, .27]]), BODY], [toCreasedNormals(g, .7), BODY], ...mane.map((m) => [m, ACC]), ...[-1, 1].flatMap((k) => [[ball(.052, .185, .865, k * .150), EYE], [ball(.026, .435, .735, k * .145), EYE]])];
}
function parts() {
  const r = [[lathe([...BASE(.37), [.275, .30], [.235, .48], [.235, .64], [.29, .74], [.305, .80], [.30, .84], [0, .845]]), BODY], [collar(.268, .665), ACC]]; for (let i = 0; i < 6; i++) { const b = new RoundedBoxGeometry(.175, .17, .12, 3, .035); b.translate(0, .885, .235); b.rotateY(i * Math.PI / 3); r.push([b, BODY]); }
  const q = [[lathe([...BASE(.39), [.26, .33], [.175, .60], [.160, .84], [.185, .98], [.27, 1.12], [.315, 1.205], [.29, 1.225], [.16, 1.27], [0, 1.30]]), BODY], [collar(.245, .91), ACC], [ball(.092, 0, 1.365, 0), ACC]]; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; q.push([ball(.066, Math.cos(a) * .285, 1.25, Math.sin(a) * .285), ACC]); }
  const v = new RoundedBoxGeometry(.125, .37, .125, 4, .05), h = new RoundedBoxGeometry(.33, .125, .125, 4, .05); v.translate(0, 1.60, 0); h.translate(0, 1.63, 0);
  return { p: [[lathe([...BASE(.34), [.21, .31], [.150, .44], [.135, .54], [.10, .60], [0, .61]]), BODY], [ball(.215, 0, .72, 0), BODY], [collar(.222, .545), ACC]], r, q, n: knight(),
    k: [[lathe([...BASE(.40), [.28, .33], [.195, .62], [.180, .90], [.205, 1.02], [.275, 1.17], [.305, 1.29], [.285, 1.35], [.15, 1.425], [0, 1.44]]), BODY], [collar(.272, .97), ACC], [v, ACC], [h, ACC]] };
}
export function geometries(cols) { const c = cols.map((h) => new THREE.Color(h)); return Object.fromEntries(Object.entries(parts()).map(([k, L]) => [k, mergeGeometries(L.map(([g, i]) => paint(g, c[i])))])); }
