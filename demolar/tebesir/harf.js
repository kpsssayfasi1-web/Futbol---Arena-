// Kanala özgü tebeşir alfabesi. Hazır font değil: her harf tebeşir hamlesi olarak tanımlı, her yazılışta
// hafifçe farklı çıkar. Harf yüksekliği 100 birim (0 üst, 100 taban). Ortak huy: yataylar sağa doğru kalkar,
// orta çizgiler alçaktır ve gövdeyi biraz aşar.
import { yol, rastgele, RENK } from './tebesir.js';
const d = (...p) => ({ p, kose: true }); const e = (...p) => ({ p }); // d: düz hamle, e: eğri hamle
const nokta = (x, y) => d([x - 2, y - 2], [x + 3, y + 3]);
const G = [66, 16]; const cGovde = [[42, 0], [14, 14], [2, 50], [14, 88], [42, 101]];
const cengel = (x) => e([x, 104], [x + 8, 114], [x, 126], [x - 13, 124]);
export const HARF = {
  A: [76, d([2, 101], [38, 0]), d([38, 0], [74, 100]), d([8, 72], [71, 64])],
  B: [62, d([8, 0], [8, 100]), e([0, 4], [38, 1], [54, 22], [38, 44], [8, 49]), e([8, 49], [46, 50], [62, 74], [44, 97], [0, 99])],
  C: [66, e([64, 18], ...cGovde, [66, 84])], D: [70, d([8, 0], [8, 100]), e([0, 3], [36, 1], [68, 28], [68, 68], [40, 97], [0, 99])],
  E: [56, d([8, 0], [8, 100]), d([0, 5], [54, 0]), d([2, 58], [46, 52]), d([1, 101], [57, 95])], F: [54, d([8, 0], [8, 101]), d([0, 5], [54, 0]), d([2, 57], [46, 51])],
  G: [76, e(G, ...cGovde, [67, 88], [70, 60]), d([42, 62], [80, 57])], H: [70, d([8, 0], [8, 100]), d([62, 0], [62, 100]), d([-1, 60], [73, 52])],
  I: [16, d([8, 0], [8, 100])], J: [50, e([42, 0], [42, 68], [32, 96], [12, 99], [0, 80])], K: [64, d([8, 0], [8, 100]), d([58, 0], [8, 62]), d([24, 45], [65, 101])],
  L: [52, d([8, 0], [8, 98]), d([1, 101], [54, 94])], M: [90, d([4, 101], [12, 0], [45, 70], [78, 0], [86, 100])], N: [70, d([7, 101], [7, 0], [63, 100], [63, 0])],
  O: [80, e([48, 0], [16, 10], [2, 50], [16, 90], [42, 101], [68, 86], [77, 48], [62, 10], [38, 1])], P: [60, d([8, 0], [8, 101]), e([0, 4], [40, 1], [59, 26], [44, 54], [8, 60])],
  Q: [80, e([48, 0], [16, 10], [2, 50], [16, 90], [42, 101], [68, 86], [77, 48], [62, 10], [38, 1]), d([48, 72], [82, 108])], R: [64, d([8, 0], [8, 101]), e([0, 4], [40, 1], [58, 25], [44, 51], [8, 57]), d([28, 55], [65, 101])],
  S: [58, e([55, 15], [32, 0], [8, 12], [9, 34], [30, 47], [52, 62], [54, 86], [30, 101], [1, 87])], T: [68, d([-1, 6], [70, 0]), d([34, 4], [34, 101])],
  U: [70, e([5, 0], [5, 62], [16, 93], [36, 101], [57, 92], [65, 60], [65, 0])], V: [72, d([0, 0], [35, 101], [72, -1])], W: [100, d([0, 0], [24, 101], [50, 30], [76, 101], [100, -1])],
  X: [66, d([3, 0], [64, 101]), d([62, 0], [0, 100])], Y: [68, d([0, 0], [35, 55]), d([70, -1], [24, 102])], Z: [62, d([2, 5], [60, 1], [3, 98], [64, 94])],
  0: [66, e([40, 0], [12, 14], [3, 52], [14, 90], [34, 101], [56, 86], [63, 48], [52, 10], [30, 1])], 1: [36, d([2, 24], [26, 0], [26, 101])], 2: [60, e([4, 24], [20, 2], [46, 4], [54, 28], [36, 62], [3, 98]), d([3, 98], [62, 93])],
  3: [58, e([4, 14], [26, 0], [50, 12], [46, 38], [22, 48]), e([22, 48], [52, 56], [56, 84], [30, 101], [0, 88])], 4: [66, d([44, 0], [2, 71], [68, 64]), d([48, 38], [48, 101])], 5: [58, d([54, 0], [12, 4], [8, 45]), e([8, 45], [36, 37], [57, 60], [50, 90], [26, 101], [0, 88])],
  6: [58, e([48, 1], [18, 30], [4, 68], [18, 98], [44, 98], [56, 74], [40, 53], [9, 66])], 7: [58, d([0, 5], [58, 0], [20, 101]), d([14, 57], [56, 51])], 8: [60, e([32, 47], [9, 26], [28, 0], [52, 20], [32, 47], [4, 76], [30, 101], [58, 76], [32, 47])], 9: [56, e([50, 28], [30, 50], [6, 32], [22, 1], [48, 8], [52, 34], [44, 72], [26, 101])],
  '.': [12, nokta(5, 98)], ',': [14, d([8, 94], [1, 114])], '!': [14, d([7, 0], [6, 68]), nokta(6, 98)], '?': [54, e([3, 18], [24, 0], [50, 16], [40, 42], [25, 54], [24, 70]), nokta(24, 98)], ':': [12, nokta(5, 40), nokta(5, 92)], '-': [36, d([2, 57], [34, 53])], "'": [10, d([6, -2], [3, 20])], '+': [48, d([24, 30], [24, 80]), d([0, 57], [48, 52])],
};
HARF['Ç'] = [HARF.C[0], ...HARF.C.slice(1), cengel(38)]; HARF['Ş'] = [HARF.S[0], ...HARF.S.slice(1), cengel(28)]; HARF['Ğ'] = [HARF.G[0], ...HARF.G.slice(1), e([20, -30], [38, -17], [58, -33])];
HARF['İ'] = [HARF.I[0], ...HARF.I.slice(1), nokta(8, -24)]; HARF['Ö'] = [HARF.O[0], ...HARF.O.slice(1), nokta(24, -24), nokta(56, -26)]; HARF['Ü'] = [HARF.U[0], ...HARF.U.slice(1), nokta(20, -24), nokta(50, -26)];

