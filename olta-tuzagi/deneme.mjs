// Seçim bekleyen denemeler (seçilince bu dosya silinir). kare: çıkış karesinin animasyonu (1 dalga, 2 dönen kare, 3 çerçeve); cubuk: üstünlük göstergesi (1 solda dikey, 2 en üstte, 3 maskotun çerçevesi); renk: a sahneye göre, b tek renk, c ana renk + hata ve mat
const P = new URLSearchParams(globalThis.location?.search);
export const DENEME = { kare: +(P.get('kare') || 0), cubuk: +(P.get('cubuk') || 0), renk: P.get('renk') || 'a', etiket: P.get('etiket') };
const ANA = 'kobalt', CEVIR = { b: () => ANA, c: (s) => (s === 'kirmizi' || s === 'bordo' ? s : ANA) }[DENEME.renk];
export const renkler = (liste) => (CEVIR ? liste.map((r) => ({ ...r, set: CEVIR(r.set) })).filter((r, i, l) => !i || r.set !== l[i - 1].set) : liste);
