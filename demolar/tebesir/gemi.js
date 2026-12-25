// Vasa (1628): yandan görünüş, pruva sağda. Yerel ölçü 1100 x 900, y aşağı. Her parça ayrı katman.
import { RENK as R, cizgi, tarama, yol } from './tebesir.js';

const govde = [[96, 330], [120, 318], [300, 392], [322, 440], [420, 466], [640, 478], [664, 440], [800, 430], [838, 446], [930, 424], [948, 440], [872, 500], [826, 566], [786, 640], [740, 700], [210, 700], [160, 610], [128, 500]];
const kenar = (p, o) => yol(p, { kapali: true, adim: 8, ...o });
const kare = (x, y, s = 17, e = 0) => [[x, y], [x + s, y + e], [x + s, y + s + e], [x, y + s]];

function govdeIzleri() {
  const iz = [];
  iz.push(cizgi(govde, { kose: true, kapali: true, w: 8, basinc: 0.95 }));
  iz.push(...tarama([[112, 345], [300, 408], [322, 455], [640, 494], [664, 455], [810, 446], [800, 500], [140, 470]], { renk: R.turuncu, aci: 0.1, aralik: 17, w: 19, basinc: 0.36, tohum: 3 }));
  iz.push(...tarama([[140, 560], [800, 590], [745, 692], [212, 692]], { renk: R.turuncu, aci: 0.06, aralik: 19, w: 20, basinc: 0.3, tohum: 8 }));
  iz.push(cizgi([[124, 440], [330, 505], [640, 530], [850, 508]], { w: 6, renk: R.sari, basinc: 0.9 }));
  iz.push(cizgi([[136, 530], [340, 580], [640, 600], [812, 585]], { w: 6, renk: R.sari, basinc: 0.9 }));
  for (let i = 0; i < 9; i++) iz.push(cizgi(kare(205 + i * 66, 498 + Math.sin((i / 9) * 2.4) * 42, 21, 3), { kose: true, kapali: true, w: 5, basinc: 0.95 }), cizgi([[203 + i * 66, 494 + Math.sin((i / 9) * 2.4) * 42], [229 + i * 66, 497 + Math.sin((i / 9) * 2.4) * 42]], { w: 8, renk: R.kirmizi, basinc: 0.95 }));
  for (let i = 0; i < 8; i++) iz.push(cizgi(kare(222 + i * 66, 580 + Math.sin((i / 8) * 2.4) * 26, 21, 3), { kose: true, kapali: true, w: 5, basinc: 0.95 }));
  // kıç süslemeleri
  for (let i = 0; i < 4; i++) iz.push(cizgi([[134 + i * 38, 372 + i * 14], [146 + i * 38, 352 + i * 14], [158 + i * 38, 380 + i * 14], [150 + i * 38, 402 + i * 14], [138 + i * 38, 392 + i * 14]], { w: 5, renk: R.sari, basinc: 0.95 }));
  iz.push(cizgi([[108, 350], [90, 380], [112, 420], [104, 470], [128, 505]], { w: 7, renk: R.sari, basinc: 0.95 }));
  return iz;
}

const direk = (x, alt, ust) => [cizgi([[x - 5, alt], [x - 2, ust]], { w: 6 }), cizgi([[x + 6, alt], [x + 3, ust]], { w: 5, basinc: 0.7 })];
const flama = (x, y, b, e) => {
  const u = [[x, y], [x + b * 0.35, y - 10], [x + b * 0.7, y + 8], [x + b, y - 4]]; const a = [[x, y + e], [x + b * 0.35, y + e * 0.8 - 10], [x + b * 0.7, y + e * 0.8 + 6]];
  return [cizgi(u, { w: 5, renk: R.mavi }), cizgi(a.concat([[x + b, y - 4]]), { w: 5, renk: R.mavi }), cizgi([[x + 4, y + e * 0.45], [x + b * 0.35, y + e * 0.35 - 10], [x + b * 0.75, y + e * 0.3 + 6]], { w: 9, renk: R.sari, basinc: 0.9 })];
};

function direkIzleri() {
  const iz = [...direk(232, 380, 118), ...direk(462, 470, 12), ...direk(716, 440, 62)];
  iz.push(cizgi([[800, 440], [1040, 330]], { w: 9 }));
  const ip = (a, b) => iz.push(cizgi([a, b], { w: 3, basinc: 0.62 }));
  [[462, 130], [462, 24]].forEach(([x, y]) => { ip([x, y], [330, 450]); ip([x, y], [600, 474]); });
  [[716, 160], [716, 72]].forEach(([x, y]) => { ip([x, y], [630, 474]); ip([x, y], [830, 440]); });
  ip([716, 72], [1036, 332]); ip([716, 160], [960, 368]); ip([462, 24], [716, 160]); ip([232, 128], [120, 325]); ip([232, 128], [330, 440]);
  // çarmık merdivenleri
  for (const [x, y0, y1, yar] of [[462, 200, 455, 70], [716, 190, 430, 58]]) for (let k = 0; k < 5; k++) { const t = (k + 1) / 6; const y = y0 + (y1 - y0) * t; ip([x - yar * t, y], [x + yar * t, y]); }
  iz.push(...flama(464, 14, 120, 34), ...flama(718, 66, 88, 26), ...flama(234, 120, 70, 24));
  return iz;
}

