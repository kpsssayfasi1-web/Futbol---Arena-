const test = require('node:test'); const assert = require('node:assert'); const { Chess } = require('chess.js');
const story = import('../demo-isik/story.mjs');

test('demo-isik: 47...Fh3 gerçek konumda geçerli hamledir ve senaryodaki konumla aynıdır', async () => {
  const { FEN } = await story; const s = require('../scripts/shirov-fili.json');
  assert.strictEqual(FEN, s.fen); const g = new Chess(FEN); assert.strictEqual(g.move({ from: 'f5', to: 'h3' }).san, 'Bh3');
});
test('demo-isik: fil inince h3te, geri sarılınca f5te durur; döngü sıçramaz', async () => {
  const { bishop, FLY, T } = await story; const at = (t) => { const b = bishop(t); return [b.x, b.z, b.y].map((v) => +v.toFixed(2)); };
  assert.deepStrictEqual(at(FLY.land + 0.3), [3.5, 1.5, 0]); assert.deepStrictEqual(at(6), [1.5, -0.5, 0]);
  const a = bishop(T - 1e-6), b = bishop(0); assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.001);
  for (let t = 0; t < T; t += 1 / 60) { const p = bishop(t), q = bishop((t + 1 / 60) % T); assert.ok(Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < 0.16, `t=${t.toFixed(2)}`); }
});
test('demo-isik: replikler çakışmaz ve döngüye sığar', async () => {
  const { LINES, T } = await story; LINES.forEach((l, i) => assert.ok(l.at + l.src[2] <= (LINES[i + 1] ? LINES[i + 1].at + 0.05 : T), `replik ${i + 1}`));
});
