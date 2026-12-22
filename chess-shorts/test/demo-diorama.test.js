// demo-diorama: taşlar doğru karede mi, mayın gerektiği anda görünüyor mu, kamera ne taşa ne toprağa giriyor ne de savruluyor mu?
const test = require('node:test'); const assert = require('node:assert/strict'); const { Chess } = require('chess.js'); const fs = require('node:fs'); const path = require('node:path');
let S, sq;
test.before(async () => { S = await import('../demo-diorama/story.mjs'); ({ sq } = await import('../demo-sinema/util.mjs')); });
const near = (p, s) => { const [x, z] = sq(s); return Math.hypot(p[0] - x, p[2] - z) < 0.02 && Math.abs(p[1]) < 0.12; };
test('konum ve oynanan hamleler gerçek oyun kaydıyla aynıdır', () => {
  const g = new Chess(); g.loadPgn(fs.readFileSync(path.join(__dirname, '../pgn/carlsen-anand-2014-g6.pgn'), 'utf8')); const h = g.history(), c = new Chess(); h.slice(0, 50).forEach((m) => c.move(m));
  assert.equal(c.fen().split(' ')[0], S.FEN); assert.deepEqual(h.slice(50, 53), ['Kd2', 'a4', 'Ke2']);
});
test('kaçan yol kurallıdır ve at şah çeker', () => { const c = new Chess(`${S.FEN} w - - 4 26`); ['Kd2', 'Nxe5', 'Rxg8', 'Nxc4+'].forEach((m) => assert.equal(c.move(m).san, m)); assert.ok(c.inCheck()); });
test('taşlar anlatılan anda doğru karededir', () => {
  const { state, T, DUR } = S; assert.ok(near(state(0).king, 'c1')); assert.ok(near(state(T.kingTo + 0.3).king, 'd2')); assert.ok(near(state(T.land1 + 0.2).knight, 'e5')); assert.ok(near(state(T.rook1 + 0.2).rook, 'g8')); assert.ok(near(state(T.land2 + 0.3).knight, 'c4'));
  const r = state(T.rewind1 + 0.05); assert.ok(near(r.knight, 'g6')); assert.ok(near(r.rook, 'g4')); assert.ok(near(r.king, 'd2')); assert.ok(near(r.a5, 'a5')); const e = state(DUR - 0.1); assert.ok(near(e.a5, 'a4')); assert.ok(near(e.king, 'e2'));
});
test('inen sütunların üstünde hiçbir zaman taş durmaz', () => { // d1, d3, d4, d5
  for (let t = 0; t < S.DUR; t += 0.05) for (const s of ['d1', 'd3', 'd4', 'd5']) { const [x, z] = sq(s); if (S.colY(x, z, t) > -0.25) continue; const st = S.state(t); for (const k of ['king', 'knight', 'rook', 'a5']) { const p = st[k], air = p[1] > 0.15; assert.ok(air || Math.max(Math.abs(p[0] - x), Math.abs(p[2] - z)) > 0.5, `${k} ${s} üstünde, t=${t.toFixed(2)}`); } }
});
test('açılışta, fitilde ve kapanışta mayının önü açıktır', () => { const y = (s, t) => S.colY(...sq(s), t); assert.ok(y('d1', 0.5) < -1.2); assert.ok(y('d1', 20) < -1.2); assert.ok(y('d3', 11) < -1.1); assert.ok(y('d1', 6) > -0.1); });
test('kamera taşa ya da toprağa girmez', () => {
  const H = { p: .88, r: .97, n: 1.06, b: 1.23, k: 1.67 }, L = []; S.FEN.split('/').forEach((row, r) => { let f = 0; for (const c of row) { if (/\d/.test(c)) f += +c; else L.push([c.toLowerCase(), 'abcdefgh'[f++] + (8 - r)]); } });
  const bad = []; for (let t = 0; t < S.DUR; t += 1 / 60) { const p = S.camera(t).pos; if (Math.max(Math.abs(p[0]), Math.abs(p[2])) < 4.2 && p[1] < 0.3) bad.push([t.toFixed(2), 'toprak']); if (t > S.T.boom && t < S.T.rewind1) continue; for (const [k, s] of L) { const [x, z] = sq(s); if (p[1] < H[k] + 0.08 && Math.hypot(p[0] - x, p[2] - z) < 0.42) bad.push([t.toFixed(2), s]); } } assert.deepEqual(bad, []);
});
test('kamera patlama anı dışında saniyede 140 dereceden hızlı dönmez', () => {
  const dir = (t) => { const c = S.camera(t), d = c.tgt.map((v, i) => v - c.pos[i]), l = Math.hypot(...d); return d.map((v) => v / l); }; let worst = [0, 0];
  for (let t = 0; t < S.DUR - 0.1; t += 0.05) { if (t > S.T.boom - 0.1 && t < S.T.boom + 0.3) continue; const a = dir(t), b = dir(t + 0.05), w = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * 180 / Math.PI / 0.05; if (w > worst[0]) worst = [w, t]; } assert.ok(worst[0] < 140, `en hızlı dönüş ${worst[0].toFixed(0)}°/sn, t=${worst[1].toFixed(2)}`);
});
