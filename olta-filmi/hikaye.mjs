// "Olta Tuzağı" filmi: hamleler, replikler, kamera, gün ışığı. Her şey zamanın saf fonksiyonudur.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const smoother = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const FILES = 'abcdefgh';
export const XZ = (sq) => ({ x: 3.5 - FILES.indexOf(sq[0]), z: +sq[1] - 4.5 }); // siyahın gözünden: h solda, 8. yatay önde

export const T = 62.8;                 // videonun uzunluğu
export const KES = { mat: 1.98, sar: 5.5, sabah: 6.42 }; // kanca: yemi yutma | mat | geri sarma | sabah
export const FEN = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
const R = 'rakip', S = 'sen';
const mv = (no, kim, san, from, to, launch, land, ad, ek = {}) => ({ no, kim, san, from, to, launch, land, ad, ...ek });
export const MOVES = [
  mv(2, R, 'Nf3', 'g1', 'f3', 7.45, 8.05, 'At f3'),
  mv(2, S, 'Nc6', 'b8', 'c6', 8.40, 9.00, 'At c6'),
  mv(3, R, 'Bb5', 'f1', 'b5', 9.32, 9.98, 'Fil b5'),
  mv(3, S, 'Nf6', 'g8', 'f6', 10.90, 11.50, 'At f6'),
  mv(4, R, 'O-O', 'e1', 'g1', 12.10, 12.78, 'Kısa rok', { rok: ['h1', 'f1'] }),
  mv(4, S, 'Ng4', 'f6', 'g4', 14.88, 15.56, 'At g4'),
  mv(5, R, 'h3', 'h2', 'h3', 18.00, 18.50, 'Piyon h3'),
  mv(5, S, 'h5', 'h7', 'h5', 20.95, 21.50, 'Piyon h5'),
  mv(6, R, 'hxg4', 'h3', 'g4', 23.30, 23.92, 'Piyon atı alıyor', { al: 'g4', simge: '??' }),
  mv(6, S, 'hxg4', 'h5', 'g4', 27.05, 27.66, 'Piyon geri alıyor', { al: 'g4', simge: '!' }),
  mv(7, R, 'Ne1', 'f3', 'e1', 32.25, 32.90, 'At e1', { simge: '??' }),
  mv(7, S, 'Qh4', 'd8', 'h4', 35.40, 36.30, 'Vezir h4', { simge: '!' }),
  mv(8, R, 'f4', 'f2', 'f4', 39.05, 39.60, 'Piyon f4'),
  mv(8, S, 'g3', 'g4', 'g3', 44.75, 45.30, 'Piyon g3', { simge: '!!' }),
  mv(9, R, 'Qh5', 'd1', 'h5', 47.60, 48.55, 'Vezir h5'),
  mv(9, S, 'Qxh5', 'h4', 'h5', 50.20, 50.80, 'Vezir veziri alıyor', { al: 'h5', simge: '!' }),
  mv(10, R, 'Bxc6', 'b5', 'c6', 52.85, 53.55, 'Fil atı alıyor', { al: 'c6' }),
  mv(10, S, 'Qh1#', 'h5', 'h1', 56.05, 57.10, 'Vezir h1 mat', { simge: '#' }),
];
export const M = Object.fromEntries(MOVES.map((m, i) => [m.san + (m.san === 'hxg4' ? m.kim[0] : ''), { ...m, i }]));
const SON = MOVES[MOVES.length - 1];

// Kanca önce yemin yutulduğu anı, sonra matı gösterir; ardından oyun başa sarar.
export function hikayeZamani(t) {
  if (t < KES.mat) return 23.02 + t * 0.92;
  if (t < KES.sar) return 55.92 + Math.min(t - KES.mat, 1.35) * 0.98;
  if (t < KES.sabah) { const u = smoother(t, KES.sar, KES.sabah); return lerp(57.2, 6.42, u); }
  return t;
}
export const sariyor = (t) => t > KES.sar && t < KES.sabah;

