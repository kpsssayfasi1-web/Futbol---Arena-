// Karelerin boyası: zamanın saf fonksiyonu. İki kat vardır: altta son hamle, üstte tehdit / koruma / mat.
// Son hamle: çıkış karesinin rengi taşın gittiği yöne doğru koyulaşır, varış karesi taşın geldiği yönden dolar. Renk hamlenin değeridir (not.mjs), sıradan hamlede setin vurgu rengi (set.mjs).
import { MOVES, MATE, SOZLER, XZ, clamp, smooth, buildPieces, FEN, squareAt } from './hikaye.mjs';
import { donme } from './doner.mjs';
import { ISARETLER } from './isaretler.mjs';
import { NOT_RENK, hamleNotu } from './not.mjs';
export const ISARET_RENK = { tehdit: '#d81f2e', koruma: '#1f6fe0' }, KARE_RENK = { ...NOT_RENK, '#': '#f3e6d6', '??': '#7a0c30' }, OK_CIZ = 0.42, OK_SIL = 0.26;
const VARMA = 0.62, DOLGU = 0.9; // VARMA: okun, hedef halkasına değdiği an (OK_CIZ payı)
const yon = (a, b) => { const A = XZ(a), B = XZ(b), l = Math.hypot(B.x - A.x, B.z - A.z) || 1; return [(B.x - A.x) / l, (B.z - A.z) / l]; };
const TASLAR = buildPieces(FEN), bos = () => ({ renk: null, sil: 0, yon: [0, 1], dolu: 0, halka: 0 });
export function boya(t) { // {sq: {alt, ust: {renk, sil: dolum ilerlemesi, yon, dolu: saydamlık, halka: halkanın kalınlığı}, cikis: çıkış renginin gücü}}
  const out = {}, al = (q) => (out[q] ??= { alt: bos(), ust: bos(), cikis: 0 });
  MOVES.forEach((m, i) => {
    const son = MOVES[i + 1]?.launch ?? 999, k = 1 - smooth(t, son - 0.05, son + 0.2); if (t < m.launch || k <= 0) return;
    const renk = KARE_RENK[hamleNotu(i)] ?? null, d = yon(m.from, m.to), otur = clamp((t - m.land + 0.09) / 0.24), a = al(m.from), b = al(m.to).alt;
    if (k > 0.5 || !a.cikis) { const eski = 1 - smooth(t, m.launch, m.launch + 0.12); Object.assign(a, { yas: t - m.launch, sure: m.land - m.launch, don: donme(m, t), cikis: k * smooth(t, m.launch, m.launch + 0.38) * (1 - 0.2 * smooth(t, m.land + 0.4, m.land + 1.6)), alt: { ...a.alt, renk, yon: d, dolu: a.alt.dolu * eski } }); }
    if (otur > 0) Object.assign(b, { renk, yon: d, sil: otur, dolu: k * DOLGU });
  });
  ISARETLER.filter((i) => ISARET_RENK[i.tur] && i.ok.length).forEach((i) => { // ok değince hedef taşın çevresinde halka kapanır
    const a = clamp((t - i.at - OK_CIZ * VARMA) / 0.34), k = 1 - smooth(t, i.son - OK_SIL, i.son); if (a <= 0 || k <= 0) return; Object.assign(al(i.kare).ust, { renk: ISARET_RENK[i.tur], yon: yon(...i.ok[0]), sil: 1 - (1 - a) ** 2, dolu: k, halka: 0.040 + 0.030 * (1 - smooth(t, i.at + OK_CIZ * VARMA + 0.2, i.at + OK_CIZ * VARMA + 0.55)) });
  });
  const mat = SOZLER.at(-1).at, sah = TASLAR.find((p) => p.type === 'k' && p.color !== MATE.side), sq = squareAt(sah, t); // matta şahın karesi
  if (t > mat) Object.assign(al(sq).ust, { renk: ISARET_RENK.tehdit, yon: yon(MATE.to, sq), sil: clamp((t - mat) / 0.32), dolu: 1 });
  ISARETLER.filter((i) => i.tur === 'kapali').forEach((i) => i.carpi.forEach((q, n) => { const a = clamp((t - i.at - 0.15 * n) / 0.3); if (a > 0) Object.assign(al(q).ust, { renk: ISARET_RENK.tehdit, yon: yon(i.kare, q), sil: a, dolu: 0.8 }); })); // matta şahın kaçamadığı boş kareler
  return out;
}
