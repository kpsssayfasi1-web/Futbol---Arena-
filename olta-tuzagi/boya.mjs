// Karelerin boyası: zamanın saf fonksiyonu. İki kat vardır: altta son hamle, üstte tehdit / koruma / mat.
// Son hamle: çıkış karesi koyu oyuk (yuva), varış karesi dolu mine; arada taşı izleyen çizgi (hamleIzi). Mine, taşın geldiği yönden dolar; rengi hamlenin değeridir (not.mjs), sıradan hamlede setin açık tonu.
import { MOVES, MATE, SOZLER, XZ, clamp, smooth, pose, buildPieces, FEN, squareAt } from './hikaye.mjs';
import { STIL } from './stil.mjs';
import { ISARETLER } from './isaretler.mjs';
import { NOT_RENK, hamleNotu } from './not.mjs';
export const ISARET_RENK = { tehdit: '#d81f2e', koruma: '#1f6fe0', hat: '#f4efe3' }, OK_CIZ = 0.42, OK_SIL = 0.26, IZ_TOPLA = 0.6;
const yon = (a, b) => { const A = XZ(a), B = XZ(b), l = Math.hypot(B.x - A.x, B.z - A.z) || 1; return [(B.x - A.x) / l, (B.z - A.z) / l]; };
const kare = (dosya, sira) => 'abcdefgh'[dosya] + (sira + 1), yer = (q) => ['abcdefgh'.indexOf(q[0]), +q[1] - 1];
// taşın altından geçtiği kareler; at için L'nin uzun kolu
export function yolKareleri(m, tur) {
  const [f0, r0] = yer(m.from), [f1, r1] = yer(m.to), df = f1 - f0, dr = r1 - r0;
  if (tur === 'n') { const uzun = Math.abs(df) > Math.abs(dr); return [1, 2].map((k) => (uzun ? kare(f0 + k * Math.sign(df), r0) : kare(f0, r0 + k * Math.sign(dr)))); }
  return Array.from({ length: Math.max(Math.abs(df), Math.abs(dr)) - 1 }, (_, k) => kare(f0 + (k + 1) * Math.sign(df), r0 + (k + 1) * Math.sign(dr)));
}
export const KARE_RENK = { ...NOT_RENK, '#': '#f3e6d6', '??': '#7a0c30' };
const TASLAR = buildPieces(FEN), IZLER = MOVES.map((m) => { // her yol karesinin, taş üstünden geçerken ışıdığı an
  const p = TASLAR.find((q) => q.moves.includes(m)), k = yolKareleri(m, p.type), A = XZ(m.from), B = XZ(m.to), tam = Math.hypot(B.x - A.x, B.z - A.z);
  return k.map((sq, i) => { const pay = (i + 1) / (k.length + 1); let t = m.launch; while (t < m.land) { const q = pose(p, t); if (Math.hypot(q.x - A.x, q.z - A.z) / tam >= pay) break; t += 1 / 240; } return { sq, at: t }; });
});
const bos = () => ({ renk: null, dolu: 0, sil: 0, yon: [0, 1], cerceve: 0, kose: 0 });
// hamle izi: taşın geçtiği yol (at için L). {nokta: [baş, köşe, son], bas, son: yol üstündeki aralık, say, renk}
export function hamleIzi(t) {
  const no = MOVES.findLastIndex((m) => t >= m.launch), m = MOVES[no]; if (!m || t > m.land + IZ_TOPLA) return null;
  const p = TASLAR.find((q) => q.moves.includes(m)), A = XZ(m.from), C = XZ(m.to), l = p.type === 'n' ? XZ(yolKareleri(m, 'n')[1]) : C, tam = Math.hypot(l.x - A.x, l.z - A.z) + Math.hypot(C.x - l.x, C.z - l.z), q = pose(p, t), pay = clamp(Math.hypot(q.x - A.x, q.z - A.z) / Math.hypot(C.x - A.x, C.z - A.z));
  return { nokta: [A, l, C], bas: tam * smooth(t, m.land - 0.05, m.land + IZ_TOPLA), son: tam * pay, say: smooth(pay, 0, 0.12), renk: NOT_RENK[hamleNotu(no)] ?? null };
}
export function boya(t) { // {sq: {alt, ust, iz}}
  const out = {}, al = (q) => (out[q] ??= { alt: bos(), ust: bos(), iz: 0, yuva: 0 });
  MOVES.forEach((m, i) => {
    const son = MOVES[i + 1]?.launch ?? 999, k = 1 - smooth(t, son - 0.05, son + 0.2); if (t < m.launch || k <= 0) return;
    const renk = KARE_RENK[hamleNotu(i)] ?? null, d = yon(m.from, m.to), otur = clamp((t - m.land + 0.09) / 0.24), a = al(m.from).alt, b = al(m.to).alt;
    if (k > 0.5 || !al(m.from).yuva) { a.renk = renk; a.yon = d; al(m.from).yuva = Math.max(al(m.from).yuva * (1 - smooth(t, m.launch, m.launch + 0.2)), k * smooth(t, m.launch, m.launch + 0.34)); Object.assign(a, { dolu: a.dolu * (1 - smooth(t, m.launch, m.launch + 0.12)), cerceve: a.cerceve * (1 - smooth(t, m.launch, m.launch + 0.12)) }); }
    const gel = smooth(t, m.launch + 0.06, m.launch + 0.24); if (gel <= 0) return;
    if (otur > 0) Object.assign(b, { renk, yon: d, sil: otur, dolu: k * [0, 0.86, 0.9, 0.9][STIL.kare], cerceve: k * smooth(t, m.land - 0.02, m.land + 0.3) }); b.kose = Math.max(b.kose, k * gel * (1 - otur));
  });
  IZLER.flat().forEach(({ sq, at }) => { const a = t - at; if (a > -0.08 && a < 1) al(sq).iz = Math.max(al(sq).iz, smooth(a, -0.08, 0) * Math.exp(-Math.max(0, a) / 0.2)); });
  ISARETLER.filter((i) => ISARET_RENK[i.tur] && i.ok.length && i.tur !== 'hat').forEach((i) => { // ok hedefe değince karesi okun renginde dolar
    const a = clamp((t - i.at - OK_CIZ * 0.72) / 0.26), k = 1 - smooth(t, i.son - OK_SIL, i.son); if (a <= 0 || k <= 0) return; Object.assign(al(i.kare).ust, { renk: ISARET_RENK[i.tur], yon: yon(...i.ok[0]), sil: a, dolu: k * [0, 0.42, 1, 0.3][STIL.ok], cerceve: 0, kose: STIL.ok === 2 ? 2 : 0 });
  });
  if (STIL.kare === 2) MOVES.forEach((m, i) => { const q = out[m.from]; if (q && t >= m.land && t < (MOVES[i + 1]?.launch ?? 999)) q.yuva *= 1 - 0.55 * smooth(t, m.land + 0.2, m.land + 1.6); });
  if (STIL.ok === 3) ISARETLER.filter((i) => ISARET_RENK[i.tur] && i.ok.length).forEach((i) => { const [a, b] = i.ok[0], yol = yolKareleri({ from: a, to: b }, 'r'), k = 1 - smooth(t, i.son - OK_SIL, i.son); [a, ...yol].forEach((sq, n) => { const s = clamp((t - i.at - 0.07 * n) / 0.2); if (s > 0 && k > 0) Object.assign(al(sq).ust, { renk: ISARET_RENK[i.tur], yon: yon(a, b), sil: s, dolu: k * (n ? 0.55 : 0.4), cerceve: 0 }); }); });
  const mat = SOZLER.at(-1).at, sah = TASLAR.find((p) => p.type === 'k' && p.color !== MATE.side), sq = squareAt(sah, t); // matta şahın karesi
  if (t > mat) Object.assign(al(sq).ust, { renk: ISARET_RENK.tehdit, yon: yon(MATE.to, sq), sil: clamp((t - mat) / 0.32), dolu: 1, cerceve: smooth(t, mat + 0.1, mat + 0.45) });
  ISARETLER.filter((i) => i.tur === 'kapali').forEach((i) => i.carpi.forEach((sq, n) => { const a = clamp((t - i.at - 0.15 * n) / 0.3); if (a > 0) Object.assign(al(sq).ust, { renk: ISARET_RENK.tehdit, yon: yon(i.kare, sq), sil: a, dolu: 0.8, cerceve: a }); })); // matta şahın kaçamadığı boş kareler
  return out;
}