// --- replikler: [ekran zamanı, dosya, kelimeler]
const W = (s) => s.split(' ').map((x) => { const [w, a, b] = x.split('|'); return { w: w.replace(/_/g, ' '), s: +a, e: +b }; });
const L = (at, no, sure, s) => ({ at, no, sure, words: W(s) });
export const LINES = [
  L(0.06, '01', 5.5, 'Rakip|0|.48 bedava|.48|.94 bir|.94|1.14 at|1.14|1.28 alıyor,|1.28|1.82 onuncu|2.02|2.34 hamlede|2.34|2.76 mat|2.76|2.94 oluyor.|2.94|3.42 Sebebi,|3.74|4.2 hiç|4.34|4.56 oynamadığın|4.56|5.12 bir|5.12|5.28 kale.|5.28|5.5'),
  L(6.15, '02', 4.05, 'Yemi|0|.38 dördüncü|.38|.9 hamlede|.9|1.32 atıyorsun.|1.32|1.88 Önce|2.08|2.48 iki|2.48|2.7 taraf|2.7|2.92 da|2.92|3.06 taşlarını|3.06|3.56 çıkarıyor.|3.56|4'),
  L(10.4, '03', 3.95, 'İkinci|0|.48 atını|.48|.74 çıkarıyorsun.|.74|1.42 Rakip|1.66|1.9 rok|1.9|2.12 yapıyor,|2.12|2.56 şahı|2.9|3.14 güvende|3.14|3.46 görünüyor.|3.46|3.92'),
  L(14.5, '04', 2.88, 'Atın|0|.44 öne|.44|.7 atlıyor.|.7|1.1 Bu,|1.4|1.64 oltanın|1.64|2.12 ucundaki|2.12|2.64 yem.|2.64|2.84'),
  L(17.58, '05', 1.76, 'Rakip|0|.46 piyonuyla|.46|.94 atını|.94|1.26 kovalıyor.|1.26|1.68'),
  L(19.55, '06', 3.0, 'Atın|0|.38 kaçmıyor.|.38|1 Kenar|1.28|1.54 piyonun|1.54|1.82 ilerleyip|1.82|2.38 onu|2.38|2.58 koruyor.|2.58|2.9'),
  L(22.8, '07', 3.58, 'Rakip|0|.5 yemi|.5|.72 yutuyor.|.72|1.32 Oysa|1.56|1.84 o|1.84|2 atı|2|2.26 orada|2.26|2.5 bırakması|2.5|2.98 gerekiyordu.|2.98|3.5'),
  L(26.62, '08', 3.46, 'Piyonunla|0|.6 geri|.6|.84 alıyorsun|.84|1.3 ve|1.3|1.66 kalenin|1.66|2.1 önü|2.1|2.5 bir|2.5|2.72 anda|2.72|2.9 açılıyor.|2.9|3.42'),
  L(30.3, '09', 4.28, 'Şimdi|0|.52 rakibin|.52|.94 atı|.94|1.2 tehlikede.|1.2|1.68 Geri|1.92|2.24 çekiliyor|2.24|2.58 ve|2.58|3.02 ikinci|3.02|3.42 hatasını|3.42|3.92 yapıyor.|3.92|4.2'),
  L(34.8, '10', 3.4, 'Vezirin|0|.7 açılan|.7|1.06 hatta|1.06|1.28 iniyor.|1.28|1.76 Tek|1.96|2.14 hamlede|2.14|2.54 mat|2.54|2.78 tehdidi|2.78|3.14 var.|3.14|3.32'),
  L(38.35, '11', 3.48, 'Ama|0|.32 rakip|.32|.62 piyonunu|.62|1.1 sürüyor|1.1|1.58 ve|1.58|1.9 şahına|1.9|2.26 bir|2.26|2.52 kaçış|2.52|2.76 karesi|2.76|3.14 açıyor.|3.14|3.44'),
  L(42.2, '12', 4.14, 'Şah|0|.36 çekmek|.36|.74 için|.74|.94 acele|.94|1.24 etmiyorsun.|1.24|1.88 Önce|2.08|2.38 küçük|2.38|2.7 piyonun|2.7|3.16 o|3.16|3.28 kareyi|3.28|3.6 kapatıyor.|3.6|4.08'),
  L(46.55, '13', 3.1, 'Rakip|0|.46 son|.46|.74 çare|.74|1.08 olarak|1.08|1.42 vezirini|1.42|1.94 hattın|1.94|2.34 ortasına|2.34|2.72 atıyor.|2.72|3.04'),
  L(49.8, '14', 2.4, 'Vezirin|0|.54 onu|.54|.74 alıyor.|.74|1.28 Hat|1.48|1.6 yeniden|1.6|2.1 açık.|2.1|2.28'),
  L(52.4, '15', 2.72, 'Rakip|0|.48 bir|.48|.68 atını|.68|1 daha|1|1.18 alıyor.|1.18|1.6 Artık|1.86|2.16 çok|2.16|2.36 geç.|2.36|2.62'),
  L(55.75, '16', 4.9, 'Vezirin|0|.52 köşeye|.52|.92 iniyor.|.92|1.4 Arkasında|1.52|2.12 o|2.12|2.44 hiç|2.44|2.74 oynamayan|2.74|3.22 kale|3.22|3.48 var.|3.48|3.8 Şah|4.16|4.42 mat.|4.42|4.74'),
];
export const VURGU = /^(bedava|mat|kale|yemi|yem|oltanın|güvende|kovalıyor|koruyor|yutuyor|açılıyor|tehlikede|hatasını|tehdidi|kaçış|karesi|kapatıyor|çare|açık|geç|şah)$/i;