const ARA = 23; const BOSLUK = 44;
export const genislik = (m, boyut, sik = 1) => [...m.toLocaleUpperCase('tr')].reduce((s, c) => s + (HARF[c] ? HARF[c][0] + ARA * sik : BOSLUK * sik), -ARA * sik) * boyut / 100;

// stil: 'duz' (tek hamle), 'golge' (kalın + renkli gölge), 'kontur' (içi boş kalın kontür, renkli dolgu)
export function yaz(metin, x, y, boyut, { renk = RENK.beyaz, ikinci = RENK.sari, stil = 'duz', kal = 0.165, hiza = 'sol', sik = 1, basinc = 0.85, tohum = 1, kay = 0 } = {}) {
  const r = rastgele(tohum * 97 + metin.length); const m = metin.toLocaleUpperCase('tr'); const k = boyut / 100; let X = x - (hiza === 'orta' ? genislik(m, boyut, sik) / 2 : 0); const cik = [];
  for (const c of m) {
    const h = HARF[c]; if (!h) { X += BOSLUK * sik * k; continue; }
    const aci = (r() - 0.5) * 0.05; const boy = 0.97 + r() * 0.06; const dy = (r() - 0.5) * 5 + kay * (X - x) / boyut; const hamle = [];
    for (const s of h.slice(1)) {
      const n = yol(s.p.map(([a, b]) => { const u = a + (r() - 0.5) * 3.2; const v = (b - 100) * boy + (r() - 0.5) * 3.2; return [X + (u - v * aci) * k, y + (v + u * aci + dy) * k]; }), { kose: s.kose, adim: Math.max(3, boyut * 0.03) });
      hamle.push({ n, boy: n.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - n[i][0], p[1] - n[i][1]), 0) + 4 });
    }
    const w = boyut * kal; const ort = { tohum: Math.floor(r() * 1e6), basinc };
    if (stil === 'duz') hamle.forEach((q) => cik.push({ tur: 'cizgi', ...q, w, renk, ...ort, yuvarlak: true }));
    else if (stil === 'golge') { const o = boyut * 0.085; hamle.forEach((q) => cik.push({ tur: 'cizgi', n: q.n.map(([a, b]) => [a + o, b + o]), boy: q.boy, w, renk: ikinci, ...ort, basinc: 0.8, yuvarlak: true })); cik.push({ tur: 'hale', hamle, boy: 1, w: w + boyut * 0.05, renk }); hamle.forEach((q) => cik.push({ tur: 'cizgi', ...q, w, renk, ...ort, yuvarlak: true })); } else cik.push({ tur: 'blok', hamle, boy: hamle.reduce((s, q) => s + q.boy, 0), w, ic: w * 0.55, renk, dolgu: ikinci, ...ort });
    X += (h[0] + ARA * sik) * k;
  }
  return cik;
}
