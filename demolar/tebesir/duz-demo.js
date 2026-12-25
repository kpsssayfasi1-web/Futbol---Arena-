// 14,5 sn dikey deneme: düz, kalın kontürlü çizim. Hareket saniyede 10 kare ile, tebeşir animasyonu gibi.
import { cizgi, RENK as R } from './tebesir.js'; import { yaz } from './harf.js'; import { GEMI, SU, dalga, KRAL, yerlestir } from './gemi2.js';
export const AYAR = { W: 9, H: 16, en: 1080, boy: 1920, fps: 30, sure: 14.5, tema: 'siyah' };
const k = (x) => Math.max(0, Math.min(1, x)); const ar = (t, [a, b]) => k((t - a) / (b - a)); const yum = (x) => x * x * (3 - 2 * x);
export const Z = { baslik: [-0.35, 0.8], tarih: [0.8, 1.4], gemi: [1.4, 3.9], su: [3.9, 4.6], kral: [4.7, 6.0], balon: [6.0, 6.8], ruzgar: [6.9, 7.4], bat: [7.3, 9.9], silgi: [10.0, 11.4], son: [11.5, 13.1] };
const X = 330; const Y = 1130; const s = 1.06; // gemi yeri
const ruz = (x, y, m) => cizgi([[x, y], [x + 130 * m, y - 14], [x + 235 * m, y + 8], [x + 300 * m, y - 28], [x + 270 * m, y - 66], [x + 236 * m, y - 36]], { w: 18, renk: R.mavi, yuvarlak: true, basinc: 0.9 });
const balonK = [[810, 2300], [1180, 2262], [1570, 2300], [1680, 2440], [1600, 2612], [1040, 2640], [890, 2745], [870, 2622], [760, 2460]];
export const IZ = {
  baslik: yaz('Vasa', 900, 745, 370, { stil: 'golge', kal: 0.21, ikinci: R.kirmizi, hiza: 'orta' }), tarih: yaz('10 Ağustos 1628', 900, 985, 118, { renk: R.sari, hiza: 'orta' }),
  balon: [cizgi(balonK, { w: 20, yuvarlak: true, kapali: true, basinc: 0.95 }), ...yaz('Acele', 1215, 2435, 122, { hiza: 'orta', tohum: 3 }), ...yaz('edin!', 1215, 2595, 122, { hiza: 'orta', renk: R.kirmizi, tohum: 5 })],
  ruzgar: [ruz(120, 1270, 1), ruz(90, 1400, 1.05), ruz(130, 1520, 0.8)],
  son: [...yaz('Yalnızca', 900, 2330, 130, { hiza: 'orta' }), ...yaz('1.300 metre', 900, 2580, 172, { hiza: 'orta', renk: R.kirmizi, kal: 0.2 }), ...yaz('gidebildi.', 900, 2790, 130, { hiza: 'orta', tohum: 4 })],
  gemi: GEMI.flatMap((g) => g.iz), su: SU.flatMap((q) => dalga(...q).iz), kral: KRAL.flatMap((q) => q.iz),
};
const boy = (g) => g.iz.reduce((t, i) => t + i.boy, 0) ** 0.8;
// katmanları sırayla çizer: önceki biter, sonraki başlar
const sirali = (katman, x, y, m, oran, ek) => { const T = katman.reduce((t, g) => t + boy(g), 0); let kal = oran * T; return yerlestir(katman, x, y, m, 1, ek).map((q, i) => { const b = boy(katman[i]); const o = kal > b - 1e-6 ? 1 : k(kal / b); kal -= b; return { ...q, oran: o }; }); };
const iz = GEMI.flatMap((g) => g.iz.filter((i) => i.w >= 12 && i.w < 22).map((i) => ({ ...i, w: 8, basinc: 0.36, renk: R.beyaz }))); // silik iz
// silgi yolu: yatay geçişler, kenarda bir sıra aşağı
const silY = []; for (let q = 0; q < 6; q++) for (let i = 0; i <= 26; i++) { const u = i / 26; silY.push([0.1 + (q % 2 ? 1 - u : u) * 8.8, 9.45 + q * 1.15 + Math.sin(u * 3.1) * 0.05]); }
export function durum(t) {
  const a = Math.floor(t * 10) / 10; const adim = Math.floor(t * 6); // hareket 10, çizgi titremesi 6 kare/sn
  const yuz = yum(k((a - 4.6) / 0.6)); const bat = yum(ar(a, Z.bat)); const sil = ar(t, Z.silgi);
  const aci = Math.sin(a * 2.1) * 0.022 * yuz * (1 - bat) + 0.2 * yum(k(bat * 1.8)); const c = Math.cos(aci); const n = Math.sin(aci); const cx = 520; const cy = 660;
  const ek = [c, n, -n, c, cx - c * cx + n * cy, cy - n * cx - c * cy + Math.sin(a * 2.6) * 7 * yuz + bat ** 1.7 * 860];
  const su = (i) => { const d = dalga(SU[i][0] + Math.sin(a * 2.4 + i * 2) * 7 * yuz, SU[i][1] + a * (i ? 0.55 : -0.4) * yuz, SU[i][2], SU[i][3], SU[i][4]); return yerlestir([d], X, Y, s, k(ar(t, Z.su) * 2 - i)).map((q) => ({ ...q, canli: yuz > 0 })); };
  const gemi = bat < 1 ? sirali(GEMI, X, Y, s, ar(t, Z.gemi), ek).map((q) => ({ ...q, canli: yuz > 0, kirp: [0, 0, 1800, Y + 745 * s] })) : [];
  const silik = { izler: iz, oran: 1, mat: [s, 0, 0, s, X, Y] };
  const tahta = [
    { izler: IZ.baslik, oran: ar(t, Z.baslik) }, { izler: IZ.tarih, oran: ar(t, Z.tarih) },
    ...(t > Z.bat[0] && !sil ? [silik] : []), { izler: IZ.ruzgar, oran: ar(t, Z.ruzgar), canli: true },
    ...su(0), ...gemi, ...su(1), ...sirali(KRAL, 120, 2270, 1.5, ar(t, Z.kral)).map((q) => ({ ...q, canli: t > Z.balon[0] })), { izler: IZ.balon, oran: ar(t, Z.balon) },
  ];
  const [sx, sy] = silY[Math.min(silY.length - 1, Math.floor(sil * silY.length))]; const yak = yum(k(t / 5)); const kay = Math.sin(t * 0.45);
  return { zaman: t, adim, tahta, sonra: [...(sil ? [silik] : []), { izler: IZ.son, oran: ar(t, Z.son) }], silme: sil > 0 ? { yol: silY, oran: sil, w: 1.32 } : null, silgi: sil > 0 && sil < 1 ? { p: [sx - 4.5, 8 - sy, 0.32], a: 0.2 } : null,
    kamera: { p: [-0.9 * kay, -0.2 - 0.5 * yak, 21.4 + 2 * yak], h: [0, -0.1, 0], fov: 36 } };
}
