// KAAN'ın bütün parçaları: içten dışa. Her parça hangi vuruşta (B) ve nereden gelir.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { katila, silindir, torna, cember } from '../saat/sekil.mjs';
import { TAU, AN } from './zaman.mjs';
import * as G from './govde.mjs';
import { Depo, yuzey, boru, cubuk, rast } from './depo.mjs';
const kutu = (w, h, d, q = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(q, w / 3, h / 3, d / 3));
const birlestir = (l) => mergeGeometries(l.map((g) => { const k = g.index ? g.toNonIndexed() : g.clone(); for (const a of Object.keys(k.attributes)) if (a !== 'position' && a !== 'normal') k.deleteAttribute(a); return k; }));
const IKI = [-1, 1], don = (i, n, a, b) => a + ((b - a) * i) / Math.max(1, n - 1), { KALP, MOTOR, ZEMIN } = G;

export function ucak() {
  const D = new Depo(), r = rast(3), e = (...a) => D.ekle(...a);
  // --- 0-3 alt kaplama ve omurga
  const altP = (ad, B, x0, x1, z0, z1, f, n) => e(ad, B, yuzey((s, t) => { const z = z0 + 0.012 + (z1 - z0 - 0.024) * t, w = f === G.alt ? G.W2(z) : G.W1(z), a = x0 * w, b = x1 * w, x = a + 0.01 + (b - a - 0.02) * s; return [x, f(x, z), z]; }, { ns: 8, nt: 5, dis: 'alt' }), 'deri', { nereden: [(x0 + x1) * n, -1.5, 0], takla: [0, 0, (x0 + x1) * 0.8], D: 1.6 });
  const zl = Array.from({ length: 11 }, (_, i) => -3.35 + i * 1.08);
  for (let i = 0; i < 10; i++) for (const [j, [a, b]] of [[-1, -0.5], [-0.5, 0], [0, 0.5], [0.5, 1]].entries()) altP('alt kaplama', 0.5 + Math.abs(i - 3) * 0.22 + (j === 1 || j === 2 ? 0 : 0.35), a, b, zl[i], zl[i + 1], G.alt, 9);
  const zo = [-8.68, -7.7, -6.7, -5.6, -4.5, -3.37]; for (let i = 0; i < 5; i++) for (const s of IKI) altP('ön alt kaplama', 2.2 + (4 - i) * 0.16, s < 0 ? -1 : 0, s < 0 ? 0 : 1, zo[i], zo[i + 1], G.altOn, 9);
  const omurga = (x, B, y = 0) => e('omurga kirişi', B, birlestir([0, 1, 2].map((k) => boru(Array.from({ length: 30 }, (_, i) => { const z = -8.3 + (16 * i) / 29; return [x * Math.min(1, G.W1(z) / 1.25), G.altOn(0, z) + 0.12 + k * 0.1 + y, z]; }), k === 1 ? 0.022 : 0.035, 6))), 'al', { nereden: [0, 0.3, x > 0 ? 24 : -24], takla: [0, 0, 0], D: 1.3 });
  omurga(-0.28, 2.5); omurga(0.28, 2.5); omurga(-0.75, 2.9); omurga(0.75, 2.9);

  // --- 3-7 çerçeveler: alt yarım beşikler, sonra boyuna kirişler
  const kanalKesit = (z) => { const t = Math.min(1, Math.max(0, (z + 3.9) / (MOTOR.z + 3.9))); return z > MOTOR.z ? [MOTOR.x, MOTOR.y, 0.67, 0.67] : [1.58 - 0.6 * t * t * (3 - 2 * t), -0.04, 0.4 + 0.24 * t, 0.43 + 0.2 * t]; };
  const cerceve = (z, on) => { // z'deki gövde kesitine oturan yarım çerçeve
    const W = (on ? G.W1(z) : G.W2(z)) * 0.965, f = on ? G.altOn : G.alt, [cx, cy, rx, ry] = kanalKesit(z), n = 72, d = [], ut = (x) => { let y = on ? (Math.abs(x) < 0.42 * G.W1(z) / 1.0 ? f(0, z) * 0.45 : 0.06) : 0.04; const a = Math.abs(x); if (!on && Math.abs(a - cx) < rx) y = Math.min(y, cy - ry * Math.sqrt(1 - ((a - cx) / rx) ** 2)); if (!on && Math.abs(z - KALP[2]) < 1 && a < 0.62) y = Math.min(y, KALP[1] - Math.sqrt(0.62 ** 2 - a * a)); return y; };
    for (let i = 0; i <= n; i++) { const x = -W + (2 * W * i) / n; d.push(new T.Vector2(x, f(x, z) + 0.05)); } for (let i = n; i >= 0; i--) { const x = -W + (2 * W * i) / n; d.push(new T.Vector2(x, Math.max(ut(x), f(x, z) + 0.13))); }
    const del = on ? [] : [-0.06, 0.06].map((x) => x * 0 + Math.sign(x) * 0.21).filter(() => Math.abs(z - KALP[2]) > 1).map((x) => cember(0.1, 20, x, -0.42)); return katila(d, del, 0.07, 0.012, 0, 1);
  };
  const zc = [-8.3, -7.5, -6.7, -5.9, -5.1, -4.3], za = Array.from({ length: 19 }, (_, i) => -3.3 + i * 0.57);
  zc.forEach((z, i) => e('ön çerçeve', 3.2 + i * 0.125, cerceve(z, true), i % 2 ? 'al' : 'ti', { yer: [0, 0, z], nereden: [0, 9, -2], takla: [1.5, 0, 0] }));
  za.forEach((z, i) => e('gövde çerçevesi', 4 + i * 0.125, cerceve(z, false), i % 4 === 1 ? 'ti' : 'al', { yer: [0, 0, z], nereden: [0, 10, 2], takla: [-1.5, 0, 0] }));
  for (const s of IKI) for (const [k, u] of [0.3, 0.55, 0.8, 0.96].entries()) e('boyuna kiriş', 5.6 + k * 0.2, boru(Array.from({ length: 26 }, (_, i) => { const z = -3.3 + (10.3 * i) / 25, x = u * G.W2(z); return [s * x, G.alt(x, z) + 0.1, z]; }), 0.028, 6), 'al', { nereden: [0, 0, 22 * (k % 2 ? 1 : -1)], takla: [0, 0, 0] });
  for (const s of IKI) for (const [k, u] of [0.5, 0.92].entries()) e('ön boyuna kiriş', 6.2 + k * 0.2, boru(Array.from({ length: 20 }, (_, i) => { const z = -8.5 + (5.2 * i) / 19, x = u * G.W1(z); return [s * x, k ? 0.04 + G.yc(z) * 0.3 : G.altOn(x, z) + 0.1, z]; }), 0.028, 6), 'al', { nereden: [0, 0, -18], takla: [0, 0, 0] });

  // --- 7-9 iniş takımı
  const lastik = torna([[0.19, -0.13], [0.3, -0.16], [0.38, -0.14], [0.42, -0.07], [0.425, 0], [0.42, 0.07], [0.38, 0.14], [0.3, 0.16], [0.19, 0.13]], 40).rotateZ(Math.PI / 2), jant = birlestir([torna([[0, -0.07], [0.07, -0.1], [0.1, -0.05], [0.17, -0.04], [0.2, -0.13], [0.21, -0.13], [0.21, 0.13], [0.2, 0.13], [0.17, 0.04], [0.1, 0.05], [0.07, 0.1], [0, 0.07]], 32).rotateZ(Math.PI / 2), ...Array.from({ length: 8 }, (_, i) => silindir(0.022, 0.13, 0, 10).rotateY(Math.PI / 2).translate(0, 0.13 * Math.cos(i * TAU / 8), 0.13 * Math.sin(i * TAU / 8)))]);
  const takim = (x, y, z, L, B, o, tk) => { const h = [x, y, z, tk], yy = ZEMIN + 0.425 * o;
    e('iniş dikmesi', B, birlestir([cubuk([0, 0, 0], [0, -L * 0.6, 0], 0.085, 14), cubuk([0, -L * 0.18, 0], [0, -L * 0.18, 0.45], 0.035), cubuk([0, -L * 0.55, 0.02], [0, -0.02, 0.48], 0.035)]), 'kirmizi', { yer: [x, y, z], nereden: [x * 2, -3, 3], teker: h });
    e('amortisör', B + 0.2, birlestir([cubuk([0, -L * 0.55, 0], [0, yy - y + 0.02, 0], 0.052, 14), cubuk([-0.2, yy - y, 0], [0.2, yy - y, 0], 0.05, 12)]), 'celik', { yer: [x, y, z], nereden: [0, -3, 0], takla: [0, 0, 0], teker: h });
    for (const k of o < 1 ? [-0.19, 0.19] : [0]) { e('jant', B + 0.4, jant, 'celik', { yer: [x + k, yy, z], olcek: [o * (o < 1 ? 0.8 : 1), o, o], nereden: [Math.sign(x || k) * 7, 0, 0], takla: [5, 0, 0], teker: h }); e('lastik', B + 0.55, lastik, 'lastik', { yer: [x + k, yy, z], olcek: [o * (o < 1 ? 0.8 : 1), o, o], nereden: [Math.sign(x || k) * 9, 0, 0], takla: [6, 0, 0], teker: h, isi: 0.5 }); } };
  takim(-1.72, -0.6, 1.5, 1, 7.4, 1, -1.5); takim(1.72, -0.6, 1.5, 1, 7.4, 1, -1.5); takim(0, -0.5, -5.9, 1, 8, 0.72, 1.5);

  // --- 9-13 kalbin kafesi, damarlar, hava kanalları
  const [kx, ky, kz] = KALP, cem = new T.TorusGeometry(0.5, 0.032, 10, 56).toNonIndexed(), cem2 = new T.TorusGeometry(0.43, 0.02, 8, 48).toNonIndexed();
  [[0, 0, 0], [0, Math.PI / 2, 0], [Math.PI / 2, 0, 0]].forEach((d, i) => e('kalp halkası', 9.4 + i * 0.35, cem, 'celik', { yer: KALP, don: d, nereden: [[0, 4, 0], [5, 2, 0], [-5, 2, 0]][i], takla: [4, 3, 0] }));
  [[0.8, 0.8, 0], [-0.8, 0.8, 0]].forEach((d, i) => e('iç halka', 10.45 + i * 0.2, cem2, 'bakir', { yer: KALP, don: d, nereden: [0, 4, 0], takla: [3, 3, 3] }));
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8; e('kalp yatağı', 10.9 + i * 0.0625, birlestir([kutu(0.16, 0.1, 0.12), cubuk([0.06, 0, 0], [0.26, -0.1, 0], 0.025)]), i % 2 ? 'ti' : 'al', { yer: [kx + 0.58 * Math.cos(a), ky - 0.06, kz + 0.58 * Math.sin(a)], don: [0, -a, 0], nereden: [3 * Math.cos(a), 1.5, 3 * Math.sin(a)], D: 0.8 }); }
  const damar = (nk, B, n) => { e('damar', B, boru(nk, 0.045, 10, 0.18), 'damar', { nereden: n, takla: [0, 0, 0], isi: 0 }); };
  for (const s of IKI) { damar([[s * 0.3, ky, kz + 0.45], [s * 0.3, ky + 0.1, 0.4], [s * 0.34, 0.42, 1.6], [s * 0.34, 0.45, 6.6], [s * 0.6, 0.3, 7]], 11.5, [0, 0, 14]); damar([[s * 0.28, ky, kz - 0.45], [s * 0.3, -0.1, -2.2], [s * 0.5, -0.12, -4], [s * 0.45, -0.15, -8]], 11.75, [0, 0, -14]); damar([[s * 0.5, ky, kz], [s * 0.6, 0.62, kz + 0.1], [s * 1.5, 0.66, kz + 0.5], [s * 2.15, 0.2, kz + 1]], 12, [s * 8, 2, 0]); }
  for (const s of IKI) for (let i = 0; i < 8; i++) { const t0 = i / 8 + 0.003, t1 = (i + 1) / 8 - 0.003; e('hava kanalı', 11.2 + i * 0.16, yuzey((a, t) => G.kanal(a * TAU, t0 + (t1 - t0) * t, s), { ns: 36, nt: 4, kalin: 0.02, halka: true, dis: (p) => { const c = G.kanal(0, (t0 + t1) / 2, s), d = G.kanal(Math.PI, (t0 + t1) / 2, s); return [p.x - (c[0] + d[0]) / 2, p.y + 0.04, 0]; } }), i % 2 ? 'sac' : 'ti', { nereden: [s * 7, 3, -2], takla: [0, 0, s * 2], D: 1.2 }); }

  // --- 13-23 motorlar
  const pal = (N, ic, boy, en, bur, kal) => { const g = []; for (let i = 0; i < N; i++) { const a = (i / N) * TAU, q = new T.BoxGeometry(en, boy, kal, 1, 3, 1).toNonIndexed(), p = q.attributes.position; for (let k = 0; k < p.count; k++) { const v = (p.getY(k) / boy + 0.5), w = bur * (0.5 + v), x = p.getX(k), z = p.getZ(k); p.setXYZ(k, x * Math.cos(w) - z * Math.sin(w), p.getY(k) + ic + boy / 2, x * Math.sin(w) + z * Math.cos(w)); } q.computeVertexNormals(); g.push(q.rotateZ(a)); } return g; };
  const fan = birlestir([torna([[0, -0.3], [0.08, -0.24], [0.17, -0.1], [0.2, 0.06], [0.2, 0.1], [0, 0.1]], 32).rotateX(Math.PI / 2), ...pal(22, 0.18, 0.37, 0.15, 0.55, 0.014)]), fan2 = birlestir([silindir(0.24, 0.13, 0, 32), ...pal(28, 0.22, 0.32, 0.11, 0.6, 0.012)]), komp = birlestir([silindir(0.3, 0.09, 0, 32), ...pal(40, 0.28, 0.2, 0.065, 0.6, 0.01)]), tur = birlestir([silindir(0.3, 0.1, 0, 32), ...pal(46, 0.28, 0.22, 0.07, -0.75, 0.014)]);
  const cik = (r0, r1, L, n = 56) => torna([[r0, -L / 2], [r1, -L / 2], [r1 + 0.022, -L / 2], [r1 + 0.022, -L / 2 + 0.03], [r1, -L / 2 + 0.03], [r1, L / 2 - 0.03], [r1 + 0.022, L / 2 - 0.03], [r1 + 0.022, L / 2], [r0, L / 2], [r0, -L / 2]], n).rotateX(Math.PI / 2);
  const govHalka = cik(0.545, 0.56, 0.3), yanma = birlestir([cik(0.28, 0.3, 0.55, 40), cik(0.46, 0.48, 0.55, 48)]), ard = cik(0.55, 0.565, 0.52), stator = birlestir([cik(0.515, 0.535, 0.05), ...pal(36, 0.3, 0.22, 0.05, -0.4, 0.008)]);
  const meme = birlestir([silindir(0.03, 0.18, 0, 10), silindir(0.05, 0.05, 0.08, 12)]), yaprak = (r0, r1, L, n) => yuzey((s, t) => { const a = (s - 0.5) * (TAU / n) * 0.94, q = r0 + (r1 - r0) * t ** 1.4; return [q * Math.sin(a), q * Math.cos(a), t * L + (t > 0.9 ? -Math.abs(s - 0.5) * 0.14 * (t - 0.9) * 10 : 0)]; }, { ns: 4, nt: 6, kalin: 0.022, dis: (p) => [p.x, p.y, 0] }), dy = yaprak(0.62, 0.55, 0.95, 15), iy = yaprak(0.57, 0.46, 0.8, 15);
  const kutucuk = kutu(0.17, 0.07, 0.24), silin = birlestir([silindir(0.055, 0.3, 0, 16), silindir(0.07, 0.03, 0.1, 16), silindir(0.07, 0.03, -0.1, 16)]);
  for (const s of IKI) { const X = s * MOTOR.x, Y = MOTOR.y, h = s > 0 ? 0.0625 : 0, m = (ad, B, g, ma, z, o = {}) => e(ad, B + h, g, ma, { yer: [X, Y, z], nereden: [s * 6, 3.5, o.g || 0], takla: [0, s * 2.5, 0], ...o });
    m('motor mili', 13.2, birlestir([silindir(0.07, 6, 0, 20), silindir(0.12, 2.2, -0.2, 24)]), 'celik', 5, { nereden: [0, 0, 15], takla: [0, 0, 0], mil: 1 });
    [2.68, 2.98, 3.24].forEach((z, i) => m('fan', 13.6 + i * 0.25, i ? fan2 : fan, 'ti', z, { mil: 1, olcek: [1 - i * 0.02, 1 - i * 0.02, 1] }));
    for (let i = 0; i < 9; i++) { const o = 1 - i * 0.022; m('kompresör diski', 14.5 + i * 0.25, komp, i % 2 ? 'celik' : 'ti', 3.5 + i * 0.16, { mil: -1.2, olcek: [o, o, 1] }); if (i < 8) m('sabit kanat halkası', 14.62 + i * 0.25, stator, i % 3 === 1 ? 'bakir' : 'al', 3.58 + i * 0.16, { olcek: [o, o, 1], nereden: [s * 5, -1 + i * 0.6, 3], takla: [0, -s * 3, 0] }); }
    m('yanma odası', 16.75, yanma, 'bronz', 5.25, { nereden: [s * 4, 5, 0] }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; m('yakıt memesi', 17 + i * 0.03125, meme, 'bakir', 4.98, { yer: [X + 0.38 * Math.cos(a), Y + 0.38 * Math.sin(a), 4.98], nereden: [2 * Math.cos(a), 2 * Math.sin(a), -1.5], D: 0.7 }); }
    for (let i = 0; i < 4; i++) m('türbin diski', 17.5 + i * 0.25, tur, i % 2 ? 'bronz' : 'celik', 5.65 + i * 0.17, { mil: 1, olcek: [1 + i * 0.03, 1 + i * 0.03, 1], nereden: [s * 5, 3, 5] });
    m('alev tutucu', 18.5, birlestir([0.16, 0.3, 0.43].map((q) => new T.TorusGeometry(q, 0.022, 8, 40).toNonIndexed()).concat(Array.from({ length: 8 }, (_, i) => cubuk([0, 0, 0], [0.5 * Math.cos(i * TAU / 8), 0.5 * Math.sin(i * TAU / 8), 0], 0.014, 6)), [torna([[0, 0], [0.1, 0.02], [0.24, 0.5 * 0.2], [0.24, 0.16], [0, 0.5]], 28).rotateX(Math.PI / 2).translate(0, 0, -0.5)])), 'bronz', 6.55, { nereden: [s * 2, 2, 8] });
    for (let i = 0; i < 12; i++) m('motor gövdesi', 18 + i * 0.125, i < 9 ? govHalka : ard, i % 3 === 2 ? 'ti' : 'sac', i < 9 ? 2.62 + i * 0.335 : 5.98 + (i - 9) * 0.56 + 0.2, { nereden: [0, 0.8, 7], takla: [0, 0, 2], D: 1 });
    m('art yakıcı', 19.6, ard, 'bronz', 7.86, { nereden: [0, 0, 10], takla: [0, 0, 2] }); m('lüle halkası', 19.8, cik(0.56, 0.63, 0.22), 'ti', 8.2, { nereden: [0, 0, 10], takla: [0, 0, 2] });
    for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU; for (const [g, ma, B, q] of [[iy, 'koyu', 20, 0.5], [dy, 'ti', 20.5, 0]]) m('lüle yaprağı', B + i * 0.033, g, ma, 8.3, { don: [0, 0, a + q * TAU / 15], nereden: [-3 * Math.sin(a), 3 * Math.cos(a), 3], takla: [0, 0, 1], D: 0.8 }); }
    for (let i = 0; i < 22; i++) { const nk = []; let a = Math.PI * (0.08 + 0.84 * r()), z = 2.7 + r() * 2.4; const q = 0.6 + (i % 3) * 0.022, L = 1 + r() * 2.2, z1 = Math.min(7.9, z + L); nk.push([X + 0.56 * Math.cos(a), Y + 0.56 * Math.sin(a), z]); while (z < z1) { nk.push([X + q * Math.cos(a), Y + q * Math.sin(a), z]); if (r() > 0.45) { const d = (r() - 0.5) * 0.8, n = 4; for (let k = 1; k <= n; k++) nk.push([X + q * Math.cos(a + (d * k) / n), Y + q * Math.sin(a + (d * k) / n), z + 0.01 * k]); a = Math.min(3, Math.max(0.15, a + d)); } z += 0.25 + r() * 0.6; } nk.push([X + q * Math.cos(a), Y + q * Math.sin(a), z1], [X + 0.56 * Math.cos(a), Y + 0.56 * Math.sin(a), z1 + 0.02]); e('motor borusu', 20.9 + i * 0.07 + h, boru(nk, i % 4 === 0 ? 0.03 : 0.016, 7, 0.07), ['celik', 'bakir', 'celik', 'al'][i % 4], { nereden: [s * 2 + Math.cos(a) * 3, 4, 0], D: 0.9 }); }
    for (let i = 0; i < 12; i++) { const a = Math.PI * (0.15 + 0.7 * ((i * 0.37) % 1)), q = 0.625, z = 2.9 + i * 0.37; e('motor kutusu', 21.8 + i * 0.07 + h, i % 3 ? kutucuk : silin, ['koyu', 'al', 'kirmizi', 'sac'][i % 4], { yer: [X + q * Math.cos(a), Y + q * Math.sin(a), z], don: [0, 0, a - Math.PI / 2], nereden: [Math.cos(a) * 4, 4 * Math.sin(a), 0], D: 0.9 }); }
  }

  // --- 23-28 burun: radar, elektronik, kokpit
  e('radar', 23.9, birlestir([silindir(0.4, 0.1, 0, 48), silindir(0.2, 0.3, 0.18, 32)]), 'koyu', { yer: [0, 0.02, -8.72], don: [0.25, 0, 0], nereden: [0, 1, -8], takla: [0, 0, 3] });
  { const g = silindir(0.016, 0.03, 0, 6); let i = 0; for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) { const px = (x + (y % 2) / 2) * 0.07, py = y * 0.075; if (Math.hypot(px, py) > 0.34) continue; e('radar elemanı', 24.05 + (i++) * 0.012, g, 'altin', { yer: [px, 0.02 + py * 0.97 + 0.012, -8.78 - py * 0.25], don: [0.25, 0, 0], nereden: [px * 4, py * 4, -2], D: 0.7, isi: 0.6 }); } }
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, z = -8.1 + Math.floor(i / 2) * 0.12 + (i > 7 ? 0.35 : 0); e('elektronik kutu', 24.2 + i * 0.0625, birlestir([kutu(0.28, 0.2, 0.1), ...[-0.08, 0, 0.08].map((x) => silindir(0.018, 0.04, 0.06, 8).translate(x, 0.05, 0))]), ['al', 'koyu', 'sac'][i % 3], { yer: [s * 0.24, 0.0, z], nereden: [s * 4, 3, -1], D: 0.9 }); }
  e('kokpit küveti', 25.1, yuzey((s, t) => { const a = Math.PI * s, z = -7.2 + 2.9 * t, w = Math.max(0.2, G.camEn(Math.min(-4.5, Math.max(-6.9, z))) * 0.95); return [w * Math.cos(a), 0.5 - 0.6 * Math.sin(a) ** 0.5, z]; }, { ns: 20, nt: 8, kalin: 0.03, dis: (p) => [p.x, p.y - 0.5, 0] }), 'koyu', { nereden: [-4, 2, -3], isi: 0.3 });
  e('gösterge paneli', 25.5, birlestir([kutu(0.74, 0.3, 0.16, 0.05).rotateX(-0.35), kutu(0.6, 0.05, 0.4).translate(0, 0.17, -0.2)]), 'koyu', { yer: [0, 0.48, -6.72], nereden: [0, 4, -3] });
  for (const [i, x] of [-0.23, 0, 0.23].entries()) e('ekran', 25.75 + i * 0.125, kutu(0.2, 0.2, 0.02, 0.01), 'ekran', { yer: [x, 0.49, -6.625], don: [-0.35, 0, 0], nereden: [x * 8, 3, 2], D: 0.8, isi: 0.3 });
  const minder = [[kutu(0.42, 0.12, 0.44, 0.05), [0, 0.06, -5.98], 'kumas'], [kutu(0.42, 0.62, 0.12, 0.05).rotateX(0.28), [0, 0.38, -5.66], 'kumas'], [kutu(0.27, 0.2, 0.12, 0.05).rotateX(0.28), [0, 0.76, -5.53], 'kirmizi'], [kutu(0.1, 0.95, 0.1).rotateX(0.28), [-0.17, 0.34, -5.52], 'celik'], [kutu(0.1, 0.95, 0.1).rotateX(0.28), [0.17, 0.34, -5.52], 'celik'], [birlestir([-0.11, 0.11].map((x) => kutu(0.05, 0.6, 0.02).rotateX(0.28).translate(x, 0, 0))), [0, 0.38, -5.735], 'kirmizi']];
  minder.forEach(([g, y, ma], i) => e('fırlatma koltuğu', 26.1 + i * 0.125, g, ma, { yer: y, nereden: [(i % 2 ? 1 : -1) * 3, 4, 1], D: 0.9 }));
  for (const s of IKI) { e('yan konsol', 26.4, birlestir([kutu(0.14, 0.12, 0.9), ...Array.from({ length: 8 }, (_, i) => kutu(0.05, 0.03, 0.05).translate((i % 2 - 0.5) * 0.06, 0.07, -0.35 + i * 0.1))]), 'koyu', { yer: [s * 0.33, 0.3, -6.1], nereden: [s * 5, 2, 0] }); e('kumanda kolu', 26.9, birlestir([cubuk([0, 0, 0], [0, 0.14, 0], 0.02), kutu(0.05, 0.12, 0.06).translate(0, 0.19, -0.01)]), 'siyah', { yer: [s * 0.31, 0.36, -6.25], nereden: [s * 2, 3, 0] }); }
  e('ön gösterge camı', 27.1, birlestir([kutu(0.24, 0.24, 0.01).rotateX(-0.6), kutu(0.2, 0.06, 0.12).translate(0, -0.14, 0.02)]), 'cam', { yer: [0, 0.82, -6.78], nereden: [0, 4, -2], isi: 0 });
  // üst yay kirişleri: kaplamanın oturduğu ince çember parçaları
  const yay = (z, f, w, a = 0) => boru(Array.from({ length: 25 }, (_, i) => { const x = -w + (2 * w * i) / 24; return [x, f(x, z) - 0.075, z]; }), 0.022, 6);
  for (const [i, z] of [-4.2, -3.6, -3, -2.4, 0.3, 0.9, 1.5, 2.1, 2.9, 3.7, 4.5, 5.3, 6.1, 6.9].entries()) e('üst yay', 27.3 + i * 0.125, yay(z, z < -3.3 ? G.ustCekirdek : G.ust, (z < -3.3 ? G.W1(z) : G.W2(z)) * 0.95), 'al', { nereden: [0, 5, z * 0.4], takla: [1, 0, 0] });

  // --- 28-32 ön kaplama
  const pan = (ad, B, f, o = {}) => e(ad, B, yuzey(f, { ns: 7, nt: 7, ...o.y }), o.m || 'deri', { nereden: o.n, takla: o.t || [0, 0, 0], D: o.D || 1.2, isi: 1 });
  const zig = (z, x, k = 0.1) => z + k * (Math.abs(((x * 1.6) % 1 + 1) % 1 - 0.5) * 2 - 0.5); // dişli ek yeri: gerçek görünmez uçaktaki gibi
  const zu = [-8.66, -7.75, -6.85, -5.9, -4.95, -3.95];
  for (let i = 0; i < 5; i++) for (const s of IKI) for (const k of [0, 1]) { const a0 = [0, 0.55][k], a1 = [0.55, 1][k]; pan('ön kaplama', 28.1 + i * 0.25 + k * 0.125, (u, t) => { const q0 = zu[i] + 0.012, z = q0 + (zu[i + 1] - q0 - 0.012) * t, ic = Math.max(0, G.camEn(z)) + 0.012, w = G.W1(z), q = a0 + (a1 - a0) * u, x = ic + (w - ic) * q + (k ? 0.012 : 0) * (1 - u) * 1.5; return [s * x, G.ustCekirdek(x, z), z]; }, { n: [s * 5, 1.2, -2], t: [0, 0, -s] }); }
  // alık dudağı ve yan gövde
  for (const s of IKI) e('hava alığı dudağı', 29.8, yuzey((a, t) => { const [x, y, z] = G.kanal(a * TAU, 0, s, 0.005 + 0.07 * t); return [x, y, z - 0.1 + 0.16 * t * t]; }, { ns: 40, nt: 3, kalin: 0.02, halka: true, dis: (p) => [p.x - s * 1.58, p.y + 0.06, -0.5] }), 'deri2', { nereden: [s * 4, 1, -7] });

  // --- 32-37 kanat: kirişler, kaburgalar, kaplama
  const K = G.kanat; for (const s of IKI) {
    for (let i = 0; i < 7; i++) { const c = 0.06 + i * 0.14; e('kanat kirişi', 31.6 + i * 0.16, birlestir([1, -1].map((y) => boru([0, 0.25, 0.5, 0.75, 0.99].map((n) => { return G.kanatIc(n, c, y, s, 0.02); }), 0.02, 6)).concat(Array.from({ length: 9 }, (_, k) => cubuk(G.kanatIc(0.05 + k * 0.11, c, -1, s, 0.01), G.kanatIc(0.051 + k * 0.11, c, 1, s, 0.01), 0.012, 6)))), i % 3 === 1 ? 'ti' : 'al', { nereden: [s * 13, 1, i - 3], takla: [0, s * 0.5, 0], D: 1.4 }); }
    for (let i = 0; i < 12; i++) { const n = 0.02 + i * 0.085; e('kanat kaburgası', 33 + i * 0.1, birlestir([yuzey((a, t) => G.kanatIc(n, 0.05 + 0.9 * t, a * 2 - 1, s, 0), { ns: 1, nt: 14, kalin: 0.02, dis: () => [s, 0, 0] })].concat([0.2, 0.4, 0.6, 0.8].map((c) => cubuk(G.kanatIc(n, c, -1, s, 0.01), G.kanatIc(n + 0.001, c, 1, s, 0.01), 0.014, 6)))), 'al', { nereden: [0, 5 + i * 0.3, 0], takla: [0, 0, s * 0.8], D: 1.1 }); }
    for (let i = 0; i < 3; i++) e('yakıt deposu', 34.1 + i * 0.16, yuzey((a, t) => { const q = 0.06 + i * 0.27 + 0.24 * (0.5 - 0.5 * Math.cos(Math.PI * t)), A = a * TAU; return K(q, 0.4 + 0.2 * Math.cos(A), 0.62 * Math.sin(A), s); }, { ns: 20, nt: 8, kalin: 0.01, halka: true, dis: (p) => [0, p.y - 0.1, 0.01] }), 'kirmizi', { nereden: [s * 2, 6, 0] });
    const nl = [0, 0.19, 0.38, 0.57, 0.78, 1], cl = [0.13, 0.34, 0.55, 0.78];
    for (const y of [-1, 1]) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) pan(y > 0 ? 'kanat üst kaplama' : 'kanat alt kaplama', (y > 0 ? 35.3 : 34.4) + i * 0.16 + j * 0.1, (u, t) => { const c = cl[j] + (cl[j + 1] - cl[j]) * (0.008 + 0.984 * t), n = nl[i] + (nl[i + 1] - nl[i]) * (0.01 + 0.98 * u); return K(n, c, y, s); }, { n: [s * 3, y * 6, 0], t: [0, 0, s * y], y: { dis: y > 0 ? 'ust' : 'alt', kalin: 0.02 } });
    for (let i = 0; i < 2; i++) pan('hücum kenarı', 36.5 + i * 0.16, (u, t) => { const q = t * 2 - 1, c = 0.125 * Math.abs(q) ** 1.6; return K(0.004 + i * 0.5 + 0.49 * u, c, q < 0 ? -1 : 1, s); }, { n: [s * 3, 0, -6], m: 'deri2', y: { ns: 10, nt: 12, kalin: 0, dis: (p) => [0, p.y - 0.1, -0.05] } });
    for (const [i, [a, b]] of [[0.01, 0.52], [0.53, 0.97]].entries()) for (const y of [1, -1]) pan(i ? 'kanatçık' : 'flap', 36.8 + i * 0.16, (u, t) => K(a + (b - a) * u, 0.787 + 0.213 * t, y, s), { n: [s * 2, 0, 7], m: 'deri2', y: { dis: y > 0 ? 'ust' : 'alt', kalin: 0.01 } });
  }

  // --- 37-42 arka gövde, kuyruklar
  const zs = [-3.95, -3.05, -2.15, null, -0.05, 0.85, 1.75, 2.65, 3.55, 4.45, 5.35, 6.25, 7.15, 8.05]; let sira = 0;
  const sirt = (z0, z1, B) => { for (const s of IKI) pan('sırt kaplaması', B, (u, t) => { const x = 0.006 + 0.93 * u, a = zig(z0, x) + 0.012, b = zig(z1, x) - 0.012, z = a + (b - a) * t; return [s * x, G.ust(x, z), z]; }, { n: [s * 2, 7, 1], t: [0, 0, s] }); };
  for (let i = 0; i < 13; i++) { if (i === 2 || i === 3) continue; sirt(zs[i], zs[i + 1], 37.6 + (sira++) * 0.16); }
  const zy = [-4.3, -2.8, -1.4, 0, 1.4, 2.8, 4.2, 5.6, 6.9, 8.1];
  for (const s of IKI) for (let i = 0; i < 9; i++) for (const k of [0, 1]) pan('yan kaplama', 37.9 + i * 0.16 + k * 0.1, (u, t) => { const z1 = zy[i + 1] - 0.012, zt = (x) => (i ? zig(zy[i], x) + 0.012 : G.agiz(x) + 0.02), xo = (z) => { const w = G.W2(z); return k ? 1.5 + (w - 1.5) * u : 0.95 + 0.54 * u; }; let x = xo(zy[i]), a = zt(x), b = i < 8 ? zig(z1, x) : z1, z = a + (b - a) * t; x = xo(z); return [s * x, (i ? G.ust : G.ustYan)(x, z), z]; }, { n: [s * 6, 5, 1], t: [0, 0, -s], m: i === 0 ? 'deri2' : 'deri' });
  for (const s of IKI) {
    pan('kuyruk kirişi', 39.4, (u, t) => { const A = u * TAU, z = 8 + 1.45 * t, q = 1 - 0.45 * t; return [s * (1.8 + 0.2 * q * Math.cos(A)), 0.06 + 0.2 * q * Math.sin(A), z]; }, { n: [s * 3, 0, 7], m: 'deri2', y: { ns: 20, halka: true, dis: (p) => [p.x - s * 1.8, p.y - 0.06, 0] } });
    const Q = G.dikey; for (let i = 0; i < 5; i++) e('dikey kuyruk iskeleti', 39.3 + i * 0.125, boru([Q(0, 0.1 + i * 0.19, 0, s), Q(0.96, 0.1 + i * 0.19, 0, s)], 0.018, 6), 'al', { nereden: [s * 4, 8, 0] });
    for (let i = 0; i < 5; i++) e('dikey kuyruk iskeleti', 39.9 + i * 0.1, boru([Q(0.1 + i * 0.2, 0.06, 0, s), Q(0.1 + i * 0.2, 0.9, 0, s)], 0.014, 6), 'al', { nereden: [s * 4, 6, 3] });
    for (const y of [-1, 1]) for (let i = 0; i < 3; i++) for (const [j, [a, b]] of [[0, 0.7], [0.71, 1]].entries()) pan(j ? 'istikamet dümeni' : 'dikey kuyruk kaplaması', 40.6 + i * 0.16 + j * 0.12, (u, t) => Q((i + 0.008 + 0.984 * u) / 3, a + (b - a) * (0.005 + 0.99 * t), y, s), { n: [s * y * 5, 3, 2], m: j ? 'deri2' : 'deri', y: { kalin: 0.008, dis: () => [s * y * Math.cos(G.DIK.egim), -y * Math.sin(G.DIK.egim), 0] } });
    for (const y of [-1, 1]) for (let i = 0; i < 3; i++) pan('yatay kuyruk', 41.3 + i * 0.16, (u, t) => G.yatay((i + 0.008 + 0.984 * u) / 3, 0.002 + 0.996 * t, y, s), { n: [s * 7, y, 3], m: i === 2 ? 'deri2' : 'deri', y: { kalin: 0.006, dis: y > 0 ? 'ust' : 'alt' } });
    e('bayrak', 41.9, yuzey((u, t) => { const z = 6.1 + 1.05 * u, n = 0.5 + 0.255 * (1 - t), l = 4.1 + 2.5 * n, k = 7.95 + 0.5 * n; const p = Q(n, (z - l) / (k - l), 1, s), C = Math.cos(G.DIK.egim), S = Math.sin(G.DIK.egim); return [p[0] + s * 0.012 * C, p[1] - 0.012 * S, p[2]]; }, { ns: 8, nt: 6, kalin: 0, dis: () => [s * Math.cos(G.DIK.egim), -Math.sin(G.DIK.egim), 0] }), 'bayrak', { nereden: [s * 3, 1, 0], isi: 0 });
    e('bayrak', 42, yuzey((u, t) => { const z = 6.1 + 1.05 * u, n = 0.5 + 0.255 * (1 - t), l = 4.1 + 2.5 * n, k = 7.95 + 0.5 * n; const p = Q(n, (z - l) / (k - l), -1, s), C = Math.cos(G.DIK.egim), S = Math.sin(G.DIK.egim); return [p[0] - s * 0.012 * C, p[1] + 0.012 * S, p[2]]; }, { ns: 8, nt: 6, kalin: 0, dis: () => [-s * Math.cos(G.DIK.egim), Math.sin(G.DIK.egim), 0] }), 'bayrak', { nereden: [-s * 2, 2, 0], isi: 0 });
    e('forsa', 42.2, yuzey((u, t) => { const x = 4.35 + 0.9 * (u - 0.5), z = 2.55 + 0.9 * (t - 0.5), n = (x - 2.28) / 4.42, l = -2.3 + 4.9 * n, k = 5.6 - 1.5 * n, p = K(n, (z - l) / (k - l), 1, s); return [p[0], p[1] + 0.008, p[2]]; }, { ns: 6, nt: 6, kalin: 0 }), 'forsa', { nereden: [0, 3, 0], isi: 0 });
  }
  { const o = []; for (let i = 0; i <= 80; i++) { const x = -1.9 + (3.8 * i) / 80; o.push(new T.Vector2(x, G.alt(x, 8.02) + 0.02)); } for (let i = 80; i >= 0; i--) { const x = -1.9 + (3.8 * i) / 80; o.push(new T.Vector2(x, G.ust(x, 8.02) - 0.02)); } e('motor arka perdesi', 39.1, katila(o, IKI.map((s) => cember(0.6, 40, s * MOTOR.x, MOTOR.y)), 0.06, 0.01, 0, 1), 'koyu', { yer: [0, 0, 8.06], nereden: [0, 0, 9], takla: [0, 0, 1] }); }
  // --- 42-46 burun konisi, cam, kalbin kapağı
  e('burun konisi', 42.9, yuzey((a, t) => { const z = G.Z0 + 0.01 + (1.47) * t ** 1.3, A = a * 2, w = G.W1(z); if (A <= 1) { const x = -w + 2 * w * A; return [x, G.ustCekirdek(x, z), z]; } const x = w - 2 * w * (A - 1); return [x, G.altOn(x, z), z]; }, { ns: 48, nt: 16, kalin: 0.02, halka: true, dis: (p) => [p.x, p.y - G.yc(p.z), -0.05] }), 'burun', { nereden: [0, 0.5, -9], takla: [0, 0, 2] });
  e('kabin camı', 43.9, yuzey((u, t) => { const z = -7.73 + 3.81 * t; return G.cam(Math.sin((u - 0.5) * Math.PI), z); }, { ns: 24, nt: 24, kalin: 0, dis: (p) => [p.x, 0.3, 0] }), 'altincam', { nereden: [0, 5, 2], takla: [0.9, 0, 0], isi: 0.3 });
  e('cam çerçevesi', 43.9, birlestir([boru(Array.from({ length: 41 }, (_, i) => G.cam(i <= 20 ? -1 : 1, i <= 20 ? -7.72 + (3.78 * i) / 20 : -3.94 - (3.78 * (i - 21)) / 20)), 0.018, 6), boru(Array.from({ length: 21 }, (_, i) => G.cam(Math.sin((i / 20 - 0.5) * Math.PI), -6.95)), 0.022, 6)]), 'deri2', { nereden: [0, 5, 2], takla: [0.9, 0, 0], isi: 0.3 });
  for (const s of IKI) pan('sırt kaplaması', 44.4 + (s > 0 ? 0.125 : 0), (u, t) => { const x = 0.006 + 0.93 * u, a = zig(-2.15, x) + 0.012, b = -1.75 - 0.35 * 0 - 0.012, z = a + (b - a) * t; return [s * x, G.ust(x, z), z]; }, { n: [s * 3, 5, -1] });
  for (const s of IKI) pan('sırt kaplaması', 44.7 + (s > 0 ? 0.125 : 0), (u, t) => { const x = 0.006 + 0.93 * u, a = -0.45 + 0.012, b = zig(-0.05, x) - 0.012, z = a + (b - a) * t; return [s * x, G.ust(x, z), z]; }, { n: [s * 3, 5, 1] });
  pan('KALBİN KAPAĞI', AN.kapak, (u, t) => { const x = -0.935 + 1.87 * u, z = -1.738 + 1.276 * t; return [x, G.ust(x, z), z]; }, { n: [0, 4.5, 0], D: 1.8, m: 'deri2', y: { ns: 16, nt: 10 } });
  return D;
}
// Panel aralarından sızan ışık: kaplamanın hemen altında duran parlak yüzey
export function astar() {
  const g = [], f = (fn, x0, x1, z0, z1, dis, ns = 24, nt = 60) => g.push(yuzey((s, t) => { const z = z0 + (z1 - z0) * t, x = x0(z) + (x1(z) - x0(z)) * s; return [x, fn(x, z) + (dis === 'ust' ? -0.05 : 0.05), z]; }, { ns, nt, kalin: 0, dis }));
  for (const s of IKI) { f(G.ustCekirdek, (z) => s * (G.camEn(z) + 0.03), (z) => s * G.W1(z) * 0.97, -8.6, -3.9, 'ust'); f(G.ust, () => 0, (z) => s * G.W2(z) * 0.97, -3.2, 8, 'ust'); f(G.alt, () => 0, (z) => s * G.W2(z) * 0.97, -3.3, 8, 'alt');
    for (const y of [1, -1]) { g.push(yuzey((u, t) => { const p = G.kanat(0.01 + 0.97 * u, 0.06 + 0.9 * t, y, s); p[1] -= y * 0.03; return p; }, { ns: 20, nt: 20, kalin: 0, dis: y > 0 ? 'ust' : 'alt' })); } }
  return birlestir(g);
}
export function planCizim() { // ışıklı teknik çizim şeritleri
  const { dis, ic } = G.planCizgi(), p = [], ek = (l, w, k) => { for (const s of IKI) for (let i = 1; i < l.length; i++) { const [x0, z0] = l[i - 1], [x1, z1] = l[i], L = Math.hypot(x1 - x0, z1 - z0) || 1, a = ((x1 - x0) / L) * w * 0.5, c = ((z1 - z0) / L) * w * 0.5; const q = [[x0 - a, z0 - c, 1], [x1 + a, z1 + c, 1], [x1 + a, z1 + c, -1], [x0 - a, z0 - c, -1]].map(([x, z, y]) => [s * (x - c * y * 1), z + a * y, k]); for (const j of [0, 1, 2, 0, 2, 3]) p.push(q[j][0], q[j][2], q[j][1]); } };
  ek(dis, 0.075, 1); ic.forEach((l) => ek(l, 0.03, 0.45)); return new Float32Array(p);
}
