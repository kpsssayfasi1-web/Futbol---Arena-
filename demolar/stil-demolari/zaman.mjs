// Ortak kurgu: Levitsky – Marshall, Breslau 1912, 23...Vg3!!. Bütün stiller aynı zaman çizelgesini kullanır.
// Sahne t'nin saf fonksiyonudur: bölüm -> hamle -> çekim. Ok, halka ve kare boyama yoktur.
import { clamp, lerp, seg, ss, smoother, outCubic } from './util.mjs';
export const FPS = 30;
export const FEN = '5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1';
export const sq = (s) => ['abcdefgh'.indexOf(s[0]) - 3.5, 4.5 - +s[1]];
export const BASE = [];
FEN.split('/').forEach((row, r) => {
  let f = 0;
  for (const c of row) {
    if (/\d/.test(c)) { f += +c; continue; }
    const at = 'abcdefgh'[f++] + (8 - r);
    BASE.push({ type: c.toLowerCase(), dark: c === c.toLowerCase(), at, id: c + at });
  }
});

// Hamle: [taş, hedef, başlangıç, süre, biçim, alınan taş]. Biçim: zipla (yay), cak (havada asılı kalır, sonra çakılır), hucum (kayar, çarpar)
// Çekim: [başlangıç, ilk duruş, son duruş]; duruş: [yön°, yükseklik°, uzaklık, bakış x, y, z]. Çekimler arası kesmedir.
// Yazı: [metin, giriş, çıkış, renk]. soz: [kelime, başlangıç, bitiş, vurgu]; vurgu a = altın, m = mat
const Q3 = { qc3: 'g3' };
const BOLUM = {
  kanca: { f: '01', d: 3.58, ara: .30, bas: {}, fon: 0, moves: [['qc3', 'g3', -.62, 1.12, 'cak']], altin: 'A',
    cekim: [[0, [-72, 13, 18.5, 1.7, 1.2, 1.7], [-66, 17, 15.5, 2.3, .85, 1.7]], [1.3, [-24, 30, 31, .9, .6, .5], [-13, 25, 24.5, 1.8, .7, 1.0]]],
    yazi: [['ALTIN', 2.72, 3.86, 'a']],
    soz: [[['Anlatılana', 0, .68], ['göre', .68, 1.06]], [['bu', 1.3, 1.38], ['hamleden', 1.38, 1.88], ['sonra', 1.88, 2.24]], [['tahtaya', 2.24, 2.76], ['altın', 2.76, 3.24, 'a'], ['yağıyor.', 3.24, 3.5]]] },
  // selam: [siyah mı, dalganın başı, şahın zıpladığı an] -> adı geçen tarafın taşları sırayla zıplar
  tanisma: { f: '02', d: 6.86, ara: .24, bas: {}, fon: 6, moves: [], selam: [[true, 3.34, 4.34], [false, 5.14, 6.30]],
    cekim: [[0, [-150, 34, 34, 0, .4, .4], [-96, 27, 28, .2, .5, .3]], [3.24, [-24, 13, 19, 1.7, .95, -2.7], [-14, 12, 16, 2.0, 1.0, -3.0]], [5.06, [34, 15, 17.5, 2.6, .9, 2.0], [25, 13, 15, 2.5, .95, 2.5]]],
    yazi: [['1912', .50, 3.18, 'b'], ['MARSHALL', 4.30, 5.04, 'b'], ['LEVITSKY', 6.26, 7.06, 'b']],
    soz: [[['Yıl', 0, .46], ['1912,', .46, 1.72, 'a']], [['yer', 2.0, 2.32], ['Breslau.', 2.32, 3.2]], [['Siyahta', 3.36, 3.88], ['Amerikalı', 3.88, 4.32]], [['Marshall,', 4.32, 4.96]], [['beyazda', 5.16, 5.7], ['Rus', 5.7, 6.0], ['usta', 6.0, 6.32]], [['Levitsky.', 6.32, 6.84]]] },
  uctas: { f: '03', d: 3.81, ara: .28, bas: {}, fon: 0, moves: [['qc3', 'g3', .42, 1.02, 'cak']], tehdit: [['h2', 2.74], ['f2', 3.02], ['g5', 3.30]],
    cekim: [[0, [-34, 25, 25, 1.0, .6, 1.3], [-24, 21, 20, 2.1, .7, 1.6]], [2.62, [28, 13, 12.5, 3.0, .75, 1.9], [26, 13, 12, 3.0, .75, 1.9]], [2.96, [-44, 13, 12.5, 2.0, .75, 1.9], [-42, 13, 12, 2.0, .75, 1.9]], [3.27, [-14, 15, 17, 2.5, 1.0, .5], [-10, 14, 15, 2.5, 1.0, .5]]],
    yazi: [['1', 2.70, 2.96, 'a'], ['2', 2.98, 3.26, 'a'], ['3', 3.28, 4.05, 'a']],
    soz: [[['Marshall', 0, .6], ['vezirini', .6, 1.18]], [['üç', 1.18, 1.42, 'a'], ['taşın', 1.42, 1.7, 'a'], ['önüne', 1.7, 1.98], ['koyuyor.', 1.98, 2.52]], [['Üçü', 2.74, 2.96, 'a'], ['de', 2.96, 3.08], ['onu', 3.08, 3.24], ['alabiliyor.', 3.24, 3.66]]] },
  yol1: { f: '04', d: 3.24, ara: .55, bas: Q3, fon: 1, moves: [['Ph2', 'g3', .50, .60, 'zipla', 'qc3'], ['nd4', 'e2', 1.62, 1.12, 'cak']], mat: [2.74, 'g1', 'nd4'],
    cekim: [[0, [22, 21, 18.5, 2.7, .7, 1.9], [12, 20, 17.5, 2.6, .7, 1.8]], [1.5, [-30, 13, 21, 1.2, 1.35, 2.2], [-33, 14, 18, 1.4, 1.0, 2.7]], [2.92, [-34, 15, 16.5, 1.7, .85, 3.0], [-40, 17, 15.5, 1.75, .85, 3.0]]],
    yazi: [['1. YOL', .04, 1.44, 'b'], ['MAT', 2.74, 3.76, 'm']],
    soz: [[['Kenardaki', 0, .6], ['piyon', .6, .9], ['alıyor.', .9, 1.46]], [['At', 1.7, 2.0], ['tek', 2.0, 2.28], ['hamlede', 2.28, 2.74]], [['mat', 2.74, 2.92, 'm'], ['ediyor.', 2.92, 3.14]]] },
  yol2: { f: '05', d: 4.21, ara: .55, bas: Q3, fon: 2, moves: [['Pf2', 'g3', .22, .55, 'zipla', 'qc3'], ['nd4', 'e2', 1.36, .74, 'zipla'], ['Kg1', 'h1', 2.24, .52, 'zipla'], ['rf8', 'f1', 3.02, .72, 'hucum', 'Rf1']], mat: [3.74, 'h1', 'rf8'],
    cekim: [[0, [-62, 22, 18.5, 2.2, .7, 2.0], [-68, 21, 17, 2.2, .7, 2.0]], [1.28, [-36, 17, 19, 1.6, .9, 2.6], [-30, 18, 17.5, 2.3, .8, 3.0]], [2.98, [5, 10, 19, 1.6, .8, 1.2], [7, 10, 17, 1.6, .75, 2.4]], [3.80, [-27, 19, 18.5, 2.45, .8, 3.1], [-33, 21, 17, 2.5, .8, 3.2]]],
    yazi: [['2. YOL', .04, 1.24, 'b'], ['MAT', 3.74, 4.72, 'm']],
    soz: [[['Öteki', 0, .44], ['piyon', .44, .72], ['alıyor.', .72, 1.14]], [['Bu', 1.36, 1.48], ['kez', 1.48, 1.82], ['at', 1.82, 2.12], ['şahı', 2.12, 2.34]], [['köşeye', 2.34, 2.7], ['sürüyor,', 2.7, 3.26]], [['kale', 3.44, 3.66], ['mat', 3.66, 3.88, 'm'], ['ediyor.', 3.88, 4.06]]] },
  yol3: { f: '06', d: 3.68, ara: .15, bas: Q3, fon: 3, moves: [['Qg5', 'g3', 2.56, .76, 'cak', 'qc3']],
    cekim: [[0, [34, 17, 21, 2.3, .9, .6], [26, 16, 18.5, 2.4, .95, .6]], [2.42, [-24, 17, 18, 2.4, 1.0, 1.1], [-20, 17, 16, 2.4, .85, 1.4]]],
    yazi: [['3. YOL', .28, 2.34, 'b']],
    soz: [[['Ama', 0, .3], ['üçüncü', .3, .76, 'a'], ['yolda', .76, 1.02]], [['mat', 1.02, 1.2, 'm'], ['yok.', 1.2, 1.56]], [['Beyaz,', 1.92, 2.32], ['veziri', 2.32, 2.82]], [['vezirle', 2.82, 3.36], ['alıyor.', 3.36, 3.62]]] },
  geri: { f: '07', d: 4.83, ara: .35, bas: { ...Q3, Qg5: 'g3' }, yok: ['qc3'], fon: 3, moves: [['nd4', 'e2', .34, .62, 'zipla'], ['Kg1', 'h1', 1.34, .5, 'zipla'], ['nd4', 'g3', 2.36, .80, 'cak', 'Qg5'], ['Kh1', 'g1', 3.62, .5, 'zipla']],
    cekim: [[0, [-34, 21, 21, 1.4, .7, 2.3], [-30, 20, 19, 2.0, .7, 2.7]], [2.24, [-64, 14, 19, 2.0, 1.1, 1.9], [-70, 18, 16.5, 2.4, .85, 2.2]]],
    yazi: [['+1 AT', 4.10, 5.12, 'a']],
    soz: [[['At', 0, .36], ['önce', .36, .82], ['şah', .82, 1.1], ['çekiyor,', 1.1, 1.72]], [['sonra', 1.98, 2.3], ['veziri', 2.3, 2.72]], [['geri', 2.72, 3.04], ['alıyor.', 3.04, 3.56]], [['Siyah', 3.78, 4.12], ['bir', 4.12, 4.3], ['at', 4.3, 4.44, 'a'], ['önde.', 4.44, 4.7]]] },
  dokunma: { f: '08', d: 5.54, ara: .45, bas: Q3, fon: 4, moves: [['qc3', 'h2', 3.52, 1.06, 'cak', 'Ph2']], mat: [4.58, 'g1', 'qc3'],
    cekim: [[0, [-80, 14, 17.5, 2.4, 1.0, 1.6], [-62, 14, 14.5, 2.5, .95, 1.6]], [2.70, [30, 14, 20, 2.8, 1.1, 2.1], [24, 16, 17.5, 2.9, .9, 2.6]], [4.86, [26, 18, 16, 2.9, .85, 2.8], [18, 20, 15, 2.9, .85, 2.8]]],
    yazi: [['MAT', 4.60, 5.9, 'm']],
    soz: [[['Peki', 0, .54], ['beyaz', .54, .98], ['vezire', .98, 1.34]], [['hiç', 1.34, 1.62], ['dokunmazsa?', 1.62, 2.46]], [['O', 2.64, 2.76], ['zaman', 2.76, 3.14], ['vezir', 3.14, 3.62]], [["h2'ye", 3.62, 4.14], ['giriyor,', 4.14, 4.7]], [['yine', 4.94, 5.1], ['mat.', 5.1, 5.32, 'm']]] },
  terk: { f: '09', d: 2.53, ara: .35, bas: Q3, fon: 5, moves: [], bayrak: 1.98,
    cekim: [[0, [-24, 11, 15.5, 2.9, 1.05, 3.1], [-18, 10, 13.6, 3.1, 1.1, 3.2]]],
    yazi: [['TERK', 2.02, 2.86, 'b']],
    soz: [[['Levitsky', 0, .66], ['hamle', .66, 1.06], ['yapmıyor.', 1.06, 1.6]], [['Oyunu', 1.74, 2.04], ['bırakıyor.', 2.04, 2.46]]] },
  altin: { f: '10', d: 3.4, ara: .28, bas: Q3, fon: 0, moves: [], altin: 'B',
    cekim: [[0, [-10, 7, 17, 2.4, 1.7, 1.2], [-14, 9, 18, 2.3, 1.7, 1.2]], [1.72, [-26, 27, 24, 1.5, .7, .9], [-18, 31, 28.5, 1.2, .6, .7]]],
    yazi: [['ALTIN', 1.94, 3.6, 'a']],
    soz: [[['Marshall,', 0, .5], ['seyircilerin', .82, 1.44]], [['tahtaya', 1.44, 1.96], ['altın', 1.96, 2.4, 'a'], ['para', 2.4, 2.56, 'a']], [['attığını', 2.56, 2.94], ['yazıyor.', 2.94, 3.34]]] },
  // altın geri göğe çekilir: "tek bir kuruş bile yağmadı"
  esi: { f: '11', d: 2.82, ara: .38, bas: Q3, fon: 5, moves: [], altin: 'B-',
    cekim: [[0, [-34, 24, 26, 1.4, .8, .8], [-44, 17, 21, 1.9, .9, 1.2]]],
    yazi: [['0 ALTIN', 1.80, 3.16, 'b']],
    soz: [[['Eşi', 0, .48], ['ise', .48, .8]], [['tek', .8, 1.14, 'a'], ['bir', 1.14, 1.36, 'a'], ['kuruş', 1.36, 1.56, 'a'], ['bile', 1.56, 1.8]], [['yağmadığını', 1.8, 2.34], ['söylüyor.', 2.34, 2.78]]] },
  son: { f: '12', d: 4.21, ara: .95, bas: Q3, fon: 0, moves: [], altin: 'B+', tehdit: [['h2', 2.92], ['f2', 3.14], ['g5', 3.40]], donus: 4.36,
    cekim: [[0, [38, 20, 17, 2.4, .5, 1.6], [30, 17, 15.5, 2.5, .6, 1.6]], [1.70, [-58, 22, 20, 2.2, .8, 1.6], [-72, 13, 18.5, 1.7, 1.2, 1.7]]],
    yazi: [['VEZİR', 1.76, 2.86, 'b']],
    soz: [[['Altınlar', 0, .64], ['tartışmalı.', .64, 1.42]], [['Ama', 1.42, 1.76], ['vezir', 1.76, 2.42], ['hâlâ', 2.42, 2.92]], [['üç', 2.92, 3.12, 'a'], ['taşın', 3.12, 3.44, 'a'], ['önünde', 3.44, 3.82]], [['duruyor.', 3.82, 4.14]], [['CHESSLAB', 4.42, 4.66, 'a'], ['·', 4.6, 4.66], ['ABONE', 4.66, 4.84], ['OL', 4.84, 5.0]]] },
};
const TAM = ['kanca', 'tanisma', 'uctas', 'yol1', 'yol2', 'yol3', 'geri', 'dokunma', 'terk', 'altin', 'esi', 'son'], KISA = ['kanca', 'uctas', 'yol1', 'yol2', 'terk', 'altin', 'son'];
// tahtanın yanında tek kare kimliği: "Kh1" hamlesindeki şah Kg1 taşıdır
const kim = (id) => id === 'Kh1' ? 'Kg1' : id;

