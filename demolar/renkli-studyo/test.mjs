// Satranç doğruluğu, taş yerleri, altyazı sırası ve zaman çizelgesi denetimi
import assert from 'node:assert'; import { Chess } from '../gercek-cekim/node_modules/chess.js/dist/esm/chess.js';
import { TAKES, pieces, sq, VO, DUR, T, camera, MATES } from './story.mjs'; import { FEN } from '../gercek-cekim/story.mjs'; import { CHUNKS } from './hud.mjs';
const g = () => { const c = new Chess(FEN + ' b - - 1 23'); c.move('Qg3'); return c; };
const board = (t, c, ad) => { const L = pieces(t).filter((p) => p.s > 0.5), B = c.board().flat().filter(Boolean); assert.equal(L.length, B.length, ad + ': taş sayısı'); for (const b of B) { const [x, z] = sq(b.square); assert(L.some((p) => p.type === b.type && p.dark === (b.color === 'b') && Math.hypot(p.xz[0] - x, p.xz[1] - z) < 0.02 && Math.abs(p.y) < 0.01), `${ad}: ${b.color}${b.type} ${b.square}`); } };
let c = g(); board(3.4, c, 'Vg3'); assert.equal(c.moves().filter((m) => /xg3/.test(m)).length, 3, 'veziri tam üç taş alabilir');
c.move('hxg3'); c.move('Ne2#'); assert(c.isCheckmate()); board(T.n1 + 0.45, c, '1. yol'); const esc = (c, m, ad) => { for (const s of m.esc) { assert(!c.get(s), ad + ' boş kare ' + s); assert(c.isAttacked(s, 'b'), ad + ' kaçış karesi tutulu ' + s); } assert.equal(c.findPiece({ type: 'k', color: 'w' })[0], m.at); }; esc(c, MATES[0], '1. mat');
c = g(); board(TAKES[2].t0 + 0.02, c, '2. yol başı'); c.move('fxg3'); c.move('Ne2+'); assert.deepEqual(c.moves(), ['Kh1']); c.move('Kh1'); c.move('Rxf1#'); assert(c.isCheckmate()); board(15.95, c, '2. yol'); esc(c, MATES[1], '2. mat');
c = g(); board(27.5, c, 'son'); c.setTurn?.('b');
const a = pieces(0), z = pieces(DUR - 1e-4); a.forEach((p, i) => assert(Math.hypot(p.xz[0] - z[i].xz[0], p.xz[1] - z[i].xz[1]) < 0.03, 'döngü: ' + p.id)); assert(camera(0).pos.every((v, i) => Math.abs(v - camera(DUR).pos[i]) < 1e-6));
CHUNKS.forEach((k, i) => { k.forEach((w) => assert(w.e > w.s)); if (i) assert(k[0].s >= CHUNKS[i - 1].at(-1).e - 0.12, 'balon sırası ' + i); });
const V = Object.values(VO); V.forEach((v, i) => i && assert(v[1] >= V[i - 1][1] + V[i - 1][2], 'ses çakışması')); let mx = 0; for (let t = 0; t < DUR - 0.05; t += 1 / 30) { const p = camera(t).pos, q = camera(t + 1 / 30).pos; mx = Math.max(mx, Math.hypot(...p.map((v, i) => v - q[i])) * 30); }
console.log('hepsi doğru · en hızlı kamera', mx.toFixed(1), 'kare/sn');
