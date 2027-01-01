// KAAN'ın dış yüzeyi (metre): boy 20,3, kanat açıklığı 13,4. x sağ, y yukarı, burun -z. Çizim yok, test edilir.
import { kis, yumusak } from './zaman.mjs';
export const ara = (T) => (z) => { let i = 0; while (i < T.length - 2 && z > T[i + 1][0]) i++; const [a, p] = T[i], [b, q] = T[i + 1]; const m = (k) => (k <= 0 || k >= T.length - 1 ? (k <= 0 ? (T[1][1] - T[0][1]) / (T[1][0] - T[0][0]) : (T[k][1] - T[k - 1][1]) / (T[k][0] - T[k - 1][0])) : tek(T, k)), h = b - a, t = kis((z - a) / h), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * m(i + 1); };
const tek = (T, k) => { const a = (T[k][1] - T[k - 1][1]) / (T[k][0] - T[k - 1][0]), c = (T[k + 1][1] - T[k][1]) / (T[k + 1][0] - T[k][0]); return a * c <= 0 ? 0 : (2 * a * c) / (a + c); };

export const Z0 = -10.15, KALP = [0, 0.12, -1.1], MOTOR = { x: 0.98, y: -0.02, r: 0.6, z: 2.5 }, ZEMIN = -1.85;
export const W1 = ara([[-10.15, 0.015], [-9.6, 0.27], [-8.7, 0.54], [-7.6, 0.8], [-6.2, 1.02], [-5, 1.16], [-4.2, 1.25], [-3, 1.3], [9, 1.3]]); // ön gövdenin yarı eni
export const W2 = ara([[-4.4, 1.96], [-3.5, 2.08], [-2.3, 2.28], [5.6, 2.28], [7.2, 2.16], [8.4, 1.98], [9.4, 1.92]]); // hava alıkları ve motor gövdesi
export const yc = ara([[-10.15, 0], [-8, 0.04], [-5, 0.16], [-3.5, 0.24], [0, 0.14], [5, 0.1], [9.4, 0]]); // keskin yan kenarın yüksekliği
const hT = ara([[-10.15, 0.02], [-9.5, 0.26], [-8.7, 0.45], [-7.6, 0.66], [-6, 0.8], [-4, 1.02], [-2.5, 1.08], [0, 1.02], [3, 0.9], [6, 0.66], [8.4, 0.42], [9.4, 0.3]]);
const hB = ara([[-10.15, -0.02], [-9.5, -0.2], [-8, -0.42], [-6, -0.6], [-4, -0.72], [-2, -0.86], [5, -0.88], [7, -0.78], [8.4, -0.62], [9.4, -0.4]]);
const hN = ara([[-4.4, 0.56], [-2, 0.72], [1, 0.8], [5, 0.8], [7, 0.72], [8.4, 0.58], [9.4, 0.4]]);
export const kenar = (z) => 0.12 * yumusak((z + 2.6) / 0.8) * (1 - yumusak((z - 5) / 1.2));
export const ustCekirdek = (x, z) => { const u = kis(Math.abs(x) / W1(z)), c = yc(z); return c + (hT(z) - c) * (1 - u ** (1.75 + 0.6 * yumusak((z + 8) / 5))); };
export const ustYan = (x, z) => { const a = Math.abs(x), u = kis(a / W2(z)), c = yc(z) + kenar(z); return c + (hN(z) - c) * (1 - u ** 4.5) + 0.12 * Math.exp(-(((a - 0.98) / 0.5) ** 2)) * yumusak((z - 1) / 3); };
export const ust = (x, z) => { const a = ustCekirdek(x, z), b = ustYan(x, z), k = 0.1, h = Math.max(0, k - Math.abs(a - b)) / k; return Math.max(a, b) + h * h * k * 0.25; };
export const altOn = (x, z) => { const u = kis(Math.abs(x) / W1(z)), c = yc(z); return c + (hB(z) - c) * (1 - u ** 2.6); };
export const alt = (x, z) => { const u = kis(Math.abs(x) / W2(z)), c = yc(z) - kenar(z); return c + (hB(z) - c) * (1 - u ** 5); };
export const agiz = (x) => -4.35 + 0.95 * kis((Math.abs(x) - 1.15) / 0.9); // hava alığının eğik ağzı
// Kabin camı
export const camEn = ara([[-7.75, 0], [-7.1, 0.34], [-6.2, 0.47], [-5.2, 0.45], [-4.4, 0.27], [-3.9, 0]]);
const camBoy = ara([[-7.75, 0], [-7, 0.27], [-6.1, 0.52], [-5.2, 0.48], [-4.4, 0.22], [-3.9, 0]]);
export const cam = (u, z) => [u * camEn(z), ustCekirdek(camEn(z), z) + camBoy(z) * Math.sqrt(Math.max(0, 1 - u * u)) + 0.02, z];
// Kanat: n 0 kökte 1 uçta, c 0 hücum 1 firar kenarı
export const KANAT = { x0: 2.28, x1: 6.7, le0: -2.3, le1: 2.6, te0: 5.6, te1: 4.1 };
const prof = (c) => 2.6 * Math.sqrt(kis(c)) * (1 - kis(c));
export const kanat = (n, c, y, s) => { const K = KANAT, l = K.le0 + (K.le1 - K.le0) * n, t = K.te0 + (K.te1 - K.te0) * n; return [s * (K.x0 + (K.x1 - K.x0) * n), 0.12 - 0.1 * n + y * ((0.17 - 0.13 * n) * prof(c) + 0.012), l + (t - l) * c]; };
export const kanatIc = (n, c, y, s, r) => { const p = kanat(n, c, 0, s), h = Math.max(0, (0.17 - 0.13 * n) * prof(c) - r - 0.022); p[1] += y * h; return p; }; // iskelet, kaplamanın altında kalır
// Yatay kuyruk ve dikey kuyruk
export const yatay = (n, c, y, s) => { const l = 6 + 2.5 * n, t = 9.85 - 0.25 * n; return [s * (2.06 + 2.75 * n), 0.02 + y * ((0.08 - 0.055 * n) * prof(c) + 0.01), l + (t - l) * c]; };
export const DIK = { x: 1.78, y: 0.55, egim: 0.47, boy: 2.75 };
export const dikey = (n, c, y, s) => { const l = 4.1 + 2.5 * n, t = 7.95 + 0.5 * n, h = n * DIK.boy, k = y * ((0.1 - 0.065 * n) * prof(c) + 0.01), C = Math.cos(DIK.egim), S = Math.sin(DIK.egim); return [s * (DIK.x + h * S + k * C), DIK.y + h * C - k * S, l + (t - l) * c]; };
// Hava kanalı: ağızda köşeli, motorda yuvarlak. a: açı, t: 0 ağız 1 motor
export const kanal = (a, t, s, q = 0) => { const k = yumusak(t), e = 2 / (5 - 3 * yumusak(t * 1.4)), C = Math.cos(a), S = Math.sin(a), P = (v) => Math.sign(v) * Math.abs(v) ** e, rx = 0.35 + 0.23 * k + q, ry = 0.38 + 0.2 * k + q, x = 1.58 + (MOTOR.x - 1.58) * k + rx * P(C) + 0.1 * (1 - k) * S, y = -0.06 + 0.04 * k + ry * P(S); return [s * x, y, agiz(x) * (1 - t) * (1 - 0.0) + MOTOR.z * t + 0.05]; };
// Teknik çizim çizgileri (yarım plan, x >= 0)
export function planCizgi() {
  const d = (f, a, b, n) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n)), K = KANAT;
  const dis = [...d((z) => [W1(z), z], Z0, -4.3, 30), [1.3, -4.25], [2.06, -3.55], ...d((z) => [W2(z), z], -3.5, K.le0, 6), [K.x1, K.le1], [K.x1, K.te1], [K.x0, K.te0], [2.2, 6.1], [4.81, 8.5], [4.81, 9.6], [2.06, 9.85], [1.95, 9.4], [1.62, 9.3]];
  const noz = d((a) => [0.98 + 0.6 * Math.cos(a), 9.45 + 0.28 * Math.sin(a)], 0, Math.PI, 14);
  return { dis: [...dis, ...noz, [0.38, 8.9], [0, 8.5]], ic: [d((z) => [camEn(z), z], -7.75, -3.9, 20), [[1.25, -4.3], [1.25, 8.4]], [[K.x0, K.le0], [K.x0, K.te0]], d((a) => [0.98 + 0.6 * Math.cos(a), 2.5 + 0.16 * Math.sin(a)], 0, Math.PI * 2, 24), [[0.38, 2.5], [0.38, 9.4]], [[1.58, 2.5], [1.58, 9.4]], [[K.x0, 4.3], [6.7, 3.55]], [[K.x0, -1], [6.55, 3]], [[DIK.x, 4.1], [DIK.x + 1.24, 6.6], [DIK.x + 1.24, 8.45], [DIK.x, 7.95], [DIK.x, 4.1]], [[2.06, 6], [2.06, 9.85]]] };
}
