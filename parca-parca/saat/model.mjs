// Saatin bütün parçaları. Her parça: nerede durur (yer), ne zaman oturur (B, vuruş), nereden gelir, hangi mille döner.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { DIS, MOD, R, YER, FAZ, AN, TAU } from './mekanik.mjs';
import * as S from './sekil.mjs';

function doku(w, h, ciz, renk = false) { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (renk) t.colorSpace = T.SRGBColorSpace; return t; }
const rast = (t) => () => { t = (t + 0x6d2b79f5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };

export function malzemeler() {
  const r = rast(7);
  // Cenevre çizgileri (plakalar) ve dairesel fırça izi (çarklar): gerçek saatlerdeki iki klasik yüzey işi
  const cenevre = doku(256, 256, (g) => { for (let x = 0; x < 256; x++) { const k = Math.abs(((x % 64) / 64) * 2 - 1), v = 150 + 62 * k + r() * 10; g.fillStyle = `rgb(0,${v},0)`; g.fillRect(x, 0, 1, 256); } for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,${r() * 255 | 0},0,.10)`; g.fillRect(r() * 256, r() * 256, 1, 20 + r() * 80); } });
  cenevre.repeat.set(0.9, 0.9); cenevre.rotation = 0.5;
  const daire = doku(1024, 1024, (g) => { g.fillStyle = 'rgb(0,140,0)'; g.fillRect(0, 0, 1024, 1024); for (let q = 2; q < 720; q += 1.1) { g.strokeStyle = `rgba(0,${70 + r() * 185 | 0},0,.5)`; g.lineWidth = 1.2; g.beginPath(); g.arc(512, 512, q, 0, TAU); g.stroke(); } });
  daire.repeat.set(0.25, 0.25); daire.offset.set(0.5, 0.5);
  const ceviz = doku(1024, 512, (g, w, h) => { g.fillStyle = '#4a2716'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const y = r() * h, a = 4 + r() * 16, f = r() * 6, k = r(); g.strokeStyle = k > 0.5 ? `rgba(24,10,5,${0.1 + r() * 0.3})` : `rgba(150,86,46,${0.05 + r() * 0.18})`; g.lineWidth = 0.6 + r() * 3; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + a * Math.sin(x / 170 + f) + 5 * Math.sin(x / 61 + f * 3)); g.stroke(); } }, true);
  const mermer = doku(1024, 1024, (g, w) => { g.fillStyle = '#123a36'; g.fillRect(0, 0, w, w); for (let i = 0; i < 110; i++) { let x = r() * w, y = r() * w, a = r() * TAU; g.strokeStyle = `rgba(${190 + r() * 50 | 0},${215 + r() * 30 | 0},205,${0.05 + r() * 0.28})`; g.lineWidth = 0.5 + r() * r() * 5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 40; k++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 16; y += Math.sin(a) * 16; g.lineTo(x, y); } g.stroke(); } }, true);
  const M = (o) => new T.MeshStandardMaterial(o), F = (o) => new T.MeshPhysicalMaterial(o);
  return {
    plaka: M({ color: 0xf3cc8c, metalness: 1, roughness: 0.4, roughnessMap: cenevre }), pirinc: M({ color: 0xf6cb80, metalness: 1, roughness: 0.4, roughnessMap: daire }),
    altin: M({ color: 0xffd288, metalness: 1, roughness: 0.14 }), gul: M({ color: 0xf0a582, metalness: 1, roughness: 0.36, roughnessMap: daire }), celik: M({ color: 0xcfd6dc, metalness: 1, roughness: 0.2 }),
    mavi: M({ color: 0x2f5ce6, metalness: 1, roughness: 0.2 }), yakut: F({ color: 0xd0062c, metalness: 0, roughness: 0.08, clearcoat: 1, emissive: 0x5a0010, emissiveIntensity: 0.6 }),
    emaye: F({ color: 0xf4efe2, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }), siyah: F({ color: 0x0b0e14, roughness: 0.25, clearcoat: 1 }),
    ceviz: F({ map: ceviz, roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.12 }), mermer: F({ map: mermer, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04 }),
    kirmizi: F({ color: 0xff3a1e, roughness: 0.3, clearcoat: 1 }),
  };
}

export function saat() {
  const M = malzemeler(), kok = new T.Group(), P = [], r = rast(42);
  // ekle: [geometri, malzeme] çiftleri tek parça olur
  const ekle = (ad, B, yer, geos, nereden, o = {}) => {
    const g = new T.Group(), ic = new T.Group(), ms = []; g.add(ic); g.position.set(...yer);
    for (const [geo, m] of geos) { const mm = m.clone(); mm.userData.e0 = mm.emissive.clone().multiplyScalar(mm.emissiveIntensity); mm.emissiveIntensity = 1; ms.push(mm); const k = new T.Mesh(geo, mm); k.castShadow = k.receiveShadow = true; ic.add(k); }
    kok.add(g); const sav = o.sav || [yer[0] * 1.4 + (r() - 0.5) * 3, yer[1] * 1.3 + (r() - 0.5) * 2, 2 + r() * 5];
    P.push({ ad, B, D: o.D || 1, g, ic, ms, yer: new T.Vector3(...yer), nereden: new T.Vector3(...nereden), don: o.don || [0, 0, 0], mil: o.mil, gec: r() * 0.45, sav: new T.Vector3(...sav).normalize().multiplyScalar(26), savDon: [(r() - 0.5) * 5, (r() - 0.5) * 5, (r() - 0.5) * 5] });
  };
  const mil = (L, z = 0, q = 0.06) => S.birlestir([S.silindir(q, L, z, 24), S.silindir(q * 1.7, 0.05, z - L * 0.28, 24), S.silindir(q * 1.7, 0.05, z + L * 0.28, 24)]);
  const pinyon = (N, m, L, z) => S.katila(S.disProfil(N, (m * N) / 2, m, 0.9, 1.1), [], L, 0.006, z, 1);

  // --- Kaide
  for (const [i, [x, z]] of [[-2.05, 1.05], [2.05, 1.05], [-2.05, -1.05], [2.05, -1.05]].entries()) ekle('ayak', 0.5 + i * 0.125, [x, -6.77, z], [[S.torna([[0, 0], [0.2, 0], [0.27, 0.05], [0.24, 0.13], [0.16, 0.17], [0.2, 0.22], [0, 0.22]]), M.altin]], [x * 4, 0.3, z * 3]);
  const kutu = (w, h, d, q) => { const g = new RoundedBoxGeometry(w, h, d, 4, q), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const y = Math.abs(n.getY(i)) > 0.7; u.setXY(i, p.getX(i) / 5 + 0.5 + (Math.abs(n.getX(i)) > 0.7 ? p.getZ(i) / 5 : 0), (y ? p.getZ(i) : p.getY(i)) / 2.5); } return g; };
  ekle('ceviz kaide', 1, [0, -6.3, 0], [[kutu(5.0, 0.52, 3.0, 0.09), M.ceviz]], [-11, 0, 2]);
  ekle('mermer tabla', 1.5, [0, -5.93, 0], [[kutu(4.66, 0.22, 2.66, 0.05), M.mermer]], [11, 1, 1]);
  const ayak = S.torna([[0, 0], [0.3, 0], [0.32, 0.05], [0.3, 0.1], [0.17, 0.15], [0.13, 0.3], [0.16, 0.55], [0.21, 0.72], [0.15, 0.9], [0.13, 0.98], [0.24, 1.04], [0.26, 1.1], [0.24, 1.16], [0, 1.16]].map(([a, y]) => [a, y < 0.16 ? y : y > 0.97 ? y + 0.75 : 0.15 + (y - 0.15) * (1.58 / 0.83)]));
  for (const [i, [x, z]] of [[-1.72, -0.8], [1.72, -0.8], [-1.72, 1], [1.72, 1]].entries()) ekle('sütun', 2 + i * 0.25, [x, -5.82, z], [[ayak, M.altin]], [x * 2, 9, z], { don: [0, 6, 0] });

  // --- Plakalar
  const delik = (ic) => [S.cerceve(ic)], goz = (x, y, q) => S.cember(q, 36, x, y), T1 = 0.1;
  const plaka = (z, on) => {
    const g = [S.katila(S.cerceve(0), delik(0.3), T1, 0.02, z)], k = (x0, y0, x1, y1, w = 0.17) => g.push(S.katila(S.cubuk(x0, y0, x1, y1, w), [], T1 * 0.86, 0.015, z)), gb = (p, q) => g.push(S.katila(goz(p[0], p[1], q), [goz(p[0], p[1], 0.075)], T1 * 1.06, 0.02, z));
    k(-1.85, YER.buyuk[1], 1.85, YER.buyuk[1]); gb(YER.buyuk, 0.34); k(-1.62, 0, 1.62, 0); gb(YER.merkez, 0.3);
    k(-1.5, YER.uc[1] + 0.25, YER.uc[0], YER.uc[1]); gb(YER.uc, 0.22); k(-1.3, YER.kacis[1], 1.3, YER.kacis[1], 0.13); gb(YER.kacis, 0.19);
    k(0, 4.05, 0, YER.capa[1], 0.2); gb(YER.capa, 0.17); return S.birlestir(g);
  };
  ekle('arka plaka', 3, [0, 0, 0], [[plaka(-0.8), M.plaka]], [0, 0.5, -13], { don: [0, 1.2, 0] });
  const dir = [[-1.86, -3.5], [1.86, -3.5], [-1.6, -0.2], [1.6, -0.2], [-1.24, 2.95], [1.24, 2.95]];
  const direk = S.birlestir([S.torna([[0, -0.85], [0.1, -0.85], [0.1, -0.7], [0.15, -0.66], [0.15, -0.6], [0.085, -0.5], [0.075, 0], [0.085, 0.5], [0.15, 0.6], [0.15, 0.66], [0.1, 0.7], [0.1, 0.85], [0, 0.85]], 32).rotateX(Math.PI / 2)]);
  dir.forEach(([x, y], i) => ekle('direk', 3.5 + i * 0.125, [x, y, 0.1], [[direk, M.altin]], [x * 2, 0, 10]));

  // --- Dişli takımı
  const cark = (N, q, m, r1, n, kol, kalin, z, egri = 0) => S.katila(S.disProfil(N, q, m), [S.cember(0.05, 24), ...S.pencere(r1, q - 3.6 * m - 0.04, n, kol, egri)], kalin, 0.012, z);
  const [bx, by] = YER.buyuk, [ux, uy] = YER.uc, [kx, ky] = YER.kacis;
  ekle('büyük çark', 4.25, [bx, by, 0], [[cark(DIS.buyuk, R.buyuk, MOD.a, 0.42, 6, 0.2, 0.12, -0.5), M.pirinc]], [-9, -2, 4], { mil: 'buyuk', don: [0, 0, 3] });
  ekle('zemberek kovanı', 4.5, [bx, by, 0], [[S.birlestir([S.torna([[0.98, -0.34], [1.02, -0.32], [1.02, 0.28], [0.98, 0.3], [0.94, 0.3], [0.94, -0.34]], 96).rotateX(Math.PI / 2), S.silindir(0.96, 0.04, -0.32, 96)]), M.altin]], [0, -2, 11], { mil: 'buyuk' });
  const yay = []; for (let i = 0; i <= 420; i++) { const a = (i / 420) * 9 * TAU, q = 0.2 + (0.72 * i) / 420; yay.push([q * Math.cos(a), q * Math.sin(a)]); }
  const yg = S.katila([...yay.map(([x, y]) => new T.Vector2(x, y)), ...yay.slice().reverse().map(([x, y]) => { const q = Math.hypot(x, y); return new T.Vector2(x * (1 + 0.024 / q), y * (1 + 0.024 / q)); })], [], 0.5, 0.004, 0, 1);
  ekle('zemberek', 4.75, [bx, by, 0], [[yg, M.mavi]], [0, 1, 12], { mil: 'buyuk', don: [0, 0, 9] });
  ekle('kovan mili', 5, [bx, by, 0], [[S.birlestir([mil(2.05, 0.08, 0.1), S.silindir(0.2, 0.5, 0, 32)]), M.celik]], [0, 0, 11], { mil: 'buyuk' });
  ekle('merkez mili', 5.25, [0, 0, 0], [[S.birlestir([mil(2.6, 0.35, 0.055), pinyon(DIS.merkezPinyon, MOD.a, 0.36, -0.5)]), M.celik]], [3, 0, 11], { mil: 'merkez' });
  ekle('merkez çarkı', 5.5, [0, 0, 0], [[cark(DIS.merkez, R.merkez, MOD.b, 0.3, 5, 0.17, 0.1, 0.3, 0.35), M.gul]], [9, 1, 4], { mil: 'merkez', don: [0, 0, -3] });
  ekle('üçüncü mil', 5.75, [ux, uy, 0], [[S.birlestir([mil(1.8, 0.1, 0.05), pinyon(DIS.ucPinyon, MOD.b, 0.3, 0.3)]), M.celik]], [-3, 0, 11], { mil: 'uc' });
  ekle('üçüncü çark', 6, [ux, uy, 0], [[cark(DIS.uc, R.uc, MOD.c, 0.25, 5, 0.15, 0.09, -0.06, -0.35), M.pirinc]], [-9, 2, 4], { mil: 'uc', don: [0, 0, 3] });
  ekle('kaçış mili', 6.25, [kx, ky, 0], [[S.birlestir([mil(2.1, 0.25, 0.045), pinyon(DIS.kacisPinyon, MOD.c, 0.3, -0.06)]), M.celik]], [3, 1, 11], { mil: 'kacis' });
  ekle('kaçış çarkı', 6.5, [kx, ky, 0], [[S.katila(S.kacisProfil(DIS.kacis, R.kacis), [S.cember(0.045, 24), ...S.pencere(0.17, 0.62, 5, 0.1)], 0.085, 0.008, 0.6), M.altin]], [8, 4, 4], { mil: 'kacis', don: [0, 0, -4] });

  // --- Ön plaka, taşlar, vidalar
  ekle('ön plaka', 7, [0, 0, 0], [[plaka(1, true), M.plaka]], [0, -0.5, 13], { don: [0, -1.2, 0] });
  const tas = S.torna([[0.055, 0], [0.13, 0], [0.145, 0.03], [0.1, 0.055], [0.055, 0.03]], 32).rotateX(Math.PI / 2), yuva = S.torna([[0.145, 0], [0.2, 0], [0.2, 0.05], [0.18, 0.07], [0.145, 0.045]], 40).rotateX(Math.PI / 2);
  [YER.buyuk, YER.uc, YER.kacis, YER.capa].forEach((p, i) => { ekle('taş yuvası', 7.25 + i * 0.125, [p[0], p[1], 1.045], [[yuva, M.altin]], [2 - i, 2, 9]); ekle('yakut', 7.5 + i * 0.125, [p[0], p[1], 1.05], [[tas, M.yakut]], [i - 2, 2, 9]); });
  const vida = [[S.silindir(0.13, 0.08, 0.04, 32, 0.02), M.mavi], [new T.BoxGeometry(0.2, 0.028, 0.01).translate(0, 0, 0.0815), M.siyah]];
  dir.forEach(([x, y], i) => ekle('vida', 7.25 + i * 0.125, [x, y, 1.05], vida, [x, y * 0.3, 8], { don: [0, 0, 12] }));

  // --- Kadran: emaye halka, 12 rakam, 60 dakika noktası
  const z0 = 1.36; for (let i = 0; i < 4; i++) { const a = (i + 0.5) * TAU / 4; ekle('kadran ayağı', 7.75, [1.56 * Math.cos(a), 1.56 * Math.sin(a), 1.18], [[S.silindir(0.05, 0.3, 0, 20), M.altin]], [0, 0, 8]); }
  const halka = (r1, r2, h, z) => S.katila(S.cember(r2, 128), [S.cember(r1, 128)], h, 0.018, z);
  ekle('kadran', 8, [0, 0, z0], [[halka(1.3, 1.92, 0.07, 0), M.emaye], [S.birlestir([halka(1.9, 1.99, 0.11, 0), halka(1.24, 1.32, 0.11, 0)]), M.altin]], [0, 9, 5], { don: [-2, 0, 0] });
  const nokta = S.silindir(0.019, 0.02, 0.01, 12, 0.004), cizgi = S.silindir(0.032, 0.03, 0.015, 16, 0.006);
  for (let i = 0; i < 12; i++) { const a = TAU / 4 - (i * TAU) / 12, B = 8.25 + i * 0.25; ekle('rakam', B, [1.56 * Math.cos(a), 1.56 * Math.sin(a), z0 + 0.045], [[S.roma(i, 0.34, 0.035).rotateZ(a - TAU / 4), M.siyah]], [2.5 * Math.cos(a), 2.5 * Math.sin(a), 7], { D: 0.8 });
    for (let j = 0; j < 5; j++) { const q = a - (j * TAU) / 60; ekle('dakika', B + j * 0.05, [1.83 * Math.cos(q), 1.83 * Math.sin(q), z0 + 0.033], [[j ? nokta : cizgi, j ? M.siyah : M.mavi]], [1.5 * Math.cos(q), 1.5 * Math.sin(q), 6], { D: 0.8 }); } }

  // --- Kollar (Breguet), yukarı bakar
  const kol = (L, w, yer, q) => S.birlestir([S.katila(S.cember(w * 1.9, 40), [S.cember(0.045, 20)], 0.035, 0.01), S.katila([[-w / 2, w], [w / 2, w], [w * 0.36, yer - q * 0.9], [-w * 0.36, yer - q * 0.9]].map((p) => new T.Vector2(...p)), [], 0.035, 0.008), S.katila(S.cember(q, 40, 0, yer), [S.cember(q * 0.62, 32, 0, yer + q * 0.12)], 0.035, 0.008), S.katila([[-w * 0.5, yer + q * 0.85], [w * 0.5, yer + q * 0.85], [0, L]].map((p) => new T.Vector2(...p)), [], 0.035, 0.006)]);
  ekle('akrep', 11, [0, 0, z0 + 0.2], [[kol(1.12, 0.085, 0.78, 0.13), M.mavi]], [-6, -3, 7], { mil: 'akrep', don: [0, 0, 7] });
  ekle('yelkovan', 11.25, [0, 0, z0 + 0.27], [[kol(1.72, 0.072, 1.2, 0.11), M.mavi]], [6, -3, 7], { mil: 'yelkovan', don: [0, 0, -7] });
  ekle('kol somunu', 11.5, [0, 0, z0 + 0.33], [[S.torna([[0, 0.09], [0.05, 0.08], [0.1, 0.03], [0.1, 0], [0, 0]], 32).rotateX(Math.PI / 2), M.altin]], [0, 0, 8]);
  ekle('saniye kolu', 11.75, [kx, ky, 1.25], [[S.birlestir([S.katila(S.cember(0.07, 32), [], 0.03, 0.008), S.katila([[-0.022, -0.2], [0.022, -0.2], [0.008, 0.62], [-0.008, 0.62]].map((p) => new T.Vector2(...p)), [], 0.025, 0.005)]), M.kirmizi]], [3, 5, 7], { mil: 'saniye', don: [0, 0, 7] });

  // --- Sarkaç (çapa milinden asılı, arka plakanın ardında)
  const [cx, cy] = YER.capa, L = 8.45;
  ekle('sarkaç çubuğu', 12, [cx, cy, -1.15], [[S.birlestir([S.katila(S.cubuk(0, 0.1, 0, -L - 0.35, 0.085), [], 0.05, 0.012), S.silindir(0.13, 0.1, 0, 32)]), M.celik]], [0, -12, 0], { mil: 'sarkac' });
  ekle('sarkaç topuzu', 12.5, [cx, cy, -1.15], [[S.torna([[0, 0.17], [0.3, 0.15], [0.5, 0.09], [0.58, 0.02], [0.58, -0.02], [0.5, -0.09], [0.3, -0.15], [0, -0.17]], 80).rotateX(Math.PI / 2).translate(0, -L + 0.28, 0), M.altin]], [9, 0, -1], { mil: 'sarkac' });
  ekle('ayar somunu', 12.75, [cx, cy, -1.15], [[S.katila(S.disProfil(20, 0.13, 0.013), [], 0.16, 0.01).rotateX(Math.PI / 2).translate(0, -L - 0.38, 0), M.altin]], [0, -6, 2], { mil: 'sarkac' });

  // --- Çan ve kurma kolu
  ekle('çan direği', 13, [0, 4.2, 0.1], [[S.torna([[0, 0], [0.13, 0], [0.13, 0.05], [0.06, 0.09], [0.05, 0.75], [0, 0.75]], 32), M.celik]], [0, 7, 0]);
  ekle('çan', 13.25, [0, 4.42, 0.1], [[S.torna([[0.8, 0], [0.84, 0.01], [0.83, 0.05], [0.74, 0.14], [0.64, 0.3], [0.5, 0.45], [0.28, 0.54], [0, 0.57], [0, 0.53], [0.26, 0.5], [0.46, 0.42], [0.6, 0.28], [0.7, 0.13], [0.8, 0]], 96), M.altin]], [0, 7, 3]);
  ekle('çan topuzu', 13.5, [0, 4.98, 0.1], [[S.torna([[0, 0], [0.1, 0], [0.11, 0.04], [0.05, 0.08], [0.1, 0.16], [0.1, 0.22], [0.06, 0.29], [0, 0.32]], 32), M.mavi]], [0, 6, 0]);
  const kelebek = S.birlestir([S.silindir(0.13, 0.5, 0.25, 32), S.katila([...S.cember(0.24, 36, -0.28, 0)], [S.cember(0.12, 28, -0.3, 0)], 0.08, 0.02, 0.46), S.katila([...S.cember(0.24, 36, 0.28, 0)], [S.cember(0.12, 28, 0.3, 0)], 0.08, 0.02, 0.46)]);
  ekle('kurma kolu', 13.75, [bx, by, 1.15], [[kelebek, M.celik]], [0, -2, 9], { mil: 'anahtar', don: [0, 0, 5] });

  // --- EKSİK PARÇA: çapa
  const cp = S.capaProfil(R.kacis), [px, py] = cp.uc, ucG = (s) => S.katila([[-0.05, 0.17], [0.05, 0.17], [0.05, s > 0 ? -0.05 : 0.02], [-0.05, s > 0 ? 0.02 : -0.05]].map((p) => new T.Vector2(...p)), [], 0.15, 0.01).rotateZ(s * 0.5).translate(s * px * 1.03, py - 0.005, 0);
  const govde = S.birlestir([S.katila(cp.dis, [], 0.13, 0.022), S.katila(S.cember(0.2, 48, 0, 0.02), [S.cember(0.055, 24)], 0.2, 0.025), S.silindir(0.055, 2.3, -0.32, 24)]);
  ekle('ÇAPA', AN.capa, [cx, cy, 0.6], [[govde, M.celik], [S.birlestir([ucG(1), ucG(-1)]), M.yakut]], [0.5, 2.6, 4.2], { mil: 'sarkac', D: 1.9, don: [1.2, 2.4, 0.6], sav: [0, 1, 3] });
  const hayalet = new T.LineSegments(new T.EdgesGeometry(S.katila(cp.dis, [], 0.13, 0), 25), new T.LineBasicMaterial({ transparent: true, depthTest: false, blending: T.AdditiveBlending, toneMapped: false }));
  const dolgu = new T.Mesh(new T.ShapeGeometry(new T.Shape(cp.dis)), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); const h = new T.Group(); h.add(hayalet, dolgu); h.position.set(cx, cy, 0.6); h.renderOrder = 5; kok.add(h);
  return { kok, P, hayalet: h, FAZ };
}

// Mavi çizim: z=0 düzleminde parlayan şerit çizgiler
export function planCizim() {
  const pos = [], uz = [], ind = [], E = (pts, w = 0.022, kapali = true) => { const p = kapali ? [...pts, pts[0]] : pts; let L = 0; const top = p.slice(1).reduce((t, q, i) => t + Math.hypot(q.x - p[i].x, q.y - p[i].y), 0);
    for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (l < 1e-6) continue; const nx = (-dy / l) * w, ny = (dx / l) * w, n = pos.length / 3; for (const [q, s, u] of [[a, 1, L], [a, -1, L], [b, 1, L + l], [b, -1, L + l]]) { pos.push(q.x + nx * s, q.y + ny * s, 0); uz.push(u / top, s, w); } ind.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); L += l; } };
  const V = (...a) => a.map(([x, y]) => new T.Vector2(x, y)), kare = (w, y0, y1) => V([-w, y0], [w, y0], [w, y1], [-w, y1]);
  E(S.cerceve(0), 0.045); E(S.cerceve(0.3), 0.02); E(S.cember(1.99, 96), 0.032); E(S.cember(1.27, 96), 0.02);
  for (const [n, y, q, m] of [[DIS.buyuk, 'buyuk', R.buyuk, MOD.a], [DIS.merkez, 'merkez', R.merkez, MOD.b], [DIS.uc, 'uc', R.uc, MOD.c]]) { E(S.disProfil(n, q, m).map((p) => new T.Vector2(p.x + YER[y][0], p.y + YER[y][1])), 0.011); E(S.cember(0.14, 32, ...YER[y]), 0.014); }
  E(S.kacisProfil(DIS.kacis, R.kacis).map((p) => new T.Vector2(p.x, p.y + YER.kacis[1])), 0.014);
  E(kare(2.5, -6.56, -6.04), 0.035); E(kare(2.33, -6.04, -5.82), 0.02); for (const s of [-1, 1]) { E(V([s * 1.55, -5.82], [s * 1.6, -3.87]), 0.02, false); E(V([s * 1.9, -5.82], [s * 1.84, -3.87]), 0.02, false); E(V([s * 2.25, -6.77], [s * 1.85, -6.77], [s * 1.85, -6.56], [s * 2.25, -6.56]), 0.018); }
  E(S.cember(0.58, 64, 0, YER.capa[1] - 8.17), 0.026); E(V([0, YER.capa[1]], [0, YER.capa[1] - 7.59]), 0.014, false);
  E([...Array(33)].map((_, i) => { const a = (i / 32) * Math.PI; return new T.Vector2(0.84 * Math.cos(a) * (1 - 0.1 * Math.sin(2 * a) * Math.sign(Math.cos(a))), 4.42 + 0.57 * Math.sin(a) ** 0.9); }), 0.028); 
  for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; E(V([1.4 * Math.cos(a), 1.4 * Math.sin(a)], [1.84 * Math.cos(a), 1.84 * Math.sin(a)]), 0.018, false); }
  E(V([-3.1, 4.99], [-3.1, -6.77]), 0.009, false); for (const y of [4.99, -6.77]) E(V([-3.3, y], [-2.9, y]), 0.009, false); E(V([-2.5, -7.25], [2.5, -7.25]), 0.009, false); for (const x of [-2.5, 2.5]) E(V([x, -7.42], [x, -7.08]), 0.009, false);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('k', new T.Float32BufferAttribute(uz, 3)); g.setIndex(ind);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { a: { value: 1 }, c: { value: 1 } }, vertexShader: 'attribute vec3 k;varying vec3 v;void main(){v=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;uniform float a,c;void main(){float e=1.-smoothstep(.45,1.,abs(v.y));float u=step(v.x,c);float bas=u*smoothstep(.06,0.,c-v.x)*step(c,.999);gl_FragColor=vec4(vec3(.16,.72,1.)*(1.1+v.z*16.)*a*e*u+vec3(.8,.95,1.)*3.*bas*a,1.);}' });
  const o = new T.Mesh(g, m); o.renderOrder = 4; o.frustumCulled = false; return o;
}
