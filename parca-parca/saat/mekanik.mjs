// Saatin hesabı: diş sayıları, millerin yeri, dişlilerin iç içe geçmesi ve zaman çizelgesi. Çizim yok, test edilir.
export const BPM = 128, VURUS = 60 / BPM, SON = 32, SURE = SON * VURUS, FPS = 30, TAU = Math.PI * 2;
const D = Math.PI / 180;

// Zaman çizelgesi (vuruş)
export const AN = { kur: 14, calis: 16, dur: 20, capa: 23, tik: 24, dagil: 30.5 };

// Gerçek bir sarkaçlı saatin dişli takımı: kaçış çarkı dakikada 1, yelkovan saatte 1 tur (oran 60)
export const DIS = { buyuk: 96, merkezPinyon: 12, merkez: 80, ucPinyon: 10, uc: 75, kacisPinyon: 10, kacis: 30 };
export const MOD = { a: 3.4 / 96, b: 2.5 / 80, c: 2.1 / 75 };
export const R = {
  buyuk: 1.7, merkezPinyon: MOD.a * 6, merkez: 1.25, ucPinyon: MOD.b * 5, uc: 1.05, kacisPinyon: MOD.c * 5, kacis: 0.85,
};
const ucX = -0.5, ucY = Math.sqrt((R.merkez + R.ucPinyon) ** 2 - ucX ** 2);
const kacisY = ucY + Math.sqrt((R.uc + R.kacisPinyon) ** 2 - ucX ** 2);
export const YER = {
  buyuk: [0, -(R.buyuk + R.merkezPinyon)], merkez: [0, 0], uc: [ucX, ucY], kacis: [0, kacisY],
  capa: [0, kacisY + R.kacis / Math.cos(45 * D)], // çapa 7,5 dişi kucaklar: iki uç ±45°'de
};
export const ORAN = { merkez: 1 / 60, uc: -(DIS.kacisPinyon / DIS.uc), kacis: 1, buyuk: -(1 / 60) * (DIS.merkezPinyon / DIS.buyuk) };

// A dişlisi a açısındayken B'nin dişi A'nın boşluğuna denk gelsin
export function esle(pa, na, aciA, pb, nb) {
  const yon = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]), fa = (yon - aciA) / (TAU / na);
  return yon + Math.PI - (0.5 - fa) * (TAU / nb);
}
const kacis0 = 9 * D; // duruşta bir diş, çapanın sağ ucunda
const uc0 = esle(YER.kacis, DIS.kacisPinyon, kacis0, YER.uc, DIS.uc);
const merkez0 = esle(YER.uc, DIS.ucPinyon, uc0, YER.merkez, DIS.merkez);
const buyuk0 = esle(YER.merkez, DIS.merkezPinyon, merkez0, YER.buyuk, DIS.buyuk);
export const FAZ = { kacis: kacis0, uc: uc0, merkez: merkez0, buyuk: buyuk0 };

export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const yumusak = (x) => { x = kis(x); return x * x * (3 - 2 * x); };

// Yelkovanın boşalma sırasında attığı tur: 16. vuruşta başlar, hızlanır, 20'de çat diye durur
export const BOSALMA_TURU = 3;
const bosalma = (b) => BOSALMA_TURU * kis((b - AN.calis) / (AN.dur - AN.calis)) ** 2;
// Kaçış çarkının tık sayısı: her vuruşta yarım diş (6°), hızlı adım ve küçük geri tepme
export function tik(b) {
  if (b < AN.tik) return 0;
  const n = Math.floor(b), x = (b - n) / 0.13;
  return n - AN.tik + (x < 1 ? yumusak(x) : 1 + 0.06 * Math.exp(-(x - 1) * 2.2) * Math.sin((x - 1) * 5));
}
export const sarkac = (b) => (b < AN.capa ? 0 : 5 * D * yumusak((b - AN.capa) / 1.6) * Math.sin(Math.PI * b));
export function acilar(b) {
  const tur = bosalma(b), kacisDon = -(tur * 60 * TAU + tik(b) * 6 * D), m = -(tur * TAU) + (-(tik(b) * 6 * D)) / 60;
  return {
    kacis: FAZ.kacis + kacisDon, uc: FAZ.uc + kacisDon * ORAN.uc, merkez: FAZ.merkez + kacisDon * ORAN.merkez, buyuk: FAZ.buyuk + kacisDon * ORAN.buyuk,
    yelkovan: -60 * D + m, akrep: -(215 * D) + m / 12, saniye: -(tur * 60 * TAU + tik(b) * 6 * D), sarkac: sarkac(b), anahtar: -anahtar(b) * (TAU / 3),
  };
}
// Kurma kolu: 14, 14.5 ve 15'te birer çeyrek dönüş
export const anahtar = (b) => [0, 0.5, 1].reduce((t, k) => t + yumusak((b - AN.kur - k) / 0.3), 0);