// --- avantaj (Stockfish 16, derinlik 24, beyazın gözünden) ve kanıtlanmış mat sayısı
const D = { 'Nf3': .24, 'Nc6': .30, 'Bb5': .30, 'Nf6': .20, 'O-O': .18, 'Ng4': 1.56, 'h3': 1.37, 'h5': 1.68, 'hxg4r': -2.67, 'hxg4s': -2.55 };
const MAT = { 'Ne1': 4, 'Qh4': 3, 'f4': 3, 'g3': 2, 'Qh5': 2, 'Qxh5': 1, 'Bxc6': 1, 'Qh1#': 0 };
export function degerlendir(s) {
  let onceki = { oran: .5 + .44 / 9, yazi: '+0,4', mat: null, at: -9 }, son = onceki;
  for (const m of MOVES) { if (s < m.land) break; const k = m.san + (m.san === 'hxg4' ? m.kim[0] : ''); onceki = son;
    son = k in MAT ? { oran: MAT[k] === 0 ? 0 : .035, yazi: MAT[k] === 0 ? 'MAT' : 'MAT ' + MAT[k], mat: MAT[k], at: m.land } : { oran: .5 + Math.atan(D[k] / 2.6) / Math.PI, yazi: (D[k] > 0 ? '+' : '−') + Math.abs(D[k]).toFixed(1).replace('.', ','), mat: null, at: m.land }; }
  return { ...son, dolu: lerp(onceki.oran, son.oran, smoother(s, son.at, son.at + 0.8)), yas: s - son.at };
}

// --- taşlar
export function taslariKur(fen = FEN) {
  const list = []; fen.split(' ')[0].split('/').forEach((row, i) => { let f = 0; for (const c of row) { if (/\d/.test(c)) { f += +c; continue; } list.push({ id: list.length, type: c.toLowerCase(), color: c === c.toLowerCase() ? 'b' : 'w', home: FILES[f] + (8 - i), moves: [], gone: null }); f++; } });
  const at = {}; list.forEach((p) => { at[p.home] = p; });
  for (const m of MOVES) {
    if (m.al) { at[m.al].gone = m; at[m.al].goneSq = m.al; }
    const p = at[m.from]; delete at[m.from]; at[m.to] = p; p.moves.push(m);
    if (m.rok) { const [a, b] = m.rok, k = at[a]; delete at[a]; at[b] = k; k.moves.push({ ...m, from: a, to: b, launch: m.launch + .2, land: m.land + .22, rokKalesi: true, al: null }); }
  }
  return list;
}
export const BOY = { p: .773, r: .899, n: 1.076, b: 1.238, q: 1.324, k: 1.535 };
const io = (u, a) => { const k = u ** a; return k / (k + (1 - u) ** a); };
// Taş kalkar, kavis çizer, dik iner ve durur: titreme, iz ya da silüet yok.
export function durus(p, s) {
  let sq = p.home, m = null; for (const k of p.moves) { if (s >= k.launch) m = k; if (s >= k.land) sq = k.to; }
  const B = XZ(sq), out = { x: B.x, y: 0, z: B.z, egim: 0, dx: 0, dz: 1, havada: 0, sq };
  if (!m || s >= m.land) return out;
  const A = XZ(m.from), C = XZ(m.to), dx = C.x - A.x, dz = C.z - A.z, len = Math.hypot(dx, dz), u = (s - m.launch) / (m.land - m.launch);
  const e = m.al ? io(u, 1.75) : io(u, 1.9);
  const tepe = p.type === 'n' ? 1.25 : m.rokKalesi ? .10 : m.al ? 1.05 : p.type === 'p' ? .20 : .26;
  const y = tepe * (p.type === 'n' || m.al ? Math.sin(Math.PI * Math.min(1, u ** .92)) ** .9 * (m.al ? 1 : 1) : smooth(u, 0, .22) * (1 - smooth(u, .80, 1)));
  const hiz = Math.sin(Math.PI * u);
  return { x: A.x + dx * e, y, z: A.z + dz * e, egim: (p.type === 'p' && !m.al ? .05 : .15) * hiz * (1 - 1.9 * u) * -1, dx: dx / len, dz: dz / len, havada: hiz, sq };
}
// Alınan taş: alan taş yukarıdan inerken tepeden tabana doğru deniz köpüğü gibi dağılır, gelen taşa yer açar.
export function gidis(p, s) { if (!p.gone) return 0; return clamp((s - (p.gone.land - .44)) / .54); }