const yelken = (x, y, ust, alt, h, karin) => [[x - ust, y], [x, y + 5], [x + ust, y], [x + ust + (alt - ust) * 0.5 + karin, y + h * 0.5], [x + alt, y + h], [x, y + h - 26], [x - alt, y + h], [x - ust - (alt - ust) * 0.5 + karin * 0.75, y + h * 0.5]];
function yelkenIzleri(p, tohum) {
  const k = kenar(p); const xs = p.map((q) => q[0]); const ys = p.map((q) => q[1]); const x0 = Math.min(...xs); const x1 = Math.max(...xs); const y0 = Math.min(...ys); const y1 = Math.max(...ys);
  return [
    cizgi([[p[0][0] - 14, p[0][1] - 3], [p[2][0] + 14, p[2][1] - 3]], { w: 10, renk: R.turuncu, basinc: 0.9 }),
    cizgi(p, { kapali: true, w: 7, basinc: 0.95 }),
    ...tarama(k, { aci: 1.25, aralik: 17, w: 19, basinc: 0.4, tohum }),
    ...tarama(k.map(([x, y]) => [x1 - (x1 - x) * 0.36, y0 + (y - y0) * 0.97]), { aci: 1.25, aralik: 13, w: 15, basinc: 0.45, tohum: tohum + 9 }),
    cizgi([[x0 + (x1 - x0) * 0.34, y0 + 12], [x0 + (x1 - x0) * 0.38, (y0 + y1) / 2], [x0 + (x1 - x0) * 0.33, y1 - 20]], { w: 4, basinc: 0.5 }),
    cizgi([[x0 + (x1 - x0) * 0.62, y0 + 12], [x0 + (x1 - x0) * 0.67, (y0 + y1) / 2], [x0 + (x1 - x0) * 0.62, y1 - 20]], { w: 4, basinc: 0.5 }),
  ];
}

const dalgaTepe = (y, faz, g) => { const p = []; for (let i = 0; i <= 26; i++) { const u = i / 26; const x = -190 + u * 1480; p.push([x, y - Math.abs(Math.sin(u * Math.PI * 6 + faz)) ** 0.7 * g + g * 0.5]); } return p; };
function dalga(ad, y, faz, g, z, tohum, basinc, dip) {
  const tepe = yol(dalgaTepe(y, faz, g), { adim: 9 }); const alt = [];
  for (let i = 0; i <= 30; i++) { const a = (i / 30) * Math.PI; alt.push([550 + Math.cos(a) * 740, y + 8 + dip * Math.sin(a) ** 0.62 + Math.sin(i * 1.9 + faz) * 5]); }
  const alan = [...tepe, ...alt]; const ic = [...tepe.map(([a, b]) => [a, b + 15]), ...alt.map(([a, b]) => [550 + (a - 550) * 0.97, b - 12])];
  const iz = [cizgi(dalgaTepe(y, faz, g), { w: 9, renk: R.mavi, basinc: 0.9 }), cizgi(dalgaTepe(y + 17, faz + 0.1, g * 0.8), { w: 5, renk: R.beyaz, basinc: 0.6 }), ...tarama(ic, { aci: 0.03, aralik: 20, w: 20, renk: R.mavi, basinc, tohum })];
  for (let k = 0; k < 6; k++) { const u = (k + 0.5 - faz / Math.PI) / 6; if (u < 0.04 || u > 0.96) continue; const x = -190 + u * 1480; const Y = y - g * 0.5 + 6; iz.push(cizgi([[x - 26, Y + 12], [x, Y], [x + 15, Y + 9], [x + 10, Y + 24], [x, Y + 20], [x + 3, Y + 12]], { w: 5, renk: R.beyaz, basinc: 0.9 })); }
  return { ad, alan, iz, z, sis: 16, dalga: true };
}

const Y = {
  ana: yelken(462, 214, 118, 136, 214, 26), anaUst: yelken(462, 62, 74, 108, 138, 18),
  on: yelken(716, 226, 88, 104, 176, 22), onUst: yelken(716, 96, 58, 82, 118, 15),
};
const mizzen = [[150, 330], [226, 226], [300, 140], [312, 250], [296, 352], [220, 352]];

export const PARCALAR = [
  dalga('dalgaArka', 640, 0.6, 34, 0.1, 21, 0.3, 90),
  { ad: 'direk', alan: null, iz: direkIzleri(), z: 0.32, sis: 0 },
  { ad: 'govde', alan: govde, iz: govdeIzleri(), z: 0.3, sis: 62, gemi: true },
  { ad: 'mizzen', alan: kenar(mizzen), iz: [cizgi([[136, 346], [312, 128]], { w: 9, renk: R.turuncu }), cizgi(mizzen, { kapali: true, w: 7 }), ...tarama(kenar(mizzen), { aci: 1.25, aralik: 17, w: 18, basinc: 0.4, tohum: 4 })], z: 0.36, sis: 36, gemi: true },
  ...Object.entries(Y).map(([ad, p], i) => ({ ad, alan: kenar(p), iz: yelkenIzleri(p, 31 + i), z: 0.4 + (i % 2) * 0.03, sis: 58, gemi: true })),
  dalga('dalgaOrta', 690, 2.2, 40, 0.75, 22, 0.34, 120),
  dalga('dalgaOn', 752, 1.1, 44, 1.02, 23, 0.4, 170),
];
PARCALAR[1].gemi = true;
export const KUTU = { x: -230, y: -40, w: 1560, h: 960 };
