// "Işık anlatıyor" demosu: Topalov – Shirov 1998, 47...Fh3 (shirov-fili Short'unun ilk 14,6 sn'lik yeni kurgusu).
// Bütün zamanlar döngüseldir: son kare ilk kareye bağlanır (fil havada). Ses: vo/shirov-fili kayıtları.
export const T = 14.6;
// fil: 13.0'te f5'ten kalkar, döngü başa sarınca 1.25'te h3'e iner; 2.62–3.12 arasında geri sarılır
export const FLY = { up: 13.0, land: 1.25, back: 2.62, backDur: 0.5 };
export const FEN = '8/8/4kpp1/3p1b2/p6P/2B5/6P1/6K1 b - - 2 47';

const L = (at, src, words) => ({ at, src, words });
export const LINES = [
  L(0.1, ['01.mp3', 0, 2.52], [['Shirov', 0, 0.48], ['son', 0.48, 0.86], ['filini', 0.86, 1.2], ['bedavaya', 1.2, 1.74], ['bırakıyor.', 1.74, 2.42]]),
  L(3.05, ['04.mp3', 0, 4.02], [['Kazanmak', 0, 0.62], ['için', 0.62, 0.92], ['siyah', 0.92, 1.32], ['şahın', 1.32, 1.64], ['ortadaki', 1.64, 2.18], ['e4', 2.18, 2.7], ['karesine', 2.7, 3.08], ['girmesi', 3.08, 3.46], ['gerekiyor.', 3.46, 3.94]]),
  L(7.2, ['05.mp3', 0, 4.41], [['Beyaz', 0, 0.48], ['şah', 0.48, 0.76], ['da', 0.76, 0.86], ['oraya', 0.86, 1.24], ['koşuyor.', 1.24, 1.76], ['Üstelik', 2.0, 2.46], ['siyahın', 2.46, 2.94], ['yolunu', 2.94, 3.28], ['kendi', 3.28, 3.62], ['fili', 3.62, 3.94], ['kapatıyor.', 3.94, 4.36]]),
  L(11.85, ['08.mp3', 0, 2.58], [['Shirov', 0, 0.42], ['ise', 0.42, 0.8], ['filini', 0.8, 1.2], ['piyonun', 1.2, 1.68], ['ağzına', 1.68, 2.1], ['koyuyor.', 2.1, 2.52]]),
];
export const MOODS = [[0, 'neutral'], [1.35, 'shock'], [3.2, 'think'], [5.3, 'smile'], [8.4, 'worried'], [11.9, 'think'], [13.2, 'excited']];

// ışıkların açılış anları (sesteki sahne ışığı "klık"ları da bunları kullanır)
export const CUES = { king: 3.95, e4: 5.2, wking: 7.2, f2: 8.05, e3: 8.4, back: 9.55, free: 13.05 };

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
// sahne ışığı: hızla açılır, hafifçe taşar, oturur
const on = (t, at) => { if (t < at) return 0; const a = t - at; return 1 - Math.exp(-a / 0.07) + 0.35 * Math.exp(-a / 0.16) * clamp(a / 0.05); };
const gate = (t, a, b, out = 0.5) => on(t, a) * (1 - smooth(t, b, b + out));

export function bishop(t) {
  const F = { x: 1.5, z: -0.5 }, H = { x: 3.5, z: 1.5 };
  const mix = (k, y) => ({ x: lerp(F.x, H.x, k), z: lerp(F.z, H.z, k), y });
  if (t >= FLY.back && t < FLY.back + FLY.backDur) { const k = smooth(t, FLY.back, FLY.back + FLY.backDur); return mix(1 - k, 0.35 * Math.sin(Math.PI * k)); }
  if (t >= FLY.land && t < FLY.back) return mix(1, 0);
  if (t >= FLY.back && t < FLY.up) return mix(0, 0);
  const p = ((t >= FLY.up ? t : t + T) - FLY.up) / (FLY.land + T - FLY.up); // 0..1: ağır çekim süzülüş, sonda hızlı iniş
  const k = smooth(p, 0.04, 0.93);
  const y = 1.05 * smooth(p, 0, 0.32) * (1 - Math.pow(smooth(p, 0.62, 1.02), 1.6));
  return mix(k, p > 0.995 ? 0 : y);
}

// kamera hedefleri: main.js yaylı izler ve ikinci döngüyü kullanır, böylece son kare ilk kareye kusursuz bağlanır
const SHOTS = [
  [0, { x: 2.95, y: 0.5, z: 1.7, d: 13.2, az: 28, el: 25, ap: 0.135 }],
  [1.5, { x: 2.9, y: 0.4, z: 1.7, d: 13.8, az: 22, el: 31, ap: 0.12 }],
  [2.45, { x: 0.95, y: 0, z: 0.2, d: 24, az: -3, el: 58, ap: 0.05 }],
  [4.4, { x: 0.7, y: 0, z: -0.1, d: 21, az: 2, el: 54, ap: 0.07 }],
  [6.9, { x: 1.5, y: 0.1, z: 1.75, d: 19.5, az: 13, el: 45, ap: 0.09 }],
  [8.95, { x: 0.75, y: 0.25, z: -0.2, d: 16.8, az: -20, el: 33, ap: 0.12 }],
  [11.0, { x: 0.85, y: 0.3, z: -0.15, d: 15.6, az: -15, el: 34, ap: 0.12 }],
  [13.3, { x: 2.95, y: 0.6, z: 1.6, d: 13.2, az: 30, el: 25, ap: 0.135 }],
];
export function shot(t) { let s = SHOTS[0][1]; for (const [at, p] of SHOTS) if (at <= t) s = p; return s; }

// ışık yoğunlukları (0–1); konumlar main.js'de
export function lights(t) {
  const b = bishop(t);
  const rew = smooth(t, 2.5, 2.75);
  const close = Math.max(1 - rew, smooth(t, 13.2, 14.2)); // yakın plan: fil ve piyonun ışığı
  const wide = rew * (1 - smooth(t, 13.0, 13.9));
  return {
    key: { x: lerp(2.6, b.x, 0.5), z: lerp(1.9, b.z, 0.4), wide, k: Math.max(close, 0.17 * wide * (1 - 0.6 * smooth(t, 9.3, 9.9))) * (1 + 0.45 * Math.exp(-Math.max(0, t - FLY.land) / 0.18) * (t >= FLY.land && t < 2.5 ? 1 : 0)) },
    amb: 0.34 * close + wide * lerp(0.95, 0.5, smooth(t, 9.3, 9.9)),
    king: 0.9 * gate(t, CUES.king, 7.0) + 0.75 * gate(t, 9.66, 13.0),
    e4: gate(t, CUES.e4, 9.35, 0.3) + 1.25 * gate(t, CUES.free, 13.9, 0.5),
    wking: gate(t, CUES.wking, 9.2),
    f2: 0.85 * gate(t, CUES.f2, 9.1),
    e3: 0.85 * gate(t, CUES.e3, 9.2),
    back: gate(t, CUES.back, 13.5, 0.7),
    glyph: gate(t, CUES.e4 + 0.05, 7.6, 0.6),
    tag: smooth(t, 2.75, 2.95) * (1 - smooth(t, 4.2, 4.5)),
  };
}
