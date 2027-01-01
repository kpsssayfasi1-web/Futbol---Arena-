// Satrancın özel hamleleri motorda doğru oynanır (VIDEO=ornek-kurallar)
import test from 'node:test'; import assert from 'node:assert/strict'; import { Chess } from 'chess.js';
import * as Y from '../hikaye.mjs';
const L = Y.buildPieces(Y.FEN), konum = (s) => Object.fromEntries(L.filter((p) => Y.tahtada(p, s)).map((p) => [Y.squareAt(p, s), p.color + p.type]));
test('her hamleden sonra tahta chess.js ile aynı: rok, geçerken alma, terfi', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m, i) => { assert.equal(g.move(m.san).color, m.side); const beklenen = Object.fromEntries(g.board().flat().filter(Boolean).map((q) => [q.square, q.color + q.type])); assert.deepEqual(konum((Y.MOVES[i + 1]?.launch ?? Y.T) - 0.01), beklenen, m.san); });
});
test('rokta kale şahın içinden geçmez', () => { const kale = L.find((p) => p.type === 'r'), sah = L.find((p) => p.type === 'k' && p.color === 'w'); for (let s = 0; s < Y.T; s += 1 / 240) { const a = Y.pose(kale, s), b = Y.pose(sah, s); if (Math.hypot(a.x - b.x, a.z - b.z) < 0.75) assert.ok(a.y - b.y > Y.heightOf(sah) * 0.98, `${s.toFixed(2)} ${a.y.toFixed(2)}`); } });
test('hamle hapı özel hamleleri adıyla yazar; matsız filmde MATE boştur', () => { assert.deepEqual(Y.HAMLE_AD.map((h) => h.yazi), ['PİYON d5', 'PİYON d6', 'ŞAH f7', 'KISA ROK', 'ŞAH f6', 'a8 VEZİR OLDU']); assert.equal(Y.MATE, null); });
test('beyazın gözünden a1 solda önde, h8 sağda arkada', () => { const a = Y.XZ('a1'), h = Y.XZ('h8'); assert.ok(a.x < 0 && a.z > 0 && h.x > 0 && h.z < 0); assert.equal(Y.SQUARES[Math.floor(a.z + 4) * 8 + Math.floor(a.x + 4)], 'a1'); });