// Parçanın uçuşu: uzaktan gelir, B vuruşunda oturur, küçük sekme; sonda dışarı savrulur
export function ucus(p, b) {
  const s = (b - p.B + p.D) / p.D;
  if (s < 0) return null;
  if (b >= AN.dagil + p.gec) {
    const u = (b - AN.dagil - p.gec) / (SON - 0.15 - AN.dagil - 0.6);
    return u >= 1 ? null : { uzak: 0, don: 0, sav: u * u * (0.35 + 0.65 * u), isik: 0 };
  }
  if (s < 1) return { uzak: (1 - s) ** 1.3, don: (1 - s) ** 1.5, sav: 0, isik: 0 };
  const x = b - p.B;
  return { uzak: 0.012 * Math.exp(-9 * x) * Math.sin(22 * x), don: 0, sav: 0, isik: Math.exp(-5.5 * x) };
}
export const sayac = (parcalar, b) => parcalar.reduce((n, p) => n + (b >= p.B ? 1 : 0), 0);

// Kamera: [vuruş, hedef x, y, z, uzaklık, yan açı, yükseklik]
export const KAMERA = [
  [0, 0, -0.44, 0, 32, 0, 0], [2.3, 0, -1.7, 0, 25, -0.2, 0.12], [3.6, 0, -1, 0, 19, -0.5, 0.2], [5.2, 0, -0.9, 0, 13, -0.58, 0.17],
  [6.6, 0, 1.3, 0, 11.5, -0.3, 0.12], [8, 0, 0.3, 1, 11.5, -0.05, 0.05], [10.6, 0, 0.05, 1, 9, 0.3, 0.14], [12.4, 0, -0.5, 0, 19, 0.5, 0.12],
  [13.6, 0, 0.7, 0, 19, 0.5, 0.14], [14.9, 0, 0.2, 0, 17, 0.32, 0.1], [16, 0, 0, 0, 22, 0.12, 0.06], [18, 0, 0.5, 0.8, 12.5, -0.12, 0.06],
  [19.8, 0, 2.3, 0.6, 8.5, -0.24, 0.08], [21, 0, 3, 0.6, 6.8, -0.3, 0.16], [23, 0, 3.02, 0.6, 6.1, -0.38, 0.22], [25.5, 0, 2.97, 0.6, 6.3, -0.31, 0.18],
  [28.8, 0, -0.3, 0, 27.5, -0.5, 0.11], [30.4, 0, -0.44, 0, 31, -0.24, 0.07], [31.5, 0, -0.44, 0, 32, -0.02, 0.005], [32, 0, -0.44, 0, 32, 0, 0],
];
const egim = KAMERA.map((k, i) => k.map((v, j) => {
  if (j === 0 || i === 0 || i === KAMERA.length - 1) return 0;
  const a = (v - KAMERA[i - 1][j]) / (k[0] - KAMERA[i - 1][0]), c = (KAMERA[i + 1][j] - v) / (KAMERA[i + 1][0] - k[0]);
  return a * c <= 0 ? 0 : (2 * a * c) / (a + c); // tekdüze eğri: kamera hiç geri sekmez
}));
export function kamera(b) {
  b = kis(b, 0, SON); let i = 0; while (i < KAMERA.length - 2 && KAMERA[i + 1][0] <= b) i++;
  const p = KAMERA[i], q = KAMERA[i + 1], h = q[0] - p[0], t = (b - p[0]) / h, t2 = t * t, t3 = t2 * t;
  return p.slice(1).map((v, n) => { const j = n + 1; return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * h * egim[i][j] + (-2 * t3 + 3 * t2) * q[j] + (t3 - t2) * h * egim[i + 1][j]; });
}
export const alarm = (b) => yumusak((b - AN.calis - 0.4) / 2) * (1 - yumusak((b - AN.capa) / 0.8));
export const plan = (b) => (b < 16 ? 1 - 0.72 * yumusak((b - 1.6) / 1.6) - 0.28 * yumusak((b - 4.5) / 2.5) : yumusak((b - AN.dagil - 0.1) / 1.1)); // mavi çizimin görünürlüğü
