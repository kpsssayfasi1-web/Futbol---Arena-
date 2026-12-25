import { cizgi, yazi, RENK as R } from './tebesir.js';
export const AYAR = { W: 16, H: 9, en: 1920, boy: 1080, fps: 30, sure: 1, tema: 'siyah', gemi: { olcek: 0.0066, x: 2.2, y: -0.3 } };
export const izler = [
  yazi('VASA', 160, 420, 330, { font: 'Caveat Brush', basinc: 0.86 }), cizgi([[170, 470], [420, 455], [700, 475]], { w: 12, renk: R.sari }),
  yazi('10 Ağustos 1628', 170, 600, 104, { renk: R.sari }), yazi('İlk yolculuk:', 170, 760, 92), yazi('1.300 metre', 170, 880, 124, { renk: R.kirmizi }),
];
export const durum = (t) => ({ zaman: 1 + t, cizim: 1, kalkis: t, tahta: [{ izler, oran: 1 }], kamera: { p: [-4.4, -1.7, 15.6], h: [0.25, -0.2, 0.3] } });