// --- misina: h8 kalesinden çıkan altın hat. Uç, hattı kapatan ilk taşa kadar gider.
const zK = (r) => r - 4.5;
export const MISINA = { bas: 28.75, acik: 29.75 };
export function misina(s) { // {uc: z, guc, titre: [genlik, yaş]}
  const h7 = zK(7) + .30, h5 = zK(5) + .30, h4 = zK(4) + .33, h1 = zK(1);
  let uc = h7, guc = .34;
  const git = (a, b, z, g) => { const k = smoother(s, a, b); uc = lerp(uc, z, k); guc = lerp(guc, g, k); };
  git(M.h5.launch + .1, M.h5.land, h5, .5);
  git(MISINA.bas, MISINA.acik, h1, 1);
  git(30.4, 31.0, h1, .55);
  git(M.Qh4.launch + .55, M.Qh4.land - .02, h4, .75);
  git(M.Qh5.land - .22, M.Qh5.land - .03, zK(5) + .36, .28);
  git(M.Qxh5.land + .02, M.Qxh5.land + .35, zK(5) + .36, .8);
  git(M.Bxc6.land + .7, 55.2, zK(5) + .36, 1);
  git(M['Qh1#'].launch + .15, M['Qh1#'].land, h1 + .36, 1);
  let yas = 99, gen = 0; for (const [a, g] of [[M.h5.land, .05], [MISINA.acik, .09], [M.Qh4.land, .06], [M.Qh5.land - .05, .16], [M.Qxh5.land + .3, .08], [M['Qh1#'].land, .13]]) if (s >= a) { yas = s - a; gen = g; }
  return { uc, guc, gen: gen * Math.exp(-yas * 3.4) * Math.sin(yas * 46), kopuk: s > M.Qh5.land - .1 && s < M.Qxh5.land };
}
// kale -> şah nabzı (matta): hat boyunca akan ışık
export const nabiz = (s) => (s < 58.9 ? -1 : clamp((s - 58.9) / .9));

// --- işaretler (tahta yüzeyine kakma): oklar ve kareler
const ok = (from, to, kim, at, son, ek = {}) => ({ from, to, kim, at, son, ...ek });
export const OKLAR = [
  ok('h3', 'g4', R, 18.72, 20.7, { tehdit: 1 }), ok('h5', 'g4', S, 21.95, 23.1, { koru: 1 }),
  ok('g4', 'f3', S, 31.05, 32.1, { tehdit: 1 }),
  ok('h4', 'h1', S, 36.95, 38.75, { tehdit: 1 }),
  ok('g1', 'f2', R, 40.45, 42.3, { kacis: 1 }),
  ok('h4', 'h1', S, 42.3, 44.4, { tehdit: 1 }), ok('g1', 'f2', R, 43.0, 44.75, { kacis: 1 }),
  ok('h5', 'h1', S, 54.25, 55.95, { tehdit: 1 }),
];
export const KARELER = [ // [kare, kim, başla, bitir, tür]
  ['g4', S, 16.1, 17.7, 'yem'], ['g1', R, 13.3, 14.6, 'guven'], ['f2', R, 40.6, 44.8, 'kacis'], ['f2', S, 45.55, 47.4, 'kilit'], ['h2', S, 45.8, 47.4, 'kilit'],
  ['g1', S, 37.4, 38.75, 'hedef'], ['g1', S, 54.5, 56, 'hedef'], ['g1', S, 57.1, 99, 'mat'], ['f3', S, 31.4, 32.2, 'hedef'],
];
// taşın üstünde beliren mine rozetler
const rz = (sq, simge, at, son, kim, boy) => ({ sq, simge, at, son, kim, boy });
export const ROZETLER = [
  rz('g4', 'kanca', 16.15, 17.9, S, 'n'), rz('g1', 'kalkan', 13.3, 14.6, R, 'k'), rz('f2', 'kapi', 40.75, 42.4, R, null), rz('f2', 'kilit', 45.55, 47.4, S, null), rz('h2', 'kilit', 45.8, 47.4, S, null),
  ...MOVES.filter((m) => m.simge).map((m) => rz(m.to, m.simge, m.land + .1, { Ne1: 34.9, 'hxg4r': 26.7, 'hxg4s': 28.7, Qh4: 37.6, g3: 46.9, Qxh5: 52.2, 'Qh1#': 58.6 }[m.san + (m.san === 'hxg4' ? m.kim[0] : '')], m.kim, { N: 'n', Q: 'q', O: 'k', B: 'b' }[m.san[0]] || 'p')),
];

