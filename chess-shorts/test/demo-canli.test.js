const test = require('node:test'); const assert = require('node:assert'); const { Chess } = require('chess.js');
const story = import('../demo-canli/story.mjs');

test('demo-canli: bütün hamleler gerçek oyundaki sırayla geçerlidir', async () => {
  const { FEN, MOVES } = await story; const g = new Chess(FEN);
  MOVES.forEach((m) => { const r = g.move({ from: m.from, to: m.to }); assert.strictEqual(r.san.replace(/[+#]/, ''), m.san); assert.strictEqual(r.color, m.side); assert.strictEqual(!!r.captured, !!m.takes); });
  const s = require('../scripts/shirov-fili.json'); const real = s.scenes.flatMap((c) => c.moves || []).join(' ');
  assert.strictEqual(FEN, s.fen); assert.ok(real.includes('Bxf6 d4 Be7 Kd3') && real.includes('Bc5 Kc4 Be7 Kb3'));
});
test('demo-canli: hamleler çakışmaz; her taş hamlesinin sonunda hedef karededir', async () => {
  const { FEN, MOVES, XZ, buildPieces, pose } = await story; const ps = buildPieces(FEN);
  MOVES.forEach((m, i) => { assert.ok(m.land > m.launch); if (i) assert.ok(m.launch >= MOVES[i - 1].land); const q = pose(ps.find((p) => p.moves.includes(m)), m.land + 0.001), b = XZ(m.to); assert.ok(Math.hypot(q.x - b.x, q.z - b.z, q.y) < 0.02, m.san); });
});
test('demo-canli: son, ilk kareye bağlanır; replikler sığar ve çakışmaz', async () => {
  const { T, REWIND, LINES, storyTime } = await story; assert.ok(storyTime(T - 1e-6) < 1e-6 && storyTime(0) === 0); assert.ok(Math.abs(storyTime(REWIND) - REWIND) < 1e-9);
  LINES.forEach((l, i) => assert.ok(l.at + l.src[2] <= (LINES[i + 1] ? LINES[i + 1].at : T), `replik ${i + 1}`));
});
test('demo-canli: kare durumları sonlu ve yükseklikler ölçülü', async () => {
  const { T, tiles, storyTime } = await story;
  for (let t = 0; t < T; t += 0.05) tiles(storyTime(t)).forEach((q) => { assert.ok([q.y, q.k, q.r, q.rim, ...q.c, ...q.rc].every(Number.isFinite)); assert.ok(Math.abs(q.y) < 0.3, `${q.sq} ${t.toFixed(2)} ${q.y}`); });
});
