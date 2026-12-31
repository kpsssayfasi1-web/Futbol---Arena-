// Hamlenin değeri: ikon ve kare rengi. Değeri deger.py (Stockfish) ölçer; hangi hamlede gösterileceğini senaryo seçer.
import { MOVES, MATE, SEN } from './hikaye.mjs';
import { videodan } from './video.mjs';
export const { DEGERLER } = await videodan('degerler');
export const NOT_RENK = { '!!': '#0b9c93', '!': '#2f7fc4', '!?': '#7a45d6', '?!': '#c48a12', '?': '#dd6f12', '??': '#cf1626', '#': '#17171c' };
const GECIKME = 0.12;
export const NOTLAR = MOVES.flatMap((m, i) => (m.ikon ? [{ no: i, not: DEGERLER[i].not, san: m.san, kare: m.to, yan: { sol: -1, sag: 1, ust: 0 }[m.ikon], at: m.land + GECIKME, son: MOVES[i + 1] ? MOVES[i + 1].launch - 0.02 : 99 }] : []));
// üstünlük: "sen" tarafının kazanma ihtimali, yüzde. Her hamle inince yeni değerine kayar
const senin = MOVES.map((m, i) => (m.side === SEN ? DEGERLER[i].sans : 100 - DEGERLER[i].sans)), KAYMA = 0.7, ilk = DEGERLER[0].sans + DEGERLER[0].kayip, basta = MOVES[0].side === SEN ? ilk : 100 - ilk; // basta: ilk hamleden önceki ihtimal
export function ustunluk(t) { const no = MOVES.findLastIndex((m) => t >= m.land), once = senin[no - 1] ?? basta, simdi = senin[no] ?? basta, u = no < 0 ? 1 : Math.min(1, (t - MOVES[no].land) / KAYMA); return once + (simdi - once) * (1 - (1 - u) ** 3); }
export const hamleNotu = (no) => NOTLAR.find((n) => n.no === no)?.not ?? '';
// üstünlük çubuğunun yeri: solda dikey, alttan senin payın yükselir. sinir: iki rengin buluştuğu yükseklik, rozet: yüzdenin yazdığı kutunun ortası. Matta oyun biter, çubuk sola çekilir
export const CUBUK = { x: 20, y: 640, w: 20, h: 860, rozet: { w: 82, h: 44 } }, CEKIL = 0.35, FARK_ESIK = 8;
export function cubukYeri(t) {
  const { y, h, rozet } = CUBUK, sinir = y + h * (1 - ustunluk(t) / 100), mat = MATE?.land ?? Infinity, kay = Math.min(1, Math.max(0, (t - mat + CEKIL) / CEKIL)) ** 2, no = MOVES.findLastIndex((m) => t >= m.land);
  return { sinir, kay, rozet: Math.min(y + h - rozet.h / 2, Math.max(y + rozet.h / 2, sinir)), fark: no > 0 ? Math.round(senin[no] - senin[no - 1]) : 0, yas: no < 0 ? 99 : t - MOVES[no].land };
}
