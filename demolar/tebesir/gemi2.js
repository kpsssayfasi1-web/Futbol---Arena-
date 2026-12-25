// Vasa, kalın kontürlü düz çizim. Yerel ölçü 1100 x 900; her katman önce kendi siluetini tahtadan temizler.
import { RENK as R, cizgi, tarama, yol } from './tebesir.js';
export const KAL = 19; const kon = (p, o = {}) => cizgi(p, { w: KAL, yuvarlak: true, basinc: 0.95, ...o }); const ince = (p, o = {}) => kon(p, { w: 10, ...o });
const kapa = (p, kose) => yol(p, { kapali: true, kose, adim: 8 });

const govde = [[90, 330], [300, 405], [326, 462], [640, 486], [668, 438], [806, 430], [946, 424], [866, 520], [786, 650], [748, 712], [214, 712], [150, 600], [116, 470]];
const G = { alan: kapa(govde, true), iz: [
  ...tarama([[110, 352], [298, 420], [324, 480], [648, 502], [674, 455], [800, 446], [916, 442], [860, 512], [130, 470]], { renk: R.turuncu, aci: 0.1, aralik: 19, w: 23, basinc: 0.5, tohum: 3 }),
  ...tarama([[134, 505], [500, 560], [848, 540], [742, 702], [220, 702], [158, 600]], { renk: R.turuncu, aci: 0.05, aralik: 20, w: 24, basinc: 0.46, tohum: 8 }),
  kon([[128, 478], [330, 536], [620, 556], [850, 528]], { w: 14, renk: R.sari }),
  ...[0, 1, 2, 3, 4, 5].map((i) => { const x = 246 + i * 92; const y = 598 + Math.sin(i / 5 * 2.6) * 26; return kon([[x, y], [x + 34, y + 2], [x + 34, y + 36], [x, y + 34]], { w: 12, kose: true, kapali: true, renk: R.sari }); }),
  kon([[128, 372], [152, 396], [140, 430]], { w: 13, renk: R.sari }), kon([[186, 392], [210, 416], [198, 450]], { w: 13, renk: R.sari }), kon([[244, 412], [268, 436], [256, 470]], { w: 13, renk: R.sari }),
  kon(govde, { kose: true, kapali: true }),
] };
const flama = (x, y, b) => [kon([[x, y], [x + b * 0.4, y - 12], [x + b * 0.7, y + 8], [x + b, y - 6]], { w: 13, renk: R.mavi }), kon([[x, y + 22], [x + b * 0.4, y + 10], [x + b * 0.7, y + 28], [x + b, y + 12]], { w: 13, renk: R.sari })];
const D = { iz: [
  kon([[236, 400], [236, 128]], { kose: true }), kon([[470, 480], [470, 20]], { kose: true }), kon([[726, 450], [726, 74]], { kose: true }), kon([[806, 446], [1040, 326]], { kose: true }),
  ince([[470, 30], [726, 170]], { w: 7, basinc: 0.8, kose: true }), ince([[726, 84], [1034, 328]], { w: 7, basinc: 0.8, kose: true }), ince([[236, 136], [104, 332]], { w: 7, basinc: 0.8, kose: true }),
  ...flama(476, 22, 122), ...flama(732, 76, 96), ...flama(242, 130, 80),
] };
const yelken = (x, y, u, a, h) => { const p = [[x - u, y], [x, y + 6], [x + u, y], [x + (u + a) / 2 + 22, y + h * 0.5], [x + a, y + h], [x, y + h - 24], [x - a, y + h], [x - (u + a) / 2 + 20, y + h * 0.5]]; const k = kapa(p);
  return { alan: k, iz: [...tarama(k, { aci: 1.28, aralik: 20, w: 24, basinc: 0.42, tohum: Math.round(x + y) }), ...tarama(k.map(([X, Y]) => [x + a - (x + a - X) * 0.36, Y]), { aci: 1.28, aralik: 15, w: 18, basinc: 0.45, tohum: Math.round(x) }), kon(p, { kapali: true }), kon([[x - u - 14, y - 3], [x + u + 14, y - 5]], { renk: R.turuncu, w: 20, kose: true })] }; };
