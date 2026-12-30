// Taş takımı: tek dil (Staunton), geniş taban, tepeden de tanınan başlar. Birim: bir kare = 1.
// Her taş iki parçadır: gövde (fildişi ya da siyah) ve pirinç ayrıntı. Pirinç yalnız şahın haçında, vezirin topunda ve ince bilezikte.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const SEG = 96;
const duz = (g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; };
const birlestir = (l) => mergeGeometries(l.map(duz));
const koy = (g, x, y, z) => g.translate(x, y, z);
// profil: [yarıçap, yükseklik, keskin?] noktalarından yumuşak eğri; keskin nokta köşe bırakır
function torna(noktalar) {
  const cikti = []; let parca = [noktalar[0]];
  const bitir = () => { if (parca.length < 2) return; const e = new THREE.SplineCurve(parca.map(([x, y]) => new THREE.Vector2(x, y))); const n = parca.length === 2 ? 2 : (parca.length - 1) * 8; cikti.push(e.getPoints(n)); };
  noktalar.slice(1).forEach((p, i) => { parca.push(p); if (p[2] || i === noktalar.length - 2) { bitir(); parca = [p]; } });
  return birlestir(cikti.map((p) => new THREE.LatheGeometry(p.map((v) => new THREE.Vector2(Math.max(1e-4, v.x), v.y)), SEG)));
}
const K = 1;
const taban = (r) => [[0, 0, K], [r - 0.012, 0, K], [r, 0.02], [r, 0.075], [r - 0.02, 0.1, K], [r - 0.045, 0.105, K], [r - 0.05, 0.135], [r - 0.085, 0.175]];
const bilezik = (r, y, k = 0.022) => koy(new THREE.TorusGeometry(r, k, 20, SEG).rotateX(Math.PI / 2), 0, y, 0);
const yaka = (r, y) => [[r * 0.55, y - 0.03, K], [r, y, K], [r, y + 0.028, K], [r * 0.62, y + 0.05, K]];

function piyon() {
  return { govde: birlestir([torna([...taban(0.3), [0.15, 0.27], [0.105, 0.42], [0.1, 0.47, K], ...yaka(0.185, 0.5), [0.1, 0.56, K]]), koy(new THREE.SphereGeometry(0.178, 48, 32), 0, 0.695, 0)]), pirinc: bilezik(0.252, 0.112, 0.016) };
}
function kale() {
  const parca = [torna([...taban(0.345), [0.225, 0.3], [0.205, 0.48], [0.225, 0.62, K], [0.285, 0.655, K], [0.292, 0.69, K], [0.292, 0.8, K], [0.2, 0.8, K], [0.2, 0.72, K], [0, 0.72, K]])];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.24, b = a + Math.PI / 2 - 0.48, s = new THREE.Shape(); s.absarc(0, 0, 0.288, a, b, false); s.absarc(0, 0, 0.2, b, a, true); parca.push(koy(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.006, bevelSegments: 2, curveSegments: 20 }).rotateX(-Math.PI / 2), 0, 0.8, 0)); }
  return { govde: birlestir(parca), pirinc: bilezik(0.297, 0.112, 0.016) };
}
function fil() { // eğik yarık: başlık iki dilim, arada koyu boşluk
  const bas = torna([[0.085, 0.79, K], [0.13, 0.84], [0.168, 0.93], [0.155, 1.03], [0.1, 1.13], [0.035, 1.2, K]]);
  return { govde: birlestir([torna([...taban(0.32), [0.15, 0.32], [0.1, 0.56], [0.095, 0.69, K], ...yaka(0.2, 0.72), [0.085, 0.79, K]]), bas, koy(new THREE.SphereGeometry(0.052, 24, 16), 0, 1.23, 0)]), pirinc: bilezik(0.272, 0.112, 0.016), yarik: true };
}
function vezir() {
  const parca = [torna([...taban(0.355), [0.17, 0.36], [0.115, 0.64], [0.11, 0.84, K], ...yaka(0.225, 0.87), [0.125, 0.93, K], [0.15, 1.02], [0.245, 1.19, K], [0.225, 1.2, K], [0.15, 1.13], [0, 1.15, K]])];
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; parca.push(koy(new THREE.SphereGeometry(0.05, 20, 14), Math.cos(a) * 0.236, 1.215, Math.sin(a) * 0.236)); }
  return { govde: birlestir(parca), pirinc: birlestir([bilezik(0.307, 0.112, 0.016), koy(new THREE.SphereGeometry(0.105, 32, 24), 0, 1.23, 0)]) };
}
function sah() {
  const s = new THREE.Shape(), w = 0.034, e = 0.07, L = 0.145; [[-e, -L], [e, -L], [w, -w], [L, -e], [L, e], [w, w], [e, L], [-e, L], [-w, w], [-L, e], [-L, -e], [-w, -w]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const hac = koy(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 3 }), 0, L, -0.025).rotateX(-0.55);
  return { govde: birlestir([torna([...taban(0.365), [0.18, 0.38], [0.125, 0.68], [0.12, 0.92, K], ...yaka(0.235, 0.95), [0.135, 1.01, K], [0.16, 1.1], [0.225, 1.24, K], [0.215, 1.265, K], [0.12, 1.31], [0, 1.335, K]])]), pirinc: birlestir([bilezik(0.317, 0.112, 0.016), koy(hac, 0, 1.33, 0)]) };
}
async function at() {
  const b = await (await fetch('model/at.bin')).arrayBuffer(), [nv, ni] = new Uint32Array(b, 0, 2), v = new Float32Array(b, 8, nv * 6), g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(v, 6);
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(ib, 3, 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, 8 + nv * 24, ni), 1));
  return { govde: g, pirinc: null };
}
export const takim = async () => ({ p: piyon(), r: kale(), n: await at(), b: fil(), q: vezir(), k: sah() });