// --- kamera: [zaman, x, y, z, uzaklık, yön, yükseklik, kay]. yön 0 = siyahın arkası, + = a hattı tarafı. Kamera hep siyahın tarafında.
const K1 = [[0, -2.2, .3, -.6, 9.6, 14, 34, .10], [2.0, -2.3, .35, -.6, 8.6, 19, 32, .10]];
const K2 = [[1.98, -2.5, .35, -2.7, 10.2, 20, 31, .08], [3.35, -2.6, .4, -2.6, 8.8, 14, 29, .08], [3.7, -2.7, .4, -2.4, 9.0, 11, 27, .08], [5.15, -3.1, .55, .4, 9.3, 7, 15, .02], [5.5, -3.1, .55, .5, 9.2, 7, 14.5, .02]];
const K3 = [
  [5.5, -3.1, .55, .5, 9.2, 7, 14.5, .02], [6.9, -.1, .1, .3, 19.0, -5, 38, .07], [7.4, -.1, .1, .2, 18.6, -3, 39, .07],
  [9.0, -.1, .1, .2, 18.0, 1, 39, .07], [10.0, -.4, .1, .2, 16.4, 3, 39, .07], [10.9, -1.4, .15, .5, 14.6, 1, 39, .07], [11.6, -1.5, .15, .1, 14.0, 3, 38, .07], [12.1, -1.6, .2, -1.2, 12.2, 7, 35, .08], [14.2, -1.8, .25, -1.5, 10.8, 13, 32, .08],
  [14.9, -2.0, .25, .4, 12.2, -8, 36, .09], [15.7, -2.1, .3, .1, 11.4, -11, 34, .09], [16.4, -2.4, .5, -.5, 7.6, -20, 20, .07], [17.1, -2.4, .5, -.5, 7.3, -16, 19.5, .07], [17.6, -2.45, .37, -.75, 8.4, -5, 26, .08],
  [18.1, -2.5, .25, -1.0, 9.8, 6, 33, .09], [19.4, -2.5, .25, -.9, 9.2, 11, 33, .09], [20.9, -2.4, .2, 1.0, 13.0, -10, 37, .09], [22.6, -2.5, .2, .3, 11.4, -14, 35, .09],
  [23.3, -2.4, .3, -.6, 9.6, 8, 33, .09], [24.2, -2.4, .3, -.5, 9.0, 13, 32, .09], [26.4, -2.3, .3, -.5, 8.3, 18, 31, .09],
  [27.05, -2.4, .25, .2, 10.4, -6, 35, .09], [27.75, -2.5, .25, .1, 10.0, -8, 34, .09], [28.8, -2.95, .55, .7, 9.6, -5, 17, .03], [30.1, -2.9, .5, .1, 8.9, -1, 16, .03],
  [31.0, -1.6, .25, -1.4, 9.8, 12, 33, .09], [32.2, -1.3, .25, -1.7, 9.8, 15, 33, .09], [33.6, -1.1, .3, -1.9, 9.1, 18, 32, .09], [34.45, -1.15, .22, -.6, 11.6, 11, 35, .085],
  [35.35, -1.3, .15, .9, 14.6, 4, 38, .08], [36.35, -1.7, .2, .3, 13.4, 2, 37, .08], [37.2, -2.75, .3, -1.4, 10.2, 6, 31, .08], [38.4, -2.75, .3, -1.5, 9.8, 8, 31, .08],
  [39.05, -2.45, .25, -1.4, 10.6, 10, 34, .09], [40.5, -2.4, .3, -1.8, 9.9, 13, 34, .09], [42.2, -2.6, .3, -1.7, 9.7, 11, 34, .09],
  [44.6, -2.7, .25, -1.5, 9.9, 5, 36, .09], [46.4, -2.65, .3, -1.6, 9.4, 1, 37, .09],
  [47.5, -1.65, .15, -.6, 14.0, 5, 38, .08], [48.6, -1.9, .2, -.3, 13.2, 3, 37, .08], [49.6, -2.5, .3, -.1, 11.2, 0, 34, .08],
  [50.2, -2.75, .3, -.1, 10.7, -4, 34, .08], [50.9, -2.8, .3, 0, 10.4, -6, 33, .08], [51.45, -2.8, .35, 0, 10.6, -5, 31, .07], [52.15, -1.95, .25, .05, 13.0, -1, 34, .08],
  [52.95, -.72, .15, .1, 16.0, 4, 38, .08], [53.75, -.62, .15, 0, 16.0, 5, 38, .08], [54.4, -.72, .15, 0, 15.6, 5, 38, .08], [55.3, -2.4, .25, -.8, 12.2, 6, 34, .08], [55.95, -2.7, .3, -1.2, 11.0, 7, 33, .08],
  [57.15, -2.6, .35, -2.2, 9.6, 10, 30, .08], [57.6, -2.55, .4, -2.2, 9.2, 10, 28, .07], [59.4, -3.1, .55, .5, 9.6, 7, 14.5, .02], [62.8, -3.1, .55, .5, 9.1, 6, 14, .02],
];
function egri(yol, t, j) { // monoton Hermite: hedefi aşmadan akar
  const n = yol.length, u = clamp(t, yol[0][0], yol[n - 1][0]); let i = 0; while (i < n - 2 && u > yol[i + 1][0]) i++;
  const es = (k) => (yol[k + 1][j] - yol[k][j]) / (yol[k + 1][0] - yol[k][0]);
  const tg = (k) => { if (k <= 0) return es(0) * .5; if (k >= n - 1) return es(n - 2) * .5; const a = es(k - 1), b = es(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = yol[i + 1][0] - yol[i][0], x = (u - yol[i][0]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * yol[i][j] + (x3 - 2 * x2 + x) * h * tg(i) + (3 * x2 - 2 * x3) * yol[i + 1][j] + (x3 - x2) * h * tg(i + 1);
}
export function kamera(t) { const y = t < KES.mat ? K1 : t < KES.sar ? K2 : K3; const [x, yy, z, d, az, el, kay] = [1, 2, 3, 4, 5, 6, 7].map((j) => egri(y, t, j)); return { x, y: yy, z, d, az, el, kay }; }

// --- gün: 0 sabah, 1 öğleden sonra, 2 gün batımı, 3 alacakaranlık, 4 gece
export function gun(t) {
  const s = hikayeZamani(t); if (sariyor(t)) return lerp(4, 0, smoother(t, KES.sar, KES.sabah));
  const a = [[6, 0], [14, .35], [22, 1], [27, 1.85], [31, 2.1], [36, 2.75], [42, 3.1], [50, 3.6], [55.5, 4], [70, 4]]; for (let i = 0; i < a.length - 1; i++) if (s < a[i + 1][0]) return lerp(a[i][1], a[i + 1][1], clamp((s - a[i][0]) / (a[i + 1][0] - a[i][0]))); return 4;
}
export const RUH = [[0, 'shock'], [1.98, 'excited'], [4.2, 'smug'], [6.2, 'smile'], [10.4, 'neutral'], [14.6, 'smug'], [17.6, 'worried'], [20.8, 'smile'], [23.6, 'shock'], [24.4, 'smug'], [27.2, 'smile'], [28.8, 'excited'], [31.4, 'smug'], [33.2, 'shock'], [35.4, 'excited'], [39.2, 'worried'], [42.4, 'think'], [44.8, 'smug'], [47.8, 'shock'], [50.4, 'smile'], [53, 'smug'], [56.2, 'excited']];