const ucgen = [[146, 346], [222, 246], [304, 146], [318, 256], [302, 362], [222, 364]];
export const GEMI = [D, G, { alan: kapa(ucgen), iz: [...tarama(kapa(ucgen), { aci: 1.28, aralik: 20, w: 24, basinc: 0.45, tohum: 4 }), kon(ucgen, { kapali: true })] }, yelken(470, 224, 112, 128, 196), yelken(470, 72, 70, 98, 122), yelken(726, 232, 82, 98, 166), yelken(726, 108, 54, 76, 100)];

export function dalga(y, faz, g, dip, tohum) {
  const p = []; for (let i = 0; i <= 27; i++) { const u = i / 27; p.push([-170 + u * 1440, y - Math.abs(Math.sin(u * Math.PI * 5 + faz)) ** 0.75 * g + g * 0.5]); }
  const alt = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; alt.push([550 + Math.cos(a) * 710, y + 10 + dip * Math.sin(a) ** 0.6]); }
  const tepe = yol(p, { adim: 9 });
  return { alan: [...tepe, ...alt], iz: [...tarama([...tepe.map(([a, b]) => [a, b + 24]), ...alt.map(([a, b]) => [550 + (a - 550) * 0.96, b - 8])], { aci: 0.03, aralik: 21, w: 24, renk: R.mavi, basinc: 0.46, tohum }), kon(p, { renk: R.mavi, w: 21 })] };
}
export const SU = [[640, 0.5, 40, 90, 21], [706, 1.9, 46, 170, 22]];

// Kral II. Gustaf Adolf: kalın kontürlü karakter örneği (yerel 400 x 520)
const yaka = [[70, 372], [110, 344], [200, 336], [292, 344], [334, 372], [286, 412], [200, 424], [116, 412]]; const yuz = [[110, 200], [122, 300], [200, 356], [280, 300], [292, 200], [200, 178]]; const tac = [[96, 190], [78, 66], [142, 124], [200, 40], [260, 124], [324, 66], [306, 190]]; const omuz = [[22, 520], [56, 400], [146, 352], [256, 352], [346, 400], [380, 520]];
export const KRAL = [
  { alan: yol(omuz, { adim: 8 }), iz: [...tarama(yol(omuz, { adim: 8 }), { renk: R.kirmizi, aci: 1.1, aralik: 20, w: 24, basinc: 0.5, tohum: 6 }), kon(omuz)] },
  { alan: kapa(yaka), iz: [kon(yaka, { kapali: true, w: 16 }), ...[0, 1, 2, 3].map((k) => kon([[104 + k * 62, 392 + (k % 3 ? 14 : 0)], [112 + k * 60, 364]], { w: 9 }))] },
  { alan: kapa(yuz), iz: [kon(yuz, { kapali: true })] },
  { alan: tac, iz: [...tarama(tac, { renk: R.sari, aci: 0.2, aralik: 19, w: 23, basinc: 0.6, tohum: 7 }), kon(tac, { kose: true, kapali: true })] },
  { iz: [kon([[156, 238], [158, 246]], { w: 24, kose: true }), kon([[246, 238], [248, 246]], { w: 24, kose: true }), kon([[130, 206], [176, 220]], { w: 13, kose: true }), kon([[272, 206], [228, 220]], { w: 13, kose: true }), kon([[204, 246], [216, 280], [194, 284]], { w: 12 }), kon([[200, 302], [160, 292], [118, 312], [100, 292]], { w: 17, renk: R.turuncu }), kon([[200, 302], [240, 292], [284, 312], [302, 292]], { w: 17, renk: R.turuncu }), kon([[180, 330], [222, 330]], { w: 13, renk: R.kirmizi })] },
];
const sinir = (k) => k.map((q) => ({ ...q }));
export const yerlestir = (katman, x, y, s, oran = 1, ek = [1, 0, 0, 1, 0, 0]) => sinir(katman).map((q) => ({ izler: q.iz, alan: q.alan, oran, mat: [s * ek[0], s * ek[1], s * ek[2], s * ek[3], x + s * ek[4], y + s * ek[5]] }));
