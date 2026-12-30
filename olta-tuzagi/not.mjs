// Hamlenin değeri: ikon ve kare rengi. Değeri deger.py (Stockfish) ölçer; hangi hamlede gösterileceğini hikaye.mjs seçer.
import { MOVES } from './hikaye.mjs';
import { DEGERLER } from './degerler.mjs';
export const NOT_RENK = { '!!': '#0b9c93', '!': '#2f7fc4', '!?': '#7a45d6', '?!': '#c48a12', '?': '#dd6f12', '??': '#cf1626', '#': '#17171c' };
const GECIKME = 0.12;
export const NOTLAR = MOVES.flatMap((m, i) => (m.ikon ? [{ no: i, not: DEGERLER[i].not, san: m.san, kare: m.to, yan: { sol: -1, sag: 1, ust: 0 }[m.ikon], at: m.land + GECIKME, son: MOVES[i + 1] ? MOVES[i + 1].launch - 0.02 : 99 }] : []));
// üstünlük: "sen" tarafının (siyah) kazanma ihtimali, yüzde. Her hamle inince yeni değerine kayar
const senin = MOVES.map((m, i) => (m.side === 'b' ? DEGERLER[i].sans : 100 - DEGERLER[i].sans)), KAYMA = 0.7;
export function ustunluk(t) { const no = MOVES.findLastIndex((m) => t >= m.land), once = senin[Math.max(0, no - 1)] ?? senin[0], simdi = senin[Math.max(0, no)], u = no < 0 ? 1 : Math.min(1, (t - MOVES[no].land) / KAYMA); return once + (simdi - once) * (1 - (1 - u) ** 3); }
export const hamleNotu = (no) => NOTLAR.find((n) => n.no === no)?.not ?? '';
