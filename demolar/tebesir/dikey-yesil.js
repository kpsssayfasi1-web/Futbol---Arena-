// 14 sn'lik dikey deneme: çizilir -> tahtadan çıkar -> rüzgâr -> batar -> silgi -> "1.300 metre"
import { cizgi, yazi, RENK as R } from './tebesir.js';
import { PARCALAR } from './gemi.js';
export const AYAR = { W: 9, H: 16, en: 1080, boy: 1920, fps: 30, sure: 14, tema: 'yesil', gemi: { olcek: 0.0054, x: 0, y: -0.9 } };
const k = (x) => Math.max(0, Math.min(1, x)); const ar = (t, a, b) => k((t - a) / (b - a)); export const yum = (x) => x * x * (3 - 2 * x); const kar = (a, b, x) => a + (b - a) * x;
const baslik = [yazi('VASA', 900, 760, 420, { font: 'Caveat Brush', basinc: 0.86, hiza: 'center' }), cizgi([[545, 822], [900, 804], [1265, 826]], { w: 13, renk: R.sari })];
const tarih = [yazi('10 Ağustos 1628', 900, 985, 136, { renk: R.sari, hiza: 'center' })];
const ruz = (x, y, s) => cizgi([[x, y], [x + 150 * s, y - 14], [x + 270 * s, y + 8], [x + 345 * s, y - 26], [x + 315 * s, y - 68], [x + 272 * s, y - 40], [x + 296 * s, y - 16]], { w: 9, renk: R.mavi, basinc: 0.85 });
const ruzgar = [ruz(200, 1300, 1), ruz(160, 1440, 1.1), ruz(215, 1570, 0.85)];
const son = [yazi('Yalnızca', 900, 2290, 150, { hiza: 'center' }), yazi('1.300 metre', 900, 2550, 280, { renk: R.kirmizi, hiza: 'center', basinc: 0.9 }), yazi('gidebildi.', 900, 2750, 150, { hiza: 'center' }), cizgi([[410, 2602], [900, 2584], [1400, 2608]], { w: 12, renk: R.kirmizi })];
// tahtadan ayrılan geminin geride bıraktığı silik iz
const o = AYAR.gemi.olcek * 200; const iz = PARCALAR.filter((p) => p.gemi).flatMap((p) => p.iz.filter((i) => i.w < 12 && i.w > 4).map((i) => ({ ...i, w: i.w * o, basinc: 0.3, renk: R.beyaz, n: i.n.map(([x, y]) => [(x - 540) * o + (4.5 + AYAR.gemi.x) * 200, (y - 420) * o + (8 - AYAR.gemi.y) * 200]) })));
export const ZAMAN = { cizim: [-0.5, 4.3], baslik: [0.5, 1.5], tarih: [1.9, 2.8], kalkis: [4.4, 6.0], ruzgar: [6.5, 7.4], yat: [6.9, 8.4], bat: [8.2, 10.0], duz: [9.8, 10.7], silgi: [10.7, 11.9], son: [11.9, 13.1] };
const Z = ZAMAN; const silY = []; for (let i = 0; i <= 120; i++) { const u = i / 120; const s = u * 3; const f = s % 1; const yon = Math.floor(s) % 2; silY.push([0.3 + (yon ? 1 - f : f) * 8.4, 10.45 + u * 1.45]); }
export const cizimOran = (t) => kar(0, 1, k((t - Z.cizim[0]) / (Z.cizim[1] - Z.cizim[0])));
export function durum(t) {
  const kal = yum(ar(t, ...Z.kalkis)) * (1 - yum(ar(t, ...Z.duz))); const yat = yum(ar(t, ...Z.yat)); const bat = ar(t, ...Z.bat); const sil = ar(t, ...Z.silgi); const cz = cizimOran(t);
  const tahta = [{ izler: baslik, oran: ar(t, ...Z.baslik) }, { izler: tarih, oran: ar(t, ...Z.tarih) }];
  if (t > Z.kalkis[0]) tahta.unshift({ izler: iz, oran: 1 });
  if (t > Z.ruzgar[0]) tahta.push({ izler: ruzgar, oran: ar(t, ...Z.ruzgar) });
  tahta.push({ izler: son, oran: ar(t, ...Z.son) });
  // kamera: önce yakın ve sakin, 3B olunca yana ve aşağı süzülür, sonda ortaya döner
  const yan = yum(ar(t, 4.2, 6.6)) * (1 - yum(ar(t, 9.4, 11))); const geri = yum(ar(t, 0, 4)); const salin = Math.sin(t * 0.8) * 0.12;
  const gx = -5.6 * yan + salin; const gz = kar(kar(20.5, 23.4, geri), 19.6, yan);
  const si = Math.min(120, Math.floor(sil * 120)); const [sx, sy] = silY[si];
  return {
    zaman: t, cizim: cz, kalkis: kal, derinlik: 1.7, tahta,
    yat: -0.03 * Math.sin(t * 1.6) * kal - 0.3 * yat, yatX: 0.12 * yat, bat: 5.4 * bat * bat, gemiX: 0.25 * yat,
    gizle: bat >= 1 ? PARCALAR.filter((p) => p.gemi).map((p) => p.ad) : [],
    silme: sil > 0 ? { yol: silY, oran: sil, w: 0.95 } : null, silgi: sil > 0 && sil < 1 ? { p: [sx - 4.5, 8 - sy, 0.32], a: 0.25 } : null,
    kamera: { p: [gx, kar(-0.2, -2.8, yan), gz], h: [0.15 * yan, kar(-0.15, -0.35, yan), 0.5 * yan], fov: 36 },
  };
}
