// KAAN videosunun zaman çizelgesi, kamerası ve kalp atışı. Çizim yok, test edilir.
export const BPM = 120, VURUS = 60 / BPM, SON = 60, SURE = 30, FPS = 30, TAU = Math.PI * 2;
export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const yumusak = (x) => { x = kis(x); return x * x * (3 - 2 * x); };
// kapak: son parça kalbi örter; sizinti: ışık panel aralarından yayılır; ates: motorlar; sil: uçak çizime döner
export const AN = { motor: 13, kokpit: 24, deri: 28, kanat: 32, kuyruk: 39, kapak: 46, sizinti: 46.9, ates: 48, kalk: 50, sil: 57.3, bos: 59.3 };

// Uçuş: parça B vuruşunda oturur. Başta oturanlar önceki turun sonunda yola çıkar (döngü)
export function ucus(p, b) {
  if (b > SON + p.B - p.D) b -= SON; else if (b >= AN.bos) return null;
  const s = (b - p.B + p.D) / p.D; if (s < 0) return null;
  if (s < 1) return { uzak: (1 - s) ** 1.35, don: (1 - s) ** 1.6, isi: 0, boy: kis(s / 0.18) };
  const x = b - p.B; return { uzak: 0.006 * Math.exp(-9 * x) * Math.sin(24 * x), don: 0, isi: Math.exp(-2.6 * x), boy: 1 };
}
// Kalp: her vuruşta "güm-güm"
export function nabiz(b) { const x = ((b % 1) + 1) % 1; return Math.exp(-7 * x) + 0.55 * (x > 0.3 ? Math.exp(-9 * (x - 0.3)) : 0); }
export const ates = (b) => (b < AN.ates ? 0 : yumusak((b - AN.ates) / 0.25) * (1 - yumusak((b - 58) / 1)));
export const sizinti = (b) => yumusak((b - AN.sizinti) / 0.2) * (1 - 0.85 * yumusak((b - AN.ates) / 3)) * (1 - yumusak((b - 57) / 1)); // panel aralarındaki ışığın gücü
export const dalga = (b) => 13 * kis((b - AN.sizinti) / 1.05) ** 1.3; // ışığın kalpten uzaklığı (m)
export const silme = (b) => (b < AN.sil || b >= AN.bos ? -99 : -11 + 23 * yumusak((b - AN.sil) / (AN.bos - AN.sil))); // burundan kuyruğa silinme çizgisi
export const plan = (b) => (b < 20 ? 1 - yumusak((b - 1.5) / 5) : yumusak((b - AN.sil + 0.2) / 1.9)); // mavi çizim
export const karart = (b) => yumusak((b - 45.2) / 0.9) * (1 - 0.55 * yumusak((b - AN.ates) / 0.5)) * (1 - yumusak((b - 52) / 4));
export const pist = (b) => yumusak((b - AN.ates) / 1) * (1 - yumusak((b - 56.8) / 1.5));
export const yol = (b) => { const x = Math.max(0, b - AN.ates - 0.4); return x < 6 ? 1.15 * x * x : 41.4 + 13.8 * (x - 6); }; // pistte alınan yol (m)
export const yuksel = (b) => 2.6 * yumusak((b - AN.kalk - 1) / 3) * (1 - yumusak((b - 55.4) / 3.2));
export const teker = (b) => yumusak((b - 52) / 1.6); // iniş takımı toplanır
export const donus = (b) => { const k = (a, h) => h * Math.max(0, b - a) ** 2 / (1 + Math.max(0, b - a)); return 0.9 * k(18, 1) + 5 * k(AN.ates - 0.6, 1); }; // türbinlerin açısı

// Kamera: [vuruş, hedef x, y, z, uzaklık, yan açı, yükseklik açısı]; 90° = tam tepeden
const U = Math.PI / 2;
export const KAMERA = [
  [0, 0, 0, 0, 56, 0, U], [1.5, 0, 0, -0.2, 50, -0.05, 1.5], [3.8, 0, 0, -0.3, 37, -0.55, 1.05], [5.8, 0, 0, 0, 33, -1.2, 0.92], [7.2, 0, -0.2, -1.2, 27, -2.05, 0.6], [8.7, 0, -0.4, -2.2, 23, -2.62, 0.25],
  [10.6, 0, 0, -1.2, 11, -2.72, 0.62], [12.4, 0, 0.1, -0.6, 10, -2.1, 0.75], [14.5, 0, 0, 3.4, 17, -1.0, 0.72], [18, 0, 0, 4.8, 15.5, -0.5, 0.62], [21, 0, 0, 6, 13.5, 0.42, 0.52],
  [22.4, 0, 0, 4.6, 17, 0.85, 0.85], [23.9, 0, 0, -2.4, 18, 1.8, 0.98], [25.7, 0, 0.3, -6.4, 9.5, 2.55, 0.66], [27.6, 0, 0.3, -6.2, 9, 2.95, 0.72], [29.7, 0, 0, -3, 22, 2.45, 0.72], [32.2, 0, 0, 0.6, 43, 1.2, 1.2],
  [35, 0, 0, 1, 50, 0.35, 1.3], [37.6, 0, 0, 1, 42, -0.35, 0.95], [40, 0, 0.5, 4.5, 30, -0.72, 0.42], [41.5, 0, 0.3, 1.6, 28, -1.3, 0.66], [43, 0, 0.4, -5, 17, -2.15, 0.42], [44.2, 0, 0.4, -5, 13.5, -2.5, 0.52],
  [45.5, 0, 0.5, -1.4, 8.5, -2.78, 0.85], [46.6, 0, 0.4, -1, 11, -2.9, 0.95], [48, 0, 0.3, 2, 33, -2.2, 0.55], [49.6, 0, 0.2, 5, 29, -0.75, 0.16], [51.5, 0, 0.6, 3.5, 33, -0.12, 0.2],
  [54, 0, 1, 1.5, 44, 0.3, 0.75], [57, 0, 0, 0.3, 56, 0.04, 1.52], [58.5, 0, 0, 0, 56, 0, U], [60, 0, 0, 0, 56, 0, U],
];
const egim = KAMERA.map((k, i) => k.map((v, j) => {
  if (j === 0 || i === 0 || i === KAMERA.length - 1) return 0;
  const a = (v - KAMERA[i - 1][j]) / (k[0] - KAMERA[i - 1][0]), c = (KAMERA[i + 1][j] - v) / (KAMERA[i + 1][0] - k[0]); return a * c <= 0 ? 0 : (2 * a * c) / (a + c);
}));
export function kamera(b) {
  b = kis(b, 0, SON); let i = 0; while (i < KAMERA.length - 2 && KAMERA[i + 1][0] <= b) i++;
  const p = KAMERA[i], q = KAMERA[i + 1], h = q[0] - p[0], t = (b - p[0]) / h, t2 = t * t, t3 = t2 * t;
  return p.slice(1).map((v, n) => { const j = n + 1; return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * h * egim[i][j] + (-2 * t3 + 3 * t2) * q[j] + (t3 - t2) * h * egim[i + 1][j]; });
}
