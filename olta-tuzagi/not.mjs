// Hamlenin değeri: ikon ve kare rengi. Değeri deger.py (Stockfish) ölçer; hangi hamlede gösterileceğini hikaye.mjs seçer.
import { MOVES } from './hikaye.mjs';
import { DEGERLER } from './degerler.mjs';
export const NOT_RENK = { '!!': '#0b9c93', '!': '#2f7fc4', '!?': '#7a45d6', '?!': '#c48a12', '?': '#dd6f12', '??': '#cf1626', '#': '#17171c' };
const GECIKME = 0.12;
export const NOTLAR = MOVES.flatMap((m, i) => (m.ikon ? [{ no: i, not: DEGERLER[i].not, san: m.san, kare: m.to, yan: { sol: -1, sag: 1, ust: 0 }[m.ikon], at: m.land + GECIKME, son: MOVES[i + 1] ? MOVES[i + 1].launch - 0.02 : 99 }] : []));
export const hamleNotu = (no) => NOTLAR.find((n) => n.no === no)?.not ?? '';