// agir: taşlar esnemez, zıplamaz, titremez; elle konur gibi yavaşça yerleşir. Alınan taş, yerine gelen taş inmeden erimeye başlar.
export function kur(tam, agir = false) {
  const ERIME = agir ? .22 : .93, CARP = agir ? .24 : .86;
  let t = 0; const S = (tam ? TAM : KISA).map((k) => { const b = BOLUM[k], o = { ...b, ad: k, t0: t, t1: t + b.d + b.ara, moves: b.moves.map((m) => [kim(m[0]), ...m.slice(1)]) }; t = o.t1; return o; });
  const DUR = Math.round(t * FPS) / FPS; S.at(-1).t1 = DUR;
  const bolum = (t) => S.find((s) => t < s.t1) || S.at(-1);
  const abs = (s, x) => s.t0 + x;
  const ILK = S[0].moves[0], SON = S.at(-1);
  // çarpma anları: [t, kare, güç, tür]
  const vurus = S.flatMap((s) => s.moves.filter((m) => m[2] + m[3] > 0).map((m) => ({ t: abs(s, m[2] + m[3]), at: m[1], g: m[4] === 'zipla' ? .35 : 1, tur: m[4], cap: m[5], dark: BASE.find((p) => p.id === m[0]).dark, t1: s.t1 })));
  const alinan = S.flatMap((s) => s.moves.filter((m) => m[5]).map((m) => ({ t: abs(s, m[2] + m[3] * (m[4] === 'hucum' ? CARP : ERIME)), at: m[1], dark: BASE.find((p) => p.id === m[5]).dark, t1: s.t1 })));
  const mat = S.filter((s) => s.mat).map((s) => ({ t: abs(s, s.mat[0]), at: s.mat[1], by: s.mat[2], t1: s.t1 }));
  const tehdit = S.flatMap((s) => (s.tehdit || []).map(([a, x]) => ({ at: a, t: abs(s, x), t1: s.t1 })));
  const yazi = S.flatMap((s) => s.yazi.map(([m, a, z, r]) => ({ m, a: abs(s, a), z: Math.min(abs(s, z), s.t1 - .02), r })));
  const soz = S.flatMap((s) => s.soz.map((k) => k.map(([w, a, z, v]) => ({ w, s: abs(s, a), e: abs(s, z), v }))));

  const yay = (u) => u <= 0 ? 0 : 1 - Math.exp(-u * 9) * Math.cos(u * 21);
  const YOL = agir ? { zipla: (u) => [smoother(u), .62 * Math.pow(Math.sin(Math.PI * smoother(u)), .9)], cak: (u) => [smoother(clamp(u * 1.12)), 1.25 * Math.pow(Math.sin(Math.PI * smoother(u)), .85)], hucum: (u) => [smoother(u), .05 * Math.sin(Math.PI * u)] } : { // u: 0-1 ilerleme -> [yatay, yükseklik]
    zipla: (u) => [smoother(u), .95 * 4 * u * (1 - u)],
    cak: (u) => [smoother(clamp(u / .70)), 2.15 * (u < .48 ? outCubic(u / .48) : u < .72 ? 1 + .04 * Math.sin((u - .48) / .24 * Math.PI) : 1 - Math.pow((u - .72) / .28, 2.2))],
    hucum: (u) => [u < .86 ? Math.pow(u / .86, 2.2) * .985 : .985 + .015 * seg(.86, 1, u), 0] };
  const taslar = agir ? (t) => hamTaslar(t).map((p) => ({ ...p, sy: 1, lean: p.lean.map((k) => k * (p.ucus ? .35 : 0)) })) : (t) => hamTaslar(t);
  function hamTaslar(t) {
    const s = bolum(t), lt = t - s.t0;
    const L = BASE.map((p) => ({ ...p, xz: sq(s.bas[p.id] || p.at), y: 0, sy: 1, lean: [0, 0], s: s.yok?.includes(p.id) ? 0 : 1 })), by = Object.fromEntries(L.map((p) => [p.id, p]));
    for (const [id, to, a, d, stil, cap] of s.moves) {
      const p = by[id], r = (lt - a) / d, on = seg(a - .14, a, lt);
      if (r <= 0) { if (on > 0) p.sy = 1 - .14 * Math.sin(on * Math.PI / 2); continue; }
      const u = clamp(r), [e, h] = YOL[stil](u), A = p.xz, Z = sq(to), dx = Z[0] - A[0], dz = Z[1] - A[1], len = Math.hypot(dx, dz) || 1, yon = [dx / len, dz / len];
      p.xz = [lerp(A[0], Z[0], e), lerp(A[1], Z[1], e)]; p.y = h; p.ucus = r < 1;
      if (r < 1) { const v = stil === 'hucum' ? -.26 * seg(0, .4, u) * (1 - ss(.8, 1, u)) : .20 * Math.cos(Math.PI * Math.min(1, u / .7)) * (1 - ss(.7, .8, u)); p.lean = [yon[0] * v, yon[1] * v]; p.sy = stil === 'cak' && u > .72 ? 1.13 : lerp(.87, 1.09, Math.min(1, u * 6)); }
      else { const w = lt - a - d, g = stil === 'cak' ? .26 : .19; p.sy = 1 - g * Math.exp(-w * 9) * Math.cos(w * 27); if (stil === 'hucum') p.lean = yon.map((k) => k * .17 * Math.exp(-w * 8) * Math.cos(w * 24)); }
      if (cap) { const c = by[cap], w = lt - (a + d * (stil === 'hucum' ? CARP : ERIME)); if (w > 0) { c.alindi = w; c.yon = yon; } }
    }
    const g3 = sq('g3'), V = by.qc3;
    for (const [at, a] of s.tehdit || []) { // sırası gelen taş zıplar, vezire eğilir; vezir titrer
      const w = lt - a + .06; if (w < 0 || agir) continue; const p = L.find((q) => sq(at).every((v, i) => Math.abs(v - q.xz[i]) < .01)); const dx = g3[0] - p.xz[0], dz = g3[1] - p.xz[1], l = Math.hypot(dx, dz), u = clamp(w / .28), k = .20 * yay(w - .14) * (1 - ss(s.donus ? s.donus - .3 : 9, s.donus || 9.1, lt));
      p.y += .55 * 4 * u * (1 - u); p.sy *= u < 1 ? 1 + .10 * Math.sin(Math.PI * u) : 1 - .18 * Math.exp(-(w - .28) * 10) * Math.cos((w - .28) * 27); p.lean = [p.lean[0] + dx / l * k, p.lean[1] + dz / l * k];
      const h = w - .2; if (h > 0 && h < .5) V.lean = [V.lean[0] + .085 * Math.exp(-h * 6) * Math.sin(h * 50), V.lean[1]]; }
    for (const [siyah, a, sah] of s.selam || []) for (const p of L) { if (p.dark !== siyah) continue; const K = by[siyah ? 'kg8' : 'Kg1']; for (const [b, h, sure] of agir ? [] : [[a + (p === K ? 9 : .07 * Math.hypot(p.xz[0] - K.xz[0], p.xz[1] - K.xz[1])), .38, .30], ...(p === K ? [[sah, .80, .38]] : [])]) { const w = lt - b; if (w <= 0) continue; const u = clamp(w / sure); p.y += h * 4 * u * (1 - u); p.sy *= u < 1 ? 1 + .08 * Math.sin(Math.PI * u) : 1 - .15 * Math.exp(-(w - sure) * 11) * Math.cos((w - sure) * 27); } }
    if (s.mat) { const [a, at, by_] = s.mat, w = lt - a, K = by.Kg1; if (w > 0) { K.lean = [K.lean[0] + .10 * Math.exp(-w * 3.2) * Math.sin(w * 46), K.lean[1]]; K.sy *= 1 - .10 * ss(.05, .3, w); const p = by[by_], Z = sq(at), dx = Z[0] - p.xz[0], dz = Z[1] - p.xz[1], l = Math.hypot(dx, dz), k = .15 * yay(w - .18); p.lean = [p.lean[0] + dx / l * k, p.lean[1] + dz / l * k]; K.mat = w; } }
    if (s.bayrak) { const g = ss(.7, 1.7, lt), K = by.Kg1; K.sy *= 1 - .17 * g; K.lean = [-.05 * g, .14 * g]; }
    if (s.donus && lt > s.donus) { // döngü: vezir videonun ilk karesindeki yerine geri sarılır
      const u = smoother(seg(s.donus, s.t1 - s.t0, lt)), r0 = -ILK[2] / ILK[3], [e, h] = YOL.cak(lerp(1, r0, u)), A = sq('c3'), Z = sq('g3'), p0 = hamTaslar(0).find((p) => p.id === 'qc3'); V.xz = [lerp(A[0], Z[0], e), lerp(A[1], Z[1], e)]; V.y = h; V.sy = lerp(1, p0.sy, u); V.lean = p0.lean.map((k) => k * u); V.ucus = true; }
    return L;
  }
  // altın benzetimi: [küme, benzetim saati]. A: girişte az sayıda, B: sonda tahtayı gömen yığın (ilk 90 sikke A ile aynıdır, böylece döngü kapanır)
  const A0 = .42, BS = S.find((s) => s.altin === 'B'), B0 = BS.t0 + .72, ESI = S.find((s) => s.altin === 'B-');
  function altinSaat(t) { const s = bolum(t); if (s.altin === 'A') return ['A', A0 + .92 * t]; if (!s.altin) return null; 
    if (ESI && s === ESI) return ['B', lerp((ESI.t0 - B0) * .98, 0, smoother(seg(ESI.t0 + .30, ESI.t0 + 2.0, t)))];
    const saat = (t) => ESI && t >= SON.t0 ? .5 + (t - SON.t0) * 1.5 : Math.max(0, t - B0) * .98, c = saat(t), z = SON.t0 + SON.donus; return ['B', t > z ? lerp(saat(z), A0, Math.pow(smoother(seg(z, DUR, t)), .7)) : c]; }
  const bayrak = (t) => { const s = bolum(t); return s.bayrak && !agir ? Math.max(0, yay(t - s.t0 - s.bayrak)) : 0; };
  // kamera
  function cekim(t) { const s = bolum(t), lt = t - s.t0; let i = 0; s.cekim.forEach((c, k) => { if (c[0] <= lt) i = k; }); return { s, i, c: s.cekim[i], a: s.cekim[i][0], z: s.cekim[i + 1]?.[0] ?? s.t1 - s.t0, lt }; }
  const pozcam = (v, fov = 22) => { const A = v[0] * Math.PI / 180, B = v[1] * Math.PI / 180, look = v.slice(3); return { look, dist: v[2], fov, pos: [look[0] + v[2] * Math.cos(B) * Math.sin(A), look[1] + v[2] * Math.sin(B), look[2] + v[2] * Math.cos(B) * Math.cos(A)] }; };
  function kamera(t) {
    const { s, c, a, z, lt, i } = cekim(t); let u = seg(a, z, lt), P;
    if (s === SON && i === s.cekim.length - 1) { const u1 = smoother(seg(a, s.donus, lt)) , K0 = S[0].cekim[0][1]; P = c[1].map((v, k) => lerp(v, c[2][k], u1)); const g = smoother(seg(s.donus - .15, z, lt)); P = P.map((v, k) => lerp(v, K0[k], g)); }
    else { u = lerp(u, outCubic(u), .55); P = c[1].map((v, k) => lerp(v, c[2][k], u)); }
    const C = pozcam(P); let sx = 0, sy = 0; // çakılmalarda kısa sarsıntı
    for (const h of vurus) { const w = t - h.t; if (w > 0 && w < .5 && t < h.t1) { const k = (agir ? .012 : h.g > .5 ? .085 : .018) * Math.exp(-w * 9); sx += k * Math.sin(w * 71); sy += k * Math.cos(w * 83); } }
    return { ...C, kes: s.t0 + a, sars: [sx, sy] };
  }
  return { S, DUR, bolum, taslar, altinSaat, bayrak, kamera, pozcam, vurus, alinan, mat, tehdit, yazi, soz, selam: S.flatMap((s) => (s.selam || []).flatMap(([, a, k]) => [0, .14, .28].map((x) => s.t0 + a + .3 + x).concat(s.t0 + k + .38))), esi: ESI ? [ESI.t0 + .30, ESI.t0 + 2.0] : null, bayrakT: S.filter((s) => s.bayrak).map((s) => s.t0 + s.bayrak), A0, B0 };
}
