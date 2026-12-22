// Kırlangıç: altın heykelcik gibi bir kuş. Gövde, orak kanatlar, çatal kuyruk. Kanat çırpma CPU'da, her alt karede yeniden kurulur.
import * as THREE from 'three';
import { clamp, lerp } from './util.mjs';
// kanat planı: s=0 omuz, s=1 uç → [açıklık x, ön kenar z, arka kenar z]; baş -z yönünde
const WING = [[0.00, -0.30, 0.16], [0.10, -0.38, 0.17], [0.22, -0.45, 0.13], [0.36, -0.46, 0.05], [0.52, -0.38, 0.02], [0.68, -0.20, 0.10], [0.82, 0.06, 0.26], [0.93, 0.34, 0.44], [1.00, 0.60, 0.605]];
const wing = (s) => { const x = clamp(s) * (WING.length - 1), i = Math.min(WING.length - 2, Math.floor(x)), f = x - i, a = WING[i], b = WING[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
const NS = 26, NC = 7, NB = 22, NR = 16, NT = 20;
export class Bird {
  constructor() {
    const idx = []; this.n = 0; const grid = (nu, nv, close) => { const o = this.n; this.n += nu * nv; for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) { const a = o + i * nv + j; idx.push(a, a + nv, a + 1, a + nv, a + nv + 1, a + 1); } return o; };
    this.oB = grid(NB, NR + 1); this.oW = [grid(NS, NC), grid(NS, NC)]; this.oT = [grid(NT, 3), grid(NT, 3)]; this.oK = grid(4, 7);
    const g = this.geo = new THREE.BufferGeometry(); this.pos = new Float32Array(this.n * 3); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n * 3), 3)); const m = new Float32Array(this.n * 2).fill(1); g.setAttribute('mix', new THREE.BufferAttribute(m, 2)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3); this.set(0, 0, 0);
  }
  // flap: kanat açısı (radyan), bend: ucun gecikmesi, fork: kuyruk açıklığı 0..1
  set(flap, bend, fork) {
    const p = this.pos, put = (i, x, y, z) => { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; };
    for (let i = 0; i < NB; i++) { const u = i / (NB - 1), z = -0.62 + u * 1.10; const r = 0.150 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u * 0.985 + 0.012), 0.62)), 0.75) * (1 - 0.15 * u) * (u < 0.24 ? 0.80 + 0.2 * Math.abs(u - 0.12) / 0.12 : 1); for (let j = 0; j <= NR; j++) { const a = j / NR * Math.PI * 2; put(this.oB + i * (NR + 1) + j, r * Math.cos(a), r * 0.86 * Math.sin(a) + 0.02 * Math.sin(u * 3), z); } }
    [1, -1].forEach((sd, k) => { let X = 0.07, Y = 0.04, ps = 0; for (let i = 0; i < NS; i++) { const s = i / (NS - 1), [x, a, b] = wing(s), ang = flap * (1 - 0.35 * s) + bend * s * s; X += (x - ps) * 1.42 * Math.cos(ang); Y += (x - ps) * 1.42 * Math.sin(ang); ps = x; for (let j = 0; j < NC; j++) { const f = j / (NC - 1), fe = 0.012 * Math.sin(s * 60) * f * f; put(this.oW[k] + i * NC + j, sd * X, Y + 0.05 * Math.sin(f * Math.PI) * (1 - s), lerp(a, b, f) + fe); } }
      for (let i = 0; i < NT; i++) { const u = i / (NT - 1), z = 0.34 + 1.02 * u, x = sd * (0.028 + fork * (0.42 * u * u * 0.7 + 0.17 * u)), w = 0.075 * Math.pow(1 - u, 0.8) + 0.010 * (1 - u); for (let j = 0; j < 3; j++) put(this.oT[k] + i * 3 + j, x + (j - 1) * w * (0.6 + 0.4 * fork), 0.015 + (j === 1 ? 0.014 * (1 - u) : 0) - 0.05 * u * u, z); } });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const a = j / 6 * Math.PI * 2, r = 0.036 * (1 - i / 3); put(this.oK + i * 7 + j, r * Math.cos(a) * 1.3, r * Math.sin(a) + 0.005, -0.60 - 0.13 * i / 3); }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
}
// kuşbakışı siluet (tahtaya çizilen altın çizgi): baş e6 yönünde, çatal kuyruğun uçları d8 ve f8'de. Merkez = e7.
export function outline(tail = [1, -1]) {
  const half = [[0, 0.92], [0.055, 0.80], [0.125, 0.68], [0.150, 0.50], [0.20, 0.40]]; const lead = [], trail = []; for (let i = 0; i <= 18; i++) { const [x, a, b] = wing(i / 18); lead.push([0.16 + x * 2.05, -a * 1.05 - 0.02]); trail.push([0.16 + x * 2.05, -b * 1.05 - 0.02]); }
  const t = [[0.20, -0.20], [0.17, -0.38], [0.30, -0.62], [0.58, -0.86], [tail[0] - 0.02, tail[1] - 0.10], [0.62, -0.99], [0.30, -0.80], [0, -0.58]];
  const h = [...half, ...lead, ...trail.reverse().slice(1), ...t]; const curve = new THREE.CatmullRomCurve3(h.map(([x, y]) => new THREE.Vector3(x, 0, y)), false, 'centripetal', 0.5), P = curve.getPoints(260).map((v) => [v.x, v.z]); return P; // sağ yarı; sol yarı aynalanır. z: + = beyaza doğru
}
