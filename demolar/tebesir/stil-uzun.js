import { RENK as R, cizgi } from './tebesir.js'; import { yaz } from './harf.js'; import { GEMI, SU, dalga, KRAL, yerlestir } from './gemi2.js';
export const AYAR = { W: 16, H: 9, en: 1920, boy: 1080, fps: 30, sure: 1, tema: 'siyah' };
const X = 1650; const Y = 380; const s = 1.32;
const balon = [[700, 960], [1010, 930], [1330, 965], [1370, 1080], [1290, 1190], [900, 1200], [800, 1290], [760, 1190], [640, 1100]];
export const durum = () => ({ zaman: 1, kamera: { p: [-1.6, -0.8, 15.2], h: [0, -0.1, 0] }, tahta: [
  { izler: [...yaz('Vasa', 190, 480, 330, { stil: 'golge', kal: 0.21, ikinci: R.kirmizi }), ...yaz('10 Ağustos 1628', 195, 700, 112, { renk: R.sari })], oran: 1 },
  ...yerlestir([dalga(...SU[0])], X, Y, s), ...yerlestir(GEMI, X, Y, s), ...yerlestir([dalga(...SU[1])], X, Y, s),
  ...yerlestir(KRAL, 170, 890, 1.45), { izler: [cizgi(balon, { w: 20, yuvarlak: true, kapali: true, basinc: 0.95 }), ...yaz('Acele edin!', 1015, 1112, 82, { hiza: 'orta' })], oran: 1 },
] });
