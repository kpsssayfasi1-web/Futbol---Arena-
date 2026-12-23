// Satranç doğruluğu, taşların yeri, matlar, ses çakışması, yazı sırası ve döngü denetimi (tam ve kısa sürüm)
import assert from 'node:assert'; import { Chess } from 'chess.js'; import { kur, FEN, sq, BASE } from './zaman.mjs';
const yer = (K, t, c, ad) => { const L = K.taslar(t).filter((p) => p.s > .5 && !p.alindi), B = c.board().flat().filter(Boolean); assert.equal(L.length, B.length, `${ad}: taş sayısı`); for (const b of B) { const [x, z] = sq(b.square); assert(L.some((p) => p.type === b.type && p.dark === (b.color === 'b') && Math.hypot(p.xz[0] - x, p.xz[1] - z) < .02 && p.y < .02), `${ad}: ${b.color}${b.type} ${b.square}`); } };
for (const [tam, agir] of [[true, false], [false, false], [true, true], [false, true]]) {
  const K = kur(tam, agir), ad = (tam ? 'tam' : 'kısa') + (agir ? ' ağır' : ''); let hamle = 0, onceki = null;
  for (const s of K.S) {
    let c = new Chess(FEN + ' b - - 1 23'); if (s.bas.qc3) c.move({ from: 'c3', to: 'g3' }); if (s.ad === 'uctas') assert.equal(c.moves({ verbose: true }).some((m) => m.from === 'c3' && m.to === 'g3'), true);
    if (s.ad === 'geri') c = onceki; if (s.ad === 'dokunma') c = new Chess(c.fen().replace(' w ', ' b ')); // beyaz vezire dokunmazsa: siyahın tehdidi
    const poz = Object.fromEntries(BASE.map((p) => [p.id, s.bas[p.id] || p.at])); if (s.ad === 'geri') poz.nd4 = 'd4';
    for (const [id, to, a, d, , cap] of s.moves) { const v = c.get(to); assert.equal(!!v, !!cap, `${s.ad} ${to}: alma`); c.move({ from: poz[id], to }); poz[id] = to; hamle++; assert(a + d <= s.t1 - s.t0, s.ad + ': hamle bölüme sığmıyor'); }
    if (s.mat) { assert(c.isCheckmate(), s.ad + ': mat değil'); assert.equal(c.findPiece({ type: 'k', color: 'w' })[0], s.mat[1]); const son = s.moves.at(-1); assert(Math.abs(son[2] + son[3] - s.mat[0]) < .02, s.ad + ': mat anı'); } else assert(!c.isCheckmate());
    if (s.tehdit) assert.deepEqual(c.fen().includes(' w ') ? c.moves({ verbose: true }).filter((m) => m.to === 'g3').map((m) => m.from).sort() : ['f2', 'g5', 'h2'], ['f2', 'g5', 'h2'], 'veziri tam üç taş alır');
    yer(K, s === K.S.at(-1) ? s.t0 + s.donus - .02 : s.t1 - .02, c, `${ad} ${s.ad}`); onceki = c;
  }
  const son = K.S.at(-1); K.S.forEach((s, i) => i && assert(s.t0 >= K.S[i - 1].t0 + K.S[i - 1].d, 'ses çakışması'));
  K.soz.forEach((g, i) => { g.forEach((w) => assert(w.e > w.s)); if (i) assert(g[0].s >= K.soz[i - 1].at(-1).e - .12, 'balon sırası ' + i); }); K.yazi.forEach((y, i) => i && assert(y.a >= K.yazi[i - 1].z - .01, 'yazı sırası ' + y.m));
  const a = K.taslar(0), z = K.taslar(K.DUR - 1e-5); a.forEach((p, i) => assert(Math.hypot(p.xz[0] - z[i].xz[0], p.xz[1] - z[i].xz[1], p.y - z[i].y) < .02, 'döngü ' + p.id)); const k0 = K.kamera(0).pos, k1 = K.kamera(K.DUR - 1e-5).pos; assert(k0.every((v, i) => Math.abs(v - k1[i]) < .01), 'döngü kamera'); assert(Math.abs(K.altinSaat(K.DUR - 1e-6)[1] - K.altinSaat(0)[1]) < .01, 'döngü altın');
  console.log(ad, 'sürüm doğru:', K.DUR.toFixed(1), 'sn,', hamle, 'hamle,', K.mat.length, 'mat', son.ad);
}
